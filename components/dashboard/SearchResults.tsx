/**
 * CrowdPulse Search Results Status Component
 * Displays no-data alert for unknown locations with authorized location quick shortcuts.
 */

import React from 'react';
import { AlertCircle, MapPin, X, Building, Train, Car, ArrowRight } from 'lucide-react';
import type { Place, PlaceId } from '@/lib/types/api';

interface SearchResultsProps {
  unauthorizedQuery: string | null;
  places: Place[];
  onSelectPlace: (id: PlaceId) => void;
  onClearSearch: () => void;
}

export function SearchResults({
  unauthorizedQuery,
  places,
  onSelectPlace,
  onClearSearch,
}: SearchResultsProps) {
  if (!unauthorizedQuery) return null;

  const getLocationIcon = (id: PlaceId) => {
    switch (id) {
      case 'somnath-temple':
        return Building;
      case 'railway-station':
        return Train;
      case 'parking-zone':
        return Car;
      default:
        return MapPin;
    }
  };

  return (
    <div
      role="alert"
      aria-live="polite"
      className="flex flex-col gap-4 rounded-2xl border border-amber-300 bg-amber-50/90 p-4 shadow-sm dark:border-amber-900/60 dark:bg-amber-950/30 sm:p-5"
    >
      {/* Top Message */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-amber-950 dark:text-amber-100">
              No Authorized Telemetry for &ldquo;{unauthorizedQuery}&rdquo;
            </h3>
            <p className="mt-1 text-xs text-amber-900/90 dark:text-amber-300 leading-relaxed max-w-2xl">
              CrowdPulse does not currently have an authorized crowd-data source configured for this place.
              To ensure mathematical rigor and prevent hallucinated metrics, only certified demo venues are displayed.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClearSearch}
          aria-label="Dismiss search notification"
          className="rounded-lg p-1.5 text-amber-700 transition hover:bg-amber-200/60 dark:text-amber-400 dark:hover:bg-amber-900/40"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Available Authorized Places Shortcuts */}
      <div className="border-t border-amber-200/80 pt-3 dark:border-amber-900/60">
        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900/80 dark:text-amber-400">
          Select an Authorized Monitored Venue:
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {places.map((place) => {
            const IconComponent = getLocationIcon(place.id);
            return (
              <button
                key={place.id}
                type="button"
                onClick={() => {
                  onSelectPlace(place.id);
                  onClearSearch();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/80 bg-white px-3 py-1.5 text-xs font-bold text-zinc-900 shadow-sm transition hover:bg-amber-100/60 hover:border-amber-400 dark:border-amber-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <IconComponent className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                <span>{place.name}</span>
                <ArrowRight className="h-3 w-3 text-zinc-400" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

