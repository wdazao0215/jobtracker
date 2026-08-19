import { beforeEach, describe, expect, it } from 'vitest';
import type { Job } from '@/core/domain/job.types';
import {
  createJobsStore,
  selectSelectedCount,
  selectVisibleCount,
  selectVisibleJobs,
  type JobsStore,
} from './jobs.store';

function buildJob(overrides: Partial<Job> = {}): Job {
  return {
    id: 'job-1',
    title: 'Roof repair',
    description: 'Replace shingles',
    status: 'InProgress',
    scheduledDate: '2026-03-01T09:00:00Z',
    assigneeId: 'crew-1',
    customerId: 'customer-1',
    street: '1 Main St',
    city: 'Austin',
    state: 'TX',
    zipCode: '78701',
    latitude: 30.26,
    longitude: -97.74,
    cancelledAt: null,
    cancellationReason: null,
    photos: [],
    photoCount: 0,
    ...overrides,
  };
}

const jobs: Job[] = [
  buildJob({ id: 'job-1', title: 'Roof repair', status: 'InProgress' }),
  buildJob({ id: 'job-2', title: 'Gutter cleaning', status: 'Draft' }),
  buildJob({ id: 'job-3', title: 'Skylight install', status: 'Completed' }),
];

describe('jobs store', () => {
  let store: JobsStore;

  beforeEach(() => {
    store = createJobsStore(jobs, jobs.length);
  });

  it('starts hydrated from the server payload', () => {
    expect(store.getState().jobs).toHaveLength(3);
    expect(store.getState().pagination.totalCount).toBe(3);
  });

  it('does not share state between instances', () => {
    const other = createJobsStore([], 0);

    store.getState().toggleSelection('job-1');

    expect(store.getState().selectedJobIds).toEqual(['job-1']);
    expect(other.getState().selectedJobIds).toEqual([]);
  });

  describe('selectors', () => {
    it('derives visible jobs from the status filter', () => {
      store.getState().setStatusFilter('Draft');

      const visible = selectVisibleJobs(store.getState());

      expect(visible.map((job) => job.id)).toEqual(['job-2']);
      expect(selectVisibleCount(store.getState())).toBe(1);
    });

    it('derives visible jobs from the search term', () => {
      store.getState().setSearchTerm('gutter');

      expect(
        selectVisibleJobs(store.getState()).map((job) => job.title),
      ).toEqual(['Gutter cleaning']);
    });

    it('matches the search term against the description too', () => {
      store.getState().setSearchTerm('shingles');

      expect(selectVisibleJobs(store.getState())).toHaveLength(3);
    });

    it('combines search term and status', () => {
      store.getState().setSearchTerm('roof');
      store.getState().setStatusFilter('Draft');

      expect(selectVisibleJobs(store.getState())).toHaveLength(0);
    });

    it('sorts by the configured field and direction', () => {
      store.getState().setSort('title');

      expect(
        selectVisibleJobs(store.getState()).map((job) => job.title),
      ).toEqual(['Gutter cleaning', 'Roof repair', 'Skylight install']);

      store.getState().setSort('title');

      expect(
        selectVisibleJobs(store.getState()).map((job) => job.title),
      ).toEqual(['Skylight install', 'Roof repair', 'Gutter cleaning']);
    });

    it('counts the selection', () => {
      store.getState().toggleSelection('job-1');
      store.getState().toggleSelection('job-2');

      expect(selectSelectedCount(store.getState())).toBe(2);
    });

    it('does not mutate the source array when sorting', () => {
      store.getState().setSort('title');
      selectVisibleJobs(store.getState());

      expect(store.getState().jobs.map((job) => job.id)).toEqual([
        'job-1',
        'job-2',
        'job-3',
      ]);
    });
  });

  describe('selection', () => {
    it('toggles a job on and off', () => {
      store.getState().toggleSelection('job-1');
      expect(store.getState().selectedJobIds).toEqual(['job-1']);

      store.getState().toggleSelection('job-1');
      expect(store.getState().selectedJobIds).toEqual([]);
    });

    it('clears the whole selection', () => {
      store.getState().toggleSelection('job-1');
      store.getState().toggleSelection('job-2');
      store.getState().clearSelection();

      expect(store.getState().selectedJobIds).toEqual([]);
    });
  });

  describe('filters', () => {
    it('resets pagination to the first page when filtering', () => {
      store.getState().setPage(3);
      store.getState().setSearchTerm('roof');

      expect(store.getState().pagination.page).toBe(1);
    });

    it('clears every filter', () => {
      store.getState().setSearchTerm('roof');
      store.getState().setStatusFilter('Draft');
      store.getState().clearFilters();

      expect(store.getState().filters).toEqual({ searchTerm: '', status: null });
    });
  });

  describe('optimistic updates', () => {
    it('applies the new status immediately', () => {
      store.getState().applyOptimisticStatus('job-1', 'Completed');

      const updated = store
        .getState()
        .jobs.find((job) => job.id === 'job-1');

      expect(updated?.status).toBe('Completed');
    });

    it('leaves the other jobs untouched', () => {
      store.getState().applyOptimisticStatus('job-1', 'Completed');

      expect(store.getState().jobs.find((job) => job.id === 'job-2')?.status).toBe(
        'Draft',
      );
    });

    it('returns a snapshot that restores the previous state on rollback', () => {
      const snapshot = store.getState().applyOptimisticStatus(
        'job-1',
        'Completed',
      );

      expect(store.getState().jobs[0].status).toBe('Completed');

      store.getState().restore(snapshot);

      expect(store.getState().jobs[0].status).toBe('InProgress');
      expect(store.getState().jobs).toEqual(jobs);
    });

    it('keeps the rollback snapshot immutable', () => {
      const snapshot = store.getState().applyOptimisticStatus(
        'job-1',
        'Completed',
      );

      expect(snapshot[0].status).toBe('InProgress');
    });
  });
});
