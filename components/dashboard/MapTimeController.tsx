/**
 * CrowdPulse Map Time Controller Component
 * Provides an accessible 24-hour timeline slider, IST time formatting,
 * hour step navigation, Now reset, and demo auto-playback.
 */

'use client';

import React, { useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Clock,
} from 'lucide-react';
import type { ForecastPoint, RiskLevel } from '@/lib/types/api';
import { getRiskColorMeta } from '@/lib/heatmap-data';

interface MapTimeControllerProps {
  forecast: ForecastPoint[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  isLoading?: boolean;
}

/**
 * Format ISO timestamp into local Asia/Kolkata (IST) human-readable format.
 */
export function formatToIST(isoTimestamp?: string): string {
  if (!isoTimestamp) return 'Live Telemetry';
  try {
    const date = new Date(isoTimestamp);
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      day: 'numeric',
      month: 'short',
    }).format(date);
  } catch {
    return isoTimestamp;
  }
}

export function MapTimeController({
  forecast,
  selectedIndex,
  onSelectIndex,
  isPlaying,
  onTogglePlay,
  isLoading = false,
}: MapTimeControllerProps) {
  const currentPoint = forecast[selectedIndex] || forecast[0];
  const totalPoints = forecast.length;
  const isNow = selectedIndex === 0;

  const currentRisk: RiskLevel = currentPoint?.riskLevel || 'Moderate';
  const riskMeta = getRiskColorMeta(currentRisk);

  // Stop playback when user prefers reduced motion
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches && isPlaying) {
      onTogglePlay();
    }
  }, [isPlaying, onTogglePlay]);

  if (totalPoints === 0) {
    return null;
  }

  const handlePrev = () => {
    if (selectedIndex > 0) {
      onSelectIndex(selectedIndex - 1);
    }
  };

  const handleNext = () => {
    if (selectedIndex < totalPoints - 1) {
      onSelectIndex(selectedIndex + 1);
    }
  };

  const handleNow = () => {
    onSelectIndex(0);
  };

  const formattedIST = currentPoint ? formatToIST(currentPoint.timestamp) : 'Loading...';

  return (
    <div
      className="flex flex-col gap-3 rounded-2xl border border-zinc-200/90 bg-white/95 p-4 shadow-sm backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/90"
      aria-label="24-Hour Forecast Heatmap Timeline Controller"
    >
      {/* Header Bar */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
            24-Hour Forecast Timeline
          </span>
          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
            Asia/Kolkata (IST)
          </span>
        </div>

        {/* Current Time Badge & Risk Tier */}
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-bold text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            aria-live="polite"
          >
            <span>{isNow ? '🔴 Live / Now' : formattedIST}</span>
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold ${riskMeta.badgeClass}`}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: riskMeta.hex }}
              aria-hidden="true"
            />
            {currentRisk} Risk
          </span>
        </div>
      </div>

      {/* Slider Control */}
      <div className="relative flex flex-col gap-1 pt-1">
        <label htmlFor="heatmap-time-slider" className="sr-only">
          24-Hour Forecast Timeline Slider (in Asia/Kolkata IST)
        </label>
        <input
          id="heatmap-time-slider"
          type="range"
          min={0}
          max={Math.max(0, totalPoints - 1)}
          value={selectedIndex}
          disabled={isLoading}
          onChange={(e) => onSelectIndex(parseInt(e.target.value, 10))}
          aria-valuemin={0}
          aria-valuemax={Math.max(0, totalPoints - 1)}
          aria-valuenow={selectedIndex}
          aria-valuetext={`Forecast time: ${formattedIST}, predicted risk: ${currentRisk}`}
          className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-zinc-200 accent-blue-600 transition hover:bg-zinc-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:bg-zinc-700 dark:accent-blue-500 dark:hover:bg-zinc-600"
        />

        {/* Timeline Tick Labels */}
        <div className="flex justify-between text-[10px] font-medium text-zinc-400 dark:text-zinc-500">
          <span>Now ({formatToIST(forecast[0]?.timestamp)})</span>
          <span>+12 Hours</span>
          <span>+24 Hours ({formatToIST(forecast[totalPoints - 1]?.timestamp)})</span>
        </div>
      </div>

      {/* Action Buttons Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-2.5 dark:border-zinc-800">
        <div className="flex items-center gap-1.5">
          {/* Play / Pause */}
          <button
            type="button"
            onClick={onTogglePlay}
            disabled={isLoading}
            aria-label={isPlaying ? 'Pause 24-hour timeline demo playback' : 'Play 24-hour timeline demo playback'}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              isPlaying
                ? 'bg-amber-600 text-white hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600'
                : 'bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Play 24h Demo</span>
              </>
            )}
          </button>

          {/* Previous Hour */}
          <button
            type="button"
            onClick={handlePrev}
            disabled={isLoading || selectedIndex === 0}
            aria-label="Previous Hour in forecast timeline"
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>-1h</span>
          </button>

          {/* Next Hour */}
          <button
            type="button"
            onClick={handleNext}
            disabled={isLoading || selectedIndex >= totalPoints - 1}
            aria-label="Next Hour in forecast timeline"
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
          >
            <span>+1h</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Reset to Now */}
        <button
          type="button"
          onClick={handleNow}
          disabled={isLoading || isNow}
          aria-label="Reset heatmap timeline to Live Current Hour"
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset to Now</span>
        </button>
      </div>
    </div>
  );
}
