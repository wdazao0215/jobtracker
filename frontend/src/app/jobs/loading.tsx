import { JobsSkeleton } from '@/presentation/views/jobs/components/molecules/jobs-skeleton.component';

export default function JobsLoading() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
      <div className="h-8 w-32 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />
      <JobsSkeleton />
    </main>
  );
}
