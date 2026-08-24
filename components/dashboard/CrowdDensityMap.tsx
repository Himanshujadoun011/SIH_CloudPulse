/**
 * CrowdPulse Interactive Crowd Density Map
 * Renders aggregate simulated crowd density circle for ONLY the searched location using Leaflet & OpenStreetMap.
 * Loaded dynamically with { ssr: false } to guarantee browser-only execution.
 */

'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import {
  MapPin,
  Users,
  AlertTriangle,
  RefreshCw,
  Layers,
  Map,
  ShieldAlert,
} from 'lucide-react';
import type { PlaceId } from '@/lib/types/api';
import {
  getCrowdZoneById,
  getRiskColorMeta,
} from '@/lib/heatmap-data';
import { HeatmapLegend } from '@/components/dashboard/HeatmapLegend';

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
        Initializing Leaflet layer and aggregate zone overlay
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
}

export function CrowdDensityMap({ selectedPlaceId }: CrowdDensityMapProps) {
  const zone = getCrowdZoneById(selectedPlaceId) || null;
  const hasError = !zone;

  const meta = zone ? getRiskColorMeta(zone.riskLevel) : null;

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
            <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Crowd Density Map: {zone?.name || 'Monitored Zone'}
            </h2>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            OpenStreetMap geospatial visualization for this searched location only
          </p>
        </div>

        <div className="flex items-center gap-2 mt-2 sm:mt-0">
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
            <Map className="h-3 w-3" />
            Searched Location View
          </span>
        </div>
      </div>

      {/* Map Container Area */}
      <div className="relative min-h-[320px] sm:min-h-[420px] h-[420px] sm:h-[480px] w-full rounded-2xl border border-zinc-200 bg-zinc-50 shadow-sm overflow-hidden dark:border-zinc-800 dark:bg-zinc-900">
        {hasError || !zone ? (
          <MapEmptyState />
        ) : (
          <DynamicLeafletMap key={zone.id} zone={zone} />
        )}
      </div>

      {/* Multi-Signal Legend */}
      <HeatmapLegend />

      {/* Non-Visual & Keyboard-Accessible Single Location Detail */}
      {zone && meta && (
        <div
          className="flex flex-col gap-3"
          aria-label="Searched Location Summary (Non-Visual Equivalent)"
        >
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Searched Location Summary (Non-Visual Equivalent)
          </h3>

          <div className="rounded-xl border border-blue-500/80 bg-blue-50/20 p-4 text-left shadow-sm dark:border-blue-500/60 dark:bg-blue-950/20">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {zone.name}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: meta.hex }}
                  aria-hidden="true"
                />
                {zone.riskLevel}
              </span>
            </div>

            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">
              {zone.description}
            </p>

            <div className="mt-3 space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" /> Live Crowd Count:
                </span>
                <span className="text-zinc-900 dark:text-zinc-100 font-bold">
                  {zone.crowdCount.toLocaleString()} / {zone.capacity.toLocaleString()} persons
                </span>
              </div>

              {/* Progress Bar */}
              <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, zone.capacityUtilizationPercent)}%`,
                    backgroundColor: meta.hex,
                  }}
                />
              </div>

              <div className="flex justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                <span>{zone.capacityUtilizationPercent}% Capacity Utilization</span>
                <span>Composite Risk Score: {zone.riskScore} / 100</span>
              </div>
            </div>

            <div className="mt-3 border-t border-zinc-200/80 pt-2.5 dark:border-zinc-800">
              <div className="flex items-start gap-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
                <span>
                  <strong>Operational Protocol:</strong> {zone.recommendedAction}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
