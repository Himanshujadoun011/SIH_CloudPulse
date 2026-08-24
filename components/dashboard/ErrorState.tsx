/**
 * CrowdPulse Dashboard Error & Suppressed State Component
 * Handles unexpected server/network failures as well as K-anonymity data suppression.
 */

import React from 'react';
import { AlertCircle, Lock, RefreshCw } from 'lucide-react';

interface ErrorStateProps {
  isSuppressed?: boolean;
  suppressionReason?: string;
  errorMessage?: string;
  onRetry?: () => void;
}

export function ErrorState({
  isSuppressed = false,
  suppressionReason,
  errorMessage,
  onRetry,
}: ErrorStateProps) {
  if (isSuppressed) {
    return (
      <div
        role="alert"
        className="flex min-h-[300px] w-full flex-col items-center justify-center rounded-2xl border border-amber-200 bg-amber-50/70 p-8 text-center dark:border-amber-900/50 dark:bg-amber-950/20"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300">
          <Lock className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-base font-bold text-amber-950 dark:text-amber-100">
          Crowd Data Suppressed for Privacy
        </h3>
        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-amber-800 dark:text-amber-300">
          {suppressionReason ||
            'Crowd data is unavailable because the minimum aggregation threshold (< 10 persons) has not been reached. To protect individual privacy, low-volume metrics are masked.'}
        </p>
        <span className="mt-3 inline-block rounded-full bg-amber-100/80 px-3 py-1 text-[11px] font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-200 border border-amber-200 dark:border-amber-800">
          K-Anonymity Privacy Guarantee Active
        </span>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-white px-4 py-2 text-xs font-semibold text-amber-900 shadow-sm transition hover:bg-amber-50 dark:border-amber-700 dark:bg-zinc-900 dark:text-amber-200 dark:hover:bg-zinc-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Check Next Bucket
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      role="alert"
      className="flex min-h-[300px] w-full flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/60 p-8 text-center dark:border-red-900/50 dark:bg-red-950/20"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-700 dark:bg-red-900/60 dark:text-red-300">
        <AlertCircle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-base font-bold text-red-950 dark:text-red-100">
        Unable to Load Telemetry
      </h3>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-red-800 dark:text-red-300">
        {errorMessage || 'A network error or unexpected server failure prevented loading live crowd metrics.'}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry Request
        </button>
      )}
    </div>
  );
}

