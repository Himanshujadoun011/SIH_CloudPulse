/**
 * CrowdPulse Server-Side CSV Data Ingestion
 * Loads and caches synthetic aggregate telemetry records from data/*.csv.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import type { PlaceId } from '@/lib/types/api';

export interface RawDeviceEvent {
  timestamp: string;
  place_id: PlaceId;
  crowd_count: number;
  inbound_count: number;
  outbound_count: number;
  crowd_density_score: number;
  weather_condition: string;
  event_multiplier: number;
}

export interface RawSearchSignal {
  timestamp: string;
  place_id: PlaceId;
  search_interest_score: number;
  search_query_category: string;
}

export interface CombinedObservation {
  timestamp: string;
  placeId: PlaceId;
  crowdCount: number;
  inboundCount: number;
  outboundCount: number;
  crowdDensityScore: number;
  weatherCondition: string;
  eventMultiplier: number;
  searchInterestScore: number;
  searchQueryCategory: string;
}

interface DataCache {
  deviceEventsByPlace: Map<PlaceId, RawDeviceEvent[]>;
  searchSignalsMap: Map<string, RawSearchSignal>; // key: `${timestamp}_${place_id}`
  lastLoaded: number;
}

let cache: DataCache | null = null;

function parseCSVLines(content: string): { headers: string[]; rows: string[][] } {
  const lines = content.trim().split('\n').filter((l) => l.trim().length > 0);
  if (lines.length === 0) return { headers: [], rows: [] };
  const headers = lines[0].split(',').map((h) => h.trim());
  const rows = lines.slice(1).map((line) => line.split(',').map((v) => v.trim()));
  return { headers, rows };
}

export function loadDatasets(): DataCache {
  const dataDir = path.join(process.cwd(), 'data');
  const deviceEventsPath = path.join(dataDir, 'device-events.csv');
  const searchSignalsPath = path.join(dataDir, 'search-signals.csv');

  if (!fs.existsSync(deviceEventsPath) || !fs.existsSync(searchSignalsPath)) {
    throw new Error('Synthetic crowd CSV datasets are missing in data/ directory.');
  }

  const deviceContent = fs.readFileSync(deviceEventsPath, 'utf-8');
  const searchContent = fs.readFileSync(searchSignalsPath, 'utf-8');

  const { rows: devRows } = parseCSVLines(deviceContent);
  const { rows: searchRows } = parseCSVLines(searchContent);

  const deviceEventsByPlace = new Map<PlaceId, RawDeviceEvent[]>();
  const searchSignalsMap = new Map<string, RawSearchSignal>();

  for (const row of devRows) {
    if (row.length < 8) continue;
    const [timestamp, place_id, crowd_count, inbound_count, outbound_count, crowd_density_score, weather_condition, event_multiplier] = row;
    const event: RawDeviceEvent = {
      timestamp,
      place_id: place_id as PlaceId,
      crowd_count: parseInt(crowd_count, 10) || 0,
      inbound_count: parseInt(inbound_count, 10) || 0,
      outbound_count: parseInt(outbound_count, 10) || 0,
      crowd_density_score: parseFloat(crowd_density_score) || 0,
      weather_condition,
      event_multiplier: parseFloat(event_multiplier) || 1.0,
    };

    const list = deviceEventsByPlace.get(event.place_id) || [];
    list.push(event);
    deviceEventsByPlace.set(event.place_id, list);
  }

  for (const row of searchRows) {
    if (row.length < 4) continue;
    const [timestamp, place_id, search_interest_score, search_query_category] = row;
    const signal: RawSearchSignal = {
      timestamp,
      place_id: place_id as PlaceId,
      search_interest_score: parseInt(search_interest_score, 10) || 0,
      search_query_category,
    };
    const key = `${timestamp}_${place_id}`;
    searchSignalsMap.set(key, signal);
  }

  // Sort each place's records chronologically
  for (const [placeId, list] of deviceEventsByPlace.entries()) {
    list.sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
    deviceEventsByPlace.set(placeId, list);
  }

  cache = {
    deviceEventsByPlace,
    searchSignalsMap,
    lastLoaded: Date.now(),
  };

  return cache;
}

import { getPlaceById } from '@/lib/places';
import { getLocalHourFraction, getPlaceDiurnalFraction } from '@/lib/operating-hours';

/**
 * Retrieves the most recent real-time observation for a given place ID,
 * calibrated to the current time-of-day diurnal demand curve with real-time micro-fluctuations.
 */
export function getLatestCrowdObservation(placeId: PlaceId): CombinedObservation | null {
  const place = getPlaceById(placeId);
  if (!place) return null;

  const now = Date.now();
  const localH = getLocalHourFraction(now, 5.5);
  const baseFraction = getPlaceDiurnalFraction(placeId, localH, 'summer');

  // Real-time minute tick fluctuation: ±3% deterministic variance per 30-sec cycle
  const cycleSec = Math.floor(now / 30000);
  const jitter = Math.sin(cycleSec * 1.7) * 0.035;
  const effectiveFraction = Math.max(0.02, Math.min(0.98, baseFraction + jitter));

  const capacity = place.capacity || 5000;
  const crowdCount = Math.max(15, Math.round(effectiveFraction * capacity));
  const inboundCount = Math.round(crowdCount * (0.07 + Math.sin(cycleSec * 0.9) * 0.03));
  const outboundCount = Math.round(crowdCount * (0.06 + Math.cos(cycleSec * 0.9) * 0.025));
  const crowdDensityScore = parseFloat((effectiveFraction * 100).toFixed(1));

  // Search interest score derived from real-time venue demand
  const searchInterestScore = Math.min(100, Math.max(10, Math.round(effectiveFraction * 95 + 5)));

  return {
    timestamp: new Date(now).toISOString(),
    placeId,
    crowdCount,
    inboundCount,
    outboundCount,
    crowdDensityScore,
    weatherCondition: 'Clear',
    eventMultiplier: effectiveFraction > 0.75 ? 1.4 : 1.0,
    searchInterestScore,
    searchQueryCategory: 'darshan_schedule',
  };
}

