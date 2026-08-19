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
      await page.reload();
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

    await jobsPage.cancelJob(title, 'Customer postponed the work');

    await expect(
      jobsPage.rowByTitle(title).getByTestId('jobs-row-status'),
    ).toHaveText('Cancelled');

    await page.reload();
    expect(await jobsPage.statusOf(title)).toBe('Cancelled');
  });

  test('requires a reason before cancelling', async ({ page }) => {
    const title = `E2E cancel guard ${Date.now()}`;
    const jobsPage = new JobsPage(page);

    await jobsPage.goto();
    await jobsPage.createJob(buildJobData(title));
    await page.reload();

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
