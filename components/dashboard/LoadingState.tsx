/**
 * CrowdPulse Dashboard Loading State Skeleton
 */

import React from 'react';

export function LoadingState() {
  return (
    <div
      role="status"
      aria-label="Loading crowd telemetry data"
      aria-live="polite"
      className="flex flex-col gap-6 animate-pulse"
    >
      {/* KPI Cards Skeleton Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="flex h-36 flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60"
          >
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-7 w-7 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
            </div>
            <div className="space-y-2">
              <div className="h-7 w-32 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-2 w-full rounded-full bg-zinc-200 dark:bg-zinc-800" />
            </div>
            <div className="h-3 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
          </div>
        ))}
      </div>

      {/* Risk Status Card Skeleton */}
      <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-5 dark:border-zinc-800">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
            <div className="space-y-2">
              <div className="h-4 w-48 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-3 w-64 rounded bg-zinc-200 dark:bg-zinc-800" />
            </div>
          </div>
          <div className="h-8 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>

        <div className="h-16 rounded-xl bg-zinc-100 dark:bg-zinc-800/40" />

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 pt-1">
          <div className="h-28 rounded-xl border border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-800/20" />
          <div className="h-28 rounded-xl border border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-800/20" />
        </div>
      </div>
    </div>
  );
}

