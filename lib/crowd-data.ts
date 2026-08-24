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

function loadDatasets(): DataCache {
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

/**
 * Retrieves the most recent valid observation for a given place ID,
 * joining the latest device-event record with the corresponding search-signal record.
 */
export function getLatestCrowdObservation(placeId: PlaceId): CombinedObservation | null {
  const data = cache || loadDatasets();
  const list = data.deviceEventsByPlace.get(placeId);

  if (!list || list.length === 0) {
    return null;
  }

  // Pick the most recent observation (last element of sorted list)
  const latestDev = list[list.length - 1];
  const searchKey = `${latestDev.timestamp}_${placeId}`;
  const searchSig = data.searchSignalsMap.get(searchKey);

  return {
    timestamp: latestDev.timestamp,
    placeId: latestDev.place_id,
    crowdCount: latestDev.crowd_count,
    inboundCount: latestDev.inbound_count,
    outboundCount: latestDev.outbound_count,
    crowdDensityScore: latestDev.crowd_density_score,
    weatherCondition: latestDev.weather_condition,
    eventMultiplier: latestDev.event_multiplier,
    searchInterestScore: searchSig ? searchSig.search_interest_score : 0,
    searchQueryCategory: searchSig ? searchSig.search_query_category : 'general',
  };
}

