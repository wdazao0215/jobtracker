'use client';

import { useCallback, useState } from 'react';
import { completeJobAction } from '@/app/jobs/actions';
import type { Job } from '@/core/domain/job.types';
import { useJobsStore } from '../../../stores/jobs-store-provider';

export interface UseCompleteJobResult {
  candidate: Job | null;
  isCompleting: boolean;
  error: string | null;
  request: (job: Job) => void;
  cancel: () => void;
  confirm: () => Promise<void>;
}

export function useCompleteJob(): UseCompleteJobResult {
  const applyOptimisticStatus = useJobsStore(
    (state) => state.applyOptimisticStatus,
  );
  const restore = useJobsStore((state) => state.restore);

  const [candidate, setCandidate] = useState<Job | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const request = useCallback((job: Job) => {
    setCandidate(job);
    setError(null);
  }, []);

  const cancel = useCallback(() => {
    setCandidate(null);
    setError(null);
  }, []);

  const confirm = useCallback(async () => {
    if (candidate === null) {
      return;
    }

    const snapshot = applyOptimisticStatus(candidate.id, 'Completed');

    setIsCompleting(true);
    setError(null);
    setCandidate(null);

    const result = await completeJobAction(candidate.id);

    setIsCompleting(false);

    if (!result.success) {
      restore(snapshot);
      setError(result.error);
    }
  }, [candidate, applyOptimisticStatus, restore]);

  return { candidate, isCompleting, error, request, cancel, confirm };
}
