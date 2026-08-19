'use client';

import type { Job } from '@/core/domain/job.types';

interface CancelJobModalProps {
  job: Job | null;
  reason: string;
  isCancelling: boolean;
  error: string | null;
  onReasonChange: (reason: string) => void;
  onConfirm: () => void;
  onDismiss: () => void;
}

export function CancelJobModal({
  job,
  reason,
  isCancelling,
  error,
  onReasonChange,
  onConfirm,
  onDismiss,
}: CancelJobModalProps) {
  return job !== null ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-job-title"
      data-testid="cancel-job-modal"
    >
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl dark:bg-neutral-900">
        <h2 id="cancel-job-title" className="mb-2 text-lg font-semibold">
          Cancel job
        </h2>

        <p className="mb-4 text-sm text-neutral-600 dark:text-neutral-400">
          Cancelling <strong>{job.title}</strong> is permanent.
        </p>

        <label className="mb-4 flex flex-col gap-1 text-sm">
          <span>Reason</span>
          <textarea
            value={reason}
            onChange={(event) => onReasonChange(event.target.value)}
            rows={3}
            className="rounded border border-neutral-300 px-2 py-1 dark:border-neutral-700 dark:bg-neutral-800"
            data-testid="cancel-job-reason"
          />
        </label>

        {error !== null ? (
          <p
            role="alert"
            className="mb-3 text-sm text-red-600"
            data-testid="cancel-job-error"
          >
            {error}
          </p>
        ) : null}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onDismiss}
            className="rounded border border-neutral-300 px-3 py-1.5 text-sm dark:border-neutral-700"
            data-testid="cancel-job-dismiss"
          >
            Keep job
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isCancelling}
            className="rounded bg-red-600 px-3 py-1.5 text-sm text-white disabled:opacity-50"
            data-testid="cancel-job-confirm"
          >
            {isCancelling ? 'Cancelling…' : 'Cancel job'}
          </button>
        </div>
      </div>
    </div>
  ) : null;
}
