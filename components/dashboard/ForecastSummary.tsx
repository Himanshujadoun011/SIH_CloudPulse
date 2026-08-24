/**
 * CrowdPulse Forecast Summary Component
 * Computes and renders key forecast statistics (peak congestion window, optimal visiting window,
 * average load, and accessible text analysis).
 */

import React from 'react';
import { Flame, CheckCircle, TrendingUp, Sparkles } from 'lucide-react';
import type { ForecastPoint, ForecastRange } from '@/lib/types/api';
import { getRiskColorMeta } from '@/lib/heatmap-data';

interface ForecastSummaryProps {
  forecast: ForecastPoint[];
  capacity: number;
  placeName: string;
  range: ForecastRange;
}

export function ForecastSummary({
  forecast,
  capacity,
  placeName,
  range,
}: ForecastSummaryProps) {
  if (!forecast || forecast.length === 0) return null;

  // Compute Peak
  let peakPoint = forecast[0];
  let minPoint = forecast[0];
  let totalCount = 0;

  for (const pt of forecast) {
    if (pt.predictedCrowdCount > peakPoint.predictedCrowdCount) {
      peakPoint = pt;
    }
    if (pt.predictedCrowdCount < minPoint.predictedCrowdCount) {
      minPoint = pt;
    }
    totalCount += pt.predictedCrowdCount;
  }

  const avgCount = Math.round(totalCount / forecast.length);
  const avgUtilization = ((avgCount / Math.max(1, capacity)) * 100).toFixed(1);
  const peakUtilization = ((peakPoint.predictedCrowdCount / Math.max(1, capacity)) * 100).toFixed(1);

  const formatPointTime = (ts: string) => {
    const d = new Date(ts);
    if (range === '24h') {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return `${d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })} at ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  const peakMeta = getRiskColorMeta(peakPoint.riskLevel);
  const minMeta = getRiskColorMeta(minPoint.riskLevel);

  return (
    <div
      role="region"
      aria-label="Crowd Forecast Summary & Key Windows"
      className="flex flex-col gap-4"
    >
      {/* 3 Metrics Cards Grid */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        {/* Card 1: Peak Window */}
        <div className="flex flex-col justify-between rounded-xl border border-zinc-200/90 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                <Flame className="h-3.5 w-3.5 text-red-500" aria-hidden="true" />
                Predicted Peak Window
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${peakMeta.badgeClass}`}
              >
                {peakPoint.riskLevel}
              </span>
            </div>

            <div className="mt-2.5">
              <span className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50">
                {peakPoint.predictedCrowdCount.toLocaleString()} persons
              </span>
              <span className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-0.5">
                {formatPointTime(peakPoint.timestamp)} ({peakUtilization}% Capacity)
              </span>
            </div>
          </div>

          <div className="mt-3 border-t border-zinc-100 pt-2 text-[11px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            Confidence bounds: {peakPoint.lowerBound.toLocaleString()} – {peakPoint.upperBound.toLocaleString()}
          </div>
        </div>

        {/* Card 2: Recommended / Optimal Window */}
        <div className="flex flex-col justify-between rounded-xl border border-zinc-200/90 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                <CheckCircle className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                Optimal Visit Window
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${minMeta.badgeClass}`}
              >
                {minPoint.riskLevel}
              </span>
            </div>

            <div className="mt-2.5">
              <span className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50">
                {minPoint.predictedCrowdCount.toLocaleString()} persons
              </span>
              <span className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-0.5">
                {formatPointTime(minPoint.timestamp)}
              </span>
            </div>
          </div>

          <div className="mt-3 border-t border-zinc-100 pt-2 text-[11px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            Minimal queues; uncrowded access corridors
          </div>
        </div>

        {/* Card 3: Average Utilization */}
        <div className="flex flex-col justify-between rounded-xl border border-zinc-200/90 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
                Average Projected Load
              </span>
              <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                {avgUtilization}% Load
              </span>
            </div>

            <div className="mt-2.5">
              <span className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50">
                {avgCount.toLocaleString()} persons
              </span>
              <span className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-0.5">
                Venue capacity: {capacity.toLocaleString()} persons
              </span>
            </div>
          </div>

          <div className="mt-3 border-t border-zinc-100 pt-2 text-[11px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            Across {forecast.length} projection sample points
          </div>
        </div>
      </div>

      {/* Screen Reader Accessible Narrative Summary */}
      <div
        className="rounded-xl border border-blue-100 bg-blue-50/60 p-3.5 dark:border-blue-900/40 dark:bg-blue-950/20 text-xs leading-relaxed text-blue-950 dark:text-blue-200"
        aria-live="polite"
      >
        <div className="flex items-center gap-1.5 font-bold mb-1">
          <Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
          <span>Forecast Narrative for {placeName}:</span>
        </div>
        <p>
          Over the selected {range === '24h' ? '24-hour' : '7-day'} horizon, crowd levels at{' '}
          <strong className="font-semibold">{placeName}</strong> are projected to peak at{' '}
          <strong className="font-semibold">{peakPoint.predictedCrowdCount.toLocaleString()} persons</strong> ({formatPointTime(peakPoint.timestamp)}) under{' '}
          <strong className="font-semibold">{peakPoint.riskLevel} risk status</strong>. The lowest crowd density window is expected at{' '}
          <strong className="font-semibold">{formatPointTime(minPoint.timestamp)}</strong> with approximately{' '}
          <strong className="font-semibold">{minPoint.predictedCrowdCount.toLocaleString()} persons</strong>. Average venue capacity utilization is estimated at{' '}
          <strong className="font-semibold">{avgUtilization}%</strong>.
        </p>
      </div>
    </div>
  );
}

