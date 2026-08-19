import 'server-only';

import { Suspense } from 'react';
import { DEFAULT_ORGANIZATION_ID } from '@/core/config';
import { getContainer } from '@/core/di/container';
import { JobsClient } from '@/presentation/views/jobs';
import { JobsSkeleton } from '@/presentation/views/jobs/components/molecules/jobs-skeleton.component';

export const metadata = {
  title: 'Jobs · JobTracker',
};

async function JobsListSection() {
  const container = getContainer();

  const [page, customers, crew] = await Promise.all([
    container.searchJobs.execute({ organizationId: DEFAULT_ORGANIZATION_ID }),
    container.searchCustomers.execute(DEFAULT_ORGANIZATION_ID),
    container.searchCrew.execute(DEFAULT_ORGANIZATION_ID),
  ]);

  return (
    <JobsClient
      initialJobs={page.items}
      initialTotalCount={page.totalCount}
      customers={customers}
      crew={crew}
    />
  );
}

export default function JobsPage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">Jobs</h1>

      <Suspense fallback={<JobsSkeleton />}>
        <JobsListSection />
      </Suspense>
    </main>
  );
}
