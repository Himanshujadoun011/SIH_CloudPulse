/**
 * CrowdPulse Local Place Search & Alias Resolution Engine
 * Matches search queries locally against authorized places from /api/places with alias mappings.
 */

import type { Place, PlaceId } from '@/lib/types/api';

export interface PlaceAliasMap {
  [key: string]: PlaceId;
}

// Canonical alias mappings for case-insensitive local search
export const PLACE_ALIASES: Record<PlaceId, string[]> = {
  'somnath-temple': [
    'somnath',
    'somnath temple',
    'shree somnath',
    'shree somnath temple',
    'temple',
    'mandir',
    'sanctum',
    'main temple',
  ],
  'railway-station': [
    'railway station',
    'station',
    'railway',
    'train',
    'train station',
    'veraval station',
    'junction',
  ],
  'parking-zone': [
    'parking',
    'parking zone',
    'parking lot',
    'parking ground',
    'vehicle parking',
    'shuttle parking',
  ],
  'mathura-janmabhoomi': [
    'mathura',
    'krishna janmabhoomi',
    'shri krishna janmabhoomi',
    'janmabhoomi',
    'shri krishna janmasthan',
    'janmasthan',
    'shri krishna janmasthan temple',
    'shri krishna janmasthan temple, mathura',
    'mathura temple',
  ],
};

export interface SearchResult {
  match: Place | null;
  suggestions: Place[];
  isKnown: boolean;
  query: string;
}

/**
 * Normalizes input strings for robust case-insensitive substring matching.
 */
function normalize(str: string): string {
  return str.toLowerCase().trim().replace(/[-_]+/g, ' ');
}

/**
 * Searches places against name, ID, and alias dictionary.
 */
export function searchPlaces(rawQuery: string, places: Place[]): SearchResult {
  const query = normalize(rawQuery);

  if (!query) {
    return {
      match: null,
      suggestions: places,
      isKnown: true,
      query: rawQuery,
    };
  }

  // 1. Direct Place ID Match
  const directIdMatch = places.find(
    (p) => normalize(p.id) === query || p.id === query.replace(/\s+/g, '-')
  );
  if (directIdMatch) {
    return {
      match: directIdMatch,
      suggestions: [directIdMatch],
      isKnown: true,
      query: rawQuery,
    };
  }

  // 2. Direct Name Exact Match
  const directNameMatch = places.find((p) => normalize(p.name) === query);
  if (directNameMatch) {
    return {
      match: directNameMatch,
      suggestions: [directNameMatch],
      isKnown: true,
      query: rawQuery,
    };
  }

  // 3. Alias Dictionary Match
  for (const place of places) {
    const aliases = PLACE_ALIASES[place.id] || [];
    const hasAliasMatch = aliases.some((alias) => normalize(alias) === query);
    if (hasAliasMatch) {
      return {
        match: place,
        suggestions: [place],
        isKnown: true,
        query: rawQuery,
      };
    }
  }

  // 4. Substring / Prefix Autocomplete Match across Name, ID, and Aliases
  const suggestions = places.filter((place) => {
    const normName = normalize(place.name);
    const normId = normalize(place.id);
    const aliases = PLACE_ALIASES[place.id] || [];

    if (normName.includes(query) || normId.includes(query)) return true;

    return aliases.some((alias) => {
      const normAlias = normalize(alias);
      return normAlias.includes(query) || query.includes(normAlias);
    });
  });

  if (suggestions.length > 0) {
    return {
      match: suggestions.length === 1 ? suggestions[0] : null,
      suggestions,
      isKnown: true,
      query: rawQuery,
    };
  }

  // 5. Unknown Location
  return {
    match: null,
    suggestions: [],
    isKnown: false,
    query: rawQuery,
  };
}

