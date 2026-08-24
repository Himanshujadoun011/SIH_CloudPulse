/**
 * CrowdPulse Location Selector Component
 * Allows users to switch between monitored locations with live capacity indicators.
 */

import React from 'react';
import { MapPin, Building, Train, Car } from 'lucide-react';
import type { Place, PlaceId } from '@/lib/types/api';

interface LocationSelectorProps {
  places: Place[];
  selectedPlaceId: PlaceId;
  onSelectPlace: (id: PlaceId) => void;
  isLoading?: boolean;
}

export function LocationSelector({
  places,
  selectedPlaceId,
  onSelectPlace,
  isLoading = false,
}: LocationSelectorProps) {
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
    <section aria-label="Location Selection" className="w-full">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            Monitored Location
          </h2>
          <span className="text-xs text-zinc-400 dark:text-zinc-500">
            {places.length} Locations Available
          </span>
        </div>

        {/* Tab Buttons Grid */}
        <div
          role="tablist"
          aria-label="Monitored Locations"
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
        >
          {places.map((place) => {
            const isSelected = selectedPlaceId === place.id;
            const IconComponent = getLocationIcon(place.id);

            return (
              <button
                key={place.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                disabled={isLoading}
                onClick={() => onSelectPlace(place.id)}
                className={`flex items-center justify-between rounded-xl border p-3.5 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-60 ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/70 shadow-sm ring-1 ring-blue-500/30 dark:border-blue-500 dark:bg-blue-950/40'
                    : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/80 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                      isSelected
                        ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/30'
                        : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
                    }`}
                  >
                    <IconComponent className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <span
                      className={`block text-sm font-bold ${
                        isSelected
                          ? 'text-blue-950 dark:text-blue-100'
                          : 'text-zinc-900 dark:text-zinc-100'
                      }`}
                    >
                      {place.name}
                    </span>
                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Cap: {place.capacity.toLocaleString()} persons
                    </span>
                  </div>
                </div>

                {isSelected && (
                  <span className="flex h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400 animate-pulse" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

