export function JobsSkeleton() {
  return (
    <div
      className="flex flex-col gap-3"
      role="status"
      aria-label="Loading jobs"
      data-testid="jobs-skeleton"
    >
      <div className="h-16 animate-pulse rounded-lg bg-neutral-200 dark:bg-neutral-800" />
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          className="h-10 animate-pulse rounded bg-neutral-100 dark:bg-neutral-900"
        />
      ))}
    </div>
  );
}
