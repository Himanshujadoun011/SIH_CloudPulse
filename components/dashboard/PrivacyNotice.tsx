/**
 * CrowdPulse Privacy Notice Component
 * Displays transparency guarantees and data privacy commitments.
 */

import React from 'react';
import { ShieldCheck, Lock, EyeOff } from 'lucide-react';

export function PrivacyNotice() {
  return (
    <footer
      aria-label="Data Privacy & Synthetic Telemetry Notice"
      className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-100 pb-4 dark:border-zinc-800/80">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Privacy-First Architecture
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Built on mathematical k-anonymity and aggregated telemetry
            </p>
          </div>
        </div>

        <span className="self-start sm:self-auto rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
          Zero Personal Data
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
        <div className="flex items-start gap-2 rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/40">
          <Lock className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <p>
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              Aggregated & Synthetic Demo Data:
            </span>{' '}
            CrowdPulse utilizes simulated 15-minute crowd bucket counts. No individual identities,
            browser history, phone numbers, or persistent device IDs are collected, stored, or exposed.
          </p>
        </div>

        <div className="flex items-start gap-2 rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/40">
          <EyeOff className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <p>
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              No Individual GPS Traces:
            </span>{' '}
            All metrics represent aggregate venue zone boundaries. K-anonymity thresholds ensure
            counts below 10 are strictly suppressed to prevent individual re-identification.
          </p>
        </div>
      </div>
    </footer>
  );
}

