/**
 * GET /api/places
 * Returns public metadata for all monitored places.
 */

import { NextResponse } from 'next/server';
import { getPlaces } from '@/lib/places';
import { PlacesResponseSchema } from '@/lib/validations/api';

export async function GET() {
  try {
    const places = getPlaces();
    const data = PlacesResponseSchema.parse({ places });

    return NextResponse.json(data, {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
  } catch {
    console.error('[ApiError]', {
      timestamp: new Date().toISOString(),
      route: '/api/places',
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
