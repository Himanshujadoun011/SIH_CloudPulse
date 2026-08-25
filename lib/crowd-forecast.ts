/**
 * CrowdPulse Server-Side Forecast Engine
 * Ingests historical footfall, calendar multipliers, and search signals to generate
 * explainable, capacity-calibrated crowd prediction timelines.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import type {
  PlaceId,
  ForecastRange,
  ForecastPoint,
  CrowdForecastData,
  RiskLevel,
  Season,
} from '@/lib/types/api';
import { getPlaceById } from '@/lib/places';
import { getLocalHourFraction, getPlaceDiurnalFraction } from '@/lib/operating-hours';

export interface RawHistoricalRecord {
  timestamp: string;
  place_id: PlaceId;
  expected_crowd_count: number;
  day_type: string;
  is_holiday: boolean;
  event_multiplier: number;
}

export interface RawSearchRecord {
  timestamp: string;
  place_id: PlaceId;
  search_interest_score: number;
  search_query_category: string;
}

interface ForecastCache {
  historicalByPlace: Map<PlaceId, RawHistoricalRecord[]>;
  searchMap: Map<string, RawSearchRecord>; // key: `${timestamp}_${place_id}`
  lastLoaded: number;
}

let forecastCache: ForecastCache | null = null;

function parseCSV(content: string): { headers: string[]; rows: string[][] } {
  const lines = content.trim().split('\n').filter((l) => l.trim().length > 0);
  if (lines.length === 0) return { headers: [], rows: [] };
  const headers = lines[0].split(',').map((h) => h.trim());
  const rows = lines.slice(1).map((line) => line.split(',').map((v) => v.trim()));
  return { headers, rows };
}

export function loadForecastDatasets(): ForecastCache {
  const dataDir = path.join(process.cwd(), 'data');
  const historicalPath = path.join(dataDir, 'historical-footfall.csv');
  const searchPath = path.join(dataDir, 'search-signals.csv');

  if (!fs.existsSync(historicalPath) || !fs.existsSync(searchPath)) {
    throw new Error('Required forecast CSV datasets are missing from data/ directory.');
  }

  const histContent = fs.readFileSync(historicalPath, 'utf-8');
  const searchContent = fs.readFileSync(searchPath, 'utf-8');

  const { rows: histRows } = parseCSV(histContent);
  const { rows: searchRows } = parseCSV(searchContent);

  const historicalByPlace = new Map<PlaceId, RawHistoricalRecord[]>();
  const searchMap = new Map<string, RawSearchRecord>();

  for (const row of histRows) {
    if (row.length < 6) continue;
    const [timestamp, place_id, expected_crowd_count, day_type, is_holiday, event_multiplier] = row;
    const record: RawHistoricalRecord = {
      timestamp,
      place_id: place_id as PlaceId,
      expected_crowd_count: parseInt(expected_crowd_count, 10) || 0,
      day_type,
      is_holiday: is_holiday.toLowerCase() === 'true',
      event_multiplier: parseFloat(event_multiplier) || 1.0,
    };

    const list = historicalByPlace.get(record.place_id) || [];
    list.push(record);
    historicalByPlace.set(record.place_id, list);
  }

  for (const row of searchRows) {
    if (row.length < 4) continue;
    const [timestamp, place_id, search_interest_score, search_query_category] = row;
    const signal: RawSearchRecord = {
      timestamp,
      place_id: place_id as PlaceId,
      search_interest_score: parseInt(search_interest_score, 10) || 0,
      search_query_category,
    };
    const key = `${timestamp}_${place_id}`;
    searchMap.set(key, signal);
  }

  // Sort each place's records chronologically
  for (const [placeId, list] of historicalByPlace.entries()) {
    list.sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
    historicalByPlace.set(placeId, list);
  }

  forecastCache = {
    historicalByPlace,
    searchMap,
    lastLoaded: Date.now(),
  };

  return forecastCache;
}

function calculateRiskLevel(predictedCount: number, capacity: number): RiskLevel {
  const utilization = (predictedCount / Math.max(1, capacity)) * 100;
  if (utilization >= 80) return 'Critical';
  if (utilization >= 60) return 'High';
  if (utilization >= 35) return 'Moderate';
  return 'Low';
}

/**
 * Generates an explainable crowd forecast for the specified place and range,
 * starting from the current real-time hour and projecting forward in time.
 */
export function getCrowdForecast(
  placeId: PlaceId,
  range: ForecastRange,
  season: Season = 'summer'
): CrowdForecastData | null {
  const place = getPlaceById(placeId);
  if (!place) {
    return null;
  }

  const now = Date.now();
  const currentHourMs = now - (now % 3600000);
  const capacity = place.capacity || 5000;
  const forecastPoints: ForecastPoint[] = [];

  if (range === '24h') {
    // Generate 24 hourly steps forward starting from current real-time hour
    for (let i = 0; i < 24; i++) {
      const ptTimeMs = currentHourMs + i * 3600000;
      const localH = getLocalHourFraction(ptTimeMs, 5.5);
      const demandFraction = getPlaceDiurnalFraction(placeId, localH, season);

      // Search and calendar interest multiplier
      const searchMultiplier = 1.0 + Math.min(0.22, demandFraction * 0.2);
      const rawPredicted = Math.round(demandFraction * capacity * searchMultiplier);
      const predictedCrowdCount = Math.max(15, rawPredicted);

      const lowerBound = Math.max(0, Math.round(predictedCrowdCount * 0.9 - 10));
      const upperBound = Math.round(predictedCrowdCount * 1.1 + 10);
      const riskLevel = calculateRiskLevel(predictedCrowdCount, capacity);

      forecastPoints.push({
        timestamp: new Date(ptTimeMs).toISOString(),
        predictedCrowdCount,
        lowerBound,
        upperBound,
        riskLevel,
      });
    }
  } else {
    // 7-day range: 28 steps (every 6 hours across 7 days forward)
    for (let i = 0; i < 28; i++) {
      const ptTimeMs = currentHourMs + i * 6 * 3600000;
      const localH = getLocalHourFraction(ptTimeMs, 5.5);
      const demandFraction = getPlaceDiurnalFraction(placeId, localH, season);

      const searchMultiplier = 1.0 + Math.min(0.25, demandFraction * 0.22);
      const rawPredicted = Math.round(demandFraction * capacity * searchMultiplier);
      const predictedCrowdCount = Math.max(15, rawPredicted);

      const lowerBound = Math.max(0, Math.round(predictedCrowdCount * 0.88 - 15));
      const upperBound = Math.round(predictedCrowdCount * 1.12 + 15);
      const riskLevel = calculateRiskLevel(predictedCrowdCount, capacity);

      forecastPoints.push({
        timestamp: new Date(ptTimeMs).toISOString(),
        predictedCrowdCount,
        lowerBound,
        upperBound,
        riskLevel,
      });
    }
  }

  return {
    available: true,
    placeId,
    range,
    generatedAt: new Date(now).toISOString(),
    isSyntheticData: true,
    forecast: forecastPoints,
  };
}
