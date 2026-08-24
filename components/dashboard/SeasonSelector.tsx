/**
 * CrowdPulse Season Selector Component
 * Allows venue authorities/users to toggle between Summer and Winter operational schedules for Shree Somnath Temple.
 */

'use client';

import React from 'react';
import { Sun, Snowflake, Settings } from 'lucide-react';
import type { Season } from '@/lib/types/api';

interface SeasonSelectorProps {
  selectedSeason: Season;
  onSelectSeason: (season: Season) => void;
  isLoading?: boolean;
}

export function SeasonSelector({
  selectedSeason,
  onSelectSeason,
  isLoading = false,
}: SeasonSelectorProps) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-amber-200/70 bg-amber-50/60 p-4 dark:border-amber-900/40 dark:bg-amber-950/20 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300">
          <Settings className="h-4 w-4" aria-hidden="true" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Operational Season Mode
            </span>
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Demo operational schedule — configurable by venue authority.
          </p>
        </div>
      </div>

      <div
        role="group"
        aria-label="Temple Operational Season"
        className="inline-flex rounded-xl border border-zinc-200 bg-zinc-100/90 p-1 dark:border-zinc-800 dark:bg-zinc-900/90 self-start sm:self-center"
      >
        {/* Summer Option */}
        <button
          type="button"
          aria-pressed={selectedSeason === 'summer'}
          disabled={isLoading}
          onClick={() => onSelectSeason('summer')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50 ${
            selectedSeason === 'summer'
              ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-50'
              : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
          }`}
        >
          <Sun className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
          <span>Summer ☀️</span>
        </button>

        {/* Winter Option */}
        <button
          type="button"
          aria-pressed={selectedSeason === 'winter'}
          disabled={isLoading}
          onClick={() => onSelectSeason('winter')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50 ${
            selectedSeason === 'winter'
              ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-50'
              : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
          }`}
        >
          <Snowflake className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
          <span>Winter ❄️</span>
        </button>
      </div>
    </div>
  );
}

