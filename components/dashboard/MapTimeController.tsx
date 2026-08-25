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
      className="flex flex-col gap-3 rounded-2xl border border-surface-container-highest bg-surface-container-lowest p-4 shadow-sm backdrop-blur-md"
      aria-label="24-Hour Forecast Heatmap Timeline Controller"
    >
      {/* Header Bar */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
          <span className="text-xs font-bold uppercase tracking-wider text-on-surface font-headline-sm">
            24-Hour Forecast Timeline
          </span>
          <span className="rounded-full bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-[10px] font-bold text-primary">
            Asia/Kolkata (IST)
          </span>
        </div>

        {/* Current Time Badge & Risk Tier */}
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-1.5 rounded-lg border border-surface-container-highest bg-surface-container-low px-2.5 py-1 text-xs font-bold text-on-surface"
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
          className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-surface-container-highest accent-primary transition hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        />

        {/* Timeline Tick Labels */}
        <div className="flex justify-between text-[10px] font-medium text-on-surface-variant">
          <span>Now ({formatToIST(forecast[0]?.timestamp)})</span>
          <span>+12 Hours</span>
          <span>+24 Hours ({formatToIST(forecast[totalPoints - 1]?.timestamp)})</span>
        </div>
      </div>

      {/* Action Buttons Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-surface-container-highest pt-2.5">
        <div className="flex items-center gap-1.5">
          {/* Play / Pause */}
          <button
            type="button"
            onClick={onTogglePlay}
            disabled={isLoading}
            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold shadow-xs transition-all ${
              isPlaying
                ? 'bg-amber-500 text-white hover:bg-amber-600'
                : 'bg-primary text-on-primary hover:bg-primary-container'
            }`}
            aria-label={isPlaying ? 'Pause 24-hour simulation' : 'Play 24-hour simulation'}
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Auto Play</span>
              </>
            )}
          </button>

          {/* Reset to Now */}
          <button
            type="button"
            onClick={handleNow}
            disabled={isNow || isLoading}
            className="inline-flex items-center gap-1 rounded-lg border border-surface-container-highest bg-surface-container-low px-2.5 py-1.5 text-xs font-bold text-on-surface hover:bg-surface-container disabled:opacity-40"
            aria-label="Reset timeline to live / current time"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Live / Now</span>
          </button>
        </div>

        {/* Step Navigation */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrev}
            disabled={selectedIndex === 0 || isLoading}
            className="inline-flex items-center gap-0.5 rounded-lg border border-surface-container-highest bg-surface-container-low p-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container disabled:opacity-40"
            aria-label="Step back 1 hour"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline pr-1">-1h</span>
          </button>

          <span className="px-2 text-[11px] font-bold text-on-surface-variant font-mono">
            {selectedIndex + 1} / {totalPoints}
          </span>

          <button
            type="button"
            onClick={handleNext}
            disabled={selectedIndex === totalPoints - 1 || isLoading}
            className="inline-flex items-center gap-0.5 rounded-lg border border-surface-container-highest bg-surface-container-low p-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container disabled:opacity-40"
            aria-label="Step forward 1 hour"
          >
            <span className="hidden sm:inline pl-1">+1h</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
