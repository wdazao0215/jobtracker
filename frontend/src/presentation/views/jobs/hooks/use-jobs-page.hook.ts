'use client';

import { useCallback, useMemo, useState } from 'react';
import type { Job } from '@/core/domain/job.types';
import {
  useCreateJob,
  type UseCreateJobResult,
} from '../features/create-job';
import {
  useFilterJobs,
  type UseFilterJobsResult,
} from '../features/filter-jobs';
import {
  useCompleteJob,
  type UseCompleteJobResult,
} from '../features/complete-job';
import {
  useScheduleJob,
  type UseScheduleJobResult,
} from '../features/schedule-job';
import { useStartJob, type UseStartJobResult } from '../features/start-job';
import { useCancelJob, type UseCancelJobResult } from '../features/cancel-job';
import { selectSortConfig, type SortConfig, type SortField } from '../stores/jobs.store';
import {
  useJobsStore,
  useSelectedJobIds,
  useVisibleJobs,
} from '../stores/jobs-store-provider';

export interface JobsPageStats {
  total: number;
  completed: number;
  pending: number;
}

export interface UseJobsPageResult {
  jobs: Job[];
  selectedJobIds: string[];
  sortConfig: SortConfig;
  stats: JobsPageStats;
  isCreateModalOpen: boolean;
  isMutating: boolean;
  createJob: UseCreateJobResult;
  filterJobs: UseFilterJobsResult;
  completeJob: UseCompleteJobResult;
  scheduleJob: UseScheduleJobResult;
  startJob: UseStartJobResult;
  cancelJob: UseCancelJobResult;
  openCreateModal: () => void;
  closeCreateModal: () => void;
  toggleSelection: (jobId: string) => void;
  sortBy: (field: SortField) => void;
}

export function useJobsPage(): UseJobsPageResult {
  const jobs = useVisibleJobs();
  const selectedJobIds = useSelectedJobIds();
  const sortConfig = useJobsStore(selectSortConfig);
  const toggleSelection = useJobsStore((state) => state.toggleSelection);
  const setSort = useJobsStore((state) => state.setSort);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const closeCreateModal = useCallback(() => setIsCreateModalOpen(false), []);
  const openCreateModal = useCallback(() => setIsCreateModalOpen(true), []);

  const createJob = useCreateJob(closeCreateModal);
  const filterJobs = useFilterJobs();
  const completeJob = useCompleteJob();
  const scheduleJob = useScheduleJob();
  const startJob = useStartJob();
  const cancelJob = useCancelJob();

  const isMutating =
    scheduleJob.isScheduling ||
    startJob.startingJobId !== null ||
    completeJob.isCompleting ||
    cancelJob.isCancelling;

  const stats = useMemo<JobsPageStats>(() => {
    const completed = jobs.filter((job) => job.status === 'Completed').length;

    return { total: jobs.length, completed, pending: jobs.length - completed };
  }, [jobs]);

  const sortBy = useCallback((field: SortField) => setSort(field), [setSort]);

  return {
    jobs,
    selectedJobIds,
    sortConfig,
    stats,
    isCreateModalOpen,
    isMutating,
    createJob,
    filterJobs,
    completeJob,
    scheduleJob,
    startJob,
    cancelJob,
    openCreateModal,
    closeCreateModal,
    toggleSelection,
    sortBy,
  };
}
