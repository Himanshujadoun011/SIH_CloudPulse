/**
 * CrowdPulse Forecast Range Toggle Component
 * Allows users to switch between 24-hour and 7-day crowd projection timelines.
 */

import React from 'react';
import { Clock, Calendar } from 'lucide-react';
import type { ForecastRange } from '@/lib/types/api';

interface ForecastRangeToggleProps {
  selectedRange: ForecastRange;
  onSelectRange: (range: ForecastRange) => void;
  isLoading?: boolean;
}

export function ForecastRangeToggle({
  selectedRange,
  onSelectRange,
  isLoading = false,
}: ForecastRangeToggleProps) {
  return (
    <div
      role="group"
      aria-label="Forecast Range Horizon"
      className="inline-flex rounded-xl border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900/80"
    >
      {/* 24-Hour Option */}
      <button
        type="button"
        aria-pressed={selectedRange === '24h'}
        disabled={isLoading}
        onClick={() => onSelectRange('24h')}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50 ${
          selectedRange === '24h'
            ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-50'
            : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
        }`}
      >
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Next 24 Hours</span>
      </button>

      {/* 7-Day Option */}
      <button
        type="button"
        aria-pressed={selectedRange === '7d'}
        disabled={isLoading}
        onClick={() => onSelectRange('7d')}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50 ${
          selectedRange === '7d'
            ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-50'
            : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
        }`}
      >
        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Next 7 Days</span>
      </button>
    </div>
  );
}

