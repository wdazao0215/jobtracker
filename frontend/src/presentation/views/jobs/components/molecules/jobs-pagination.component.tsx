'use client';

import {
  PAGE_SIZE_OPTIONS,
  type PageSize,
  type Pagination,
} from '../../stores/jobs.store';

interface JobsPaginationProps {
  pagination: Pagination;
  pageCount: number;
  visibleCount: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: PageSize) => void;
}

export function JobsPagination({
  pagination,
  pageCount,
  visibleCount,
  onPageChange,
  onPageSizeChange,
}: JobsPaginationProps) {
  const currentPage = Math.min(pagination.page, pageCount);
  const firstRow = visibleCount === 0 ? 0 : (currentPage - 1) * pagination.pageSize + 1;
  const lastRow = Math.min(currentPage * pagination.pageSize, visibleCount);

  return (
    <nav
      className="flex flex-wrap items-center justify-between gap-3 text-sm"
      aria-label="Pagination"
      data-testid="jobs-pagination"
    >
      <p className="text-neutral-500" data-testid="jobs-pagination-range">
        {firstRow}–{lastRow} of {visibleCount}
      </p>

      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2">
          <span className="text-neutral-500">Rows</span>
          <select
            value={pagination.pageSize}
            onChange={(event) =>
              onPageSizeChange(Number(event.target.value) as PageSize)
            }
            className="rounded border border-neutral-300 px-2 py-1 dark:border-neutral-700 dark:bg-neutral-800"
            data-testid="jobs-page-size"
          >
            {PAGE_SIZE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="rounded border border-neutral-300 px-2 py-1 disabled:opacity-40 dark:border-neutral-700"
            data-testid="jobs-page-previous"
          >
            Previous
          </button>

          <span data-testid="jobs-page-indicator">
            {currentPage} / {pageCount}
          </span>

          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= pageCount}
            className="rounded border border-neutral-300 px-2 py-1 disabled:opacity-40 dark:border-neutral-700"
            data-testid="jobs-page-next"
          >
            Next
          </button>
        </div>
      </div>
    </nav>
  );
}
