'use client';

import { useId } from 'react';

interface InfoTooltipProps {
  label: string;
  content: string;
  testId?: string;
}

export function InfoTooltip({ label, content, testId }: InfoTooltipProps) {
  const tooltipId = useId();

  return (
    <span className="group relative inline-flex items-center">
      <span
        tabIndex={0}
        role="button"
        aria-label={label}
        aria-describedby={tooltipId}
        title={content}
        className="cursor-help select-none rounded-full text-neutral-400 outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        data-testid={testId}
      >
        ⓘ
      </span>

      <span
        id={tooltipId}
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1 w-max max-w-xs -translate-x-1/2 rounded bg-neutral-900 px-2 py-1 text-xs text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 dark:bg-neutral-700"
        data-testid={testId === undefined ? undefined : `${testId}-content`}
      >
        {content}
      </span>
    </span>
  );
}
