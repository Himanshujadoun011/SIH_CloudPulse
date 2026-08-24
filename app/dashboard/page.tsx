/**
 * CrowdPulse Dashboard Route (/dashboard)
 * Responsive live crowd intelligence dashboard.
 * Strictly scopes data fetching and visualizations to ONLY the searched location specified in ?placeId=<id>.
 */

'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, AlertCircle, Building, Train, Car, MapPin } from 'lucide-react';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { SeasonSelector } from '@/components/dashboard/SeasonSelector';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { RiskStatusCard } from '@/components/dashboard/RiskStatusCard';
import { AlertPanel } from '@/components/dashboard/AlertPanel';
import { CrowdDensityMap } from '@/components/dashboard/CrowdDensityMap';
import { CrowdForecastChart } from '@/components/dashboard/CrowdForecastChart';
import { PrivacyNotice } from '@/components/dashboard/PrivacyNotice';
import { LoadingState } from '@/components/dashboard/LoadingState';
import { EmptyState } from '@/components/dashboard/EmptyState';
import { ErrorState } from '@/components/dashboard/ErrorState';
import { PLACES, isValidPlaceId } from '@/lib/places';
import { searchPlaces } from '@/lib/place-search';
import type {
  Place,
  PlaceId,
  Season,
  LiveCrowdData,
  SuppressedDataResponse,
  ForecastPoint,
  ForecastRange,
  CrowdForecastData,
} from '@/lib/types/api';

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [places, setPlaces] = useState<Place[]>(PLACES);

  // Read raw query params from URL
  const rawPlaceParam = searchParams.get('placeId');
  const rawSeasonParam = searchParams.get('season');
  const selectedSeason: Season = rawSeasonParam === 'winter' ? 'winter' : 'summer';

  // Resolve placeId and validate against authorized list and aliases
  let resolvedPlaceId: PlaceId | null = null;
  let isPlaceParamInvalid = false;

  if (rawPlaceParam) {
    if (isValidPlaceId(rawPlaceParam)) {
      resolvedPlaceId = rawPlaceParam;
    } else {
      const searchRes = searchPlaces(rawPlaceParam, places);
      if (searchRes.match) {
        resolvedPlaceId = searchRes.match.id;
      } else {
        isPlaceParamInvalid = true;
      }
    }
  }

  const [liveData, setLiveData] = useState<LiveCrowdData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(resolvedPlaceId));
  const [isSuppressed, setIsSuppressed] = useState<boolean>(false);
  const [suppressionReason, setSuppressionReason] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | undefined>(undefined);

  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);

  // Forecast state
  const [forecastRange, setForecastRange] = useState<ForecastRange>('24h');
  const [forecastPoints, setForecastPoints] = useState<ForecastPoint[]>([]);
  const [isForecastLoading, setIsForecastLoading] = useState<boolean>(Boolean(resolvedPlaceId));
  const [isForecastSuppressed, setIsForecastSuppressed] = useState<boolean>(false);
  const [forecastSuppressionReason, setForecastSuppressionReason] = useState<string>('');
  const [forecastErrorMessage, setForecastErrorMessage] = useState<string | null>(null);

  // 1. Fetch Places metadata
  useEffect(() => {
    let isMounted = true;
    fetch('/api/places')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data?.places && Array.isArray(data.places) && data.places.length > 0) {
          setPlaces(data.places);
        }
      })
      .catch(() => {
        // Fallback to default PLACES
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Fetch Live Crowd Telemetry (Strictly for resolvedPlaceId only)
  useEffect(() => {
    if (!resolvedPlaceId) {
      return;
    }

    let isMounted = true;
    const controller = new AbortController();

    const liveUrl =
      resolvedPlaceId === 'somnath-temple'
        ? `/api/crowd/live?placeId=${encodeURIComponent(resolvedPlaceId)}&season=${selectedSeason}`
        : `/api/crowd/live?placeId=${encodeURIComponent(resolvedPlaceId)}`;

    fetch(liveUrl, {
      signal: controller.signal,
      cache: 'no-store',
    })
      .then(async (res) => {
        if (!res.ok) {
          const errPayload = await res.json().catch(() => null);
          throw new Error(errPayload?.message || `HTTP Error ${res.status}: Failed to fetch crowd data`);
        }
        return res.json();
      })
      .then((data: LiveCrowdData | SuppressedDataResponse) => {
        if (!isMounted) return;
        if (data.available === false) {
          setIsSuppressed(true);
          setSuppressionReason(data.message);
          setLiveData(null);
          setErrorMessage(null);
        } else {
          setLiveData(data);
          setIsSuppressed(false);
          setErrorMessage(null);
          setLastUpdated(data.timestamp || new Date().toISOString());
        }
        setIsLoading(false);
      })
      .catch((err) => {
        if (!isMounted || err.name === 'AbortError') return;
        setErrorMessage(err instanceof Error ? err.message : 'An unexpected error occurred.');
        setLiveData(null);
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [resolvedPlaceId, selectedSeason, refreshTrigger]);

  // 3. Fetch Crowd Forecast (Strictly for resolvedPlaceId only)
  useEffect(() => {
    if (!resolvedPlaceId) {
      return;
    }

    let isMounted = true;
    const controller = new AbortController();

    const forecastUrl =
      resolvedPlaceId === 'somnath-temple'
        ? `/api/crowd/forecast?placeId=${encodeURIComponent(resolvedPlaceId)}&range=${forecastRange}&season=${selectedSeason}`
        : `/api/crowd/forecast?placeId=${encodeURIComponent(resolvedPlaceId)}&range=${forecastRange}`;

    fetch(forecastUrl, {
      signal: controller.signal,
      cache: 'no-store',
    })
      .then(async (res) => {
        if (!res.ok) {
          const errPayload = await res.json().catch(() => null);
          throw new Error(errPayload?.message || `HTTP Error ${res.status}: Failed to fetch forecast`);
        }
        return res.json();
      })
      .then((data: CrowdForecastData | SuppressedDataResponse) => {
        if (!isMounted) return;
        if (data.available === false) {
          setIsForecastSuppressed(true);
          setForecastSuppressionReason(data.message);
          setForecastPoints([]);
          setForecastErrorMessage(null);
        } else {
          setForecastPoints(data.forecast || []);
          setIsForecastSuppressed(false);
          setForecastErrorMessage(null);
        }
        setIsForecastLoading(false);
      })
      .catch((err) => {
        if (!isMounted || err.name === 'AbortError') return;
        setForecastErrorMessage(err instanceof Error ? err.message : 'Failed to generate forecast.');
        setForecastPoints([]);
        setIsForecastLoading(false);
      });

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [resolvedPlaceId, forecastRange, selectedSeason, refreshTrigger]);

  const handleSelectForecastRange = (range: ForecastRange) => {
    if (range !== forecastRange) {
      setIsForecastLoading(true);
      setForecastErrorMessage(null);
      setIsForecastSuppressed(false);
      setForecastRange(range);
    }
  };

  const handleSelectSeason = (newSeason: Season) => {
    if (newSeason !== selectedSeason && resolvedPlaceId === 'somnath-temple') {
      setIsLoading(true);
      setIsForecastLoading(true);
      setErrorMessage(null);
      setForecastErrorMessage(null);
      const params = new URLSearchParams(searchParams.toString());
      params.set('placeId', 'somnath-temple');
      params.set('season', newSeason);
      router.push(`/dashboard?${params.toString()}`);
    }
  };

  const handleRefresh = () => {
    if (resolvedPlaceId) {
      setIsLoading(true);
      setIsForecastLoading(true);
      setErrorMessage(null);
      setForecastErrorMessage(null);
      setIsSuppressed(false);
      setIsForecastSuppressed(false);
      setRefreshTrigger((prev) => prev + 1);
    }
  };

  const selectedPlace = resolvedPlaceId
    ? places.find((p) => p.id === resolvedPlaceId) || {
        id: resolvedPlaceId,
        name:
          resolvedPlaceId === 'somnath-temple'
            ? 'Shree Somnath Temple'
            : resolvedPlaceId === 'railway-station'
            ? 'Railway Station'
            : resolvedPlaceId === 'mathura-janmabhoomi'
            ? 'Shri Krishna Janmasthan Temple, Mathura'
            : 'Parking Zone',
        capacity:
          resolvedPlaceId === 'somnath-temple'
            ? 8000
            : resolvedPlaceId === 'railway-station'
            ? 4000
            : resolvedPlaceId === 'mathura-janmabhoomi'
            ? 10000
            : 1500,
      }
    : null;

  const renderLocationIcon = (id: PlaceId | null) => {
    switch (id) {
      case 'somnath-temple':
      case 'mathura-janmabhoomi':
        return <Building className="h-5 w-5" aria-hidden="true" />;
      case 'railway-station':
        return <Train className="h-5 w-5" aria-hidden="true" />;
      case 'parking-zone':
        return <Car className="h-5 w-5" aria-hidden="true" />;
      default:
        return <MapPin className="h-5 w-5" aria-hidden="true" />;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 antialiased dark:bg-black dark:text-zinc-100">
      {/* Header */}
      <DashboardHeader
        currentPlace={selectedPlace}
        lastUpdated={lastUpdated}
        isRefreshing={isLoading}
        onRefresh={handleRefresh}
      />

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8">
          {/* Scenario A: Missing placeId query parameter */}
          {!rawPlaceParam ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 sm:p-12">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                <Search className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-2xl">
                Please Search for a Monitored Location
              </h2>
              <p className="mt-2 max-w-md text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
                CrowdPulse renders isolated crowd intelligence exclusively for searched locations.
                Please enter a location name on the search page to load live telemetry.
              </p>
              <Link
                href="/"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-500/20 transition hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Go to Location Search</span>
              </Link>
            </div>
          ) : isPlaceParamInvalid ? (
            /* Scenario B: Invalid / Unsupported placeId query parameter */
            <div
              role="alert"
              className="flex flex-col items-center justify-center rounded-3xl border border-amber-300 bg-amber-50/80 p-8 text-center shadow-sm dark:border-amber-900/60 dark:bg-amber-950/30 sm:p-12"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300">
                <AlertCircle className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-xl font-bold tracking-tight text-amber-950 dark:text-amber-100 sm:text-2xl">
                No Authorized Telemetry for &ldquo;{rawPlaceParam}&rdquo;
              </h2>
              <p className="mt-2 max-w-lg text-xs sm:text-sm text-amber-900/90 dark:text-amber-300 leading-relaxed">
                CrowdPulse does not currently have an authorized crowd-data source configured for this place.
                To prevent hallucinated data, crowd metrics and forecasts are never fabricated.
              </p>
              <Link
                href="/"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:bg-amber-700 dark:hover:bg-amber-600"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Search an Authorized Venue</span>
              </Link>
            </div>
          ) : (
            /* Scenario C: Valid placeId provided - Render Full Dashboard for ONLY this place */
            <>
              {/* Searched Location Banner */}
              <div className="flex flex-col gap-2 rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                    {renderLocationIcon(resolvedPlaceId)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                        Searched Monitored Venue
                      </span>
                      <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-mono text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                        ID: {resolvedPlaceId}
                      </span>
                    </div>
                    <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-2xl">
                      {selectedPlace?.name}
                    </h1>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-start sm:self-center">
                  <div className="text-left sm:text-right">
                    <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 block">
                      Max Venue Capacity
                    </span>
                    <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                      {selectedPlace?.capacity.toLocaleString()} persons
                    </span>
                  </div>

                  <Link
                    href="/"
                    title="Change or search another location"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-bold text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                  >
                    <Search className="h-3 w-3" />
                    <span>Change</span>
                  </Link>
                </div>
              </div>

              {/* Operational Season Selector (Strictly visible for Shree Somnath Temple only) */}
              {resolvedPlaceId === 'somnath-temple' && (
                <SeasonSelector
                  selectedSeason={selectedSeason}
                  onSelectSeason={handleSelectSeason}
                  isLoading={isLoading || isForecastLoading}
                />
              )}

              {/* Telemetry States & KPI Grid */}
              {isLoading ? (
                <LoadingState />
              ) : errorMessage ? (
                <ErrorState errorMessage={errorMessage} onRetry={handleRefresh} />
              ) : isSuppressed ? (
                <ErrorState isSuppressed suppressionReason={suppressionReason} onRetry={handleRefresh} />
              ) : !liveData ? (
                <EmptyState onRetry={handleRefresh} />
              ) : (
                <div className="flex flex-col gap-8">
                  {/* 4 KPI Cards Grid */}
                  <section aria-label="Key Performance Indicators" className="w-full">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Live Telemetry Metrics: {selectedPlace?.name}
                      </h2>
                      <span className="text-xs text-zinc-400 dark:text-zinc-500">
                        Aggregation Window: 15 Minutes
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      {/* Card 1: Crowd Level */}
                      <KpiCard
                        title="Current Crowd Level"
                        value={liveData.riskLevel}
                        highlightText={`${liveData.capacityUtilizationPercent}%`}
                        subValue={`Occupancy ratio: ${(liveData.crowdCount / liveData.capacity).toFixed(2)} / 1.00`}
                        iconType="level"
                        riskLevel={liveData.riskLevel}
                      />

                      {/* Card 2: Count vs Capacity */}
                      <KpiCard
                        title="Live Count / Capacity"
                        value={`${liveData.crowdCount.toLocaleString()}`}
                        subValue={`Maximum venue capacity: ${liveData.capacity.toLocaleString()} persons`}
                        iconType="count"
                        riskLevel={liveData.riskLevel}
                        progressPercent={liveData.capacityUtilizationPercent}
                      />

                      {/* Card 3: Inbound Mobility */}
                      <KpiCard
                        title="Inbound Movement"
                        value={`+${liveData.inboundCount.toLocaleString()}`}
                        subValue={`Outflow velocity: ${liveData.outboundCount.toLocaleString()} exits / 15m`}
                        iconType="mobility"
                        riskLevel={liveData.riskLevel}
                      />

                      {/* Card 4: Search Demand & Signals */}
                      <KpiCard
                        title="Online Search Demand"
                        value={`${liveData.searchInterestScore} / 100`}
                        subValue={`Event surge factor: ${liveData.eventMultiplier.toFixed(2)}x baseline`}
                        iconType="search"
                        riskLevel={liveData.riskLevel}
                      />
                    </div>
                  </section>

                  {/* Risk Assessment & Actionable Guidance */}
                  {selectedPlace && (
                    <RiskStatusCard
                      riskScore={liveData.riskScore}
                      riskLevel={liveData.riskLevel}
                      capacityUtilizationPercent={liveData.capacityUtilizationPercent}
                      placeName={selectedPlace.name}
                    />
                  )}

                  {/* Rule-Based Alert & Recommendation Panel (Active on High/Critical Risk) */}
                  {selectedPlace && (
                    <AlertPanel
                      riskLevel={liveData.riskLevel}
                      placeName={selectedPlace.name}
                      capacityUtilizationPercent={liveData.capacityUtilizationPercent}
                    />
                  )}
                </div>
              )}

              {/* Predictive Crowd Forecast Chart */}
              {selectedPlace && (
                <CrowdForecastChart
                  forecast={forecastPoints}
                  capacity={selectedPlace.capacity}
                  placeName={selectedPlace.name}
                  placeId={resolvedPlaceId!}
                  selectedRange={forecastRange}
                  onSelectRange={handleSelectForecastRange}
                  isLoading={isForecastLoading}
                  isSuppressed={isForecastSuppressed}
                  suppressionReason={forecastSuppressionReason}
                  errorMessage={forecastErrorMessage}
                  onRetry={handleRefresh}
                />
              )}

              {/* Interactive Geospatial Crowd Density Map (Focused on this searched location only) */}
              <CrowdDensityMap selectedPlaceId={resolvedPlaceId!} />
            </>
          )}

          {/* Privacy Notice */}
          <PrivacyNotice />
        </div>
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <DashboardContent />
    </Suspense>
  );
}
