/**
 * GET /api/health
 * Returns service status and data mode.
 */

import { NextResponse } from 'next/server';
import { HealthResponseSchema } from '@/lib/validations/api';

export async function GET() {
  try {
    const data = HealthResponseSchema.parse({
      status: 'ok',
      service: 'crowdpulse-api',
      dataMode: 'synthetic',
    });

    return NextResponse.json(data, {
      status: 200,
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch {
    console.error('[ApiError]', {
      timestamp: new Date().toISOString(),
      route: '/api/health',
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
