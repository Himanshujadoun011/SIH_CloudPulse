'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { TopAppBar } from '@/components/layout/TopAppBar';
import { SeasonSelector } from '@/components/dashboard/SeasonSelector';
import { CrowdDensityMap } from '@/components/dashboard/CrowdDensityMap';
import { LoadingState } from '@/components/dashboard/LoadingState';
import { ErrorState } from '@/components/dashboard/ErrorState';
import { EmptyState } from '@/components/dashboard/EmptyState';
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
  RiskLevel,
} from '@/lib/types/api';

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [places, setPlaces] = useState<Place[]>(PLACES);

  // Read query params
  const rawPlaceParam = searchParams.get('placeId') || 'somnath-temple';
  const rawSeasonParam = searchParams.get('season');
  const selectedSeason: Season = rawSeasonParam === 'winter' ? 'winter' : 'summer';

  // Resolve placeId
  let resolvedPlaceId: PlaceId = 'somnath-temple';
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
  const [isLoading, setIsLoading] = useState<boolean>(!isPlaceParamInvalid);
  const [isSuppressed, setIsSuppressed] = useState<boolean>(false);
  const [suppressionReason, setSuppressionReason] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Forecast state
  const [forecastRange] = useState<ForecastRange>('24h');
  const [forecastPoints, setForecastPoints] = useState<ForecastPoint[]>([]);
  const [isForecastLoading, setIsForecastLoading] = useState<boolean>(!isPlaceParamInvalid);
  const [is3DView, setIs3DView] = useState<boolean>(false);
  const [hoveredForecastIdx, setHoveredForecastIdx] = useState<number | null>(null);
  const [selectedForecastIdx, setSelectedForecastIdx] = useState<number | null>(null);
  const [mapTimeIndex, setMapTimeIndex] = useState<number>(0);
  const [mapHoverDensity, setMapHoverDensity] = useState<{
    score: number;
    level: RiskLevel;
    crowdEstimate: number;
  } | null>(null);

  // Real-Time Field Interventions & Citizen Guidance State
  const [activeIntervention, setActiveIntervention] = useState<{
    id: string;
    title: string;
    actionType: string;
    dispatchedAt: string;
    reliefFraction: number;
  } | null>(null);
  const [isDispatching, setIsDispatching] = useState<boolean>(false);
  const [actionToast, setActionToast] = useState<{ message: string; type: 'success' | 'info' | 'warn' } | null>(null);
  const [routeHighlighted, setRouteHighlighted] = useState<boolean>(false);
  const [safeReminderSet, setSafeReminderSet] = useState<boolean>(false);

  const showToast = (message: string, type: 'success' | 'info' | 'warn' = 'success') => {
    setActionToast({ message, type });
    setTimeout(() => {
      setActionToast(null);
    }, 4500);
  };

  // 1. Fetch verified places
  useEffect(() => {
    let isMounted = true;
    fetch('/api/places')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data?.places && Array.isArray(data.places) && data.places.length > 0) {
          setPlaces(data.places);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Fetch Live Crowd Telemetry & Auto-Poll in Real Time every 10s
  useEffect(() => {
    if (isPlaceParamInvalid) return;

    let isMounted = true;
    const controller = new AbortController();

    const fetchLive = () => {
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
          }
          setIsLoading(false);
        })
        .catch((err) => {
          if (!isMounted || err.name === 'AbortError') return;
          setErrorMessage(err instanceof Error ? err.message : 'An unexpected error occurred.');
          setLiveData(null);
          setIsLoading(false);
        });
    };

    fetchLive();
    const pollInterval = setInterval(fetchLive, 10000);

    return () => {
      isMounted = false;
      controller.abort();
      clearInterval(pollInterval);
    };
  }, [resolvedPlaceId, selectedSeason, isPlaceParamInvalid]);

  // 3. Fetch Forecast
  useEffect(() => {
    if (isPlaceParamInvalid) return;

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
      .then((res) => (res.ok ? res.json() : null))
      .then((data: CrowdForecastData | SuppressedDataResponse | null) => {
        if (!isMounted || !data) return;
        if ('forecast' in data && data.forecast) {
          setForecastPoints(data.forecast);
        }
        setIsForecastLoading(false);
      })
      .catch(() => {
        if (isMounted) setIsForecastLoading(false);
      });

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [resolvedPlaceId, forecastRange, selectedSeason, isPlaceParamInvalid]);

  const selectedPlace = places.find((p) => p.id === resolvedPlaceId) || {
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
  };

  const handleSelectSeason = (newSeason: Season) => {
    if (newSeason !== selectedSeason && resolvedPlaceId === 'somnath-temple') {
      setIsLoading(true);
      setIsForecastLoading(true);
      const params = new URLSearchParams(searchParams.toString());
      params.set('placeId', 'somnath-temple');
      params.set('season', newSeason);
      router.push(`/dashboard?${params.toString()}`);
    }
  };

  // Determine active point from Map Timeline / Scrubber / Forecast ribbon
  const activePointIdx =
    hoveredForecastIdx !== null
      ? hoveredForecastIdx
      : selectedForecastIdx !== null
      ? selectedForecastIdx
      : mapTimeIndex > 0
      ? mapTimeIndex
      : null;

  const activeForecastPoint =
    activePointIdx !== null && forecastPoints[activePointIdx]
      ? forecastPoints[activePointIdx]
      : null;

  const maxCapacity = selectedPlace.capacity || 8000;

  // Real-Time Situation: Map Hover Density > Timeline Point > Live Baseline
  const rawRiskScore = mapHoverDensity
    ? mapHoverDensity.score
    : activeForecastPoint
    ? Math.min(100, Math.round((activeForecastPoint.predictedCrowdCount / Math.max(1, maxCapacity)) * 100))
    : (liveData?.riskScore ?? (resolvedPlaceId === 'somnath-temple' ? 82 : 65));

  const rawCrowdCount = mapHoverDensity
    ? mapHoverDensity.crowdEstimate
    : activeForecastPoint
    ? activeForecastPoint.predictedCrowdCount
    : (liveData?.crowdCount ?? (resolvedPlaceId === 'somnath-temple' ? 6420 : 2800));

  // Apply real-time field intervention relief if active
  const relief = activeIntervention ? activeIntervention.reliefFraction : 0;
  const currentCrowdCount = Math.max(15, Math.round(rawCrowdCount * (1 - relief)));
  const currentRiskScore = Math.max(10, Math.round(rawRiskScore * (1 - relief * 1.18)));

  const currentRiskLevel: RiskLevel = currentRiskScore > 75
    ? 'Critical'
    : currentRiskScore > 50
    ? 'High'
    : currentRiskScore > 30
    ? 'Moderate'
    : 'Low';

  const capacityPercent = Math.min(100, Math.round((currentCrowdCount / maxCapacity) * 100));

  // Compute circular gauge dashoffset: circumference = 2 * PI * 40 = 251.2
  const gaugeCircumference = 251.2;
  const gaugeOffset = gaugeCircumference - (gaugeCircumference * currentRiskScore) / 100;

  // Inbound velocity dynamically adapted
  const baseInbound = liveData?.inboundCount ?? 450;
  const inboundCount = Math.round(baseInbound * (currentCrowdCount / (liveData?.crowdCount || currentCrowdCount || 1)));
  const inboundPercent = Math.round((inboundCount / (currentCrowdCount || 1)) * 100);
  const searchScore = liveData?.searchInterestScore ?? 78;

  const handleDispatchAction = (title: string, actionType: string, reliefFraction: number) => {
    setIsDispatching(true);
    setTimeout(() => {
      setIsDispatching(false);
      setActiveIntervention({
        id: Date.now().toString(),
        title,
        actionType,
        dispatchedAt: new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        reliefFraction,
      });
      showToast(`⚡ Dispatched: "${title}" • Real-time field radio ACK received`, 'success');
    }, 700);
  };

  const handleRevertAction = () => {
    setActiveIntervention(null);
    showToast('Intervention concluded: Resumed standard baseline monitoring', 'info');
  };

  if (isPlaceParamInvalid) {
    return (
      <div className="bg-background text-on-background min-h-screen flex flex-col font-body-md antialiased">
        <TopAppBar currentPlaceName={rawPlaceParam} />
        <main className="flex-1 pt-24 px-4 md:px-8 max-w-4xl mx-auto flex items-center justify-center">
          <div className="bg-surface-container-lowest p-8 rounded-3xl border border-surface-container-highest shadow-lg text-center max-w-lg">
            <span className="material-symbols-outlined text-error text-5xl mb-3">gpp_bad</span>
            <h2 className="font-headline-md text-2xl font-bold text-on-surface mb-2">
              No Authorized Telemetry
            </h2>
            <p className="text-on-surface-variant text-sm mb-6 leading-relaxed">
              CrowdPulse does not have an authorized sensor source configured for &ldquo;{rawPlaceParam}&rdquo;.
            </p>
            <Link
              href="/"
              className="bg-primary text-on-primary font-label-md px-6 py-2.5 rounded-xl hover:bg-primary-container transition-colors inline-flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">search</span>
              Search Authorized Venues
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="bg-background text-on-background min-h-screen topo-bg overflow-x-hidden font-body-md antialiased flex flex-col">
      {/* TopAppBar */}
      <TopAppBar currentPlaceName={selectedPlace.name} />

      {/* Main Content Canvas */}
      <main className="flex-grow pt-20 pb-12 px-4 md:px-8 flex flex-col gap-6 max-w-7xl mx-auto w-full">
        {/* Context Header Area */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="font-label-md text-xs bg-error-container text-on-error-container px-3 py-1 rounded-full flex items-center gap-1.5 font-semibold">
                <span className="w-2 h-2 rounded-full bg-error animate-pulse" />
                Demo Mode • Synthetic &amp; Aggregated
              </span>
              <span className="font-label-md text-xs bg-surface-container text-on-surface-variant px-3 py-1 rounded-full border border-outline-variant/30">
                Monitored Location
              </span>
            </div>
            <h1 className="font-display-lg text-3xl sm:text-4xl text-on-background font-bold tracking-tight">
              {selectedPlace.name}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-1.5 font-label-md text-xs text-primary bg-primary-container/10 hover:bg-primary-container/20 px-4 py-2 rounded-xl transition-colors border border-primary/20 hover-lift font-semibold"
            >
              <span className="material-symbols-outlined text-[18px]">search</span>
              Search another location
            </Link>
          </div>
        </div>

        {/* Operational Season Selector (Strictly visible for Shree Somnath Temple) */}
        {resolvedPlaceId === 'somnath-temple' && (
          <div className="bg-surface-container-lowest rounded-2xl p-4 border border-surface-container-highest shadow-xs">
            <SeasonSelector
              selectedSeason={selectedSeason}
              onSelectSeason={handleSelectSeason}
              isLoading={isLoading || isForecastLoading}
            />
          </div>
        )}

        {/* Loading / Error States */}
        {isLoading ? (
          <LoadingState />
        ) : errorMessage ? (
          <ErrorState errorMessage={errorMessage} onRetry={() => window.location.reload()} />
        ) : isSuppressed ? (
          <ErrorState isSuppressed suppressionReason={suppressionReason} onRetry={() => window.location.reload()} />
        ) : !liveData ? (
          <EmptyState onRetry={() => window.location.reload()} />
        ) : (
          <>
            {/* High-Impact KPI Cards (4 Columns) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* KPI 1: Current Risk */}
              <div className="bg-surface-container-lowest rounded-2xl p-5 border border-surface-container-highest shadow-sm hover-lift relative overflow-hidden flex flex-col justify-between min-h-[140px]">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-error" />
                <div className="flex justify-between items-start">
                  <span className="font-body-sm text-xs text-on-surface-variant font-medium">
                    Current Risk
                  </span>
                  <span className="material-symbols-outlined text-error text-[22px] icon-fill">
                    warning
                  </span>
                </div>
                <div>
                  <div className="font-numeric-data text-2xl font-bold text-error mb-1">
                    {currentRiskLevel}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="font-headline-sm text-xl font-bold text-on-background">
                      {currentRiskScore}
                    </span>
                    <span className="font-body-sm text-xs text-on-surface-variant">/ 100</span>
                  </div>
                </div>
              </div>

              {/* KPI 2: Crowd Count */}
              <div className="bg-surface-container-lowest rounded-2xl p-5 border border-surface-container-highest shadow-sm hover-lift relative overflow-hidden flex flex-col justify-between min-h-[140px]">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-tertiary" />
                <div className="flex justify-between items-start">
                  <span className="font-body-sm text-xs text-on-surface-variant font-medium">
                    Crowd Count
                  </span>
                  <span className="material-symbols-outlined text-tertiary text-[22px]">
                    group
                  </span>
                </div>
                <div>
                  <div className="font-numeric-data text-2xl font-bold text-on-background mb-1">
                    {currentCrowdCount.toLocaleString()}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-full h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                      <div
                        className="h-full bg-tertiary rounded-full transition-all"
                        style={{ width: `${capacityPercent}%` }}
                      />
                    </div>
                    <span className="font-body-sm text-xs text-on-surface-variant whitespace-nowrap">
                      / {maxCapacity.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* KPI 3: Inbound Velocity */}
              <div className="bg-surface-container-lowest rounded-2xl p-5 border border-surface-container-highest shadow-sm hover-lift relative overflow-hidden flex flex-col justify-between min-h-[140px]">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary" />
                <div className="flex justify-between items-start">
                  <span className="font-body-sm text-xs text-on-surface-variant font-medium">
                    Inbound Velocity
                  </span>
                  <span className="material-symbols-outlined text-primary text-[22px]">
                    trending_up
                  </span>
                </div>
                <div>
                  <div className="font-numeric-data text-2xl font-bold text-on-background mb-1">
                    +{inboundPercent}%
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-body-sm text-xs text-on-surface-variant">Past 30m</span>
                    <svg className="w-16 h-6" viewBox="0 0 64 24">
                      <path
                        d="M0 24 L10 20 L20 22 L30 15 L40 18 L50 10 L64 4"
                        fill="none"
                        stroke="#00685f"
                        strokeWidth="2"
                      />
                      <path
                        d="M0 24 L10 20 L20 22 L30 15 L40 18 L50 10 L64 4 L64 24 Z"
                        fill="rgba(0, 104, 95, 0.12)"
                        stroke="none"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              {/* KPI 4: Search Interest */}
              <div className="bg-surface-container-lowest rounded-2xl p-5 border border-surface-container-highest shadow-sm hover-lift relative overflow-hidden flex flex-col justify-between min-h-[140px]">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-secondary" />
                <div className="flex justify-between items-start">
                  <span className="font-body-sm text-xs text-on-surface-variant font-medium">
                    Search Interest
                  </span>
                  <span className="material-symbols-outlined text-secondary text-[22px]">
                    search_insights
                  </span>
                </div>
                <div>
                  <div className="font-numeric-data text-2xl font-bold text-on-background mb-1">
                    {searchScore}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="font-body-sm text-xs text-on-surface-variant">/ 100 Index</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Layout (Asymmetric Bento Grid) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left (2 cols): Crowd Intelligence Map */}
              <div className="lg:col-span-2 bg-surface-container-lowest rounded-3xl border border-surface-container-highest p-6 shadow-sm flex flex-col justify-between">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
                  <div>
                    <h2 className="font-headline-sm text-lg font-bold text-on-background flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary">map</span>
                      Crowd Intelligence Map
                    </h2>
                    <p className="font-body-sm text-xs text-on-surface-variant">
                      Continuous spatial density gradient for {selectedPlace.name}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {/* 2D / 3D View Toggle */}
                    <div className="flex bg-surface-container rounded-xl p-1 border border-outline-variant/30 shadow-xs">
                      <button
                        type="button"
                        onClick={() => setIs3DView(false)}
                        className={`px-3 py-1 rounded-lg font-label-md text-xs transition-all flex items-center gap-1 ${
                          !is3DView
                            ? 'bg-surface-container-lowest text-primary font-bold shadow-xs'
                            : 'text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[14px]">map</span>
                        <span>2D Flat</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIs3DView(true)}
                        className={`px-3 py-1 rounded-lg font-label-md text-xs transition-all flex items-center gap-1 ${
                          is3DView
                            ? 'bg-surface-container-lowest text-primary font-bold shadow-xs'
                            : 'text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[14px]">view_in_ar</span>
                        <span>3D Tilted</span>
                      </button>
                    </div>

                    {/* Floating Legend */}
                    <div className="flex items-center gap-2 bg-surface-container-low px-3 py-1.5 rounded-xl border border-surface-container-highest shadow-xs">
                      <span className="font-label-md text-[11px] text-on-surface-variant font-semibold">Density:</span>
                      <span className="text-[10px] text-on-surface-variant font-medium">Low</span>
                      <div className="w-20 h-2 rounded-full bg-gradient-to-r from-primary/30 via-secondary-container to-error" />
                      <span className="text-[10px] text-error font-bold">Critical</span>
                    </div>
                  </div>
                </div>

                {/* Map Container (2D / 3D) */}
                <div
                  className={`w-full relative rounded-2xl overflow-hidden min-h-[380px] bg-surface-container border-2 border-surface-container-highest shadow-xl my-2 transition-all duration-500 ${
                    is3DView ? 'tilted-map-container' : 'flat-map-container'
                  }`}
                >
                  <CrowdDensityMap
                    selectedPlaceId={resolvedPlaceId}
                    placeName={selectedPlace.name}
                    riskScore={currentRiskScore}
                    riskLevel={currentRiskLevel}
                    crowdCount={currentCrowdCount}
                    capacity={maxCapacity}
                    forecast={forecastPoints}
                    isForecastLoading={isForecastLoading}
                    timeIndex={mapTimeIndex}
                    onTimeIndexChange={(idx) => {
                      setMapTimeIndex(idx);
                      setSelectedForecastIdx(idx);
                    }}
                    onDensityInspect={(data) => {
                      setMapHoverDensity(data);
                    }}
                  />

                  {/* Concentric Density Rings Pulse */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                    <div className="relative">
                      <div className="density-ring ring-1" />
                      <div className="density-ring ring-2" />
                      <div className="density-ring ring-3" />
                      <div
                        className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-surface-container-lowest transition-colors duration-500"
                        style={{
                          backgroundColor:
                            currentRiskLevel === 'Critical'
                              ? '#ba1a1a'
                              : currentRiskLevel === 'High'
                              ? '#f97316'
                              : currentRiskLevel === 'Moderate'
                              ? '#f59e0b'
                              : '#00685f',
                          boxShadow: `0 0 15px ${
                            currentRiskLevel === 'Critical'
                              ? 'rgba(186,26,26,0.8)'
                              : currentRiskLevel === 'High'
                              ? 'rgba(249,115,22,0.8)'
                              : 'rgba(0,104,95,0.8)'
                          }`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Interactive 24-Hour Forecast Horizon Ribbon */}
                {forecastPoints.length > 0 && (
                  <div className="mt-4 pt-3.5 border-t border-surface-container-highest flex flex-col gap-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-[18px]">timeline</span>
                        <span className="font-label-md text-xs font-bold text-on-surface">24h Forecast Horizon</span>
                        {(() => {
                          const activeIdx = hoveredForecastIdx !== null ? hoveredForecastIdx : selectedForecastIdx;
                          const activePt = activeIdx !== null && forecastPoints[activeIdx] ? forecastPoints[activeIdx] : null;
                          if (!activePt) return null;
                          return (
                            <span className="font-label-md text-[11px] font-bold text-primary bg-primary-container/25 px-2.5 py-0.5 rounded-full border border-primary/20 flex items-center gap-1.5 animate-fadeIn">
                              <span>
                                {new Date(activePt.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}:
                              </span>
                              <span className="text-on-surface font-numeric-data">
                                {activePt.predictedCrowdCount.toLocaleString()}
                              </span>
                              <span
                                className={`px-1.5 py-0.2 rounded text-[9px] uppercase font-bold ${
                                  activePt.riskLevel === 'Critical'
                                    ? 'bg-error text-on-error'
                                    : activePt.riskLevel === 'High'
                                    ? 'bg-orange-500 text-white'
                                    : activePt.riskLevel === 'Moderate'
                                    ? 'bg-amber-500 text-white'
                                    : 'bg-teal-600 text-white'
                                }`}
                              >
                                {activePt.riskLevel}
                              </span>
                            </span>
                          );
                        })()}
                      </div>

                      <Link
                        href={`/forecast?placeId=${encodeURIComponent(resolvedPlaceId)}`}
                        className="text-primary hover:text-primary-container font-semibold text-xs flex items-center gap-1"
                      >
                        <span>Full Forecast Center</span>
                        <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                      </Link>
                    </div>

                    {/* Interactive Spark-Forecast SVG Strip */}
                    <div className="relative h-14 w-full rounded-xl bg-surface-container-low border border-surface-container-highest p-1 overflow-hidden select-none">
                      {(() => {
                        const maxVal = Math.max(maxCapacity, ...forecastPoints.map((p) => p.predictedCrowdCount));
                        const n = forecastPoints.length;
                        const pts = forecastPoints.map((pt, i) => {
                          const x = 10 + (i / Math.max(1, n - 1)) * 980;
                          const y = 44 - (pt.predictedCrowdCount / maxVal) * 36;
                          return { ...pt, x, y };
                        });

                        let areaD = `M ${pts[0].x} ${pts[0].y}`;
                        for (let i = 1; i < pts.length; i++) {
                          areaD += ` L ${pts[i].x} ${pts[i].y}`;
                        }
                        areaD += ` L ${pts[pts.length - 1].x} 48 L ${pts[0].x} 48 Z`;

                        let lineD = `M ${pts[0].x} ${pts[0].y}`;
                        for (let i = 1; i < pts.length; i++) {
                          lineD += ` L ${pts[i].x} ${pts[i].y}`;
                        }

                        const activeIdx = hoveredForecastIdx !== null ? hoveredForecastIdx : selectedForecastIdx;
                        const activePt = activeIdx !== null && pts[activeIdx] ? pts[activeIdx] : null;

                        return (
                          <svg viewBox="0 0 1000 50" className="w-full h-full" preserveAspectRatio="none">
                            <defs>
                              <linearGradient id="dashMiniGrad" x1="0" x2="0" y1="0" y2="1">
                                <stop offset="0%" stopColor="#00685f" stopOpacity="0.35" />
                                <stop offset="100%" stopColor="#00685f" stopOpacity="0.02" />
                              </linearGradient>
                            </defs>

                            {/* Area & Line */}
                            <path d={areaD} fill="url(#dashMiniGrad)" />
                            <path d={lineD} fill="none" stroke="#00685f" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

                            {/* Active Point Indicator */}
                            {activePt && (
                              <g>
                                <line x1={activePt.x} y1={0} x2={activePt.x} y2={50} stroke="#00685f" strokeWidth="1.5" strokeDasharray="2 2" />
                                <circle cx={activePt.x} cy={activePt.y} r="4.5" fill="#00685f" stroke="#ffffff" strokeWidth="1.5" />
                              </g>
                            )}

                            {/* Interactive Hover Columns */}
                            {pts.map((pt, i) => {
                              const colWidth = 1000 / pts.length;
                              return (
                                <rect
                                  key={pt.timestamp}
                                  x={pt.x - colWidth / 2}
                                  y={0}
                                  width={colWidth}
                                  height={50}
                                  fill="transparent"
                                  className="cursor-pointer"
                                  onMouseEnter={() => setHoveredForecastIdx(i)}
                                  onTouchStart={() => setHoveredForecastIdx(i)}
                                  onMouseLeave={() => setHoveredForecastIdx(null)}
                                  onClick={() => {
                                    setSelectedForecastIdx(selectedForecastIdx === i ? null : i);
                                    setMapTimeIndex(i);
                                  }}
                                />
                              );
                            })}
                          </svg>
                        );
                      })()}
                    </div>
                  </div>
                )}

                <div className="mt-2.5 flex items-center justify-between text-[11px] text-on-surface-variant">
                  <span className="italic">Spatial and temporal data aggregated in 15-min intervals (K ≥ 10).</span>
                </div>
              </div>

              {/* Right (1 col): Dynamic Risk Insight Card */}
              <div className="lg:col-span-1 bg-surface-container-lowest rounded-3xl border border-surface-container-highest shadow-sm p-6 flex flex-col gap-6 relative overflow-hidden glass-panel hover-lift">
                {/* Ambient glow for elevated risk */}
                <div
                  className="absolute -top-20 -right-20 w-44 h-44 rounded-full blur-3xl pointer-events-none transition-colors duration-500"
                  style={{
                    backgroundColor:
                      currentRiskLevel === 'Critical'
                        ? 'rgba(186, 26, 26, 0.2)'
                        : currentRiskLevel === 'High'
                        ? 'rgba(249, 115, 22, 0.2)'
                        : currentRiskLevel === 'Moderate'
                        ? 'rgba(245, 158, 11, 0.15)'
                        : 'rgba(0, 104, 95, 0.15)',
                  }}
                />

                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="font-headline-md text-xl font-bold text-on-background flex items-center gap-2">
                      <span>Risk Insight</span>
                      <span
                        className="material-symbols-outlined icon-fill text-[22px] transition-colors duration-500"
                        style={{
                          color:
                            currentRiskLevel === 'Critical'
                              ? '#ba1a1a'
                              : currentRiskLevel === 'High'
                              ? '#f97316'
                              : currentRiskLevel === 'Moderate'
                              ? '#f59e0b'
                              : '#00685f',
                        }}
                      >
                        policy
                      </span>
                    </h2>

                    {(activeForecastPoint || mapHoverDensity) && (
                      <button
                        type="button"
                        onClick={() => {
                          setMapTimeIndex(0);
                          setSelectedForecastIdx(null);
                          setHoveredForecastIdx(null);
                          setMapHoverDensity(null);
                        }}
                        className="font-label-md text-[11px] text-primary hover:underline flex items-center gap-1 bg-surface-container px-2 py-0.5 rounded-lg border border-outline-variant/30 transition-all"
                      >
                        <span className="material-symbols-outlined text-[13px]">history</span>
                        Reset to Live
                      </button>
                    )}
                  </div>
                  <p className="font-body-sm text-xs text-on-surface-variant mt-1">
                    {mapHoverDensity ? (
                      <span className="text-primary font-semibold flex items-center gap-1.5 animate-fadeIn">
                        <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                        Active Map Cursor Inspection ({mapHoverDensity.score}/100 • {mapHoverDensity.level})
                      </span>
                    ) : activeForecastPoint ? (
                      `Evaluated for map situation at ${new Date(activeForecastPoint.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
                    ) : (
                      'Automated evaluation based on live map aggregate signals.'
                    )}
                  </p>
                </div>

                {/* Big Dynamic Circular Gauge */}
                <div className="flex justify-center items-center py-2">
                  <div className="relative w-40 h-40 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      {/* Background Circle */}
                      <circle
                        className="risk-gauge-bg"
                        cx="50"
                        cy="50"
                        fill="none"
                        r="40"
                        strokeWidth="8"
                      />
                      {/* Foreground Circle */}
                      <circle
                        className="risk-gauge-fg transition-all duration-700 ease-out"
                        cx="50"
                        cy="50"
                        fill="none"
                        r="40"
                        strokeLinecap="round"
                        strokeWidth="8"
                        style={{
                          strokeDashoffset: `${gaugeOffset}`,
                          stroke:
                            currentRiskLevel === 'Critical'
                              ? '#ba1a1a'
                              : currentRiskLevel === 'High'
                              ? '#f97316'
                              : currentRiskLevel === 'Moderate'
                              ? '#f59e0b'
                              : '#00685f',
                        }}
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                      <span
                        className="font-numeric-data text-4xl font-bold leading-none transition-colors duration-500"
                        style={{
                          color:
                            currentRiskLevel === 'Critical'
                              ? '#ba1a1a'
                              : currentRiskLevel === 'High'
                              ? '#f97316'
                              : currentRiskLevel === 'Moderate'
                              ? '#f59e0b'
                              : '#00685f',
                        }}
                      >
                        {currentRiskScore}
                      </span>
                      <span className="font-label-md text-xs text-on-surface-variant uppercase tracking-wider mt-1 font-bold">
                        {currentRiskLevel}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Dynamic Contributing Signals */}
                <div className="flex flex-col gap-2.5">
                  <h3 className="font-label-md text-xs text-on-surface-variant uppercase tracking-wider border-b border-surface-container-highest pb-1 font-bold">
                    Contributing Signals
                  </h3>
                  <div className="flex justify-between items-center bg-surface-container-low p-2.5 rounded-xl border border-surface-container-highest text-xs">
                    <span className="font-body-sm text-on-background flex items-center gap-1.5 font-medium">
                      <span
                        className="w-2 h-2 rounded-full transition-colors"
                        style={{
                          backgroundColor:
                            capacityPercent > 80 ? '#ba1a1a' : capacityPercent > 60 ? '#f97316' : '#00685f',
                        }}
                      />{' '}
                      Capacity Limits
                    </span>
                    <span
                      className="font-label-md font-bold"
                      style={{
                        color: capacityPercent > 80 ? '#ba1a1a' : capacityPercent > 60 ? '#f97316' : '#00685f',
                      }}
                    >
                      {capacityPercent > 80
                        ? `Exceeded (+${capacityPercent - 80}%)`
                        : capacityPercent > 60
                        ? `Heavy Load (${capacityPercent}%)`
                        : `Normal (${capacityPercent}%)`}
                    </span>
                  </div>
                  <div className="flex justify-between items-center bg-surface-container-low p-2.5 rounded-xl border border-surface-container-highest text-xs">
                    <span className="font-body-sm text-on-background flex items-center gap-1.5 font-medium">
                      <span
                        className="w-2 h-2 rounded-full transition-colors"
                        style={{
                          backgroundColor:
                            inboundPercent > 18 ? '#ba1a1a' : inboundPercent > 10 ? '#f97316' : '#565e74',
                        }}
                      />{' '}
                      Inbound Surge
                    </span>
                    <span
                      className="font-label-md font-bold"
                      style={{
                        color: inboundPercent > 18 ? '#ba1a1a' : inboundPercent > 10 ? '#f97316' : '#565e74',
                      }}
                    >
                      {inboundPercent > 18 ? 'High Vel.' : inboundPercent > 10 ? 'Moderate' : 'Stable'} (+{inboundPercent}%)
                    </span>
                  </div>
                  <div className="flex justify-between items-center bg-surface-container-low p-2.5 rounded-xl border border-surface-container-highest text-xs">
                    <span className="font-body-sm text-on-background flex items-center gap-1.5 font-medium">
                      <span className="w-2 h-2 rounded-full bg-secondary" /> Historical Multiplier
                    </span>
                    <span className="font-label-md text-on-surface-variant font-bold">
                      {currentRiskLevel === 'Critical'
                        ? 'Festival Peak Spike'
                        : currentRiskLevel === 'High'
                        ? 'Aarti Footfall Window'
                        : 'Expected Pattern'}
                    </span>
                  </div>
                </div>

                {/* Dynamic Real-Time Actionable Guidance */}
                <div
                  className="mt-auto flex flex-col gap-3 p-4 rounded-2xl border transition-colors duration-500"
                  style={{
                    backgroundColor:
                      currentRiskLevel === 'Critical'
                        ? 'rgba(186, 26, 26, 0.12)'
                        : currentRiskLevel === 'High'
                        ? 'rgba(249, 115, 22, 0.12)'
                        : currentRiskLevel === 'Moderate'
                        ? 'rgba(245, 158, 11, 0.10)'
                        : 'rgba(0, 104, 95, 0.10)',
                    borderColor:
                      currentRiskLevel === 'Critical'
                        ? 'rgba(186, 26, 26, 0.3)'
                        : currentRiskLevel === 'High'
                        ? 'rgba(249, 115, 22, 0.3)'
                        : currentRiskLevel === 'Moderate'
                        ? 'rgba(245, 158, 11, 0.25)'
                        : 'rgba(0, 104, 95, 0.25)',
                  }}
                >
                  {/* Authority Action Dispatch Section */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className="font-label-md text-[11px] uppercase font-bold block"
                        style={{
                          color:
                            currentRiskLevel === 'Critical'
                              ? '#ba1a1a'
                              : currentRiskLevel === 'High'
                              ? '#ea580c'
                              : currentRiskLevel === 'Moderate'
                              ? '#d97706'
                              : '#00685f',
                        }}
                      >
                        Authority Action Suggested
                      </span>
                      <span className="text-[10px] text-on-surface-variant font-mono">Real-Time Dispatch</span>
                    </div>

                    {activeIntervention ? (
                      <div className="mt-1 bg-emerald-950/25 border border-emerald-500/40 rounded-xl p-2.5 flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-label-md text-[11px] text-emerald-400 font-bold uppercase flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            Live Intervention Active
                          </span>
                          <span className="text-[10px] text-emerald-300/80 font-mono">
                            {activeIntervention.dispatchedAt}
                          </span>
                        </div>
                        <p className="font-body-sm text-xs text-on-background font-semibold">
                          {activeIntervention.title}
                        </p>
                        <div className="flex items-center justify-between pt-1 border-t border-emerald-500/20">
                          <span className="text-[11px] text-emerald-400 font-bold">
                            -{Math.round(activeIntervention.reliefFraction * 100)}% Surge Relief
                          </span>
                          <button
                            type="button"
                            onClick={handleRevertAction}
                            className="text-[11px] font-bold text-on-surface-variant hover:text-error underline flex items-center gap-0.5"
                          >
                            <span className="material-symbols-outlined text-[13px]">close</span>
                            Conclude Action
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="font-body-md text-sm text-on-background font-semibold">
                          {currentRiskLevel === 'Critical'
                            ? 'Open emergency diversion gate & deploy auxiliary crowd holding lanes.'
                            : currentRiskLevel === 'High'
                            ? 'Deploy queue marshals at main entrance corridor & open secondary exit lanes.'
                            : currentRiskLevel === 'Moderate'
                            ? 'Maintain standard perimeter monitoring and shuttle batch pacing.'
                            : 'Standard baseline operations. Corridor and queuing capacity optimal.'}
                        </p>

                        <button
                          type="button"
                          disabled={isDispatching}
                          onClick={() => {
                            if (currentRiskLevel === 'Critical') {
                              handleDispatchAction('Emergency Diversion Gate 2B Opened & Auxiliary Holding Lanes Active', 'gate', 0.18);
                            } else if (currentRiskLevel === 'High') {
                              handleDispatchAction('12 Queue Marshals Deployed to Main Corridor & Secondary Gate Opened', 'marshals', 0.14);
                            } else if (currentRiskLevel === 'Moderate') {
                              handleDispatchAction('Shuttle Inbound Batch Pacing Activated (5-min intervals)', 'shuttle', 0.08);
                            } else {
                              handleDispatchAction('Baseline Perimeter Check Completed & Confirmed', 'check', 0.04);
                            }
                          }}
                          className="mt-2 w-full py-1.5 px-3 rounded-xl bg-primary text-on-primary font-label-md text-xs font-bold hover:bg-primary-container hover:text-on-primary-container transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-98 disabled:opacity-60"
                        >
                          {isDispatching ? (
                            <>
                              <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              <span>Dispatching Real-Time Field Signal...</span>
                            </>
                          ) : (
                            <>
                              <span className="material-symbols-outlined text-[16px]">bolt</span>
                              <span>
                                {currentRiskLevel === 'Critical'
                                  ? 'Dispatch Emergency Gate Diversion'
                                  : currentRiskLevel === 'High'
                                  ? 'Deploy Corridor Queue Marshals'
                                  : currentRiskLevel === 'Moderate'
                                  ? 'Pace Shuttle Arrivals in Real Time'
                                  : 'Perform Live Perimeter Check'}
                              </span>
                            </>
                          )}
                        </button>
                      </>
                    )}
                  </div>

                  <div className="h-px bg-outline-variant/30 w-full" />

                  {/* Citizen Guidance & Interactive Real-Time Actions */}
                  <div>
                    <span
                      className="font-label-md text-[11px] uppercase font-bold block mb-1"
                      style={{
                        color:
                          currentRiskLevel === 'Critical'
                            ? '#ba1a1a'
                            : currentRiskLevel === 'High'
                            ? '#ea580c'
                            : currentRiskLevel === 'Moderate'
                            ? '#d97706'
                            : '#00685f',
                      }}
                    >
                      Citizen Guidance
                    </span>
                    <p className="font-body-sm text-xs text-on-background flex items-center gap-1.5 font-medium mb-2">
                      <span className="material-symbols-outlined text-[16px] text-primary">schedule</span>
                      {currentRiskLevel === 'Critical'
                        ? 'Severe corridor congestion (>90%). Defer visit by 90 minutes if possible.'
                        : currentRiskLevel === 'High'
                        ? 'Surge in progress. Use South Corridor entry for 15-min faster access.'
                        : currentRiskLevel === 'Moderate'
                        ? 'Normal throughput. Brief 5-10 min entry wait expected.'
                        : 'Optimal visit window. Free-flowing corridors and zero queue delay.'}
                    </p>

                    {/* Citizen Action Chips */}
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setRouteHighlighted((prev) => !prev);
                          showToast(
                            routeHighlighted
                              ? 'Corridor route focus reset'
                              : '📍 South Parikrama Corridor Highlighted: Smooth Flow (<5m wait)',
                            'info'
                          );
                        }}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border flex items-center gap-1 transition-all ${
                          routeHighlighted
                            ? 'bg-primary text-on-primary border-primary shadow-xs'
                            : 'bg-surface-container hover:bg-surface-container-high text-on-surface border-outline-variant/40'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[13px]">navigation</span>
                        {routeHighlighted ? 'South Route Active' : 'Highlight Fast Route'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const summary = `CrowdPulse Real-Time Telemetry [${selectedPlace.name}] - Crowd: ${currentCrowdCount.toLocaleString()} / ${maxCapacity.toLocaleString()} (${capacityPercent}% capacity), Risk: ${currentRiskLevel} (${currentRiskScore}/100) at ${new Date().toLocaleTimeString()}`;
                          if (typeof navigator !== 'undefined' && navigator.clipboard) {
                            navigator.clipboard.writeText(summary);
                          }
                          showToast('📋 Live status telemetry copied to clipboard!', 'success');
                        }}
                        className="text-[11px] font-semibold px-2.5 py-1 rounded-lg border bg-surface-container hover:bg-surface-container-high text-on-surface border-outline-variant/40 flex items-center gap-1 transition-all"
                      >
                        <span className="material-symbols-outlined text-[13px]">content_copy</span>
                        Share Status
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSafeReminderSet(true);
                          showToast('🔔 Real-time alert active: You will be notified when crowd drops to Moderate (<50%)', 'info');
                        }}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border flex items-center gap-1 transition-all ${
                          safeReminderSet
                            ? 'bg-amber-500/20 text-amber-900 dark:text-amber-200 border-amber-500/40'
                            : 'bg-surface-container hover:bg-surface-container-high text-on-surface border-outline-variant/40'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[13px]">notifications_active</span>
                        {safeReminderSet ? 'Alert Active' : 'Safe Window Alert'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Real-Time Action Floating Toast */}
        {actionToast && (
          <div className="fixed bottom-6 right-6 z-[9999] bg-surface-container-lowest border border-primary/50 text-on-surface px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold animate-fadeIn max-w-sm">
            <span className="material-symbols-outlined text-primary text-[20px]">
              {actionToast.type === 'success' ? 'check_circle' : 'info'}
            </span>
            <span className="flex-1">{actionToast.message}</span>
            <button
              type="button"
              onClick={() => setActionToast(null)}
              className="text-on-surface-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
        )}

        {/* Global Disclaimer */}
        <div className="text-center mt-4">
          <span className="font-label-md text-xs text-on-surface-variant bg-surface-container-low px-4 py-2 rounded-full inline-flex items-center gap-1.5 border border-outline-variant/30">
            <span className="material-symbols-outlined text-[16px] text-primary">info</span>
            Real-Time Decision Support — Actions auto-synchronize with live field telemetry.
          </span>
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
