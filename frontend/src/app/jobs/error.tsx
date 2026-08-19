'use client';

import { useEffect } from 'react';

interface JobsErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function JobsError({ error, reset }: JobsErrorProps) {
  useEffect(() => {
    console.error('Jobs route failed', error);
  }, [error]);

  return (
    <main
      className="mx-auto flex max-w-5xl flex-col items-start gap-4 p-6"
      data-testid="jobs-route-error"
    >
      <h1 className="text-2xl font-semibold">Could not load jobs</h1>

      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        {error.message !== ''
          ? error.message
          : 'The jobs service is unavailable right now.'}
      </p>

      <button
        type="button"
        onClick={reset}
        className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
        data-testid="jobs-route-error-retry"
      >
        Try again
      </button>
    </main>
  );
}
