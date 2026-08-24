/**
 * CrowdPulse Crowd Forecast Chart Component
 * Responsive, accessible SVG time-series visualization rendering predicted crowd trajectory,
 * shaded confidence bounds, venue capacity threshold line, peak indicators, and screen-reader data table.
 */

'use client';

import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  AlertCircle,
  Lock,
  RefreshCw,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { ForecastPoint, ForecastRange, PlaceId } from '@/lib/types/api';
import { getRiskColorMeta } from '@/lib/heatmap-data';
import { ForecastRangeToggle } from '@/components/dashboard/ForecastRangeToggle';
import { ForecastSummary } from '@/components/dashboard/ForecastSummary';

interface CrowdForecastChartProps {
  forecast: ForecastPoint[];
  capacity: number;
  placeName: string;
  placeId: PlaceId;
  selectedRange: ForecastRange;
  onSelectRange: (range: ForecastRange) => void;
  isLoading?: boolean;
  isSuppressed?: boolean;
  suppressionReason?: string;
  errorMessage?: string | null;
  onRetry?: () => void;
}

export function CrowdForecastChart({
  forecast,
  capacity,
  placeName,
  selectedRange,
  onSelectRange,
  isLoading = false,
  isSuppressed = false,
  suppressionReason,
  errorMessage,
  onRetry,
}: CrowdForecastChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [showDataTable, setShowDataTable] = useState<boolean>(false);

  // SVG Chart Geometry Constants
  const viewBoxWidth = 800;
  const viewBoxHeight = 320;
  const paddingLeft = 65;
  const paddingRight = 35;
  const paddingTop = 35;
  const paddingBottom = 45;
  const chartWidth = viewBoxWidth - paddingLeft - paddingRight;
  const chartHeight = viewBoxHeight - paddingTop - paddingBottom;

  // Geometry calculations
  const { maxY, pointsWithCoords, confidenceAreaPath, predictedLinePath, peakPointIndex } =
    useMemo(() => {
      if (!forecast || forecast.length === 0) {
        return {
          maxY: capacity || 1000,
          pointsWithCoords: [],
          confidenceAreaPath: '',
          predictedLinePath: '',
          peakPointIndex: 0,
        };
      }

      let maxVal = capacity;
      let peakIdx = 0;
      let peakVal = 0;

      for (let i = 0; i < forecast.length; i++) {
        const pt = forecast[i];
        if (pt.upperBound > maxVal) maxVal = pt.upperBound;
        if (pt.predictedCrowdCount > peakVal) {
          peakVal = pt.predictedCrowdCount;
          peakIdx = i;
        }
      }

      // 10% headroom
      const computedMaxY = Math.ceil(maxVal * 1.1);

      const n = forecast.length;
      const pts = forecast.map((pt, i) => {
        const x = paddingLeft + (i / Math.max(1, n - 1)) * chartWidth;
        const yPred = paddingTop + chartHeight - (pt.predictedCrowdCount / computedMaxY) * chartHeight;
        const yUpper = paddingTop + chartHeight - (pt.upperBound / computedMaxY) * chartHeight;
        const yLower = paddingTop + chartHeight - (pt.lowerBound / computedMaxY) * chartHeight;
        return { ...pt, x, yPred, yUpper, yLower };
      });

      // Construct Confidence Area Path (Top line forward, bottom line backward)
      let areaD = `M ${pts[0].x} ${pts[0].yUpper}`;
      for (let i = 1; i < pts.length; i++) {
        areaD += ` L ${pts[i].x} ${pts[i].yUpper}`;
      }
      for (let i = pts.length - 1; i >= 0; i--) {
        areaD += ` L ${pts[i].x} ${pts[i].yLower}`;
      }
      areaD += ' Z';

      // Construct Predicted Line Path
      let lineD = `M ${pts[0].x} ${pts[0].yPred}`;
      for (let i = 1; i < pts.length; i++) {
        lineD += ` L ${pts[i].x} ${pts[i].yPred}`;
      }

      return {
        maxY: computedMaxY,
        pointsWithCoords: pts,
        confidenceAreaPath: areaD,
        predictedLinePath: lineD,
        peakPointIndex: peakIdx,
      };
    }, [forecast, capacity, chartWidth, chartHeight, paddingLeft, paddingTop]);

  const capacityY =
    paddingTop + chartHeight - (capacity / Math.max(1, maxY)) * chartHeight;

  // Y-axis grid ticks (4 subdivisions)
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
    const val = Math.round(maxY * ratio);
    const y = paddingTop + chartHeight - ratio * chartHeight;
    return { val, y };
  });

  const formatTickTime = (ts: string) => {
    const d = new Date(ts);
    if (selectedRange === '24h') {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleDateString([], { weekday: 'short', month: 'numeric', day: 'numeric' });
  };

  const hoveredPoint =
    hoveredIndex !== null && pointsWithCoords[hoveredIndex]
      ? pointsWithCoords[hoveredIndex]
      : null;

  return (
    <section
      aria-label="Crowd Density Predictive Forecast"
      className="flex flex-col gap-6 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 sm:p-6"
    >
      {/* Section Header with Range Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-100 pb-5 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
              Crowd Forecast: {placeName}
            </h2>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Predictive time-series model combining historical footfall, calendar multipliers, and online search signals
          </p>
        </div>

        {/* 24h vs 7d Range Toggle */}
        <ForecastRangeToggle
          selectedRange={selectedRange}
          onSelectRange={onSelectRange}
          isLoading={isLoading}
        />
      </div>

      {/* Loading Skeleton State */}
      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="flex h-[320px] w-full flex-col items-center justify-center rounded-xl bg-zinc-50 p-6 text-center animate-pulse dark:bg-zinc-800/30"
        >
          <Clock className="h-8 w-8 text-blue-500 animate-spin" />
          <p className="mt-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            Computing {selectedRange === '24h' ? '24-Hour' : '7-Day'} Forecast Projection...
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            Synthesizing historical patterns, festival calendars, and search indices
          </p>
        </div>
      ) : errorMessage ? (
        /* Error Fallback State */
        <div
          role="alert"
          className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50/50 p-6 text-center dark:border-red-900/40 dark:bg-red-950/20"
        >
          <AlertCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
          <h3 className="mt-2 text-sm font-bold text-red-950 dark:text-red-200">
            Forecast Generation Error
          </h3>
          <p className="mt-1 max-w-sm text-xs text-red-700 dark:text-red-400">
            {errorMessage}
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry Projection
            </button>
          )}
        </div>
      ) : isSuppressed ? (
        /* K-Anonymity Suppressed Privacy State */
        <div
          role="alert"
          className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-amber-200 bg-amber-50/60 p-6 text-center dark:border-amber-900/40 dark:bg-amber-950/20"
        >
          <Lock className="h-8 w-8 text-amber-600 dark:text-amber-400" />
          <h3 className="mt-2 text-sm font-bold text-amber-950 dark:text-amber-200">
            Forecast Suppressed for Privacy
          </h3>
          <p className="mt-1 max-w-md text-xs text-amber-800 dark:text-amber-300">
            {suppressionReason ||
              'Forecast predictions for this location are temporarily masked because minimum aggregate volume thresholds (< 10 persons) were not reached.'}
          </p>
        </div>
      ) : forecast.length === 0 ? (
        /* Empty State */
        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-zinc-50 p-6 text-center dark:border-zinc-800 dark:bg-zinc-900/40">
          <p className="text-xs text-zinc-500">No projection points returned for this location.</p>
        </div>
      ) : (
        /* Populated Chart Area */
        <div className="flex flex-col gap-6">
          {/* Key Summary Cards & Narrative */}
          <ForecastSummary
            forecast={forecast}
            capacity={capacity}
            placeName={placeName}
            range={selectedRange}
          />

          {/* SVG Chart Container */}
          <div className="relative w-full rounded-xl border border-zinc-100 bg-zinc-50/40 p-2 dark:border-zinc-800/80 dark:bg-zinc-950/40">
            {/* Chart Legend Top-Right */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-2 text-xs">
              <span className="font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                Crowd Projection Horizon ({selectedRange.toUpperCase()})
              </span>

              <div className="flex flex-wrap items-center gap-4 text-[11px] text-zinc-600 dark:text-zinc-400">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                  <span>Predicted Count</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-5 rounded bg-blue-200/80 dark:bg-blue-900/60" />
                  <span>Confidence Range</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-0.5 w-5 border-t border-dashed border-red-500" />
                  <span>Max Capacity ({capacity.toLocaleString()})</span>
                </div>
              </div>
            </div>

            {/* Accessible Responsive SVG Chart */}
            <div className="relative w-full overflow-hidden">
              <svg
                viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
                className="w-full h-auto select-none"
                role="img"
                aria-label={`Crowd projection chart for ${placeName} showing expected crowd count over ${selectedRange}.`}
              >
                <defs>
                  {/* Confidence Interval Area Gradient */}
                  <linearGradient id="confidenceAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.05" />
                  </linearGradient>

                  {/* Predicted Line Gradient */}
                  <linearGradient id="predictedLineGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#2563eb" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>

                {/* Horizontal Grid Lines & Y-Axis Labels */}
                {yTicks.map(({ val, y }) => (
                  <g key={val}>
                    <line
                      x1={paddingLeft}
                      y1={y}
                      x2={viewBoxWidth - paddingRight}
                      y2={y}
                      stroke="currentColor"
                      className="text-zinc-200/80 dark:text-zinc-800/80"
                      strokeDasharray="2, 2"
                      strokeWidth="1"
                    />
                    <text
                      x={paddingLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="text-[10px] fill-zinc-400 dark:fill-zinc-500 font-mono"
                    >
                      {val.toLocaleString()}
                    </text>
                  </g>
                ))}

                {/* Capacity Threshold Dashed Reference Line */}
                <line
                  x1={paddingLeft}
                  y1={capacityY}
                  x2={viewBoxWidth - paddingRight}
                  y2={capacityY}
                  stroke="#ef4444"
                  strokeWidth="1.5"
                  strokeDasharray="4, 4"
                />
                <text
                  x={viewBoxWidth - paddingRight - 4}
                  y={capacityY - 6}
                  textAnchor="end"
                  fill="#ef4444"
                  className="text-[10px] font-bold"
                >
                  Capacity Limit ({capacity.toLocaleString()})
                </text>

                {/* Confidence Interval Shaded Band */}
                <path
                  d={confidenceAreaPath}
                  fill="url(#confidenceAreaGrad)"
                  stroke="#93c5fd"
                  strokeWidth="0.5"
                  className="dark:stroke-blue-800"
                />

                {/* Primary Predicted Trajectory Line */}
                <path
                  d={predictedLinePath}
                  fill="none"
                  stroke="url(#predictedLineGrad)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Peak Highlight Circle */}
                {pointsWithCoords[peakPointIndex] && (
                  <g>
                    <circle
                      cx={pointsWithCoords[peakPointIndex].x}
                      cy={pointsWithCoords[peakPointIndex].yPred}
                      r="7"
                      fill="#ef4444"
                      fillOpacity="0.25"
                    />
                    <circle
                      cx={pointsWithCoords[peakPointIndex].x}
                      cy={pointsWithCoords[peakPointIndex].yPred}
                      r="4"
                      fill="#ef4444"
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                  </g>
                )}

                {/* X-Axis Ticks & Labels */}
                {pointsWithCoords
                  .filter((_, idx) => {
                    const step = selectedRange === '24h' ? 4 : 4;
                    return idx % step === 0 || idx === pointsWithCoords.length - 1;
                  })
                  .map((pt) => (
                    <g key={pt.timestamp}>
                      <line
                        x1={pt.x}
                        y1={paddingTop + chartHeight}
                        x2={pt.x}
                        y2={paddingTop + chartHeight + 4}
                        stroke="currentColor"
                        className="text-zinc-300 dark:text-zinc-700"
                      />
                      <text
                        x={pt.x}
                        y={paddingTop + chartHeight + 18}
                        textAnchor="middle"
                        className="text-[10px] fill-zinc-500 dark:fill-zinc-400 font-mono"
                      >
                        {formatTickTime(pt.timestamp)}
                      </text>
                    </g>
                  ))}

                {/* Interactive Touch/Mouse Hover Line & Circle */}
                {hoveredPoint && (
                  <g>
                    <line
                      x1={hoveredPoint.x}
                      y1={paddingTop}
                      x2={hoveredPoint.x}
                      y2={paddingTop + chartHeight}
                      stroke="#3b82f6"
                      strokeWidth="1.5"
                      strokeDasharray="3, 3"
                    />
                    <circle
                      cx={hoveredPoint.x}
                      cy={hoveredPoint.yPred}
                      r="5"
                      fill="#2563eb"
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                  </g>
                )}

                {/* Invisible Hover Rectangles */}
                {pointsWithCoords.map((pt, i) => {
                  const colWidth = chartWidth / pointsWithCoords.length;
                  return (
                    <rect
                      key={pt.timestamp}
                      x={pt.x - colWidth / 2}
                      y={paddingTop}
                      width={colWidth}
                      height={chartHeight}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredIndex(i)}
                      onTouchStart={() => setHoveredIndex(i)}
                    />
                  );
                })}
              </svg>

              {/* Floating Tooltip Card */}
              {hoveredPoint && (
                <div
                  className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-xl border border-zinc-200 bg-white/95 p-3 shadow-lg backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/95 sm:left-auto"
                  style={{
                    left: `${Math.min(85, Math.max(15, (hoveredPoint.x / viewBoxWidth) * 100))}%`,
                  }}
                >
                  <div className="flex items-center justify-between gap-3 border-b border-zinc-100 pb-1 dark:border-zinc-800">
                    <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                      {new Date(hoveredPoint.timestamp).toLocaleString([], {
                        weekday: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span
                      className={`rounded-full border px-1.5 py-0.2 text-[9px] font-bold ${
                        getRiskColorMeta(hoveredPoint.riskLevel).badgeClass
                      }`}
                    >
                      {hoveredPoint.riskLevel}
                    </span>
                  </div>
                  <div className="mt-1.5 space-y-1 text-xs">
                    <div className="font-bold text-zinc-900 dark:text-zinc-100">
                      Predicted: {hoveredPoint.predictedCrowdCount.toLocaleString()} persons
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Bounds: {hoveredPoint.lowerBound.toLocaleString()} – {hoveredPoint.upperBound.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Utilization: {((hoveredPoint.predictedCrowdCount / capacity) * 100).toFixed(1)}% of Capacity
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Non-Visual / Screen Reader Accessible Data Table */}
          <div className="border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setShowDataTable(!showDataTable)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
            >
              {showDataTable ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              <span>{showDataTable ? 'Hide' : 'View'} Accessible Forecast Data Table</span>
            </button>

            {showDataTable && (
              <div className="mt-3 overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-left text-xs text-zinc-700 dark:text-zinc-300">
                  <thead className="bg-zinc-50 text-[11px] font-bold uppercase text-zinc-500 dark:bg-zinc-800/60 dark:text-zinc-400">
                    <tr>
                      <th scope="col" className="px-4 py-2.5">Time (UTC)</th>
                      <th scope="col" className="px-4 py-2.5">Predicted Count</th>
                      <th scope="col" className="px-4 py-2.5">Lower Bound</th>
                      <th scope="col" className="px-4 py-2.5">Upper Bound</th>
                      <th scope="col" className="px-4 py-2.5">Load %</th>
                      <th scope="col" className="px-4 py-2.5">Risk Level</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 font-mono text-[11px]">
                    {forecast.map((pt) => {
                      const util = ((pt.predictedCrowdCount / capacity) * 100).toFixed(1);
                      return (
                        <tr key={pt.timestamp} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30">
                          <td className="px-4 py-2 text-zinc-900 dark:text-zinc-100">
                            {new Date(pt.timestamp).toLocaleString([], {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </td>
                          <td className="px-4 py-2 font-bold">{pt.predictedCrowdCount.toLocaleString()}</td>
                          <td className="px-4 py-2 text-zinc-500">{pt.lowerBound.toLocaleString()}</td>
                          <td className="px-4 py-2 text-zinc-500">{pt.upperBound.toLocaleString()}</td>
                          <td className="px-4 py-2">{util}%</td>
                          <td className="px-4 py-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getRiskColorMeta(pt.riskLevel).badgeClass}`}>
                              {pt.riskLevel}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

