'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { JobStatus } from '@/shared/lib';

interface FilterBarContextValue {
  searchTerm: string;
  status: JobStatus | null;
  visibleCount: number;
  hasActiveFilters: boolean;
  onSearchTermChange: (searchTerm: string) => void;
  onStatusChange: (status: JobStatus | null) => void;
  onClear: () => void;
}

const FilterBarContext = createContext<FilterBarContextValue | null>(null);

function useFilterBarContext(): FilterBarContextValue {
  const context = useContext(FilterBarContext);

  if (context === null) {
    throw new Error('FilterBar sections must be rendered inside <FilterBar>.');
  }

  return context;
}

interface FilterBarProps extends FilterBarContextValue {
  children: ReactNode;
}

const STATUS_OPTIONS: JobStatus[] = [
  'Draft',
  'Scheduled',
  'InProgress',
  'Completed',
  'Cancelled',
];

export function FilterBar({ children, ...value }: FilterBarProps) {
  return (
    <FilterBarContext.Provider value={value}>
      <section
        className="flex flex-wrap items-end gap-3 rounded-lg border border-neutral-200 p-3 dark:border-neutral-800"
        aria-label="Job filters"
        data-testid="job-filter-bar"
      >
        {children}
      </section>
    </FilterBarContext.Provider>
  );
}

function FilterBarSearch() {
  const { searchTerm, onSearchTermChange } = useFilterBarContext();

  return (
    <label className="flex flex-col gap-1 text-sm">
      <span>Search</span>
      <input
        type="search"
        value={searchTerm}
        placeholder="Title or description"
        onChange={(event) => onSearchTermChange(event.target.value)}
        className="rounded border border-neutral-300 px-2 py-1 dark:border-neutral-700 dark:bg-neutral-800"
        data-testid="filter-search-input"
      />
    </label>
  );
}

function FilterBarStatus() {
  const { status, onStatusChange } = useFilterBarContext();

  return (
    <label className="flex flex-col gap-1 text-sm">
      <span>Status</span>
      <select
        value={status ?? ''}
        onChange={(event) =>
          onStatusChange(
            event.target.value === '' ? null : (event.target.value as JobStatus),
          )
        }
        className="rounded border border-neutral-300 px-2 py-1 dark:border-neutral-700 dark:bg-neutral-800"
        data-testid="filter-status-select"
      >
        <option value="">All statuses</option>
        {STATUS_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function FilterBarSummary() {
  const { visibleCount } = useFilterBarContext();

  return (
    <p className="text-sm text-neutral-500" data-testid="filter-visible-count">
      {visibleCount} job(s)
    </p>
  );
}

function FilterBarClear() {
  const { hasActiveFilters, onClear } = useFilterBarContext();

  return hasActiveFilters ? (
    <button
      type="button"
      onClick={onClear}
      className="rounded border border-neutral-300 px-3 py-1.5 text-sm dark:border-neutral-700"
      data-testid="filter-clear"
    >
      Clear filters
    </button>
  ) : null;
}

FilterBar.Search = FilterBarSearch;
FilterBar.Status = FilterBarStatus;
FilterBar.Summary = FilterBarSummary;
FilterBar.Clear = FilterBarClear;
