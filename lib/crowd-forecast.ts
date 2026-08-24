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
import { somnathDiurnalCurve, getLocalHourFraction } from '@/lib/operating-hours';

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

function loadForecastDatasets(): ForecastCache {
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
 * Generates an explainable crowd forecast for the specified place and range.
 */
export function getCrowdForecast(
  placeId: PlaceId,
  range: ForecastRange,
  season: Season = 'summer'
): CrowdForecastData | null {
  const data = forecastCache || loadForecastDatasets();
  const place = getPlaceById(placeId);
  const records = data.historicalByPlace.get(placeId);

  if (!place || !records || records.length === 0) {
    return null;
  }

  const generatedAt = records[records.length - 1]?.timestamp || new Date().toISOString();
  let selectedRecords: RawHistoricalRecord[] = [];

  if (range === '24h') {
    // Last 24 hours of data, sampled at hourly intervals (:00:00 timestamps)
    // 24 hours = 96 intervals of 15-mins -> filter for top-of-hour
    const lastDayRecords = records.slice(-96);
    selectedRecords = lastDayRecords.filter((r) => r.timestamp.includes(':00:00'));
    // Ensure we have exactly 24 points (or fallback to step of 4)
    if (selectedRecords.length < 24) {
      selectedRecords = [];
      for (let i = 0; i < lastDayRecords.length; i += 4) {
        selectedRecords.push(lastDayRecords[i]);
      }
    }
  } else {
    // 7-day range: sampled every 6 hours across the full 7-day history (28 points)
    selectedRecords = records.filter(
      (r) =>
        r.timestamp.includes('T00:00:00') ||
        r.timestamp.includes('T06:00:00') ||
        r.timestamp.includes('T12:00:00') ||
        r.timestamp.includes('T18:00:00')
    );
    if (selectedRecords.length < 28) {
      selectedRecords = [];
      const step = Math.floor(records.length / 28);
      for (let i = 0; i < records.length; i += step) {
        selectedRecords.push(records[i]);
        if (selectedRecords.length === 28) break;
      }
    }
  }

  const forecastPoints: ForecastPoint[] = selectedRecords.map((rec) => {
    const searchKey = `${rec.timestamp}_${placeId}`;
    const searchSignal = data.searchMap.get(searchKey);
    const searchScore = searchSignal ? searchSignal.search_interest_score : 20;

    // Explainable formula: Base footfall modulated by search multiplier
    const searchMultiplier = 1.0 + (Math.max(0, searchScore - 20) / 100) * 0.22;
    let rawPredicted = Math.round(rec.expected_crowd_count * searchMultiplier);

    // Apply seasonal modulation for Somnath Temple when winter is selected
    if (placeId === 'somnath-temple' && season === 'winter') {
      const utcMs = Date.parse(rec.timestamp);
      const localH = getLocalHourFraction(utcMs, 5.5);
      const summerFactor = Math.max(0.01, somnathDiurnalCurve(localH, 'summer'));
      const winterFactor = somnathDiurnalCurve(localH, 'winter');
      const seasonalRatio = winterFactor / summerFactor;
      rawPredicted = Math.round(rawPredicted * seasonalRatio);
    }

    // Retain true forecasted demand (do not cap at capacity to allow UI overflow display)
    const predictedCrowdCount = Math.max(12, rawPredicted);

    const lowerBound = Math.max(0, Math.round(predictedCrowdCount * 0.9 - 10));
    const upperBound = Math.round(predictedCrowdCount * 1.1 + 10);

    const riskLevel = calculateRiskLevel(predictedCrowdCount, place.capacity);

    return {
      timestamp: rec.timestamp,
      predictedCrowdCount,
      lowerBound,
      upperBound,
      riskLevel,
    };
  });

  return {
    available: true,
    placeId,
    range,
    generatedAt,
    isSyntheticData: true,
    forecast: forecastPoints,
  };
}
