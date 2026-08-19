import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { completeJobAction } from '@/app/jobs/actions';
import type { Job } from '@/core/domain/job.types';
import {
  JobsStoreProvider,
  useVisibleJobs,
} from '../../../stores/jobs-store-provider';
import { useCompleteJob } from './use-complete-job.hook';

vi.mock('@/app/jobs/actions', () => ({
  createJobAction: vi.fn(),
  completeJobAction: vi.fn(),
}));

const completeJobActionMock = vi.mocked(completeJobAction);

const job: Job = {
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
};

function wrapper({ children }: { children: ReactNode }) {
  return (
    <JobsStoreProvider initialJobs={[job]} initialTotalCount={1}>
      {children}
    </JobsStoreProvider>
  );
}

function renderCompleteJob() {
  return renderHook(
    () => ({
      completeJob: useCompleteJob(),
      jobs: useVisibleJobs(),
    }),
    { wrapper },
  );
}

describe('useCompleteJob', () => {
  beforeEach(() => {
    completeJobActionMock.mockReset();
  });

  it('holds no candidate until one is requested', () => {
    const { result } = renderCompleteJob();

    expect(result.current.completeJob.candidate).toBeNull();
  });

  it('stores the candidate when completion is requested', () => {
    const { result } = renderCompleteJob();

    act(() => {
      result.current.completeJob.request(job);
    });

    expect(result.current.completeJob.candidate?.id).toBe('job-1');
  });

  it('clears the candidate on cancel', () => {
    const { result } = renderCompleteJob();

    act(() => {
      result.current.completeJob.request(job);
    });
    act(() => {
      result.current.completeJob.cancel();
    });

    expect(result.current.completeJob.candidate).toBeNull();
  });

  it('applies the status optimistically and keeps it when the action succeeds', async () => {
    completeJobActionMock.mockResolvedValue({ success: true, data: undefined });

    const { result } = renderCompleteJob();

    act(() => {
      result.current.completeJob.request(job);
    });

    await act(async () => {
      await result.current.completeJob.confirm();
    });

    expect(completeJobActionMock).toHaveBeenCalledExactlyOnceWith('job-1');
    expect(result.current.jobs[0].status).toBe('Completed');
    expect(result.current.completeJob.error).toBeNull();
  });

  it('rolls back to the previous status when the action fails', async () => {
    completeJobActionMock.mockResolvedValue({
      success: false,
      error: 'Only jobs in progress can be completed.',
    });

    const { result } = renderCompleteJob();

    expect(result.current.jobs[0].status).toBe('InProgress');

    act(() => {
      result.current.completeJob.request(job);
    });

    await act(async () => {
      await result.current.completeJob.confirm();
    });

    expect(result.current.jobs[0].status).toBe('InProgress');
    expect(result.current.completeJob.error).toBe(
      'Only jobs in progress can be completed.',
    );
  });

  it('does nothing when confirming without a candidate', async () => {
    const { result } = renderCompleteJob();

    await act(async () => {
      await result.current.completeJob.confirm();
    });

    expect(completeJobActionMock).not.toHaveBeenCalled();
  });
});
