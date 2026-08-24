/**
 * GET /api/crowd/live?placeId=<place_id>
 * Returns the most recent live aggregate crowd metrics, risk scores, and search signals.
 * Enforces strict k-anonymity (suppressing responses when crowdCount < 10).
 */

import { NextRequest, NextResponse } from 'next/server';
import { getPlaceById } from '@/lib/places';
import { getLatestCrowdObservation } from '@/lib/crowd-data';
import { calculateCrowdRisk } from '@/lib/crowd-scoring';
import { somnathDiurnalCurve, getLocalHourFraction } from '@/lib/operating-hours';
import {
  PlaceIdSchema,
  SeasonSchema,
  LiveCrowdDataSchema,
  SuppressedDataResponseSchema,
} from '@/lib/validations/api';
import type { LiveCrowdData, SuppressedDataResponse } from '@/lib/types/api';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rawPlaceId = searchParams.get('placeId');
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

    // 2. Validate optional season query parameter ('summer' or 'winter')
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

    // 2. Fetch latest telemetry observation
    const observation = getLatestCrowdObservation(placeId);
    if (!observation) {
      return NextResponse.json(
        {
          error: 'Not Found',
          message: 'No crowd telemetry data found for the requested place.',
        },
        { status: 404 }
      );
    }

    // 3. K-Anonymity Threshold Check (crowdCount < 10)
    if (observation.crowdCount < 10) {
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

    // 4. Seasonal modulation if requested for Somnath Temple
    let crowdCount = observation.crowdCount;
    let inboundCount = observation.inboundCount;
    let outboundCount = observation.outboundCount;

    if (placeId === 'somnath-temple' && season === 'winter') {
      const utcMs = Date.parse(observation.timestamp);
      const localH = getLocalHourFraction(utcMs, 5.5);
      const summerFactor = Math.max(0.01, somnathDiurnalCurve(localH, 'summer'));
      const winterFactor = somnathDiurnalCurve(localH, 'winter');
      const ratio = winterFactor / summerFactor;
      crowdCount = Math.round(crowdCount * ratio);
      inboundCount = Math.round(inboundCount * ratio);
      outboundCount = Math.round(outboundCount * ratio);
    }

    // 5. Calculate Risk Metrics & Utilization
    const scoring = calculateCrowdRisk({
      crowdCount,
      capacity: place.capacity,
      inboundCount,
      outboundCount,
      searchInterestScore: observation.searchInterestScore,
      eventMultiplier: observation.eventMultiplier,
    });

    // 6. Construct & Validate Live Response
    const livePayload: LiveCrowdData = {
      available: true,
      placeId: observation.placeId,
      timestamp: observation.timestamp,
      crowdCount,
      capacity: place.capacity,
      capacityUtilizationPercent: scoring.capacityUtilizationPercent,
      inboundCount,
      outboundCount,
      searchInterestScore: observation.searchInterestScore,
      eventMultiplier: observation.eventMultiplier,
      riskScore: scoring.riskScore,
      riskLevel: scoring.riskLevel,
      isSyntheticData: true,
    };

    const validatedPayload = LiveCrowdDataSchema.parse(livePayload);

    return NextResponse.json(validatedPayload, {
      status: 200,
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch {
    console.error('[ApiError]', {
      timestamp: new Date().toISOString(),
      route: '/api/crowd/live',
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

