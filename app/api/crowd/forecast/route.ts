/**
 * GET /api/crowd/forecast?placeId=<id>&range=24h|7d
 * Returns time-series prediction points with confidence intervals and risk levels.
 * Enforces K-anonymity privacy rules and validates query inputs.
 */

import { NextRequest, NextResponse } from 'next/server';
import { getPlaceById } from '@/lib/places';
import { getCrowdForecast } from '@/lib/crowd-forecast';
import {
  PlaceIdSchema,
  ForecastRangeSchema,
  SeasonSchema,
  CrowdForecastDataSchema,
  SuppressedDataResponseSchema,
} from '@/lib/validations/api';
import type { SuppressedDataResponse } from '@/lib/types/api';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rawPlaceId = searchParams.get('placeId');
    const rawRange = searchParams.get('range');
    const rawSeason = searchParams.get('season');

    // 1. Validate placeId query parameter
    const placeIdResult = PlaceIdSchema.safeParse(rawPlaceId);
    if (!placeIdResult.success) {
      return NextResponse.json(
        {
          error: 'Bad Request',
          message:
            'Invalid or missing placeId parameter. Allowed values: somnath-temple, railway-station, parking-zone, mathura-janmabhoomi.',
        },
        { status: 400 }
      );
    }

    // 2. Validate range query parameter ('24h' or '7d')
    const rangeResult = ForecastRangeSchema.safeParse(rawRange);
    if (!rangeResult.success) {
      return NextResponse.json(
        {
          error: 'Bad Request',
          message:
            "Invalid or missing range parameter. Allowed values: '24h' or '7d'.",
        },
        { status: 400 }
      );
    }

    // 3. Validate optional season query parameter ('summer' or 'winter')
    let season: 'summer' | 'winter' = 'summer';
    if (rawSeason !== null) {
      const seasonResult = SeasonSchema.safeParse(rawSeason);
      if (!seasonResult.success) {
        return NextResponse.json(
          {
            error: 'Bad Request',
            message: "Invalid season parameter. Allowed values: 'summer' or 'winter'.",
          },
          { status: 400 }
        );
      }
      season = seasonResult.data;
    }

    const placeId = placeIdResult.data;
    const range = rangeResult.data;

    const place = getPlaceById(placeId);
    if (!place) {
      return NextResponse.json(
        {
          error: 'Not Found',
          message: 'Place metadata not found for the requested placeId.',
        },
        { status: 404 }
      );
    }

    // 4. Generate Forecast Timeline
    const forecastData = getCrowdForecast(placeId, range, season);
    if (!forecastData || forecastData.forecast.length === 0) {
      return NextResponse.json(
        {
          error: 'Not Found',
          message: 'No historical crowd telemetry found for the requested place.',
        },
        { status: 404 }
      );
    }

    // 4. K-Anonymity Threshold Check (Ensure no individual point exposes < 10)
    const hasLowCount = forecastData.forecast.some((pt) => pt.predictedCrowdCount < 10);
    if (hasLowCount) {
      const suppressedPayload: SuppressedDataResponse = {
        available: false,
        reason: 'INSUFFICIENT_AGGREGATE_DATA',
        message:
          'Crowd data is unavailable because the minimum aggregation threshold has not been reached.',
      };

      const validatedSuppressed = SuppressedDataResponseSchema.parse(suppressedPayload);
      return NextResponse.json(validatedSuppressed, {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      });
    }

    // 5. Validate & Return Response Payload
    const validatedPayload = CrowdForecastDataSchema.parse(forecastData);

    return NextResponse.json(validatedPayload, {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch {
    console.error('[ApiError]', {
      timestamp: new Date().toISOString(),
      route: '/api/crowd/forecast',
      category: 'INTERNAL_SERVER_ERROR',
    });

    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: 'An unexpected error occurred while processing the request.',
      },
      { status: 500 }
    );
  }
}

