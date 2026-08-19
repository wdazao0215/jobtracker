'use client';

import type { CrewMember } from '@/core/domain/crew.types';
import type { Job } from '@/core/domain/job.types';

interface ScheduleJobModalProps {
  job: Job | null;
  crew: CrewMember[];
  scheduledDate: string;
  assigneeId: string;
  isScheduling: boolean;
  error: string | null;
  onScheduledDateChange: (scheduledDate: string) => void;
  onAssigneeChange: (assigneeId: string) => void;
  onConfirm: () => void;
  onDismiss: () => void;
}

export function ScheduleJobModal({
  job,
  crew,
  scheduledDate,
  assigneeId,
  isScheduling,
  error,
  onScheduledDateChange,
  onAssigneeChange,
  onConfirm,
  onDismiss,
}: ScheduleJobModalProps) {
  return job !== null ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-job-title"
      data-testid="schedule-job-modal"
    >
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl dark:bg-neutral-900">
        <h2 id="schedule-job-title" className="mb-4 text-lg font-semibold">
          Schedule {job.title}
        </h2>

        <label className="mb-3 flex flex-col gap-1 text-sm">
          <span>Date and time</span>
          <input
            type="datetime-local"
            value={scheduledDate}
            onChange={(event) => onScheduledDateChange(event.target.value)}
            className="rounded border border-neutral-300 px-2 py-1 dark:border-neutral-700 dark:bg-neutral-800"
            data-testid="schedule-job-date"
          />
        </label>

        <label className="mb-4 flex flex-col gap-1 text-sm">
          <span>Assignee</span>
          <select
            value={assigneeId}
            onChange={(event) => onAssigneeChange(event.target.value)}
            className="rounded border border-neutral-300 px-2 py-1 dark:border-neutral-700 dark:bg-neutral-800"
            data-testid="schedule-job-assignee"
          >
            <option value="">Select a crew member…</option>
            {crew.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name} · {member.role}
              </option>
            ))}
          </select>
        </label>

        {error !== null ? (
          <p
            role="alert"
            className="mb-3 text-sm text-red-600"
            data-testid="schedule-job-error"
          >
            {error}
          </p>
        ) : null}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onDismiss}
            className="rounded border border-neutral-300 px-3 py-1.5 text-sm dark:border-neutral-700"
            data-testid="schedule-job-dismiss"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isScheduling}
            className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white disabled:opacity-50"
            data-testid="schedule-job-confirm"
          >
            {isScheduling ? 'Scheduling…' : 'Schedule'}
          </button>
        </div>
      </div>
    </div>
  ) : null;
}
