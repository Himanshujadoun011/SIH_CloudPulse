'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { TopAppBar } from '@/components/layout/TopAppBar';
import { PLACES, isValidPlaceId } from '@/lib/places';
import type { PlaceId, ForecastRange, CrowdForecastData, ForecastPoint } from '@/lib/types/api';

function ForecastContent() {
  const searchParams = useSearchParams();
  const rawPlaceParam = searchParams.get('placeId') || 'somnath-temple';
  const resolvedPlaceId: PlaceId = isValidPlaceId(rawPlaceParam) ? rawPlaceParam : 'somnath-temple';

  const [forecastRange, setForecastRange] = useState<ForecastRange>('24h');
  const [forecastData, setForecastData] = useState<ForecastPoint[]>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const place = PLACES.find((p) => p.id === resolvedPlaceId) || PLACES[0];
  const venueCapacity = place.capacity || 8000;

  useEffect(() => {
    let isMounted = true;

    fetch(`/api/crowd/forecast?placeId=${encodeURIComponent(resolvedPlaceId)}&range=${forecastRange}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: CrowdForecastData | null) => {
        if (!isMounted) return;
        if (data?.forecast && Array.isArray(data.forecast)) {
          setForecastData(data.forecast);
          setHoveredIndex(null);
          setSelectedIndex(null);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [resolvedPlaceId, forecastRange]);

  // Compute peak prediction
  const peakIndex = forecastData.reduce<number>((maxIdx, pt, idx, arr) => {
    if (maxIdx === -1 || pt.predictedCrowdCount > arr[maxIdx].predictedCrowdCount) return idx;
    return maxIdx;
  }, -1);

  const peakPoint = peakIndex >= 0 ? forecastData[peakIndex] : null;
  const peakCount = peakPoint?.predictedCrowdCount ?? Math.round(venueCapacity * 1.05);
  const peakOverflow = Math.max(0, peakCount - venueCapacity);
  const peakTime = peakPoint
    ? new Date(peakPoint.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : '8:00 PM';

  // SVG Chart Geometry
  const viewBoxWidth = 1000;
  const viewBoxHeight = 320;
  const paddingLeft = 70;
  const paddingRight = 35;
  const paddingTop = 35;
  const paddingBottom = 45;
  const plotWidth = viewBoxWidth - paddingLeft - paddingRight;
  const plotHeight = viewBoxHeight - paddingTop - paddingBottom;

  const { maxY, pointsWithCoords, confidencePath, predictedAreaPath, predictedLinePath, capacityY } =
    React.useMemo(() => {
      if (!forecastData || forecastData.length === 0) {
        return {
          maxY: venueCapacity * 1.25,
          pointsWithCoords: [],
          confidencePath: '',
          predictedAreaPath: '',
          predictedLinePath: '',
          capacityY: paddingTop + plotHeight * 0.3,
        };
      }

      let maxVal = venueCapacity;
      for (const pt of forecastData) {
        if (pt.upperBound > maxVal) maxVal = pt.upperBound;
        if (pt.predictedCrowdCount > maxVal) maxVal = pt.predictedCrowdCount;
      }
      const computedMaxY = Math.ceil(maxVal * 1.15);

      const n = forecastData.length;
      const pts = forecastData.map((pt, i) => {
        const x = paddingLeft + (i / Math.max(1, n - 1)) * plotWidth;
        const yPred = paddingTop + plotHeight - (pt.predictedCrowdCount / computedMaxY) * plotHeight;
        const yUpper = paddingTop + plotHeight - (pt.upperBound / computedMaxY) * plotHeight;
        const yLower = paddingTop + plotHeight - (pt.lowerBound / computedMaxY) * plotHeight;
        return { ...pt, x, yPred, yUpper, yLower };
      });

      // Confidence Band Area
      let confD = `M ${pts[0].x} ${pts[0].yUpper}`;
      for (let i = 1; i < pts.length; i++) {
        confD += ` L ${pts[i].x} ${pts[i].yUpper}`;
      }
      for (let i = pts.length - 1; i >= 0; i--) {
        confD += ` L ${pts[i].x} ${pts[i].yLower}`;
      }
      confD += ' Z';

      // Predicted Area Fill
      let areaD = `M ${pts[0].x} ${pts[0].yPred}`;
      for (let i = 1; i < pts.length; i++) {
        areaD += ` L ${pts[i].x} ${pts[i].yPred}`;
      }
      areaD += ` L ${pts[pts.length - 1].x} ${paddingTop + plotHeight} L ${pts[0].x} ${paddingTop + plotHeight} Z`;

      // Predicted Line
      let lineD = `M ${pts[0].x} ${pts[0].yPred}`;
      for (let i = 1; i < pts.length; i++) {
        lineD += ` L ${pts[i].x} ${pts[i].yPred}`;
      }

      const capY = paddingTop + plotHeight - (venueCapacity / computedMaxY) * plotHeight;

      return {
        maxY: computedMaxY,
        pointsWithCoords: pts,
        confidencePath: confD,
        predictedAreaPath: areaD,
        predictedLinePath: lineD,
        capacityY: capY,
      };
    }, [forecastData, venueCapacity, plotWidth, plotHeight, paddingLeft, paddingTop]);

  // Active point for inspection (priority: hovered > selected > peak)
  const activeIdx = hoveredIndex !== null ? hoveredIndex : selectedIndex !== null ? selectedIndex : peakIndex;
  const activePoint = activeIdx !== null && activeIdx >= 0 && pointsWithCoords[activeIdx] ? pointsWithCoords[activeIdx] : null;

  const formatTickTime = (ts: string) => {
    const d = new Date(ts);
    if (forecastRange === '24h') {
      return d.toLocaleTimeString([], { hour: 'numeric' });
    }
    return d.toLocaleDateString([], { weekday: 'short' });
  };

  const formatFullTime = (ts: string) => {
    const d = new Date(ts);
    if (forecastRange === '24h') {
      return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }
    return d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  };

  // Y-axis ticks
  const yTicks = [
    { label: maxY.toLocaleString(), y: paddingTop },
    { label: venueCapacity.toLocaleString(), y: capacityY },
    { label: Math.round(maxY * 0.4).toLocaleString(), y: paddingTop + plotHeight * 0.6 },
    { label: '0', y: paddingTop + plotHeight },
  ];

  return (
    <div className="bg-background text-on-background min-h-screen topo-bg flex flex-col font-body-md antialiased">
      <TopAppBar currentPlaceName={place.name} />

      <main className="flex-1 pt-20 pb-12 px-4 md:px-8 max-w-7xl mx-auto w-full flex flex-col gap-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3 pt-2">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="font-label-md text-xs bg-tertiary-container/20 text-tertiary px-3 py-1 rounded-full border border-tertiary/20 font-semibold flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">timeline</span>
                Predictive Telemetry
              </span>
              <span className="font-label-md text-xs bg-surface-container text-on-surface-variant px-3 py-1 rounded-full border border-outline-variant/30">
                {place.name}
              </span>
            </div>
            <h1 className="font-display-lg text-3xl sm:text-4xl font-bold text-on-surface">
              Crowd Forecast Center
            </h1>
          </div>

          <div className="text-right hidden sm:block">
            <span className="text-xs text-on-surface-variant block">Venue Safe Limit</span>
            <span className="text-sm font-bold text-on-surface">
              {venueCapacity.toLocaleString()} max capacity
            </span>
          </div>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Chart Card (8 cols) */}
          <div className="lg:col-span-8 bg-surface-container-lowest rounded-3xl border border-surface-container-highest shadow-sm p-6 flex flex-col gap-6 relative overflow-hidden z-10 hover-lift">
            <div className="absolute inset-0 bg-gradient-to-br from-transparent to-surface-container-low/60 opacity-60 -z-10" />

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="font-headline-md text-xl font-bold text-on-surface flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[24px]">
                    monitoring
                  </span>
                  Crowd Outlook
                </h2>
                <p className="font-body-sm text-xs text-on-surface-variant">
                  Hover or click anywhere on the graph to inspect predictive points.
                </p>
              </div>

              {/* Segmented Control */}
              <div className="flex bg-surface-container rounded-2xl p-1 shadow-inner self-start sm:self-center">
                <button
                  type="button"
                  onClick={() => setForecastRange('24h')}
                  className={`px-4 py-1.5 rounded-xl font-label-md text-xs transition-all ${
                    forecastRange === '24h'
                      ? 'bg-surface-container-lowest text-on-surface font-bold shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  24 Hours
                </button>
                <button
                  type="button"
                  onClick={() => setForecastRange('7d')}
                  className={`px-4 py-1.5 rounded-xl font-label-md text-xs transition-all ${
                    forecastRange === '7d'
                      ? 'bg-surface-container-lowest text-on-surface font-bold shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  7 Days
                </button>
              </div>
            </div>

            {/* Interactive Chart Area */}
            <div className="h-80 w-full relative mt-2 chart-depth rounded-2xl overflow-hidden border border-outline-variant/30 bg-surface select-none">
              <div className="absolute inset-0 chart-grid opacity-30 pointer-events-none" />

              {/* Capacity Threshold Badge */}
              <div
                className="absolute left-16 right-0 border-t-2 border-dashed border-[#f97316] opacity-80 z-20 flex items-center pointer-events-none transition-all"
                style={{ top: `${(capacityY / viewBoxHeight) * 100}%` }}
              >
                <span className="absolute -top-3.5 right-4 text-[10px] font-label-md font-bold text-[#f97316] bg-surface-container-lowest px-2 py-0.5 rounded-full shadow-xs border border-orange-200">
                  Capacity Limit ({venueCapacity.toLocaleString()})
                </span>
              </div>

              {/* SVG Area & Lines */}
              <svg
                viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
                className="absolute inset-0 w-full h-full z-10"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="predictedGrad" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#00685f" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#00685f" stopOpacity="0.02" />
                  </linearGradient>
                  <linearGradient id="confidenceGrad" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#4648d4" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#4648d4" stopOpacity="0.04" />
                  </linearGradient>
                  <linearGradient id="scannerGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00685f" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#00685f" stopOpacity="0.1" />
                  </linearGradient>
                </defs>

                {/* Y-Axis Grid Lines & Numbers */}
                {yTicks.map((tick, idx) => (
                  <g key={idx}>
                    <line
                      x1={paddingLeft}
                      y1={tick.y}
                      x2={viewBoxWidth - paddingRight}
                      y2={tick.y}
                      stroke="currentColor"
                      className="text-outline-variant/30"
                      strokeDasharray="3 3"
                      strokeWidth="1"
                    />
                    <text
                      x={paddingLeft - 8}
                      y={tick.y + 4}
                      textAnchor="end"
                      className="text-[10px] fill-outline font-label-md select-none"
                    >
                      {tick.label}
                    </text>
                  </g>
                ))}

                {/* Confidence Interval Band */}
                {confidencePath && (
                  <path
                    d={confidencePath}
                    fill="url(#confidenceGrad)"
                    stroke="#4648d4"
                    strokeWidth="0.5"
                    strokeOpacity="0.3"
                  />
                )}

                {/* Predicted Area Fill */}
                {predictedAreaPath && (
                  <path d={predictedAreaPath} fill="url(#predictedGrad)" />
                )}

                {/* Primary Predicted Trajectory Line */}
                {predictedLinePath && (
                  <path
                    d={predictedLinePath}
                    fill="none"
                    stroke="#00685f"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="3.5"
                  />
                )}

                {/* X-Axis Ticks & Labels */}
                {pointsWithCoords
                  .filter((_, idx, arr) => {
                    const step = forecastRange === '24h' ? Math.max(1, Math.floor(arr.length / 6)) : Math.max(1, Math.floor(arr.length / 7));
                    return idx % step === 0 || idx === arr.length - 1;
                  })
                  .map((pt) => (
                    <g key={pt.timestamp}>
                      <line
                        x1={pt.x}
                        y1={paddingTop + plotHeight}
                        x2={pt.x}
                        y2={paddingTop + plotHeight + 4}
                        stroke="currentColor"
                        className="text-outline-variant/60"
                      />
                      <text
                        x={pt.x}
                        y={paddingTop + plotHeight + 16}
                        textAnchor="middle"
                        className="text-[10px] fill-outline font-label-md select-none"
                      >
                        {formatTickTime(pt.timestamp)}
                      </text>
                    </g>
                  ))}

                {/* Peak Indicator Node */}
                {peakIndex >= 0 && pointsWithCoords[peakIndex] && (
                  <g>
                    <circle
                      cx={pointsWithCoords[peakIndex].x}
                      cy={pointsWithCoords[peakIndex].yPred}
                      r="9"
                      fill="#ba1a1a"
                      fillOpacity="0.25"
                      className="animate-ping"
                    />
                    <circle
                      cx={pointsWithCoords[peakIndex].x}
                      cy={pointsWithCoords[peakIndex].yPred}
                      r="5"
                      fill="#ba1a1a"
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                  </g>
                )}

                {/* Interactive Active Crosshair & Scanning Node */}
                {activePoint && (
                  <g>
                    {/* Vertical Scanning Bar */}
                    <line
                      x1={activePoint.x}
                      y1={paddingTop}
                      x2={activePoint.x}
                      y2={paddingTop + plotHeight}
                      stroke="url(#scannerGrad)"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                    />

                    {/* Confidence Range Bar at this point */}
                    <line
                      x1={activePoint.x}
                      y1={activePoint.yUpper}
                      x2={activePoint.x}
                      y2={activePoint.yLower}
                      stroke="#4648d4"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeOpacity="0.6"
                    />

                    {/* Outer Pulse Ring */}
                    <circle
                      cx={activePoint.x}
                      cy={activePoint.yPred}
                      r="10"
                      fill="#00685f"
                      fillOpacity="0.2"
                      className="animate-pulse"
                    />

                    {/* Inner Center Dot */}
                    <circle
                      cx={activePoint.x}
                      cy={activePoint.yPred}
                      r="5.5"
                      fill="#00685f"
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                  </g>
                )}

                {/* Invisible Hover & Click Hit Columns */}
                {pointsWithCoords.map((pt, i) => {
                  const colWidth = plotWidth / Math.max(1, pointsWithCoords.length);
                  return (
                    <rect
                      key={pt.timestamp}
                      x={pt.x - colWidth / 2}
                      y={0}
                      width={colWidth}
                      height={viewBoxHeight}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredIndex(i)}
                      onTouchStart={() => setHoveredIndex(i)}
                      onClick={() => setSelectedIndex(selectedIndex === i ? null : i)}
                    />
                  );
                })}
              </svg>

              {/* Interactive Floating Tooltip Card */}
              {activePoint && (
                <div
                  className="absolute pointer-events-none rounded-2xl border border-outline-variant/60 bg-surface/95 backdrop-blur-md p-3 shadow-2xl z-30 transition-all duration-150 transform -translate-y-full flex flex-col gap-1 min-w-[200px]"
                  style={{
                    left: `${Math.min(78, Math.max(22, (activePoint.x / viewBoxWidth) * 100))}%`,
                    top: `${Math.max(10, Math.min(65, (activePoint.yPred / viewBoxHeight) * 100 - 12))}%`,
                    transform: 'translate(-50%, -100%)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-outline-variant/30 pb-1.5">
                    <span className="font-label-md text-[11px] font-bold text-on-surface">
                      {formatFullTime(activePoint.timestamp)}
                    </span>
                    <span
                      className={`font-label-md text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                        activePoint.riskLevel === 'Critical'
                          ? 'bg-error-container text-on-error-container'
                          : activePoint.riskLevel === 'High'
                          ? 'bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-200'
                          : activePoint.riskLevel === 'Moderate'
                          ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
                          : 'bg-primary-container/40 text-primary'
                      }`}
                    >
                      {activePoint.riskLevel} Risk
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between mt-1">
                    <span className="font-numeric-data text-lg font-bold text-on-surface">
                      {activePoint.predictedCrowdCount.toLocaleString()}{' '}
                      <span className="text-xs font-normal text-on-surface-variant">visitors</span>
                    </span>
                    <span className="text-[11px] font-label-md font-semibold text-primary">
                      {((activePoint.predictedCrowdCount / venueCapacity) * 100).toFixed(0)}% Load
                    </span>
                  </div>

                  <div className="text-[11px] text-on-surface-variant flex justify-between">
                    <span>Range:</span>
                    <span className="font-numeric-data text-[11px]">
                      {activePoint.lowerBound.toLocaleString()} – {activePoint.upperBound.toLocaleString()}
                    </span>
                  </div>

                  {activePoint.predictedCrowdCount > venueCapacity ? (
                    <div className="text-[10px] text-error font-bold flex items-center gap-1 mt-0.5">
                      <span className="material-symbols-outlined text-[12px]">warning</span>
                      +{(activePoint.predictedCrowdCount - venueCapacity).toLocaleString()} capacity overflow
                    </div>
                  ) : (
                    <div className="text-[10px] text-primary font-medium flex items-center gap-1 mt-0.5">
                      <span className="material-symbols-outlined text-[12px]">check_circle</span>
                      {(venueCapacity - activePoint.predictedCrowdCount).toLocaleString()} safe headroom
                    </div>
                  )}

                  <div className="text-[9px] text-outline text-right italic pt-0.5">
                    {selectedIndex === activeIdx ? '📌 Pinned for inspection' : 'Click to pin'}
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Horizon Legend */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs border-t border-surface-container-highest pt-4">
              <div className="flex flex-wrap items-center gap-4 text-[11px] text-on-surface-variant font-medium">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                  <span>Predicted Count</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-5 rounded bg-tertiary/25 border border-tertiary/40" />
                  <span>Confidence Band</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-0.5 w-5 border-t-2 border-dashed border-[#f97316]" />
                  <span>Max Safe Capacity ({venueCapacity.toLocaleString()})</span>
                </div>
              </div>

              {selectedIndex !== null && (
                <button
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  className="font-label-md text-xs text-primary hover:underline flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[14px]">close</span>
                  Reset Inspection
                </button>
              )}
            </div>
          </div>

          {/* Side Info Cards (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* Dynamic Inspection / Peak Insight Card */}
            <div className="bg-surface-container-lowest rounded-3xl border-l-6 border-error shadow-sm p-6 flex flex-col gap-4 relative overflow-hidden hover-lift border border-surface-container-highest">
              <div className="flex justify-between items-start">
                <h3 className="font-headline-sm text-lg font-bold text-on-surface flex items-center gap-2">
                  <span className="material-symbols-outlined text-error icon-fill text-[22px]">
                    {activePoint && activePoint !== peakPoint ? 'analytics' : 'warning'}
                  </span>
                  {activePoint && activePoint !== peakPoint ? 'Selected Point' : 'Peak Insight'}
                </h3>
                <div className="flex items-center gap-1 bg-error-container/60 px-2.5 py-0.5 rounded-full border border-error/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-error animate-ping" />
                  <span className="font-label-md text-[10px] text-on-error-container font-bold uppercase">
                    {activePoint ? `${activePoint.riskLevel} SURGE` : 'HIGH SURGE'}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 text-xs">
                <div className="flex justify-between items-end border-b border-surface-container pb-2">
                  <span className="font-body-sm text-on-surface-variant font-medium">Inspected Time</span>
                  <span className="font-numeric-data text-sm font-bold text-on-surface">
                    {activePoint ? formatFullTime(activePoint.timestamp) : peakTime}
                  </span>
                </div>
                <div className="flex justify-between items-end border-b border-surface-container pb-2">
                  <span className="font-body-sm text-on-surface-variant font-medium">Estimated Visitors</span>
                  <span className="font-numeric-data text-sm font-bold text-on-surface">
                    {activePoint
                      ? activePoint.predictedCrowdCount.toLocaleString()
                      : peakCount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-end border-b border-surface-container pb-2">
                  <span className="font-body-sm text-on-surface-variant font-medium">Confidence Bounds</span>
                  <span className="font-numeric-data text-xs text-on-surface font-semibold">
                    {activePoint
                      ? `${activePoint.lowerBound.toLocaleString()} – ${activePoint.upperBound.toLocaleString()}`
                      : `${(peakCount * 0.92).toFixed(0)} – ${(peakCount * 1.08).toFixed(0)}`}
                  </span>
                </div>
                <div className="flex justify-between items-end pt-1">
                  <span className="font-body-sm text-on-surface-variant font-medium">Capacity Impact</span>
                  {activePoint ? (
                    activePoint.predictedCrowdCount > venueCapacity ? (
                      <span className="font-numeric-data text-sm text-error font-bold flex items-center gap-0.5">
                        <span className="material-symbols-outlined text-[16px]">trending_up</span>
                        +{(activePoint.predictedCrowdCount - venueCapacity).toLocaleString()} overflow
                      </span>
                    ) : (
                      <span className="font-numeric-data text-sm text-primary font-bold flex items-center gap-0.5">
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        {(venueCapacity - activePoint.predictedCrowdCount).toLocaleString()} headroom
                      </span>
                    )
                  ) : (
                    <span className="font-numeric-data text-sm text-error font-bold flex items-center gap-0.5">
                      <span className="material-symbols-outlined text-[16px]">trending_up</span>
                      +{peakOverflow}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Recommended Visit Window Card */}
            <div className="bg-surface-container-lowest rounded-3xl border-l-6 border-primary shadow-sm p-6 flex flex-col gap-4 relative overflow-hidden hover-lift border border-surface-container-highest">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px] icon-fill">
                  recommend
                </span>
                <h3 className="font-headline-sm text-lg font-bold text-on-surface">
                  Optimal Window
                </h3>
              </div>

              <div className="flex flex-col items-center justify-center py-4 bg-primary-container/10 rounded-2xl border border-primary/20">
                <span className="font-body-sm text-xs text-on-surface-variant mb-1 font-medium">
                  Recommended Visit Time
                </span>
                <span className="font-headline-lg text-2xl text-primary font-bold">
                  After 2:00 PM
                </span>
              </div>

              <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
                Visitor density is expected to drop below 40% capacity, providing smooth corridor throughput and minimal queue delay.
              </p>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="flex items-start gap-3 p-4 bg-surface-container-low rounded-2xl border border-outline-variant/30">
          <span className="material-symbols-outlined text-primary text-[20px] mt-0.5">info</span>
          <p className="font-body-sm text-xs text-on-surface-variant italic leading-relaxed">
            Forecast is generated from synthetic, aggregated demo signals. This data represents hypothetical scenarios for operational training and does not reflect real-time physical conditions.
          </p>
        </div>
      </main>
    </div>
  );
}

export default function ForecastPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading Forecast Center...</div>}>
      <ForecastContent />
    </Suspense>
  );
}
