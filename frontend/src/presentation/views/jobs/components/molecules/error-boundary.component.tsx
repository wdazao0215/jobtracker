'use client';

import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: (error: Error, reset: () => void) => ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Job list crashed', error, errorInfo.componentStack);
  }

  private readonly reset = (): void => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    const { error } = this.state;
    const { children, fallback } = this.props;

    return error !== null ? (
      <div
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/40"
        data-testid="jobs-error-boundary"
      >
        {fallback !== undefined ? (
          fallback(error, this.reset)
        ) : (
          <div className="flex flex-col items-start gap-2">
            <p className="text-sm text-red-700 dark:text-red-300">
              Something went wrong while rendering the job list.
            </p>
            <button
              type="button"
              onClick={this.reset}
              className="rounded border border-red-300 px-3 py-1.5 text-sm dark:border-red-800"
              data-testid="jobs-error-boundary-retry"
            >
              Try again
            </button>
          </div>
        )}
      </div>
    ) : (
      children
    );
  }
}
