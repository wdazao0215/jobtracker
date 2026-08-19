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
import {
  useBulkActions,
  type UseBulkActionsResult,
} from '../features/bulk-actions';
import {
  useManagePhotos,
  type UseManagePhotosResult,
} from '../features/manage-photos';
import {
  selectPageCount,
  selectSortConfig,
  selectVisibleCount,
  type PageSize,
  type Pagination,
  type SortConfig,
  type SortField,
} from '../stores/jobs.store';
import {
  useJobsStore,
  usePagedJobs,
  useSelectedJobIds,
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
  bulkActions: UseBulkActionsResult;
  managePhotos: UseManagePhotosResult;
  pagination: Pagination;
  pageCount: number;
  visibleCount: number;
  setPage: (page: number) => void;
  setPageSize: (pageSize: PageSize) => void;
  openCreateModal: () => void;
  closeCreateModal: () => void;
  toggleSelection: (jobId: string) => void;
  sortBy: (field: SortField) => void;
}

export function useJobsPage(): UseJobsPageResult {
  const jobs = usePagedJobs();
  const selectedJobIds = useSelectedJobIds();
  const sortConfig = useJobsStore(selectSortConfig);
  const pagination = useJobsStore((state) => state.pagination);
  const pageCount = useJobsStore(selectPageCount);
  const visibleCount = useJobsStore(selectVisibleCount);
  const setPage = useJobsStore((state) => state.setPage);
  const setPageSize = useJobsStore((state) => state.setPageSize);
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
  const bulkActions = useBulkActions();
  const managePhotos = useManagePhotos();

  const isMutating =
    scheduleJob.isScheduling ||
    startJob.startingJobId !== null ||
    completeJob.isCompleting ||
    cancelJob.isCancelling ||
    bulkActions.isRunning;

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
    bulkActions,
    managePhotos,
    pagination,
    pageCount,
    visibleCount,
    setPage,
    setPageSize,
    openCreateModal,
    closeCreateModal,
    toggleSelection,
    sortBy,
  };
}
