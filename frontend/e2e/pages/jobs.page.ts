import { expect, type Locator, type Page } from '@playwright/test';

export interface NewJobData {
  title: string;
  description: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  latitude: string;
  longitude: string;
  customerId: string;
}

export class JobsPage {
  readonly newJobButton: Locator;
  readonly createModal: Locator;
  readonly submitButton: Locator;
  readonly table: Locator;
  readonly rows: Locator;
  readonly emptyState: Locator;
  readonly searchInput: Locator;
  readonly statusSelect: Locator;
  readonly clearFiltersButton: Locator;
  readonly visibleCount: Locator;
  readonly completeModal: Locator;
  readonly confirmCompleteButton: Locator;
  readonly scheduleModal: Locator;
  readonly scheduleDateInput: Locator;
  readonly scheduleAssigneeSelect: Locator;
  readonly confirmScheduleButton: Locator;
  readonly cancelModal: Locator;
  readonly cancelReasonInput: Locator;
  readonly confirmCancelButton: Locator;
  readonly pageSizeSelect: Locator;
  readonly pageIndicator: Locator;
  readonly nextPageButton: Locator;
  readonly previousPageButton: Locator;
  readonly bulkBar: Locator;
  readonly photosModal: Locator;

  constructor(private readonly page: Page) {
    this.newJobButton = page.getByTestId('jobs-new-button');
    this.createModal = page.getByTestId('create-job-modal');
    this.submitButton = page.getByTestId('create-job-submit');
    this.table = page.getByTestId('jobs-table');
    this.rows = page.getByTestId('jobs-table-row');
    this.emptyState = page.getByTestId('jobs-empty-state');
    this.searchInput = page.getByTestId('filter-search-input');
    this.statusSelect = page.getByTestId('filter-status-select');
    this.clearFiltersButton = page.getByTestId('filter-clear');
    this.visibleCount = page.getByTestId('filter-visible-count');
    this.completeModal = page.getByTestId('complete-job-modal');
    this.confirmCompleteButton = page.getByTestId('complete-job-confirm');
    this.scheduleModal = page.getByTestId('schedule-job-modal');
    this.scheduleDateInput = page.getByTestId('schedule-job-date');
    this.scheduleAssigneeSelect = page.getByTestId('schedule-job-assignee');
    this.confirmScheduleButton = page.getByTestId('schedule-job-confirm');
    this.cancelModal = page.getByTestId('cancel-job-modal');
    this.cancelReasonInput = page.getByTestId('cancel-job-reason');
    this.confirmCancelButton = page.getByTestId('cancel-job-confirm');
    this.pageSizeSelect = page.getByTestId('jobs-page-size');
    this.pageIndicator = page.getByTestId('jobs-page-indicator');
    this.nextPageButton = page.getByTestId('jobs-page-next');
    this.previousPageButton = page.getByTestId('jobs-page-previous');
    this.bulkBar = page.getByTestId('bulk-actions-bar');
    this.photosModal = page.getByTestId('job-photos-modal');
  }

  async setPageSize(size: '10' | '25' | '50'): Promise<void> {
    await this.pageSizeSelect.selectOption(size);
  }

  async selectJob(title: string): Promise<void> {
    await this.rowByTitle(title).getByRole('checkbox').check();
  }

  async openPhotos(title: string): Promise<void> {
    await this.rowByTitle(title).getByRole('button', { name: /photo/i }).click();
    await expect(this.photosModal).toBeVisible();
  }

  async addPhoto(url: string, caption: string): Promise<void> {
    await this.page.getByTestId('job-photo-url').fill(url);
    await this.page.getByTestId('job-photo-caption').fill(caption);
    await this.page.getByTestId('job-photo-submit').click();
  }

  cancellationTooltip(title: string): Locator {
    return this.rowByTitle(title).getByRole('button', {
      name: /cancellation reason/i,
    });
  }

  cancellationTooltipContent(title: string): Locator {
    return this.rowByTitle(title).getByRole('tooltip');
  }

  async settle(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  async reload(): Promise<void> {
    await this.settle();
    await this.page.reload();
  }

  async goto(): Promise<void> {
    await this.page.goto('/jobs');
    await expect(this.newJobButton).toBeVisible();
  }

  rowByTitle(title: string): Locator {
    return this.page
      .getByTestId('jobs-table-row')
      .filter({ has: this.page.getByTestId('jobs-row-title').filter({ hasText: title }) });
  }

  async openCreateModal(): Promise<void> {
    await this.newJobButton.click();
    await expect(this.createModal).toBeVisible();
  }

  async fillNewJob(data: NewJobData): Promise<void> {
    const { customerId, ...textFields } = data;

    for (const [field, value] of Object.entries(textFields)) {
      await this.page.getByTestId(`create-job-${field}`).fill(value);
    }

    await this.page.getByTestId('create-job-customerId').selectOption(customerId);
  }

  async firstCustomerId(): Promise<string> {
    const options = this.page.getByTestId('create-job-customerId').locator('option');

    return (await options.nth(1).getAttribute('value')) ?? '';
  }

  async submitNewJob(): Promise<void> {
    await this.submitButton.click();
    await expect(this.createModal).toBeHidden();
  }

  async createJob(data: NewJobData): Promise<void> {
    await this.openCreateModal();
    await this.fillNewJob(data);
    await this.submitNewJob();
  }

  async filterByStatus(status: string): Promise<void> {
    await this.statusSelect.selectOption(status);
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
  }

  async clearFilters(): Promise<void> {
    await this.clearFiltersButton.click();
  }

  async scheduleJob(title: string): Promise<void> {
    await this.rowByTitle(title).getByRole('button', { name: 'Schedule' }).click();
    await expect(this.scheduleModal).toBeVisible();

    const inTwoWeeks = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    await this.scheduleDateInput.fill(inTwoWeeks.toISOString().slice(0, 16));

    const firstCrewMember = await this.scheduleAssigneeSelect
      .locator('option')
      .nth(1)
      .getAttribute('value');

    await this.scheduleAssigneeSelect.selectOption(firstCrewMember ?? '');
    await this.confirmScheduleButton.click();
    await expect(this.scheduleModal).toBeHidden();
  }

  async startJob(title: string): Promise<void> {
    await this.rowByTitle(title).getByRole('button', { name: 'Start' }).click();
  }

  async cancelJob(title: string, reason: string): Promise<void> {
    await this.rowByTitle(title).getByRole('button', { name: 'Cancel' }).click();
    await expect(this.cancelModal).toBeVisible();
    await this.cancelReasonInput.fill(reason);
    await this.confirmCancelButton.click();
    await expect(this.cancelModal).toBeHidden();
  }

  async completeJob(title: string): Promise<void> {
    await this.rowByTitle(title).getByRole('button', { name: 'Complete' }).click();
    await expect(this.completeModal).toBeVisible();
    await this.confirmCompleteButton.click();
    await expect(this.completeModal).toBeHidden();
  }

  async statusOf(title: string): Promise<string> {
    return (
      (await this.rowByTitle(title).getByTestId('jobs-row-status').textContent()) ??
      ''
    );
  }
}
