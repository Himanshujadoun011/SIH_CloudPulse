/**
 * CrowdPulse API Validation Schemas (Zod)
 * Validates request inputs and output response contracts.
 */

import { z } from 'zod';

export const PlaceIdSchema = z.enum([
  'somnath-temple',
  'railway-station',
  'parking-zone',
  'mathura-janmabhoomi',
]);

export const PlaceSchema = z.object({
  id: PlaceIdSchema,
  name: z.string().min(1, 'Place name is required'),
  capacity: z.number().int().positive('Capacity must be a positive integer'),
});

export const PlacesResponseSchema = z.object({
  places: z.array(PlaceSchema),
});

export const HealthResponseSchema = z.object({
  status: z.literal('ok'),
  service: z.string().min(1),
  dataMode: z.literal('synthetic'),
});

export const ApiErrorResponseSchema = z.object({
  error: z.string(),
  message: z.string(),
});

export const SuppressedDataResponseSchema = z.object({
  available: z.literal(false),
  reason: z.literal('INSUFFICIENT_AGGREGATE_DATA'),
  message: z.string(),
});

export const RiskLevelSchema = z.enum(['Low', 'Moderate', 'High', 'Critical']);

export const LiveCrowdDataSchema = z.object({
  available: z.literal(true),
  placeId: PlaceIdSchema,
  timestamp: z.string().min(1),
  crowdCount: z.number().int().min(0),
  capacity: z.number().int().positive(),
  capacityUtilizationPercent: z.number().min(0),
  inboundCount: z.number().int().min(0),
  outboundCount: z.number().int().min(0),
  searchInterestScore: z.number().min(0).max(100),
  eventMultiplier: z.number().min(0),
  riskScore: z.number().int().min(0).max(100),
  riskLevel: RiskLevelSchema,
  isSyntheticData: z.literal(true),
});

export const LiveCrowdResponseSchema = z.union([
  LiveCrowdDataSchema,
  SuppressedDataResponseSchema,
]);

export const ForecastRangeSchema = z.enum(['24h', '7d']);

export const SeasonSchema = z.enum(['summer', 'winter']);

export const ForecastPointSchema = z.object({
  timestamp: z.string().min(1),
  predictedCrowdCount: z.number().int().min(0),
  lowerBound: z.number().int().min(0),
  upperBound: z.number().int().min(0),
  riskLevel: RiskLevelSchema,
});

export const CrowdForecastDataSchema = z.object({
  available: z.literal(true),
  placeId: PlaceIdSchema,
  range: ForecastRangeSchema,
  generatedAt: z.string().min(1),
  isSyntheticData: z.literal(true),
  forecast: z.array(ForecastPointSchema).min(1),
});

export const CrowdForecastResponseSchema = z.union([
  CrowdForecastDataSchema,
  SuppressedDataResponseSchema,
]);

