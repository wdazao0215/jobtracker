import { expect, test, type APIRequestContext } from '@playwright/test';
import { JobsPage, type NewJobData } from './pages/jobs.page';

const API_BASE_URL = 'http://localhost:5080';
const ORGANIZATION_ID = '00000000-0000-0000-0000-000000000001';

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

async function findJobIdByTitle(
  request: APIRequestContext,
  title: string,
): Promise<string> {
  const response = await request.get(
    `${API_BASE_URL}/api/jobs?organizationId=${ORGANIZATION_ID}&searchTerm=${encodeURIComponent(title)}`,
  );

  expect(response.ok()).toBeTruthy();

  const body = (await response.json()) as { items: { id: string; title: string }[] };
  const match = body.items.find((job) => job.title === title);

  expect(match, `job "${title}" was not returned by the API`).toBeDefined();

  return match!.id;
}

async function moveJobToInProgress(
  request: APIRequestContext,
  jobId: string,
): Promise<void> {
  const scheduledDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const scheduled = await request.post(
    `${API_BASE_URL}/api/jobs/${jobId}/schedule`,
    {
      data: {
        scheduledDate,
        assigneeId: '00000000-0000-0000-0000-0000000000cc',
      },
    },
  );
  expect(scheduled.status()).toBe(204);

  const started = await request.post(`${API_BASE_URL}/api/jobs/${jobId}/start`);
  expect(started.status()).toBe(204);
}

test.describe('jobs page', () => {
  test('creates, filters and completes a job', async ({ page, request }) => {
    const title = `E2E roof repair ${Date.now()}`;
    const jobsPage = new JobsPage(page);

    await jobsPage.goto();

    await test.step('creates a job through the modal', async () => {
      await jobsPage.createJob(buildJobData(title));
    });

    await test.step('shows the new job in the table', async () => {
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

    const jobId = await findJobIdByTitle(request, title);

    await test.step('moves the job to InProgress through the API', async () => {
      await moveJobToInProgress(request, jobId);
      await page.reload();
      expect(await jobsPage.statusOf(title)).toBe('InProgress');
    });

    await test.step('completes the job from the table', async () => {
      await jobsPage.completeJob(title);
      await expect(
        jobsPage.rowByTitle(title).getByTestId('jobs-row-status'),
      ).toHaveText('Completed');
    });

    await test.step('keeps the job completed after reloading', async () => {
      await page.reload();
      expect(await jobsPage.statusOf(title)).toBe('Completed');
    });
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
