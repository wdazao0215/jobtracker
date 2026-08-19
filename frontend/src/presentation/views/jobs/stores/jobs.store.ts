import { createStore } from 'zustand/vanilla';
import type { JobStatus } from '@/shared/lib';
import type { Job, JobFilters } from '@/core/domain/job.types';

export type SortField = 'title' | 'status' | 'scheduledDate';

export interface SortConfig {
  field: SortField;
  direction: 'asc' | 'desc';
}

export interface Pagination {
  page: number;
  pageSize: number;
  totalCount: number;
}

export interface JobsState {
  jobs: Job[];
  selectedJobIds: string[];
  filters: JobFilters;
  pagination: Pagination;
  sortConfig: SortConfig;

  hydrate: (jobs: Job[], totalCount: number) => void;
  setSearchTerm: (searchTerm: string) => void;
  setStatusFilter: (status: JobStatus | null) => void;
  clearFilters: () => void;
  toggleSelection: (jobId: string) => void;
  clearSelection: () => void;
  setSort: (field: SortField) => void;
  setPage: (page: number) => void;
  applyOptimisticStatus: (jobId: string, status: JobStatus) => Job[];
  restore: (snapshot: Job[]) => void;
}

const initialFilters: JobFilters = { searchTerm: '', status: null };

const initialPagination: Pagination = { page: 1, pageSize: 20, totalCount: 0 };

const initialSort: SortConfig = { field: 'scheduledDate', direction: 'desc' };

export function createJobsStore(
  initialJobs: Job[] = [],
  initialTotalCount = 0,
) {
  return createStore<JobsState>()((set, get) => ({
    jobs: initialJobs,
    selectedJobIds: [],
    filters: initialFilters,
    pagination: { ...initialPagination, totalCount: initialTotalCount },
    sortConfig: initialSort,

    hydrate: (jobs, totalCount) =>
      set((state) => ({
        jobs,
        pagination: { ...state.pagination, totalCount },
      })),

    setSearchTerm: (searchTerm) =>
      set((state) => ({
        filters: { ...state.filters, searchTerm },
        pagination: { ...state.pagination, page: 1 },
      })),

    setStatusFilter: (status) =>
      set((state) => ({
        filters: { ...state.filters, status },
        pagination: { ...state.pagination, page: 1 },
      })),

    clearFilters: () =>
      set((state) => ({
        filters: initialFilters,
        pagination: { ...state.pagination, page: 1 },
      })),

    toggleSelection: (jobId) =>
      set((state) => ({
        selectedJobIds: state.selectedJobIds.includes(jobId)
          ? state.selectedJobIds.filter((id) => id !== jobId)
          : [...state.selectedJobIds, jobId],
      })),

    clearSelection: () => set({ selectedJobIds: [] }),

    setSort: (field) =>
      set((state) => ({
        sortConfig: {
          field,
          direction:
            state.sortConfig.field === field && state.sortConfig.direction === 'asc'
              ? 'desc'
              : 'asc',
        },
      })),

    setPage: (page) =>
      set((state) => ({ pagination: { ...state.pagination, page } })),

    applyOptimisticStatus: (jobId, status) => {
      const snapshot = get().jobs;

      set({
        jobs: snapshot.map((job) =>
          job.id === jobId ? { ...job, status } : job,
        ),
      });

      return snapshot;
    },

      restore: (snapshot) => set({ jobs: snapshot }),
    }));
  }

  export type JobsStore = ReturnType<typeof createJobsStore>;

export const selectJobs = (state: JobsState): Job[] => state.jobs;

export const selectFilters = (state: JobsState): JobFilters => state.filters;

export const selectSortConfig = (state: JobsState): SortConfig =>
  state.sortConfig;

export const selectSelectedJobIds = (state: JobsState): string[] =>
  state.selectedJobIds;

export const selectSelectedCount = (state: JobsState): number =>
  state.selectedJobIds.length;

function matchesSearchTerm(job: Job, searchTerm: string): boolean {
  if (searchTerm.trim() === '') {
    return true;
  }

  const needle = searchTerm.trim().toLowerCase();

  return (
    job.title.toLowerCase().includes(needle) ||
    job.description.toLowerCase().includes(needle)
  );
}

function compareJobs(first: Job, second: Job, sortConfig: SortConfig): number {
  const { field, direction } = sortConfig;
  const factor = direction === 'asc' ? 1 : -1;

  const left = first[field] ?? '';
  const right = second[field] ?? '';

  if (left === right) {
    return 0;
  }

  return left < right ? -factor : factor;
}

export const selectVisibleJobs = (state: JobsState): Job[] =>
  state.jobs
    .filter(
      (job) =>
        matchesSearchTerm(job, state.filters.searchTerm) &&
        (state.filters.status === null || job.status === state.filters.status),
    )
    .toSorted((first, second) => compareJobs(first, second, state.sortConfig));

export const selectVisibleCount = (state: JobsState): number =>
  selectVisibleJobs(state).length;
