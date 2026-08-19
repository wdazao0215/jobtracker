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
  createJob: UseCreateJobResult;
  filterJobs: UseFilterJobsResult;
  completeJob: UseCompleteJobResult;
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
    createJob,
    filterJobs,
    completeJob,
    openCreateModal,
    closeCreateModal,
    toggleSelection,
    sortBy,
  };
}
