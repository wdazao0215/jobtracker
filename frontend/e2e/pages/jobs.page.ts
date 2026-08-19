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
