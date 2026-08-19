'use client';

import { useCallback, useState } from 'react';
import { cancelJobAction } from '@/app/jobs/actions';
import type { Job } from '@/core/domain/job.types';
import { useJobsStore } from '../../../stores/jobs-store-provider';

export interface UseCancelJobResult {
  candidate: Job | null;
  reason: string;
  isCancelling: boolean;
  error: string | null;
  request: (job: Job) => void;
  setReason: (reason: string) => void;
  dismiss: () => void;
  confirm: () => Promise<void>;
}

export function useCancelJob(): UseCancelJobResult {
  const applyOptimisticStatus = useJobsStore(
    (state) => state.applyOptimisticStatus,
  );
  const restore = useJobsStore((state) => state.restore);

  const [candidate, setCandidate] = useState<Job | null>(null);
  const [reason, setReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const request = useCallback((job: Job) => {
    setCandidate(job);
    setReason('');
    setError(null);
  }, []);

  const dismiss = useCallback(() => {
    setCandidate(null);
    setReason('');
    setError(null);
  }, []);

  const confirm = useCallback(async () => {
    if (candidate === null) {
      return;
    }

    if (reason.trim() === '') {
      setError('A cancellation reason is required.');
      return;
    }

    const trimmedReason = reason.trim();

    const snapshot = applyOptimisticStatus(candidate.id, 'Cancelled', {
      cancellationReason: trimmedReason,
      cancelledAt: new Date().toISOString(),
    });

    const jobId = candidate.id;

    setIsCancelling(true);
    setError(null);
    setCandidate(null);

    const result = await cancelJobAction(jobId, trimmedReason);

    setIsCancelling(false);
    setReason('');

    if (!result.success) {
      restore(snapshot);
      setError(result.error);
    }
  }, [candidate, reason, applyOptimisticStatus, restore]);

  return {
    candidate,
    reason,
    isCancelling,
    error,
    request,
    setReason,
    dismiss,
    confirm,
  };
}
