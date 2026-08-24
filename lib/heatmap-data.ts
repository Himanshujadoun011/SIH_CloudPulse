/**
 * CrowdPulse Heatmap & Geospatial Zone Data
 * Provides aggregate simulated crowd zones and risk styling metadata for Leaflet visualizations.
 */

import type { PlaceId, RiskLevel } from '@/lib/types/api';

export interface CrowdZone {
  id: PlaceId;
  name: string;
  coordinates: [number, number]; // [latitude, longitude]
  crowdCount: number;
  capacity: number;
  capacityUtilizationPercent: number;
  riskScore: number;
  riskLevel: RiskLevel;
  radiusMeters: number;
  description: string;
  recommendedAction: string;
  lastUpdated: string;
  isSyntheticData: true;
}

export const CROWD_ZONES: CrowdZone[] = [
  {
    id: 'somnath-temple',
    name: 'Shree Somnath Temple',
    coordinates: [20.888, 70.4012],
    crowdCount: 6420,
    capacity: 8000,
    capacityUtilizationPercent: 80.25,
    riskScore: 82,
    riskLevel: 'Critical',
    radiusMeters: 420,
    description: 'Main sanctum complex, circumambulation path, and darshan queue corridors.',
    recommendedAction: 'Deploy queue-management staff, open auxiliary exit corridors, and stagger entries.',
    lastUpdated: '2026-08-24T09:00:00.000Z',
    isSyntheticData: true,
  },
  {
    id: 'railway-station',
    name: 'Railway Station',
    coordinates: [20.912, 70.366],
    crowdCount: 1850,
    capacity: 4000,
    capacityUtilizationPercent: 46.25,
    riskScore: 48,
    riskLevel: 'Moderate',
    radiusMeters: 320,
    description: 'Terminal platforms, ticketing hall, and connecting auto/bus stands.',
    recommendedAction: 'Monitor upcoming train arrival batches; normal passenger throughput.',
    lastUpdated: '2026-08-24T09:00:00.000Z',
    isSyntheticData: true,
  },
  {
    id: 'parking-zone',
    name: 'Parking Zone',
    coordinates: [20.8895, 70.4055],
    crowdCount: 420,
    capacity: 1500,
    capacityUtilizationPercent: 28.0,
    riskScore: 24,
    riskLevel: 'Low',
    radiusMeters: 240,
    description: 'Designated multi-tier vehicle parking grounds and electric shuttle staging area.',
    recommendedAction: 'Ample parking spots available; unobstructed traffic entry corridors.',
    lastUpdated: '2026-08-24T09:00:00.000Z',
    isSyntheticData: true,
  },
  {
    id: 'mathura-janmabhoomi',
    name: 'Shri Krishna Janmasthan Temple, Mathura',
    coordinates: [27.505, 77.669],
    crowdCount: 7850,
    capacity: 10000,
    capacityUtilizationPercent: 78.5,
    riskScore: 76,
    riskLevel: 'High',
    radiusMeters: 450,
    description: 'Main Janmasthan sanctum complex, Garbha Griha corridors, Bhagvat Bhavan, and Potra Kund circumambulation path.',
    recommendedAction: 'Deploy auxiliary queue marshals at Deeg Gate and open bypass holding lawns B & C.',
    lastUpdated: '2026-08-24T09:00:00.000Z',
    isSyntheticData: true,
  },
];

export function getCrowdZones(): CrowdZone[] {
  return CROWD_ZONES;
}

export function getCrowdZoneById(id: PlaceId): CrowdZone | undefined {
  return CROWD_ZONES.find((z) => z.id === id);
}

export interface RiskColorMeta {
  hex: string;
  fillHex: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  badgeClass: string;
}

export function getRiskColorMeta(riskLevel: RiskLevel): RiskColorMeta {
  switch (riskLevel) {
    case 'Critical':
      return {
        hex: '#ef4444',
        fillHex: '#ef4444',
        bgClass: 'bg-red-500/15',
        textClass: 'text-red-700 dark:text-red-400',
        borderClass: 'border-red-500/30',
        badgeClass:
          'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300 border-red-300 dark:border-red-800',
      };
    case 'High':
      return {
        hex: '#f97316',
        fillHex: '#f97316',
        bgClass: 'bg-orange-500/15',
        textClass: 'text-orange-700 dark:text-orange-400',
        borderClass: 'border-orange-500/30',
        badgeClass:
          'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300 border-orange-300 dark:border-orange-800',
      };
    case 'Moderate':
      return {
        hex: '#eab308',
        fillHex: '#eab308',
        bgClass: 'bg-yellow-500/15',
        textClass: 'text-yellow-700 dark:text-yellow-400',
        borderClass: 'border-yellow-500/30',
        badgeClass:
          'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/60 dark:text-yellow-300 border-yellow-300 dark:border-yellow-800',
      };
    case 'Low':
    default:
      return {
        hex: '#22c55e',
        fillHex: '#22c55e',
        bgClass: 'bg-emerald-500/15',
        textClass: 'text-emerald-700 dark:text-emerald-400',
        borderClass: 'border-emerald-500/30',
        badgeClass:
          'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
      };
  }
}

