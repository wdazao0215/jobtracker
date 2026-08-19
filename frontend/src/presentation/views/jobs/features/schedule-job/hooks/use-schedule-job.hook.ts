'use client';

import { useCallback, useState } from 'react';
import { scheduleJobAction } from '@/app/jobs/actions';
import type { Job } from '@/core/domain/job.types';
import { useJobsStore } from '../../../stores/jobs-store-provider';

export interface UseScheduleJobResult {
  candidate: Job | null;
  scheduledDate: string;
  assigneeId: string;
  isScheduling: boolean;
  error: string | null;
  request: (job: Job) => void;
  setScheduledDate: (scheduledDate: string) => void;
  setAssigneeId: (assigneeId: string) => void;
  dismiss: () => void;
  confirm: () => Promise<void>;
}

function defaultScheduledDate(): string {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);

  return tomorrow.toISOString().slice(0, 16);
}

export function useScheduleJob(): UseScheduleJobResult {
  const applyOptimisticStatus = useJobsStore(
    (state) => state.applyOptimisticStatus,
  );
  const restore = useJobsStore((state) => state.restore);

  const [candidate, setCandidate] = useState<Job | null>(null);
  const [scheduledDate, setScheduledDate] = useState(defaultScheduledDate);
  const [assigneeId, setAssigneeId] = useState('');
  const [isScheduling, setIsScheduling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const request = useCallback((job: Job) => {
    setCandidate(job);
    setScheduledDate(defaultScheduledDate());
    setAssigneeId('');
    setError(null);
  }, []);

  const dismiss = useCallback(() => {
    setCandidate(null);
    setError(null);
  }, []);

  const confirm = useCallback(async () => {
    if (candidate === null) {
      return;
    }

    if (assigneeId === '') {
      setError('An assignee is required.');
      return;
    }

    const scheduledAt = new Date(scheduledDate);

    if (Number.isNaN(scheduledAt.getTime())) {
      setError('The scheduled date is not valid.');
      return;
    }

    if (scheduledAt.getTime() <= Date.now()) {
      setError('The scheduled date must be in the future.');
      return;
    }

    const snapshot = applyOptimisticStatus(candidate.id, 'Scheduled');
    const jobId = candidate.id;

    setIsScheduling(true);
    setError(null);
    setCandidate(null);

    const result = await scheduleJobAction(
      jobId,
      scheduledAt.toISOString(),
      assigneeId,
    );

    setIsScheduling(false);

    if (!result.success) {
      restore(snapshot);
      setError(result.error);
    }
  }, [candidate, scheduledDate, assigneeId, applyOptimisticStatus, restore]);

  return {
    candidate,
    scheduledDate,
    assigneeId,
    isScheduling,
    error,
    request,
    setScheduledDate,
    setAssigneeId,
    dismiss,
    confirm,
  };
}
