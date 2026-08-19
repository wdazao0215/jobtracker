import { expect, test } from '@playwright/test';
import { JobsPage, type NewJobData } from './pages/jobs.page';

function buildJobData(title: string): NewJobData {
  return {
    title,
    description: 'Replace damaged shingles on the north slope',
    street: '742 Evergreen Terrace',
    city: 'Austin',
    state: 'TX',
    zipCode: '78701',
    latitude: '30.26',
    longitude: '-97.74',
    customerId: '00000000-0000-0000-0000-0000000000dd',
  };
}

test.describe('jobs page', () => {
  test('walks a job through its whole lifecycle', async ({ page }) => {
    const title = `E2E lifecycle ${Date.now()}`;
    const jobsPage = new JobsPage(page);

    await jobsPage.goto();

    await test.step('creates a job through the modal', async () => {
      await jobsPage.createJob(buildJobData(title));
      await page.reload();
      await expect(jobsPage.rowByTitle(title)).toBeVisible();
      expect(await jobsPage.statusOf(title)).toBe('Draft');
    });

    await test.step('filters by status', async () => {
      await jobsPage.filterByStatus('Completed');
      await expect(jobsPage.rowByTitle(title)).toBeHidden();

      await jobsPage.filterByStatus('Draft');
      await expect(jobsPage.rowByTitle(title)).toBeVisible();

      await jobsPage.clearFilters();
    });

    await test.step('schedules the job with a crew member', async () => {
      await jobsPage.scheduleJob(title);
      await expect(
        jobsPage.rowByTitle(title).getByTestId('jobs-row-status'),
      ).toHaveText('Scheduled');
    });

    await test.step('starts the job', async () => {
      await jobsPage.startJob(title);
      await expect(
        jobsPage.rowByTitle(title).getByTestId('jobs-row-status'),
      ).toHaveText('InProgress');
    });

    await test.step('completes the job', async () => {
      await jobsPage.completeJob(title);
      await expect(
        jobsPage.rowByTitle(title).getByTestId('jobs-row-status'),
      ).toHaveText('Completed');
    });

    await test.step('persists the final state after reloading', async () => {
      await jobsPage.reload();
      expect(await jobsPage.statusOf(title)).toBe('Completed');
      await expect(
        jobsPage.rowByTitle(title).getByRole('button', { name: 'Complete' }),
      ).toBeHidden();
    });
  });

  test('cancels a job with a reason', async ({ page }) => {
    const title = `E2E cancel ${Date.now()}`;
    const jobsPage = new JobsPage(page);

    await jobsPage.goto();
    await jobsPage.createJob(buildJobData(title));
    await page.reload();
    await jobsPage.search(title);

    await jobsPage.cancelJob(title, 'Customer postponed the work');

    await expect(
      jobsPage.rowByTitle(title).getByTestId('jobs-row-status'),
    ).toHaveText('Cancelled');

    await jobsPage.reload();
    await jobsPage.search(title);
    expect(await jobsPage.statusOf(title)).toBe('Cancelled');
  });

  test('requires a reason before cancelling', async ({ page }) => {
    const title = `E2E cancel guard ${Date.now()}`;
    const jobsPage = new JobsPage(page);

    await jobsPage.goto();
    await jobsPage.createJob(buildJobData(title));
    await page.reload();
    await jobsPage.search(title);

    await jobsPage.rowByTitle(title).getByRole('button', { name: 'Cancel' }).click();
    await jobsPage.confirmCancelButton.click();

    await expect(page.getByTestId('cancel-job-error')).toBeVisible();
    await expect(jobsPage.cancelModal).toBeVisible();
  });

  test('validates the create form before submitting', async ({ page }) => {
    const jobsPage = new JobsPage(page);

    await jobsPage.goto();
    await jobsPage.openCreateModal();
    await jobsPage.submitButton.click();

    await expect(page.getByTestId('create-job-title-error')).toBeVisible();
    await expect(jobsPage.createModal).toBeVisible();
  });

  test('filters the list by search term', async ({ page }) => {
    const jobsPage = new JobsPage(page);

    await jobsPage.goto();
    await jobsPage.search('there-is-no-such-job-xyz');

    await expect(jobsPage.emptyState).toBeVisible();
    await expect(jobsPage.visibleCount).toHaveText('0 job(s)');
  });
});

test.describe('job details', () => {
  test('shows the cancellation reason in a tooltip', async ({ page }) => {
    const title = `E2E tooltip ${Date.now()}`;
    const reason = 'Roof access blocked by scaffolding';
    const jobsPage = new JobsPage(page);

    await jobsPage.goto();
    await jobsPage.createJob(buildJobData(title));
    await page.reload();

    await jobsPage.search(title);
    await jobsPage.cancelJob(title, reason);

    const tooltip = jobsPage.cancellationTooltip(title);

    await expect(tooltip).toBeVisible();
    await expect(jobsPage.cancellationTooltipContent(title)).toHaveText(reason);

    const content = jobsPage.cancellationTooltipContent(title);

    await expect(
      content.evaluate((element) => getComputedStyle(element).opacity),
    ).resolves.toBe('0');

    await tooltip.hover();

    await expect
      .poll(() => content.evaluate((element) => getComputedStyle(element).opacity))
      .toBe('1');

    await jobsPage.reload();
    await jobsPage.search(title);
    await expect(jobsPage.cancellationTooltipContent(title)).toHaveText(reason);
  });

  test('adds and lists photos', async ({ page }) => {
    const title = `E2E photos ${Date.now()}`;
    const jobsPage = new JobsPage(page);

    await jobsPage.goto();
    await jobsPage.createJob(buildJobData(title));
    await page.reload();
    await jobsPage.search(title);

    await jobsPage.openPhotos(title);
    await expect(page.getByTestId('job-photos-empty')).toBeVisible();

    await jobsPage.addPhoto(
      'https://picsum.photos/seed/e2e/400/300',
      'North slope before repair',
    );

    await expect(page.getByTestId('job-photo-item')).toHaveCount(1);
    await expect(page.getByTestId('job-photos-list')).toContainText(
      'North slope before repair',
    );

    await page.getByTestId('job-photos-close').click();
    await jobsPage.reload();
    await jobsPage.search(title);

    await expect(
      jobsPage.rowByTitle(title).getByRole('button', { name: /photo/i }),
    ).toHaveText('1 photo(s)');
  });

  test('rejects a photo without url', async ({ page }) => {
    const title = `E2E photo guard ${Date.now()}`;
    const jobsPage = new JobsPage(page);

    await jobsPage.goto();
    await jobsPage.createJob(buildJobData(title));
    await page.reload();
    await jobsPage.search(title);

    await jobsPage.openPhotos(title);
    await page.getByTestId('job-photo-submit').click();

    await expect(page.getByTestId('job-photo-error')).toBeVisible();
  });
});

test.describe('pagination and bulk actions', () => {
  test('changes the page size', async ({ page }) => {
    const jobsPage = new JobsPage(page);

    await jobsPage.goto();
    await expect(jobsPage.pageSizeSelect).toHaveValue('10');
    await expect(jobsPage.rows).toHaveCount(10);

    await jobsPage.setPageSize('25');
    await expect(jobsPage.pageSizeSelect).toHaveValue('25');
    await expect(jobsPage.pageIndicator).toContainText('1 /');
  });

  test('runs a bulk cancellation over selected jobs', async ({ page }) => {
    const first = `E2E bulk a ${Date.now()}`;
    const second = `E2E bulk b ${Date.now()}`;
    const jobsPage = new JobsPage(page);

    await jobsPage.goto();
    await jobsPage.createJob(buildJobData(first));
    await jobsPage.createJob(buildJobData(second));
    await page.reload();
    await jobsPage.search('E2E bulk');

    await jobsPage.selectJob(first);
    await jobsPage.selectJob(second);

    await expect(jobsPage.bulkBar).toBeVisible();
    await expect(page.getByTestId('bulk-selected-count')).toHaveText('2 selected');

    await page.getByTestId('bulk-cancel').click();
    await page.getByTestId('bulk-cancel-reason').fill('Bulk cancellation test');
    await page.getByTestId('bulk-cancel-confirm').click();

    await expect(
      jobsPage.rowByTitle(first).getByTestId('jobs-row-status'),
    ).toHaveText('Cancelled');
    await expect(
      jobsPage.rowByTitle(second).getByTestId('jobs-row-status'),
    ).toHaveText('Cancelled');
    await expect(jobsPage.bulkBar).toBeHidden();
  });
});
