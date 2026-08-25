/**
 * CrowdPulse Interactive Crowd Density Map
 * Renders time-aware aggregate density-grid heatmap for ONLY the searched location.
 * Modulates continuous Leaflet.heat surface according to the 24-hour crowd forecast timeline.
 */

'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  MapPin,
  Users,
  AlertTriangle,
  RefreshCw,
  Layers,
  Map,
  ShieldAlert,
  ShieldCheck,
  Activity,
  Clock,
} from 'lucide-react';
import type { PlaceId, RiskLevel, ForecastPoint } from '@/lib/types/api';
import { getAreaHeatmap } from '@/lib/area-heatmap-data';
import { getCrowdZoneById, getRiskColorMeta } from '@/lib/heatmap-data';
import { HeatmapLegend } from '@/components/dashboard/HeatmapLegend';
import { MapTimeController, formatToIST } from '@/components/dashboard/MapTimeController';

// --- Loading State Component ---
export function MapLoadingState() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[320px] sm:min-h-[420px] h-full w-full flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-100/70 p-6 text-center dark:border-zinc-800 dark:bg-zinc-900/60"
    >
      <div className="relative flex items-center justify-center">
        <div className="h-12 w-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin dark:border-blue-900 dark:border-t-blue-400" />
        <Layers className="absolute h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
      </div>
      <p className="mt-4 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
        Loading Geospatial Density Map...
      </p>
      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
        Initializing continuous Leaflet.heat surface and forecast timeline
      </p>
    </div>
  );
}

// --- Empty State Component ---
export function MapEmptyState({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="flex min-h-[320px] sm:min-h-[420px] h-full w-full flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-6 text-center dark:border-zinc-800 dark:bg-zinc-900/40">
      <MapPin className="h-10 w-10 text-zinc-400 dark:text-zinc-600" aria-hidden="true" />
      <h3 className="mt-3 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
        No Crowd Zone Found
      </h3>
      <p className="mt-1 max-w-sm text-xs text-zinc-500 dark:text-zinc-400">
        No active geospatial coordinates found for this location.
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Reload Map
        </button>
      )}
    </div>
  );
}

// --- Error State Component ---
export function MapErrorState({
  errorMessage,
  onRetry,
}: {
  errorMessage?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex min-h-[320px] sm:min-h-[420px] h-full w-full flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/60 p-6 text-center dark:border-red-900/40 dark:bg-red-950/20">
      <ShieldAlert className="h-10 w-10 text-red-600 dark:text-red-400" aria-hidden="true" />
      <h3 className="mt-3 text-sm font-semibold text-red-900 dark:text-red-200">
        Map Display Error
      </h3>
      <p className="mt-1 max-w-sm text-xs text-red-700 dark:text-red-400">
        {errorMessage || 'Failed to initialize the geospatial map engine.'}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry Map Engine
        </button>
      )}
    </div>
  );
}

// Dynamic import with SSR disabled
const DynamicLeafletMap = dynamic(
  () => import('@/components/dashboard/LeafletMap').then((mod) => mod.LeafletMap),
  {
    ssr: false,
    loading: () => <MapLoadingState />,
  }
);

// --- Main Exported CrowdDensityMap Component ---
interface CrowdDensityMapProps {
  selectedPlaceId: PlaceId;
  placeName?: string;
  riskScore?: number;
  riskLevel?: RiskLevel;
  crowdCount?: number;
  capacity?: number;
  forecast?: ForecastPoint[];
  isForecastLoading?: boolean;
  timeIndex?: number;
  onTimeIndexChange?: (index: number) => void;
  onDensityInspect?: (data: { score: number; level: RiskLevel; crowdEstimate: number } | null) => void;
}

export function CrowdDensityMap({
  selectedPlaceId,
  placeName: propPlaceName,
  riskScore: propRiskScore,
  riskLevel: propRiskLevel,
  crowdCount: propCrowdCount,
  capacity: propCapacity,
  forecast = [],
  isForecastLoading = false,
  timeIndex: externalTimeIndex,
  onTimeIndexChange,
  onDensityInspect,
}: CrowdDensityMapProps) {
  const [internalTimeIndex, setInternalTimeIndex] = useState<number>(0);
  const selectedTimeIndex = externalTimeIndex !== undefined ? externalTimeIndex : internalTimeIndex;
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const handleSetTimeIndex = React.useCallback(
    (newIdx: number) => {
      setInternalTimeIndex(newIdx);
      if (onTimeIndexChange) {
        onTimeIndexChange(newIdx);
      }
    },
    [onTimeIndexChange]
  );

  // Demo auto-playback effect
  useEffect(() => {
    if (!isPlaying || forecast.length === 0) return;

    const interval = setInterval(() => {
      const nextIdx = (selectedTimeIndex + 1) % forecast.length;
      setInternalTimeIndex(nextIdx);
      if (onTimeIndexChange) {
        onTimeIndexChange(nextIdx);
      }
    }, 1200);

    return () => clearInterval(interval);
  }, [isPlaying, forecast.length, selectedTimeIndex, onTimeIndexChange]);

  const area = getAreaHeatmap(selectedPlaceId) || null;
  const zone = getCrowdZoneById(selectedPlaceId) || null;

  const placeName = propPlaceName || zone?.name || 'Monitored Venue';
  const capacity = propCapacity !== undefined ? propCapacity : zone?.capacity || 1000;

  // Active time-specific data
  const hasForecast = forecast.length > 0;
  const activeForecastPoint = hasForecast ? forecast[selectedTimeIndex] || forecast[0] : null;

  const activeCrowdCount = activeForecastPoint
    ? activeForecastPoint.predictedCrowdCount
    : propCrowdCount !== undefined
      ? propCrowdCount
      : zone?.crowdCount || 0;

  const activeRiskLevel: RiskLevel = activeForecastPoint
    ? activeForecastPoint.riskLevel
    : propRiskLevel || zone?.riskLevel || 'Moderate';

  const activeRiskScore = activeForecastPoint
    ? Math.round((activeForecastPoint.predictedCrowdCount / Math.max(1, capacity)) * 100)
    : propRiskScore !== undefined
      ? propRiskScore
      : zone?.riskScore || 50;

  const activeTimestamp = activeForecastPoint?.timestamp;
  const capacityPercent = capacity > 0 ? Math.round((activeCrowdCount / capacity) * 100) : 0;

  const meta = getRiskColorMeta(activeRiskLevel);
  const formattedTimeIST = formatToIST(activeTimestamp);

  return (
    <section
      className="flex flex-col gap-6"
      aria-label="Geospatial Crowd Density Map for Searched Location"
    >
      {/* Map Section Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <h2 className="text-lg font-bold tracking-tight text-on-background font-headline-md">
              Crowd Density Map: {placeName}
            </h2>
          </div>
          <p className="text-xs text-on-surface-variant font-medium mt-0.5">
            Location-specific aggregate density-grid heatmap ({area?.heatPoints.length || 0} synthetic aggregate grid points)
          </p>
        </div>

        <div className="flex items-center gap-2 mt-2 sm:mt-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/25 px-3 py-1 text-xs font-bold text-primary">
            <Map className="h-3.5 w-3.5" />
            Searched Location View Only
          </span>
        </div>
      </div>

      {/* Map Container Area */}
      <div className="relative min-h-[320px] sm:min-h-[420px] h-[420px] sm:h-[480px] w-full rounded-2xl border-2 border-surface-container-highest bg-surface-container-low shadow-sm overflow-hidden">
        {!area ? (
          <MapEmptyState />
        ) : (
          <DynamicLeafletMap
            key={area.placeId}
            area={area}
            placeName={placeName}
            riskScore={activeRiskScore}
            riskLevel={activeRiskLevel}
            crowdCount={activeCrowdCount}
            capacity={capacity}
            selectedTimestamp={activeTimestamp}
            onDensityInspect={onDensityInspect}
          />
        )}
      </div>

      {/* 24-Hour Timeline Controller */}
      {hasForecast && (
        <MapTimeController
          forecast={forecast}
          selectedIndex={selectedTimeIndex}
          onSelectIndex={handleSetTimeIndex}
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          isLoading={isForecastLoading}
        />
      )}

      {/* Multi-Signal Legend (Low, Moderate, High, Critical) */}
      <HeatmapLegend />

      {/* Textual Heatmap Summary Below the Map */}
      {area && (
        <div
          className="flex flex-col gap-3 rounded-2xl border border-surface-container-highest bg-surface-container-lowest p-5 shadow-sm"
          aria-label="Heatmap Summary & Insights"
        >
          <div className="flex flex-col gap-1 border-b border-surface-container-highest pb-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
              <h3 className="text-sm font-bold text-on-surface font-headline-sm">
                Heatmap Insights Summary: {placeName}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-on-surface-variant font-medium">
                Map density for: <strong className="text-on-surface">{formattedTimeIST}</strong>
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${meta.badgeClass}`}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: meta.hex }}
                  aria-hidden="true"
                />
                {activeRiskLevel} Risk ({activeRiskScore}/100)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 pt-1">
            {/* Timeline Horizon */}
            <div className="flex flex-col rounded-xl border border-surface-container-highest bg-surface-container-low p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant">
                <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>Forecast Timeline Horizon</span>
              </div>
              <span className="mt-1 text-sm font-bold text-on-surface truncate font-headline-sm">
                {selectedTimeIndex === 0 ? 'Current Live Time' : `+${selectedTimeIndex} Hours Projection`}
              </span>
              <span className="mt-0.5 text-[11px] text-on-surface-variant font-medium">
                {formattedTimeIST} (Asia/Kolkata)
              </span>
            </div>

            {/* Projected Crowd vs Capacity */}
            <div className="flex flex-col rounded-xl border border-surface-container-highest bg-surface-container-low p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant">
                <Users className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>Projected Crowd Load</span>
              </div>
              <span className="mt-1 text-sm font-bold text-on-surface font-numeric-data">
                {activeCrowdCount.toLocaleString()} / {capacity.toLocaleString()} persons
              </span>
              <span className="mt-0.5 text-[11px] text-on-surface-variant font-medium">
                {capacityPercent}% Venue Capacity Utilization
              </span>
            </div>

            {/* Recommended Protocol */}
            <div className="flex flex-col rounded-xl border border-surface-container-highest bg-surface-container-low p-3 sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                <span>Operational Protocol</span>
              </div>
              <span className="mt-1 text-xs text-on-surface leading-snug font-medium">
                {activeRiskLevel === 'Critical'
                  ? 'Active surge diversion protocols; deploy emergency holding lanes.'
                  : activeRiskLevel === 'High'
                    ? 'Deploy auxiliary queue marshals and open secondary exit gates.'
                    : activeRiskLevel === 'Moderate'
                      ? 'Steady activity; monitor incoming train/shuttle arrival batches.'
                      : 'Uncrowded conditions; smooth visitor throughput corridors.'}
              </span>
            </div>
          </div>

          {/* Interactive Inspection Note */}
          <div className="flex items-center gap-1.5 text-xs text-on-surface-variant pt-1 font-medium">
            <Activity className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
            <span>Hover over the heatmap area to inspect local aggregate density estimations in real time.</span>
          </div>

          {/* Privacy Statement */}
          <div className="mt-1 rounded-xl border border-primary/20 bg-primary/5 p-3 text-[11px] text-on-surface-variant font-medium">
            <strong className="text-on-surface">Privacy & Aggregation Guarantee:</strong> Forecast-based synthetic aggregate density. No individual devices, identities, or movement trails.
          </div>
        </div>
      )}
    </section>
  );
}
