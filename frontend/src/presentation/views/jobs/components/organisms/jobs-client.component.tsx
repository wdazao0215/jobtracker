'use client';

import type { Customer } from '@/core/domain/customer.types';
import type { Job } from '@/core/domain/job.types';
import { CreateJobModal } from '../../features/create-job';
import { FilterBar } from '../../features/filter-jobs';
import { CompleteJobModal } from '../../features/complete-job';
import { useJobsPage } from '../../hooks/use-jobs-page.hook';
import { JobsStoreProvider } from '../../stores/jobs-store-provider';
import { ErrorBoundary } from '../molecules/error-boundary.component';
import { JobsTable } from './jobs-table.component';

interface JobsClientProps {
  initialJobs: Job[];
  initialTotalCount: number;
  customers: Customer[];
}

export function JobsClient({
  initialJobs,
  initialTotalCount,
  customers,
}: JobsClientProps) {
  return (
    <JobsStoreProvider
      initialJobs={initialJobs}
      initialTotalCount={initialTotalCount}
    >
      <JobsView customers={customers} />
    </JobsStoreProvider>
  );
}

function JobsView({ customers }: { customers: Customer[] }) {
  const page = useJobsPage();

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center justify-between">
        <div className="flex gap-4 text-sm text-neutral-500">
          <span data-testid="jobs-stat-total">{page.stats.total} total</span>
          <span data-testid="jobs-stat-completed">
            {page.stats.completed} completed
          </span>
          <span data-testid="jobs-stat-pending">
            {page.stats.pending} pending
          </span>
        </div>

        <button
          type="button"
          onClick={page.openCreateModal}
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          data-testid="jobs-new-button"
        >
          New job
        </button>
      </header>

      <FilterBar
        searchTerm={page.filterJobs.searchTerm}
        status={page.filterJobs.status}
        visibleCount={page.filterJobs.visibleCount}
        hasActiveFilters={page.filterJobs.hasActiveFilters}
        onSearchTermChange={page.filterJobs.setSearchTerm}
        onStatusChange={page.filterJobs.setStatus}
        onClear={page.filterJobs.clear}
      >
        <FilterBar.Search />
        <FilterBar.Status />
        <FilterBar.Summary />
        <FilterBar.Clear />
      </FilterBar>

      {page.completeJob.error !== null ? (
        <p
          role="alert"
          className="rounded bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40"
          data-testid="complete-job-error"
        >
          {page.completeJob.error}
        </p>
      ) : null}

      <ErrorBoundary>
        <JobsTable
          jobs={page.jobs}
          selectedJobIds={page.selectedJobIds}
          sortConfig={page.sortConfig}
          onToggleSelection={page.toggleSelection}
          onSort={page.sortBy}
          onComplete={page.completeJob.request}
        />
      </ErrorBoundary>

      <CreateJobModal
        isOpen={page.isCreateModalOpen}
        customers={customers}
        values={page.createJob.values}
        errors={page.createJob.errors}
        isSubmitting={page.createJob.isSubmitting}
        submitError={page.createJob.submitError}
        onFieldChange={page.createJob.setField}
        onSubmit={page.createJob.submit}
        onClose={page.closeCreateModal}
      />

      <CompleteJobModal
        job={page.completeJob.candidate}
        isCompleting={page.completeJob.isCompleting}
        onConfirm={page.completeJob.confirm}
        onCancel={page.completeJob.cancel}
      />
    </div>
  );
}
