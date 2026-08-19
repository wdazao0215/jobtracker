'use client';

import type { CrewMember } from '@/core/domain/crew.types';
import type { Customer } from '@/core/domain/customer.types';
import type { Job } from '@/core/domain/job.types';
import { CreateJobModal } from '../../features/create-job';
import { FilterBar } from '../../features/filter-jobs';
import { CompleteJobModal } from '../../features/complete-job';
import { ScheduleJobModal } from '../../features/schedule-job';
import { CancelJobModal } from '../../features/cancel-job';
import { BulkActionsBar } from '../../features/bulk-actions';
import { JobPhotosModal } from '../../features/manage-photos';
import { JobsPagination } from '../molecules/jobs-pagination.component';
import { useJobsPage } from '../../hooks/use-jobs-page.hook';
import { JobsStoreProvider } from '../../stores/jobs-store-provider';
import { ErrorBoundary } from '../molecules/error-boundary.component';
import { JobsTable } from './jobs-table.component';

interface JobsClientProps {
  initialJobs: Job[];
  initialTotalCount: number;
  customers: Customer[];
  crew: CrewMember[];
}

export function JobsClient({
  initialJobs,
  initialTotalCount,
  customers,
  crew,
}: JobsClientProps) {
  return (
    <JobsStoreProvider
      initialJobs={initialJobs}
      initialTotalCount={initialTotalCount}
    >
      <JobsView customers={customers} crew={crew} />
    </JobsStoreProvider>
  );
}

function JobsView({
  customers,
  crew,
}: {
  customers: Customer[];
  crew: CrewMember[];
}) {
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

      {page.startJob.error !== null ? (
        <p
          role="alert"
          className="rounded bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40"
          data-testid="start-job-error"
        >
          {page.startJob.error}
        </p>
      ) : null}

      {page.scheduleJob.error !== null && page.scheduleJob.candidate === null ? (
        <p
          role="alert"
          className="rounded bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40"
          data-testid="schedule-job-list-error"
        >
          {page.scheduleJob.error}
        </p>
      ) : null}

      {page.cancelJob.error !== null && page.cancelJob.candidate === null ? (
        <p
          role="alert"
          className="rounded bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40"
          data-testid="cancel-job-list-error"
        >
          {page.cancelJob.error}
        </p>
      ) : null}

      <BulkActionsBar
        selectedCount={page.bulkActions.selectedCount}
        startableCount={page.bulkActions.startableJobs.length}
        completableCount={page.bulkActions.completableJobs.length}
        cancellableCount={page.bulkActions.cancellableJobs.length}
        isRunning={page.bulkActions.isRunning}
        error={page.bulkActions.error}
        cancelReason={page.bulkActions.cancelReason}
        isCancelPromptOpen={page.bulkActions.isCancelPromptOpen}
        onCancelReasonChange={page.bulkActions.setCancelReason}
        onStart={page.bulkActions.startSelected}
        onComplete={page.bulkActions.completeSelected}
        onOpenCancelPrompt={page.bulkActions.openCancelPrompt}
        onConfirmCancel={page.bulkActions.cancelSelected}
        onDismissCancelPrompt={page.bulkActions.dismissCancelPrompt}
        onClearSelection={page.bulkActions.clearSelection}
      />

      <ErrorBoundary>
        <JobsTable
          jobs={page.jobs}
          selectedJobIds={page.selectedJobIds}
          sortConfig={page.sortConfig}
          isMutating={page.isMutating}
          onToggleSelection={page.toggleSelection}
          onSort={page.sortBy}
          onSchedule={page.scheduleJob.request}
          onStart={page.startJob.start}
          onComplete={page.completeJob.request}
          onCancel={page.cancelJob.request}
          onManagePhotos={page.managePhotos.open}
        />
      </ErrorBoundary>

      <JobsPagination
        pagination={page.pagination}
        pageCount={page.pageCount}
        visibleCount={page.visibleCount}
        onPageChange={page.setPage}
        onPageSizeChange={page.setPageSize}
      />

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

      <ScheduleJobModal
        job={page.scheduleJob.candidate}
        crew={crew}
        scheduledDate={page.scheduleJob.scheduledDate}
        assigneeId={page.scheduleJob.assigneeId}
        isScheduling={page.scheduleJob.isScheduling}
        error={page.scheduleJob.error}
        onScheduledDateChange={page.scheduleJob.setScheduledDate}
        onAssigneeChange={page.scheduleJob.setAssigneeId}
        onConfirm={page.scheduleJob.confirm}
        onDismiss={page.scheduleJob.dismiss}
      />

      <CompleteJobModal
        job={page.completeJob.candidate}
        isCompleting={page.completeJob.isCompleting}
        onConfirm={page.completeJob.confirm}
        onCancel={page.completeJob.cancel}
      />

      <JobPhotosModal
        job={page.managePhotos.job}
        url={page.managePhotos.url}
        caption={page.managePhotos.caption}
        isSubmitting={page.managePhotos.isSubmitting}
        error={page.managePhotos.error}
        onUrlChange={page.managePhotos.setUrl}
        onCaptionChange={page.managePhotos.setCaption}
        onSubmit={page.managePhotos.submit}
        onClose={page.managePhotos.close}
      />

      <CancelJobModal
        job={page.cancelJob.candidate}
        reason={page.cancelJob.reason}
        isCancelling={page.cancelJob.isCancelling}
        error={page.cancelJob.error}
        onReasonChange={page.cancelJob.setReason}
        onConfirm={page.cancelJob.confirm}
        onDismiss={page.cancelJob.dismiss}
      />
    </div>
  );
}
