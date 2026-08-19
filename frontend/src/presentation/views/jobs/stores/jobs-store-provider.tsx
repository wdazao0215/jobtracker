'use client';

import { createContext, useContext, useRef, type ReactNode } from 'react';
import { useStore } from 'zustand';
import { useShallow } from 'zustand/react/shallow';
import type { Job } from '@/core/domain/job.types';
import {
  createJobsStore,
  selectPagedJobs,
  selectSelectedJobs,
  selectSelectedJobIds,
  selectVisibleJobs,
  type JobsState,
  type JobsStore,
} from './jobs.store';

const JobsStoreContext = createContext<JobsStore | null>(null);

interface JobsStoreProviderProps {
  initialJobs: Job[];
  initialTotalCount: number;
  children: ReactNode;
}

export function JobsStoreProvider({
  initialJobs,
  initialTotalCount,
  children,
}: JobsStoreProviderProps) {
  const storeRef = useRef<JobsStore | null>(null);

  storeRef.current ??= createJobsStore(initialJobs, initialTotalCount);

  return (
    <JobsStoreContext.Provider value={storeRef.current}>
      {children}
    </JobsStoreContext.Provider>
  );
}

export function useJobsStore<T>(selector: (state: JobsState) => T): T {
  const store = useContext(JobsStoreContext);

  if (store === null) {
    throw new Error('useJobsStore must be used within <JobsStoreProvider>.');
  }

  return useStore(store, selector);
}

export function useVisibleJobs(): Job[] {
  return useJobsStore(useShallow(selectVisibleJobs));
}

export function useSelectedJobIds(): string[] {
  return useJobsStore(useShallow(selectSelectedJobIds));
}

export function usePagedJobs(): Job[] {
  return useJobsStore(useShallow(selectPagedJobs));
}

export function useSelectedJobs(): Job[] {
  return useJobsStore(useShallow(selectSelectedJobs));
}
