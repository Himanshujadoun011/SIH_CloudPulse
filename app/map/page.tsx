'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Map,
  Layers,
  Search,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { TopAppBar } from '@/components/layout/TopAppBar';
import { CrowdDensityMap } from '@/components/dashboard/CrowdDensityMap';
import { PLACES, isValidPlaceId } from '@/lib/places';
import type { PlaceId, LiveCrowdData, ForecastPoint, CrowdForecastData } from '@/lib/types/api';

function MapPageContent() {
  const searchParams = useSearchParams();
  const rawPlaceParam = searchParams.get('placeId') || 'somnath-temple';
  const resolvedPlaceId: PlaceId = isValidPlaceId(rawPlaceParam) ? rawPlaceParam : 'somnath-temple';

  const [liveData, setLiveData] = useState<LiveCrowdData | null>(null);
  const [forecast, setForecast] = useState<ForecastPoint[]>([]);
  const [is3DMode, setIs3DMode] = useState(false);

  const place = PLACES.find((p) => p.id === resolvedPlaceId) || PLACES[0];

  useEffect(() => {
    const fetchLiveData = () => {
      fetch(`/api/crowd/live?placeId=${encodeURIComponent(resolvedPlaceId)}`, { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: LiveCrowdData | { available: false } | null) => {
          if (data && 'crowdCount' in data) setLiveData(data);
        })
        .catch(() => {});
    };

    fetchLiveData();
    const interval = setInterval(fetchLiveData, 10000);

    fetch(`/api/crowd/forecast?placeId=${encodeURIComponent(resolvedPlaceId)}&range=24h`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: CrowdForecastData | null) => {
        if (data?.forecast) setForecast(data.forecast);
      })
      .catch(() => {});

    return () => clearInterval(interval);
  }, [resolvedPlaceId]);

  return (
    <div className="bg-background text-on-background min-h-screen topo-bg flex flex-col font-body-md antialiased">
      <TopAppBar currentPlaceName={place.name} />

      <main className="flex-1 pt-20 pb-12 px-4 md:px-8 max-w-7xl mx-auto w-full flex flex-col gap-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3 pt-2">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="font-label-md text-xs bg-primary-container/20 text-primary px-3 py-1 rounded-full border border-primary/20 font-semibold flex items-center gap-1.5">
                <Map aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
                Geospatial Surface
              </span>
              <span className="font-label-md text-xs bg-surface-container text-on-surface-variant px-3 py-1 rounded-full border border-outline-variant/30">
                {place.name}
              </span>
            </div>
            <h1 className="font-display-lg text-3xl sm:text-4xl font-bold text-on-surface">
              Live Crowd Density Map
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIs3DMode((v) => !v)}
              className={`font-label-md text-xs px-4 py-2 rounded-xl transition-all border flex items-center gap-1.5 font-semibold ${
                is3DMode
                  ? 'bg-primary text-on-primary border-primary shadow-xs'
                  : 'bg-surface-container text-on-surface border-outline-variant/40 hover:bg-surface-container-high'
              }`}
            >
              <Layers aria-hidden="true" className="h-4 w-4" />
              <span>{is3DMode ? '3D Tilted View' : '2D Flat View'}</span>
            </button>

            <Link
              href="/"
              className="font-label-md text-xs bg-surface-container text-on-surface hover:bg-surface-container-high px-4 py-2 rounded-xl transition-all border border-outline-variant/40 flex items-center gap-1.5 font-semibold"
            >
              <Search aria-hidden="true" className="h-4 w-4" />
              Change Location
            </Link>
          </div>
        </div>

        {/* Map Container */}
        <div
          className={`w-full bg-surface-container-lowest rounded-3xl p-6 border border-surface-container-highest shadow-sm transition-all duration-500 ${
            is3DMode ? 'tilted-map-container' : 'flat-map-container'
          }`}
        >
          <CrowdDensityMap
            selectedPlaceId={resolvedPlaceId}
            placeName={place.name}
            riskScore={liveData?.riskScore ?? 75}
            riskLevel={liveData?.riskLevel ?? 'High'}
            crowdCount={liveData?.crowdCount ?? 5200}
            capacity={place.capacity}
            forecast={forecast}
          />
        </div>

        {/* Note */}
        <div className="flex items-center justify-between text-xs text-on-surface-variant bg-surface-container-low p-4 rounded-2xl border border-outline-variant/30">
          <span className="flex items-center gap-1.5">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 text-primary shrink-0" />
            Continuous density surface with K&ge;10 cluster aggregation.
          </span>
          <Link
            href={`/dashboard?placeId=${encodeURIComponent(resolvedPlaceId)}`}
            className="text-primary hover:text-primary-container font-semibold flex items-center gap-1"
          >
            <span>Back to Dashboard</span>
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </main>
    </div>
  );
}

export default function MapPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading Map Engine...</div>}>
      <MapPageContent />
    </Suspense>
  );
}
