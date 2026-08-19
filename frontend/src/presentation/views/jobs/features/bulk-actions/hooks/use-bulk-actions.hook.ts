'use client';

import { useCallback, useMemo, useState } from 'react';
import {
  cancelJobAction,
  completeJobAction,
  startJobAction,
} from '@/app/jobs/actions';
import type { JobStatus } from '@/shared/lib';
import type { ActionResult, Job } from '@/core/domain/job.types';
import {
  useJobsStore,
  useSelectedJobs,
} from '../../../stores/jobs-store-provider';

export type BulkOperation = 'start' | 'complete' | 'cancel';

export interface UseBulkActionsResult {
  selectedJobs: Job[];
  selectedCount: number;
  startableJobs: Job[];
  completableJobs: Job[];
  cancellableJobs: Job[];
  isRunning: boolean;
  error: string | null;
  cancelReason: string;
  isCancelPromptOpen: boolean;
  setCancelReason: (reason: string) => void;
  openCancelPrompt: () => void;
  dismissCancelPrompt: () => void;
  startSelected: () => Promise<void>;
  completeSelected: () => Promise<void>;
  cancelSelected: () => Promise<void>;
  clearSelection: () => void;
}

const NEXT_STATUS: Record<BulkOperation, JobStatus> = {
  start: 'InProgress',
  complete: 'Completed',
  cancel: 'Cancelled',
};

export function useBulkActions(): UseBulkActionsResult {
  const selectedJobs = useSelectedJobs();
  const applyOptimisticStatus = useJobsStore(
    (state) => state.applyOptimisticStatus,
  );
  const restore = useJobsStore((state) => state.restore);
  const clearSelection = useJobsStore((state) => state.clearSelection);

  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelPromptOpen, setIsCancelPromptOpen] = useState(false);

  const startableJobs = useMemo(
    () => selectedJobs.filter((job) => job.status === 'Scheduled'),
    [selectedJobs],
  );

  const completableJobs = useMemo(
    () => selectedJobs.filter((job) => job.status === 'InProgress'),
    [selectedJobs],
  );

  const cancellableJobs = useMemo(
    () =>
      selectedJobs.filter(
        (job) =>
          job.status === 'Draft' ||
          job.status === 'Scheduled' ||
          job.status === 'InProgress',
      ),
    [selectedJobs],
  );

  const run = useCallback(
    async (
      operation: BulkOperation,
      targets: Job[],
      execute: (jobId: string) => Promise<ActionResult>,
      patch?: Partial<Job>,
    ) => {
      if (targets.length === 0) {
        return;
      }

      let snapshot: Job[] = [];

      for (const job of targets) {
        snapshot = applyOptimisticStatus(job.id, NEXT_STATUS[operation], patch);
      }

      const rollbackTo = snapshot;

      setIsRunning(true);
      setError(null);

      const results = await Promise.all(
        targets.map((job) => execute(job.id)),
      );

      setIsRunning(false);

      const failures = results.filter((result) => !result.success).length;

      if (failures > 0) {
        restore(rollbackTo);
        setError(
          `${failures} of ${targets.length} job(s) could not be updated. No change was applied.`,
        );
        return;
      }

      clearSelection();
    },
    [applyOptimisticStatus, restore, clearSelection],
  );

  const startSelected = useCallback(
    () => run('start', startableJobs, (jobId) => startJobAction(jobId)),
    [run, startableJobs],
  );

  const completeSelected = useCallback(
    () => run('complete', completableJobs, (jobId) => completeJobAction(jobId)),
    [run, completableJobs],
  );

  const openCancelPrompt = useCallback(() => {
    setCancelReason('');
    setError(null);
    setIsCancelPromptOpen(true);
  }, []);

  const dismissCancelPrompt = useCallback(() => {
    setIsCancelPromptOpen(false);
    setCancelReason('');
  }, []);

  const cancelSelected = useCallback(async () => {
    if (cancelReason.trim() === '') {
      setError('A cancellation reason is required.');
      return;
    }

    const reason = cancelReason.trim();

    setIsCancelPromptOpen(false);

    await run(
      'cancel',
      cancellableJobs,
      (jobId) => cancelJobAction(jobId, reason),
      { cancellationReason: reason, cancelledAt: new Date().toISOString() },
    );

    setCancelReason('');
  }, [cancelReason, cancellableJobs, run]);

  return {
    selectedJobs,
    selectedCount: selectedJobs.length,
    startableJobs,
    completableJobs,
    cancellableJobs,
    isRunning,
    error,
    cancelReason,
    isCancelPromptOpen,
    setCancelReason,
    openCancelPrompt,
    dismissCancelPrompt,
    startSelected,
    completeSelected,
    cancelSelected,
    clearSelection,
  };
}
