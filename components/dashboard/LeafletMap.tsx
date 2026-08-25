/**
 * CrowdPulse Client-Only Continuous Blended Heatmap Component
 * Implements leaflet.heat / L.heatLayer with time-aware in-place setLatLngs updates
 * and interactive hover-density tooltips.
 */

'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import {
  AlertCircle,
  Flame,
  AlertTriangle,
  ShieldCheck,
  Users,
  Clock,
} from 'lucide-react';
import type { RiskLevel } from '@/lib/types/api';
import type { MonitoredArea, MapBounds, HeatPoint } from '@/lib/area-heatmap-data';
import { getRiskColorMeta } from '@/lib/heatmap-data';
import { formatToIST } from '@/components/dashboard/MapTimeController';

interface HoverDensityData {
  x: number;
  y: number;
  score: number;
  level: RiskLevel;
  crowdRange: string;
}

interface LeafletMapProps {
  area: MonitoredArea;
  placeName: string;
  riskScore: number;
  riskLevel: RiskLevel;
  crowdCount: number;
  capacity: number;
  selectedTimestamp?: string;
  onDensityInspect?: (data: { score: number; level: RiskLevel; crowdEstimate: number } | null) => void;
}

/**
 * Controller component to fit map bounds to the selected venue area.
 */
function MapBoundsController({ bounds }: { bounds: MapBounds }) {
  const map = useMap();
  useEffect(() => {
    map.fitBounds(bounds, { padding: [35, 35], maxZoom: 17, animate: true });
  }, [map, bounds]);
  return null;
}

/**
 * Subcomponent that attaches, updates, and manages the Leaflet.heat layer on the Map instance.
 * Updates data in-place using setLatLngs without destroying the map.
 */
function HeatmapLayer({
  points,
  riskLevel,
}: {
  points: Array<[number, number, number]>;
  riskLevel: RiskLevel;
}) {
  const map = useMap();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const heatLayerRef = useRef<any>(null);

  useEffect(() => {
    if (!map || typeof window === 'undefined') return;

    // If layer already exists on the map, update points in-place!
    if (heatLayerRef.current) {
      heatLayerRef.current.setLatLngs(points);
      return;
    }

    let isMounted = true;

    const setupHeatmap = async () => {
      // Expose L globally for Leaflet.heat
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).L = L;

      // Ensure leaflet.heat plugin is loaded
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if (!(L as any).heatLayer) {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        require('leaflet.heat');
      }

      if (!isMounted) return;

      // Create continuous blended heat layer with required parameters
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const heat = (L as any).heatLayer(points, {
        radius: 70,
        blur: 65,
        maxZoom: 18,
        minOpacity: 0.2,
        max: 1.0,
        gradient: {
          0.2: '#22c55e',
          0.45: '#eab308',
          0.7: '#f97316',
          1.0: '#dc2626',
        },
      });

      heat.addTo(map);
      heatLayerRef.current = heat;
    };

    setupHeatmap();

    return () => {
      isMounted = false;
      if (heatLayerRef.current && map) {
        map.removeLayer(heatLayerRef.current);
        heatLayerRef.current = null;
      }
    };
  }, [map, points, riskLevel]);

  return null;
}

/**
 * Controller subcomponent to listen to mousemove events and compute
 * weighted distance aggregate density estimations smoothly (throttled ~100ms).
 */
function HoverDensityController({
  area,
  riskScore,
  capacity,
  onHoverUpdate,
  onDensityInspect,
}: {
  area: MonitoredArea;
  riskScore: number;
  capacity: number;
  onHoverUpdate: (data: HoverDensityData | null) => void;
  onDensityInspect?: (data: { score: number; level: RiskLevel; crowdEstimate: number } | null) => void;
}) {
  const map = useMap();
  const lastUpdateRef = useRef<number>(0);

  useEffect(() => {
    if (!map) return;

    const handleMouseMove = (e: L.LeafletMouseEvent) => {
      const now = Date.now();
      // Throttle updates to ~80ms
      if (now - lastUpdateRef.current < 80) return;
      lastUpdateRef.current = now;

      const [sw, ne] = area.bounds;
      const lat = e.latlng.lat;
      const lng = e.latlng.lng;

      // Check if cursor is roughly within venue bounds (with slight padding margin)
      const latPad = (ne[0] - sw[0]) * 0.12;
      const lngPad = (ne[1] - sw[1]) * 0.12;

      if (
        lat < sw[0] - latPad ||
        lat > ne[0] + latPad ||
        lng < sw[1] - lngPad ||
        lng > ne[1] + lngPad
      ) {
        onHoverUpdate(null);
        if (onDensityInspect) onDensityInspect(null);
        return;
      }

      // Calculate weighted distance aggregate density using Gaussian kernel smoothing
      const latSpan = ne[0] - sw[0];
      const lngSpan = ne[1] - sw[1];

      let totalWeight = 0;
      let weightedIntensitySum = 0;

      for (const pt of area.heatPoints) {
        const dLat = (lat - pt.latitude) / latSpan;
        const dLng = (lng - pt.longitude) / lngSpan;
        const distSq = dLat * dLat + dLng * dLng;

        // Gaussian weighting over nearby synthetic aggregate points
        const weight = Math.exp(-distSq * 24);
        if (weight > 0.001) {
          weightedIntensitySum += pt.intensity * weight;
          totalWeight += weight;
        }
      }

      const localBaseIntensity = totalWeight > 0 ? weightedIntensitySum / totalWeight : 0.2;

      // Modulate with active forecast risk score
      const riskFactor = 0.5 + 0.5 * (Math.min(100, Math.max(0, riskScore)) / 100);
      const compositeIntensity = Math.min(1.0, Math.max(0.06, localBaseIntensity * riskFactor));
      const score = Math.round(compositeIntensity * 100);

      // Determine local risk tier
      let level: RiskLevel = 'Low';
      if (score >= 80) level = 'Critical';
      else if (score >= 60) level = 'High';
      else if (score >= 35) level = 'Moderate';

      // Estimate approximate local crowd concentration range from venue capacity
      const approxCenter = Math.round((compositeIntensity * capacity * 0.28) / 10) * 10;
      const minCount = Math.max(10, Math.round(approxCenter * 0.8));
      const maxCount = Math.round(approxCenter * 1.25);

      const size = map.getSize();
      const point = map.latLngToContainerPoint(e.latlng);
      const clampedX = Math.max(16, Math.min(point.x - 110, size.x - 236));
      const clampedY = point.y > 170 ? point.y - 165 : point.y + 24;

      onHoverUpdate({
        x: clampedX,
        y: clampedY,
        score,
        level,
        crowdRange: `${minCount.toLocaleString()} – ${maxCount.toLocaleString()} persons`,
      });

      if (onDensityInspect) {
        onDensityInspect({
          score,
          level,
          crowdEstimate: approxCenter,
        });
      }
    };

    const handleMouseOut = () => {
      onHoverUpdate(null);
      if (onDensityInspect) onDensityInspect(null);
    };

    const handleDragStart = () => {
      onHoverUpdate(null);
      if (onDensityInspect) onDensityInspect(null);
    };

    const handleZoomStart = () => {
      onHoverUpdate(null);
      if (onDensityInspect) onDensityInspect(null);
    };

    map.on('mousemove', handleMouseMove);
    map.on('mouseout', handleMouseOut);
    map.on('dragstart', handleDragStart);
    map.on('zoomstart', handleZoomStart);

    return () => {
      map.off('mousemove', handleMouseMove);
      map.off('mouseout', handleMouseOut);
      map.off('dragstart', handleDragStart);
      map.off('zoomstart', handleZoomStart);
    };
  }, [map, area, riskScore, capacity, onHoverUpdate, onDensityInspect]);

  return null;
}

/**
 * Calculates effective heatmap point intensities based on base values, forecast crowd count, and risk level.
 */
function convertToHeatmapPoints(
  heatPoints: HeatPoint[],
  riskScore: number,
  riskLevel: RiskLevel,
  crowdCount: number,
  capacity: number
): Array<[number, number, number]> {
  const utilization = Math.min(1.5, Math.max(0.05, crowdCount / Math.max(1, capacity)));
  let timeMultiplier = 0.55;

  switch (riskLevel) {
    case 'Critical':
      timeMultiplier = 1.3 + utilization * 0.4;
      break;
    case 'High':
      timeMultiplier = 0.95 + utilization * 0.35;
      break;
    case 'Moderate':
      timeMultiplier = 0.65 + utilization * 0.3;
      break;
    case 'Low':
    default:
      timeMultiplier = 0.35 + utilization * 0.25;
      break;
  }

  return heatPoints.map((pt) => {
    const intensity = Math.min(1.0, Math.max(0.06, pt.intensity * timeMultiplier));
    return [pt.latitude, pt.longitude, intensity];
  });
}

export function LeafletMap({
  area,
  placeName,
  riskScore,
  riskLevel,
  crowdCount,
  capacity,
  selectedTimestamp,
  onDensityInspect,
}: LeafletMapProps) {
  const [hasTileError, setHasTileError] = useState<boolean>(false);
  const [hoverData, setHoverData] = useState<HoverDensityData | null>(null);

  const handleHoverUpdate = useCallback((data: HoverDensityData | null) => {
    setHoverData(data);
  }, []);

  // Convert points for leaflet.heat dynamically with time-aware crowd modulation
  const heatmapData = useMemo(() => {
    return convertToHeatmapPoints(area.heatPoints, riskScore, riskLevel, crowdCount, capacity);
  }, [area.heatPoints, riskScore, riskLevel, crowdCount, capacity]);

  // Center Marker DivIcon (Single place label only)
  const centerIcon = L.divIcon({
    className: 'custom-venue-pin',
    html: `
      <div style="
        position: relative;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background-color: #3b82f6;
          opacity: 0.3;
          animation: ping 2.5s cubic-bezier(0, 0, 0.2, 1) infinite;
        "></div>
        <div style="
          position: relative;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background-color: #2563eb;
          border: 3px solid #ffffff;
          box-shadow: 0 2px 6px rgba(0,0,0,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <div style="width: 6px; height: 6px; border-radius: 50%; background-color: #ffffff;"></div>
        </div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18],
  });

  const hoverMeta = hoverData ? getRiskColorMeta(hoverData.level) : null;
  const timeLabel = formatToIST(selectedTimestamp);

  return (
    <div className="relative h-full min-h-[320px] sm:min-h-[420px] w-full overflow-hidden rounded-2xl">
      {/* Top Banner: Time & Mode Disclosure */}
      <div className="absolute left-3 right-3 top-3 z-[1000] flex flex-wrap items-center justify-between gap-2 rounded-xl border border-surface-container-highest bg-surface-container-lowest/95 px-3 py-1.5 text-[11px] font-medium text-on-surface shadow-md backdrop-blur-md">
        <div className="flex items-center gap-1.5 truncate">
          <Clock className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span className="truncate">
            Map density for: <strong className="text-on-surface font-bold">{timeLabel}</strong>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-on-surface-variant hidden md:inline">
            Forecast-based synthetic aggregate density
          </span>
          <span className="shrink-0 rounded-full bg-primary/10 border border-primary/20 px-2 py-0.5 text-[10px] font-bold text-primary">
            Continuous Heatmap
          </span>
        </div>
      </div>

      {/* Graceful Accessible Fallback Banner if tile loading fails */}
      {hasTileError && (
        <div
          role="alert"
          aria-live="polite"
          className="absolute inset-x-4 top-14 z-[1000] flex flex-col gap-2 rounded-xl border border-amber-300 bg-amber-50/95 p-4 text-amber-950 shadow-lg backdrop-blur-sm"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
            <div className="flex-1 text-xs">
              <p className="font-bold text-sm">
                Interactive map tiles are unavailable; aggregate crowd insight remains available.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                <span>
                  <strong>Location:</strong> {placeName}
                </span>
                <span>
                  <strong>Risk Level:</strong> {riskLevel} (Score: {riskScore}/100)
                </span>
                <span>
                  <strong>Predicted Crowd:</strong> {crowdCount.toLocaleString()} / {capacity.toLocaleString()} persons
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Floating Hover-Density Tooltip */}
      {hoverData && hoverMeta && (
        <div
          className="pointer-events-none absolute z-[1000] transition-transform duration-75 ease-out"
          style={{
            transform: `translate3d(${hoverData.x}px, ${hoverData.y}px, 0)`,
            left: 0,
            top: 0,
          }}
          role="tooltip"
          aria-live="polite"
        >
          <div className="flex w-[220px] flex-col gap-1.5 rounded-xl border border-surface-container-highest bg-surface-container-lowest/98 p-3 shadow-xl backdrop-blur-md text-on-surface">
            <div className="flex items-center justify-between border-b border-surface-container-highest pb-1.5">
              <span className="text-[11px] font-bold text-on-surface-variant">
                Estimated Density
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10px] font-bold ${hoverMeta.badgeClass}`}
              >
                {hoverData.level === 'Critical' && <Flame className="h-2.5 w-2.5" />}
                {hoverData.level === 'High' && <AlertTriangle className="h-2.5 w-2.5" />}
                {hoverData.level === 'Moderate' && <AlertCircle className="h-2.5 w-2.5" />}
                {hoverData.level === 'Low' && <ShieldCheck className="h-2.5 w-2.5" />}
                {hoverData.level}
              </span>
            </div>

            <div className="flex items-baseline justify-between pt-0.5">
              <span className="text-xs text-on-surface-variant font-medium">Density Score:</span>
              <span className="text-sm font-extrabold text-on-surface font-numeric-data">
                {hoverData.score} <span className="text-[10px] font-normal text-on-surface-variant">/ 100</span>
              </span>
            </div>

            {/* Density score mini progress bar */}
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container-highest">
              <div
                className="h-full rounded-full transition-all duration-150"
                style={{
                  width: `${hoverData.score}%`,
                  backgroundColor: hoverMeta.hex,
                }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-on-surface-variant font-medium">
              <span className="flex items-center gap-1">
                <Users className="h-3 w-3 text-primary" /> Approx Range:
              </span>
              <span className="font-bold text-on-surface font-numeric-data">
                {hoverData.crowdRange}
              </span>
            </div>

            <div className="mt-0.5 border-t border-surface-container-highest pt-1 text-[9px] leading-tight text-on-surface-variant font-medium">
              Synthetic aggregated estimate ({timeLabel})
            </div>
          </div>
        </div>
      )}

      <MapContainer
        key={`${area.placeId}-${area.bounds[0].join(',')}`}
        center={area.center}
        bounds={area.bounds}
        zoom={15}
        scrollWheelZoom={false}
        className="h-full min-h-[320px] sm:min-h-[420px] w-full z-0"
        style={{ height: '100%', minHeight: '320px', width: '100%' }}
      >
        <MapBoundsController bounds={area.bounds} />

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          eventHandlers={{
            tileerror: () => {
              setHasTileError(true);
            },
          }}
        />

        {/* Continuous Blended Heatmap Surface via Leaflet.heat */}
        <HeatmapLayer points={heatmapData} riskLevel={riskLevel} />

        {/* Real-Time Hover Density Controller */}
        <HoverDensityController
          area={area}
          riskScore={riskScore}
          capacity={capacity}
          onHoverUpdate={handleHoverUpdate}
          onDensityInspect={onDensityInspect}
        />

        {/* Single Place Label & Marker at Venue Center */}
        <Marker position={area.center} icon={centerIcon}>
          <Popup className="crowdpulse-popup">
            <div className="p-1 min-w-[220px] text-zinc-900 font-sans">
              <div className="border-b border-zinc-200 pb-1.5">
                <h4 className="font-bold text-sm text-zinc-900">{placeName}</h4>
                <span className="text-[10px] text-zinc-500 font-mono">Time: {timeLabel}</span>
              </div>
              <div className="mt-2 space-y-1 text-xs text-zinc-700">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Predicted Crowd:</span>
                  <span className="font-semibold text-zinc-900">{crowdCount.toLocaleString()} persons</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Venue Capacity:</span>
                  <span className="font-semibold text-zinc-900">{capacity.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Predicted Risk:</span>
                  <span className="font-semibold text-zinc-900">{riskLevel} ({riskScore}/100)</span>
                </div>
              </div>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
