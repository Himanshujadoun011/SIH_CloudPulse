/**
 * CrowdPulse Client-Only Leaflet Map Component
 * Renders aggregate geospatial crowd density overlay for ONLY the searched location.
 * Implements tile error detection, graceful fallback, and safe re-centering.
 */

'use client';

import React, { useState, useEffect } from 'react';
import {
  MapContainer,
  TileLayer,
  Circle,
  Marker,
  Popup,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import { AlertCircle } from 'lucide-react';
import {
  getRiskColorMeta,
  type CrowdZone,
} from '@/lib/heatmap-data';

interface LeafletMapProps {
  zone: CrowdZone;
}

/**
 * Controller component to smoothly update map center/view when place changes
 * without re-initializing the underlying Leaflet MapContainer.
 */
function MapRecenterController({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 15, { animate: true });
  }, [map, center]);
  return null;
}

export function LeafletMap({ zone }: LeafletMapProps) {
  const [hasTileError, setHasTileError] = useState<boolean>(false);
  const meta = getRiskColorMeta(zone.riskLevel);

  // Create custom pulsing DivIcon
  const markerIcon = L.divIcon({
    className: 'custom-crowd-pin',
    html: `
      <div style="
        position: relative;
        width: 36px;
        height: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background-color: ${meta.hex};
          opacity: 0.35;
          animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
        "></div>
        <div style="
          position: relative;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background-color: ${meta.hex};
          border: 3px solid #ffffff;
          box-shadow: 0 3px 8px rgba(0,0,0,0.35);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <div style="width: 6px; height: 6px; border-radius: 50%; background-color: #ffffff;"></div>
        </div>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -20],
  });

  return (
    <div className="relative h-full min-h-[320px] sm:min-h-[420px] w-full overflow-hidden rounded-2xl">
      {/* Graceful Accessible Fallback Banner if tile loading fails */}
      {hasTileError && (
        <div
          role="alert"
          aria-live="polite"
          className="absolute inset-x-4 top-4 z-[1000] flex flex-col gap-2 rounded-xl border border-amber-300 bg-amber-50/95 p-4 text-amber-950 shadow-lg backdrop-blur-sm dark:border-amber-800 dark:bg-amber-950/95 dark:text-amber-100"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
            <div className="flex-1 text-xs">
              <p className="font-bold text-sm">
                Interactive map tiles are unavailable; aggregate crowd insight remains available.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                <span>
                  <strong>Location:</strong> {zone.name}
                </span>
                <span>
                  <strong>Risk Level:</strong>{' '}
                  <span
                    className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${meta.badgeClass}`}
                  >
                    {zone.riskLevel}
                  </span>
                </span>
                <span>
                  <strong>Live Crowd:</strong> {zone.crowdCount.toLocaleString()} /{' '}
                  {zone.capacity.toLocaleString()} persons ({zone.capacityUtilizationPercent}%)
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      <MapContainer
        key={`${zone.id}-${zone.coordinates.join(',')}`}
        center={zone.coordinates}
        zoom={15}
        scrollWheelZoom={false}
        className="h-full min-h-[320px] sm:min-h-[420px] w-full z-0"
        style={{ height: '100%', minHeight: '320px', width: '100%' }}
      >
        <MapRecenterController center={zone.coordinates} />

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          eventHandlers={{
            tileerror: () => {
              setHasTileError(true);
            },
          }}
        />

        {/* Single Density Circle Overlay for Searched Location */}
        <Circle
          center={zone.coordinates}
          radius={zone.radiusMeters}
          pathOptions={{
            color: meta.hex,
            fillColor: meta.fillHex,
            fillOpacity: 0.35,
            weight: 3,
          }}
        />

        {/* Pin Marker */}
        <Marker position={zone.coordinates} icon={markerIcon}>
          <Popup className="crowdpulse-popup">
            <div className="p-1 min-w-[210px] text-zinc-900 font-sans">
              <div className="flex items-center justify-between gap-2 border-b border-zinc-200 pb-1.5">
                <h4 className="font-bold text-sm text-zinc-900">{zone.name}</h4>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${meta.badgeClass}`}
                >
                  {zone.riskLevel}
                </span>
              </div>

              <div className="mt-2 space-y-1.5 text-xs text-zinc-700">
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500">Live Crowd:</span>
                  <span className="font-semibold text-zinc-900">
                    {zone.crowdCount.toLocaleString()} / {zone.capacity.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-zinc-500">Capacity Load:</span>
                  <span className="font-semibold text-zinc-900">
                    {zone.capacityUtilizationPercent}%
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-zinc-500">Risk Score:</span>
                  <span className="font-semibold text-zinc-900">{zone.riskScore} / 100</span>
                </div>

                <div className="mt-1.5 pt-1.5 border-t border-zinc-100 text-[11px] leading-snug text-zinc-600">
                  {zone.description}
                </div>

                <div className="mt-2 rounded bg-amber-50 p-1.5 text-[10px] text-amber-800 border border-amber-200/60 font-medium">
                  Synthetic aggregated demo data
                </div>
              </div>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
