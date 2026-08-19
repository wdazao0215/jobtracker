import Link from 'next/link';

export default function JobNotFound() {
  return (
    <main
      className="mx-auto flex max-w-5xl flex-col items-start gap-4 p-6"
      data-testid="jobs-not-found"
    >
      <h1 className="text-2xl font-semibold">Job not found</h1>

      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        The job you are looking for does not exist or belongs to another
        organization.
      </p>

      <Link
        href="/jobs"
        className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
        data-testid="jobs-not-found-back"
      >
        Back to jobs
      </Link>
    </main>
  );
}
