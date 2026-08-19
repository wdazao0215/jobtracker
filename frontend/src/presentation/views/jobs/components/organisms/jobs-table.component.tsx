'use client';

import type { Job } from '@/core/domain/job.types';
import type { SortConfig, SortField } from '../../stores/jobs.store';

interface JobsTableProps {
  jobs: Job[];
  selectedJobIds: string[];
  sortConfig: SortConfig;
  isMutating: boolean;
  onToggleSelection: (jobId: string) => void;
  onSort: (field: SortField) => void;
  onSchedule: (job: Job) => void;
  onStart: (job: Job) => void;
  onComplete: (job: Job) => void;
  onCancel: (job: Job) => void;
  onManagePhotos: (job: Job) => void;
}

const SORTABLE_COLUMNS: { field: SortField; label: string }[] = [
  { field: 'title', label: 'Title' },
  { field: 'status', label: 'Status' },
  { field: 'scheduledDate', label: 'Scheduled' },
];

function formatScheduledDate(value: string | null): string {
  return value === null ? '—' : new Date(value).toLocaleDateString();
}

export function JobsTable({
  jobs,
  selectedJobIds,
  sortConfig,
  isMutating,
  onToggleSelection,
  onSort,
  onSchedule,
  onStart,
  onComplete,
  onCancel,
  onManagePhotos,
}: JobsTableProps) {
  return jobs.length === 0 ? (
    <p
      className="rounded-lg border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-500 dark:border-neutral-700"
      data-testid="jobs-empty-state"
    >
      No jobs match the current filters.
    </p>
  ) : (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm" data-testid="jobs-table">
        <thead className="border-b border-neutral-200 dark:border-neutral-800">
          <tr>
            <th scope="col" className="p-2">
              <span className="sr-only">Select</span>
            </th>
            {SORTABLE_COLUMNS.map(({ field, label }) => (
              <th key={field} scope="col" className="p-2">
                <button
                  type="button"
                  onClick={() => onSort(field)}
                  className="font-semibold hover:underline"
                  data-testid={`jobs-sort-${field}`}
                >
                  {label}
                  {sortConfig.field === field
                    ? sortConfig.direction === 'asc'
                      ? ' ▲'
                      : ' ▼'
                    : ''}
                </button>
              </th>
            ))}
            <th scope="col" className="p-2">
              Address
            </th>
            <th scope="col" className="p-2">
              Photos
            </th>
            <th scope="col" className="p-2">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr
              key={job.id}
              className="border-b border-neutral-100 dark:border-neutral-900"
              data-testid="jobs-table-row"
              data-job-title={job.title}
            >
              <td className="p-2">
                <input
                  type="checkbox"
                  checked={selectedJobIds.includes(job.id)}
                  onChange={() => onToggleSelection(job.id)}
                  aria-label={`Select ${job.title}`}
                  data-testid={`jobs-select-${job.id}`}
                />
              </td>
              <td className="p-2 font-medium" data-testid="jobs-row-title">
                {job.title}
              </td>
              <td className="p-2">
                <span className="inline-flex items-center gap-1">
                  <span data-testid="jobs-row-status">{job.status}</span>
                  {job.status === 'Cancelled' && job.cancellationReason !== null ? (
                    <abbr
                      title={job.cancellationReason}
                      className="cursor-help text-neutral-400 no-underline"
                      data-testid={`jobs-cancel-reason-${job.id}`}
                      aria-label={`Cancellation reason: ${job.cancellationReason}`}
                    >
                      ⓘ
                    </abbr>
                  ) : null}
                </span>
              </td>
              <td className="p-2">{formatScheduledDate(job.scheduledDate)}</td>
              <td className="p-2 text-neutral-500">
                {job.street}, {job.city}
              </td>
              <td className="p-2">
                <button
                  type="button"
                  onClick={() => onManagePhotos(job)}
                  className="rounded border border-neutral-300 px-2 py-1 text-xs dark:border-neutral-700"
                  data-testid={`jobs-photos-${job.id}`}
                >
                  {job.photoCount} photo(s)
                </button>
              </td>
              <td className="p-2">
                <div className="flex justify-end gap-1">
                  {job.status === 'Draft' ? (
                    <button
                      type="button"
                      onClick={() => onSchedule(job)}
                      disabled={isMutating}
                      className="rounded bg-blue-600 px-2 py-1 text-xs text-white disabled:opacity-40"
                      data-testid={`jobs-schedule-${job.id}`}
                    >
                      Schedule
                    </button>
                  ) : null}

                  {job.status === 'Scheduled' ? (
                    <button
                      type="button"
                      onClick={() => onStart(job)}
                      disabled={isMutating}
                      className="rounded bg-amber-600 px-2 py-1 text-xs text-white disabled:opacity-40"
                      data-testid={`jobs-start-${job.id}`}
                    >
                      Start
                    </button>
                  ) : null}

                  {job.status === 'InProgress' ? (
                    <button
                      type="button"
                      onClick={() => onComplete(job)}
                      disabled={isMutating}
                      className="rounded bg-green-600 px-2 py-1 text-xs text-white disabled:opacity-40"
                      data-testid={`jobs-complete-${job.id}`}
                    >
                      Complete
                    </button>
                  ) : null}

                  {job.status === 'Draft' ||
                  job.status === 'Scheduled' ||
                  job.status === 'InProgress' ? (
                    <button
                      type="button"
                      onClick={() => onCancel(job)}
                      disabled={isMutating}
                      className="rounded border border-red-300 px-2 py-1 text-xs text-red-700 disabled:opacity-40 dark:border-red-800 dark:text-red-400"
                      data-testid={`jobs-cancel-${job.id}`}
                    >
                      Cancel
                    </button>
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
