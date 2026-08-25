/**
 * CrowdPulse API Type Contracts
 * Strongly-typed definitions for public API models, health indicators, and error envelopes.
 */

export type PlaceId =
  | 'somnath-temple'
  | 'railway-station'
  | 'parking-zone'
  | 'mathura-janmabhoomi';

export interface Place {
  id: PlaceId;
  name: string;
  capacity: number;
  aliases?: string[];
}

export interface PlacesResponse {
  places: Place[];
}

export interface HealthResponse {
  status: 'ok';
  service: string;
  dataMode: 'synthetic';
}

export interface ApiErrorResponse {
  error: string;
  message: string;
}

export interface SuppressedDataResponse {
  available: false;
  reason: 'INSUFFICIENT_AGGREGATE_DATA';
  message: string;
}
export type RiskLevel = 'Low' | 'Moderate' | 'High' | 'Critical';

export interface LiveCrowdData {
  available: true;
  placeId: PlaceId;
  timestamp: string;
  crowdCount: number;
  capacity: number;
  capacityUtilizationPercent: number;
  inboundCount: number;
  outboundCount: number;
  searchInterestScore: number;
  eventMultiplier: number;
  riskScore: number;
  riskLevel: RiskLevel;
  isSyntheticData: true;
}

export type LiveCrowdResponse = LiveCrowdData | SuppressedDataResponse;

export type ForecastRange = '24h' | '7d';

export type Season = 'summer' | 'winter';

export interface ForecastPoint {
  timestamp: string;
  predictedCrowdCount: number;
  lowerBound: number;
  upperBound: number;
  riskLevel: RiskLevel;
}

export interface CrowdForecastData {
  available: true;
  placeId: PlaceId;
  range: ForecastRange;
  generatedAt: string;
  isSyntheticData: true;
  forecast: ForecastPoint[];
}

export type CrowdForecastResponse = CrowdForecastData | SuppressedDataResponse;
