'use client';

interface BulkActionsBarProps {
  selectedCount: number;
  startableCount: number;
  completableCount: number;
  cancellableCount: number;
  isRunning: boolean;
  error: string | null;
  cancelReason: string;
  isCancelPromptOpen: boolean;
  onCancelReasonChange: (reason: string) => void;
  onStart: () => void;
  onComplete: () => void;
  onOpenCancelPrompt: () => void;
  onConfirmCancel: () => void;
  onDismissCancelPrompt: () => void;
  onClearSelection: () => void;
}

export function BulkActionsBar({
  selectedCount,
  startableCount,
  completableCount,
  cancellableCount,
  isRunning,
  error,
  cancelReason,
  isCancelPromptOpen,
  onCancelReasonChange,
  onStart,
  onComplete,
  onOpenCancelPrompt,
  onConfirmCancel,
  onDismissCancelPrompt,
  onClearSelection,
}: BulkActionsBarProps) {
  return selectedCount > 0 ? (
    <section
      className="flex flex-col gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-900 dark:bg-blue-950/40"
      aria-label="Bulk actions"
      data-testid="bulk-actions-bar"
    >
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm font-medium" data-testid="bulk-selected-count">
          {selectedCount} selected
        </p>

        <button
          type="button"
          onClick={onStart}
          disabled={isRunning || startableCount === 0}
          className="rounded bg-amber-600 px-3 py-1.5 text-sm text-white disabled:opacity-40"
          data-testid="bulk-start"
        >
          Start ({startableCount})
        </button>

        <button
          type="button"
          onClick={onComplete}
          disabled={isRunning || completableCount === 0}
          className="rounded bg-green-600 px-3 py-1.5 text-sm text-white disabled:opacity-40"
          data-testid="bulk-complete"
        >
          Complete ({completableCount})
        </button>

        <button
          type="button"
          onClick={onOpenCancelPrompt}
          disabled={isRunning || cancellableCount === 0}
          className="rounded bg-red-600 px-3 py-1.5 text-sm text-white disabled:opacity-40"
          data-testid="bulk-cancel"
        >
          Cancel ({cancellableCount})
        </button>

        <button
          type="button"
          onClick={onClearSelection}
          disabled={isRunning}
          className="ml-auto rounded border border-neutral-300 px-3 py-1.5 text-sm disabled:opacity-40 dark:border-neutral-700"
          data-testid="bulk-clear-selection"
        >
          Clear selection
        </button>
      </div>

      {isCancelPromptOpen ? (
        <div className="flex flex-wrap items-end gap-2" data-testid="bulk-cancel-prompt">
          <label className="flex flex-1 flex-col gap-1 text-sm">
            <span>Cancellation reason</span>
            <input
              type="text"
              value={cancelReason}
              onChange={(event) => onCancelReasonChange(event.target.value)}
              className="rounded border border-neutral-300 px-2 py-1 dark:border-neutral-700 dark:bg-neutral-800"
              data-testid="bulk-cancel-reason"
            />
          </label>

          <button
            type="button"
            onClick={onConfirmCancel}
            className="rounded bg-red-600 px-3 py-1.5 text-sm text-white"
            data-testid="bulk-cancel-confirm"
          >
            Cancel jobs
          </button>

          <button
            type="button"
            onClick={onDismissCancelPrompt}
            className="rounded border border-neutral-300 px-3 py-1.5 text-sm dark:border-neutral-700"
            data-testid="bulk-cancel-dismiss"
          >
            Back
          </button>
        </div>
      ) : null}

      {error !== null ? (
        <p role="alert" className="text-sm text-red-700" data-testid="bulk-error">
          {error}
        </p>
      ) : null}
    </section>
  ) : null;
}
