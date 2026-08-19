'use client';

import { useCallback, useMemo } from 'react';
import type { JobStatus } from '@/shared/lib';
import { selectFilters, selectVisibleCount } from '../../../stores/jobs.store';
import { useJobsStore } from '../../../stores/jobs-store-provider';

export interface UseFilterJobsResult {
  searchTerm: string;
  status: JobStatus | null;
  visibleCount: number;
  hasActiveFilters: boolean;
  setSearchTerm: (searchTerm: string) => void;
  setStatus: (status: JobStatus | null) => void;
  clear: () => void;
}

export function useFilterJobs(): UseFilterJobsResult {
  const filters = useJobsStore(selectFilters);
  const visibleCount = useJobsStore(selectVisibleCount);
  const setSearchTermInStore = useJobsStore((state) => state.setSearchTerm);
  const setStatusInStore = useJobsStore((state) => state.setStatusFilter);
  const clearFilters = useJobsStore((state) => state.clearFilters);

  const hasActiveFilters = useMemo(
    () => filters.searchTerm.trim() !== '' || filters.status !== null,
    [filters.searchTerm, filters.status],
  );

  const setSearchTerm = useCallback(
    (searchTerm: string) => setSearchTermInStore(searchTerm),
    [setSearchTermInStore],
  );

  const setStatus = useCallback(
    (status: JobStatus | null) => setStatusInStore(status),
    [setStatusInStore],
  );

  const clear = useCallback(() => clearFilters(), [clearFilters]);

  return {
    searchTerm: filters.searchTerm,
    status: filters.status,
    visibleCount,
    hasActiveFilters,
    setSearchTerm,
    setStatus,
    clear,
  };
}
