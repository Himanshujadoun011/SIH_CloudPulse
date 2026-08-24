/**
 * CrowdPulse Shared Place Metadata
 * Reusable, server-safe metadata definitions for demo locations.
 */

import type { Place, PlaceId } from '@/lib/types/api';
import { PlaceIdSchema } from '@/lib/validations/api';

export const PLACES: Place[] = [
  {
    id: 'somnath-temple',
    name: 'Shree Somnath Temple',
    capacity: 8000,
  },
  {
    id: 'railway-station',
    name: 'Railway Station',
    capacity: 4000,
  },
  {
    id: 'parking-zone',
    name: 'Parking Zone',
    capacity: 1500,
  },
  {
    id: 'mathura-janmabhoomi',
    name: 'Shri Krishna Janmasthan Temple, Mathura',
    capacity: 10000,
  },
];

export const ALLOWED_PLACE_IDS: PlaceId[] = [
  'somnath-temple',
  'railway-station',
  'parking-zone',
  'mathura-janmabhoomi',
];

export function getPlaces(): Place[] {
  return PLACES;
}

export function getPlaceById(id: string): Place | undefined {
  return PLACES.find((p) => p.id === id);
}

export function isValidPlaceId(id: string): id is PlaceId {
  return PlaceIdSchema.safeParse(id).success;
}

