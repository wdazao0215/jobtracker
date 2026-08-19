'use client';

import type { Customer } from '@/core/domain/customer.types';
import type { CreateJobInput } from '@/core/domain/job.types';
import type {
  CreateJobErrors,
  CreateJobField,
} from '../../hooks/create-job.reducer';

interface CreateJobModalProps {
  isOpen: boolean;
  customers: Customer[];
  values: CreateJobInput;
  errors: CreateJobErrors;
  isSubmitting: boolean;
  submitError: string | null;
  onFieldChange: (field: CreateJobField, value: string) => void;
  onSubmit: () => void;
  onClose: () => void;
}

const TEXT_FIELDS: { field: CreateJobField; label: string }[] = [
  { field: 'title', label: 'Title' },
  { field: 'description', label: 'Description' },
  { field: 'street', label: 'Street' },
  { field: 'city', label: 'City' },
  { field: 'state', label: 'State' },
  { field: 'zipCode', label: 'ZIP code' },
];

const NUMBER_FIELDS: { field: CreateJobField; label: string }[] = [
  { field: 'latitude', label: 'Latitude' },
  { field: 'longitude', label: 'Longitude' },
];

export function CreateJobModal({
  isOpen,
  customers,
  values,
  errors,
  isSubmitting,
  submitError,
  onFieldChange,
  onSubmit,
  onClose,
}: CreateJobModalProps) {
  return isOpen ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-job-title"
      data-testid="create-job-modal"
    >
      <div className="max-h-full w-full max-w-lg overflow-y-auto rounded-lg bg-white p-6 shadow-xl dark:bg-neutral-900">
        <h2 id="create-job-title" className="mb-4 text-lg font-semibold">
          New job
        </h2>

        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          {TEXT_FIELDS.map(({ field, label }) => (
            <label key={field} className="flex flex-col gap-1 text-sm">
              <span>{label}</span>
              <input
                type="text"
                value={String(values[field])}
                onChange={(event) => onFieldChange(field, event.target.value)}
                aria-invalid={errors[field] !== undefined}
                className="rounded border border-neutral-300 px-2 py-1 dark:border-neutral-700 dark:bg-neutral-800"
                data-testid={`create-job-${field}`}
              />
              {errors[field] !== undefined ? (
                <span
                  className="text-xs text-red-600"
                  data-testid={`create-job-${field}-error`}
                >
                  {errors[field]}
                </span>
              ) : null}
            </label>
          ))}

          <label className="flex flex-col gap-1 text-sm">
            <span>Customer</span>
            <select
              value={values.customerId}
              onChange={(event) => onFieldChange('customerId', event.target.value)}
              aria-invalid={errors.customerId !== undefined}
              className="rounded border border-neutral-300 px-2 py-1 dark:border-neutral-700 dark:bg-neutral-800"
              data-testid="create-job-customerId"
            >
              <option value="">Select a customer…</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} · {customer.city} · {customer.email}
                </option>
              ))}
            </select>
            {errors.customerId !== undefined ? (
              <span
                className="text-xs text-red-600"
                data-testid="create-job-customerId-error"
              >
                {errors.customerId}
              </span>
            ) : null}
          </label>

          <div className="grid grid-cols-2 gap-3">
            {NUMBER_FIELDS.map(({ field, label }) => (
              <label key={field} className="flex flex-col gap-1 text-sm">
                <span>{label}</span>
                <input
                  type="number"
                  step="any"
                  value={String(values[field])}
                  onChange={(event) => onFieldChange(field, event.target.value)}
                  aria-invalid={errors[field] !== undefined}
                  className="rounded border border-neutral-300 px-2 py-1 dark:border-neutral-700 dark:bg-neutral-800"
                  data-testid={`create-job-${field}`}
                />
                {errors[field] !== undefined ? (
                  <span
                    className="text-xs text-red-600"
                    data-testid={`create-job-${field}-error`}
                  >
                    {errors[field]}
                  </span>
                ) : null}
              </label>
            ))}
          </div>

          {submitError !== null ? (
            <p
              className="rounded bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40"
              role="alert"
              data-testid="create-job-submit-error"
            >
              {submitError}
            </p>
          ) : null}

          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-neutral-300 px-3 py-1.5 text-sm dark:border-neutral-700"
              data-testid="create-job-cancel"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white disabled:opacity-50"
              data-testid="create-job-submit"
            >
              {isSubmitting ? 'Creating…' : 'Create job'}
            </button>
          </div>
        </form>
      </div>
    </div>
  ) : null;
}
