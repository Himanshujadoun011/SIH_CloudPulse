'use client';

import React from 'react';
import { Calendar, Sun, Snowflake } from 'lucide-react';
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
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-primary-container/20 text-primary flex items-center justify-center border border-primary/20">
          <Calendar aria-hidden="true" className="h-4 w-4 text-primary" />
        </div>
        <div>
          <span className="font-label-md text-xs font-bold text-on-surface block">
            Temple Operational Schedule
          </span>
          <p className="text-[11px] text-on-surface-variant">
            Live seasonal ritual and darshan hours configuration.
          </p>
        </div>
      </div>

      <div
        role="group"
        aria-label="Temple Operational Season"
        className="inline-flex rounded-xl bg-surface-container p-1 border border-outline-variant/30 self-start sm:self-center"
      >
        {/* Summer Option */}
        <button
          type="button"
          aria-pressed={selectedSeason === 'summer'}
          disabled={isLoading}
          onClick={() => onSelectSeason('summer')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-label-md text-xs transition-all disabled:opacity-50 ${
            selectedSeason === 'summer'
              ? 'bg-surface-container-lowest text-primary font-bold shadow-xs'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Sun aria-hidden="true" className="h-3.5 w-3.5 text-amber-500" />
          <span>Summer Schedule</span>
        </button>

        {/* Winter Option */}
        <button
          type="button"
          aria-pressed={selectedSeason === 'winter'}
          disabled={isLoading}
          onClick={() => onSelectSeason('winter')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-label-md text-xs transition-all disabled:opacity-50 ${
            selectedSeason === 'winter'
              ? 'bg-surface-container-lowest text-primary font-bold shadow-xs'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Snowflake aria-hidden="true" className="h-3.5 w-3.5 text-tertiary" />
          <span>Winter Schedule</span>
        </button>
      </div>
    </div>
  );
}


