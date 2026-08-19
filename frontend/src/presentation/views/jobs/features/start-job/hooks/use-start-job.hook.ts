'use client';

import { useCallback, useState } from 'react';
import { startJobAction } from '@/app/jobs/actions';
import type { Job } from '@/core/domain/job.types';
import { useJobsStore } from '../../../stores/jobs-store-provider';

export interface UseStartJobResult {
  startingJobId: string | null;
  error: string | null;
  start: (job: Job) => Promise<void>;
}

export function useStartJob(): UseStartJobResult {
  const applyOptimisticStatus = useJobsStore(
    (state) => state.applyOptimisticStatus,
  );
  const restore = useJobsStore((state) => state.restore);

  const [startingJobId, setStartingJobId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const start = useCallback(
    async (job: Job) => {
      const snapshot = applyOptimisticStatus(job.id, 'InProgress');

      setStartingJobId(job.id);
      setError(null);

      const result = await startJobAction(job.id);

      setStartingJobId(null);

      if (!result.success) {
        restore(snapshot);
        setError(result.error);
      }
    },
    [applyOptimisticStatus, restore],
  );

  return { startingJobId, error, start };
}
