import type { PlaceId } from '@/lib/types/api';

export type HeatPoint = {
  latitude: number;
  longitude: number;
  intensity: number; // Normalized base intensity: 0.0 to 1.0
  name?: string;
};

export type MapBounds = [
  [number, number], // Southwest [lat, lng]
  [number, number], // Northeast [lat, lng]
];

export type MonitoredArea = {
  placeId: PlaceId;
  center: [number, number];
  bounds: MapBounds;
  heatPoints: HeatPoint[];
};

/**
 * Helper to generate 49 evenly distributed synthetic aggregate grid points
 * with smooth Gaussian density clustering around venue entrances and core sanctums.
 */
function generateVenueGrid(
  bounds: MapBounds,
  focalPoints: Array<{ lat: number; lng: number; weight: number }>,
  rows = 7,
  cols = 7
): HeatPoint[] {
  const [sw, ne] = bounds;
  const latStep = (ne[0] - sw[0]) / (rows + 1);
  const lngStep = (ne[1] - sw[1]) / (cols + 1);

  const points: HeatPoint[] = [];

  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      const lat = Number((sw[0] + r * latStep).toFixed(6));
      const lng = Number((sw[1] + c * lngStep).toFixed(6));

      // Calculate composite density from focal points using Gaussian decay
      let maxIntensity = 0.22; // base ambient density
      for (const fp of focalPoints) {
        const dLat = (lat - fp.lat) / (ne[0] - sw[0]);
        const dLng = (lng - fp.lng) / (ne[1] - sw[1]);
        const distSq = dLat * dLat * 4 + dLng * dLng * 4;
        const intensity = fp.weight * Math.exp(-distSq * 6.0);
        if (intensity > maxIntensity) {
          maxIntensity = intensity;
        }
      }

      points.push({
        latitude: lat,
        longitude: lng,
        intensity: Number(Math.min(0.98, Math.max(0.2, maxIntensity)).toFixed(2)),
      });
    }
  }

  return points;
}

/**
 * Demo-only coarse aggregate density points.
 * 49 evenly distributed synthetic aggregate points per location,
 * smoothly clustered near the venue entrance/center for continuous blending.
 */
export const AREA_HEATMAPS: Record<PlaceId, MonitoredArea> = {
  'somnath-temple': {
    placeId: 'somnath-temple',
    center: [20.888, 70.4012],
    bounds: [
      [20.8858, 70.3978],
      [20.8904, 70.405],
    ],
    heatPoints: generateVenueGrid(
      [
        [20.8858, 70.3978],
        [20.8904, 70.405],
      ],
      [
        { lat: 20.8881, lng: 70.401, weight: 1.0 }, // Main Sanctum
        { lat: 20.8885, lng: 70.4018, weight: 0.92 }, // Sabha Mandap
        { lat: 20.8889, lng: 70.4026, weight: 0.84 }, // East Queue Corridor
        { lat: 20.8876, lng: 70.4004, weight: 0.78 }, // South Parikrama
        { lat: 20.8895, lng: 70.4008, weight: 0.7 }, // North Pavilion
      ]
    ),
  },

  'railway-station': {
    placeId: 'railway-station',
    center: [20.912, 70.366],
    bounds: [
      [20.91, 70.363],
      [20.914, 70.369],
    ],
    heatPoints: generateVenueGrid(
      [
        [20.91, 70.363],
        [20.914, 70.369],
      ],
      [
        { lat: 20.9121, lng: 70.3662, weight: 0.95 }, // Platform 1 & Concourse
        { lat: 20.9124, lng: 70.3658, weight: 0.88 }, // Ticketing Hall
        { lat: 20.9118, lng: 70.3665, weight: 0.82 }, // Platform 2 & 3 Island
        { lat: 20.9128, lng: 70.3671, weight: 0.74 }, // Exit & Auto Stand
      ]
    ),
  },

  'parking-zone': {
    placeId: 'parking-zone',
    center: [20.8895, 70.4055],
    bounds: [
      [20.8875, 70.4035],
      [20.8915, 70.4075],
    ],
    heatPoints: generateVenueGrid(
      [
        [20.8875, 70.4035],
        [20.8915, 70.4075],
      ],
      [
        { lat: 20.8896, lng: 70.4054, weight: 0.88 }, // Shuttle Boarding & Coaches
        { lat: 20.8892, lng: 70.4058, weight: 0.8 }, // Central Ground Parking
        { lat: 20.8898, lng: 70.405, weight: 0.74 }, // Private Vehicles
        { lat: 20.8885, lng: 70.4065, weight: 0.65 }, // Inflow Gate
      ]
    ),
  },

  'mathura-janmabhoomi': {
    placeId: 'mathura-janmabhoomi',
    center: [27.505, 77.669],
    bounds: [
      [27.503, 77.666],
      [27.507, 77.672],
    ],
    heatPoints: generateVenueGrid(
      [
        [27.503, 77.666],
        [27.507, 77.672],
      ],
      [
        { lat: 27.5052, lng: 77.6691, weight: 1.0 }, // Main Janmasthan Sanctum
        { lat: 27.5055, lng: 77.6696, weight: 0.94 }, // Bhagvat Bhavan Assembly
        { lat: 27.5058, lng: 77.6702, weight: 0.86 }, // Deeg Gate Corridor
        { lat: 27.5048, lng: 77.6685, weight: 0.8 }, // Potra Kund Parikrama
        { lat: 27.5062, lng: 77.6688, weight: 0.72 }, // North Shaded Walkway
      ]
    ),
  },
};

export function getAreaHeatmap(placeId: PlaceId): MonitoredArea | undefined {
  return AREA_HEATMAPS[placeId];
}