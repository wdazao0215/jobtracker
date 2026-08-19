'use client';

import Image from 'next/image';
import type { Job } from '@/core/domain/job.types';

interface JobPhotosModalProps {
  job: Job | null;
  url: string;
  caption: string;
  isSubmitting: boolean;
  error: string | null;
  onUrlChange: (url: string) => void;
  onCaptionChange: (caption: string) => void;
  onSubmit: () => void;
  onClose: () => void;
}

export function JobPhotosModal({
  job,
  url,
  caption,
  isSubmitting,
  error,
  onUrlChange,
  onCaptionChange,
  onSubmit,
  onClose,
}: JobPhotosModalProps) {
  return job !== null ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-photos-title"
      data-testid="job-photos-modal"
    >
      <div className="max-h-full w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl dark:bg-neutral-900">
        <h2 id="job-photos-title" className="mb-4 text-lg font-semibold">
          Photos · {job.title}
        </h2>

        {job.photos.length === 0 ? (
          <p
            className="mb-4 rounded border border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-500 dark:border-neutral-700"
            data-testid="job-photos-empty"
          >
            No photos yet.
          </p>
        ) : (
          <ul
            className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3"
            data-testid="job-photos-list"
          >
            {job.photos.map((photo) => (
              <li
                key={photo.id}
                className="overflow-hidden rounded border border-neutral-200 dark:border-neutral-800"
                data-testid="job-photo-item"
              >
                <div className="relative h-28 w-full bg-neutral-100 dark:bg-neutral-800">
                  <Image
                    src={photo.url}
                    alt={photo.caption ?? `Photo of ${job.title}`}
                    fill
                    unoptimized
                    className="object-cover"
                    sizes="(max-width: 640px) 50vw, 200px"
                  />
                </div>
                <p className="p-2 text-xs text-neutral-600 dark:text-neutral-400">
                  {photo.caption ?? 'No caption'}
                </p>
                <p className="px-2 pb-2 text-xs text-neutral-400">
                  {new Date(photo.capturedAt).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        )}

        <form
          className="flex flex-col gap-3 border-t border-neutral-200 pt-4 dark:border-neutral-800"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <label className="flex flex-col gap-1 text-sm">
            <span>Photo URL</span>
            <input
              type="url"
              value={url}
              onChange={(event) => onUrlChange(event.target.value)}
              placeholder="https://…"
              className="rounded border border-neutral-300 px-2 py-1 dark:border-neutral-700 dark:bg-neutral-800"
              data-testid="job-photo-url"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm">
            <span>Caption</span>
            <input
              type="text"
              value={caption}
              onChange={(event) => onCaptionChange(event.target.value)}
              className="rounded border border-neutral-300 px-2 py-1 dark:border-neutral-700 dark:bg-neutral-800"
              data-testid="job-photo-caption"
            />
          </label>

          {error !== null ? (
            <p role="alert" className="text-sm text-red-600" data-testid="job-photo-error">
              {error}
            </p>
          ) : null}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-neutral-300 px-3 py-1.5 text-sm dark:border-neutral-700"
              data-testid="job-photos-close"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white disabled:opacity-50"
              data-testid="job-photo-submit"
            >
              {isSubmitting ? 'Adding…' : 'Add photo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  ) : null;
}
