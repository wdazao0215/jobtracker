'use client';

import type { Job } from '@/core/domain/job.types';

interface CompleteJobModalProps {
  job: Job | null;
  isCompleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function CompleteJobModal({
  job,
  isCompleting,
  onConfirm,
  onCancel,
}: CompleteJobModalProps) {
  return job !== null ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="complete-job-title"
      data-testid="complete-job-modal"
    >
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl dark:bg-neutral-900">
        <h2 id="complete-job-title" className="mb-2 text-lg font-semibold">
          Complete job
        </h2>

        <p className="mb-4 text-sm text-neutral-600 dark:text-neutral-400">
          Mark <strong data-testid="complete-job-title-value">{job.title}</strong>{' '}
          as completed? This cannot be undone.
        </p>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-neutral-300 px-3 py-1.5 text-sm dark:border-neutral-700"
            data-testid="complete-job-cancel"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isCompleting}
            className="rounded bg-green-600 px-3 py-1.5 text-sm text-white disabled:opacity-50"
            data-testid="complete-job-confirm"
          >
            {isCompleting ? 'Completing…' : 'Complete'}
          </button>
        </div>
      </div>
    </div>
  ) : null;
}
