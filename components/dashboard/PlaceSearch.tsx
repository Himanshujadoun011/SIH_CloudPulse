/**
 * CrowdPulse Place Search Component
 * Accessible search input with autocomplete suggestions, alias resolution, and keyboard navigation.
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Search, X, MapPin, Building, Train, Car, ArrowRight } from 'lucide-react';
import type { Place, PlaceId } from '@/lib/types/api';
import { searchPlaces } from '@/lib/place-search';

interface PlaceSearchProps {
  places: Place[];
  selectedPlaceId?: PlaceId | null;
  onSelectPlace: (id: PlaceId) => void;
  onUnknownSearch: (query: string) => void;
  placeholder?: string;
  isLoading?: boolean;
  autoFocus?: boolean;
  size?: 'compact' | 'normal' | 'large';
}

export function PlaceSearch({
  places,
  selectedPlaceId,
  onSelectPlace,
  onUnknownSearch,
  placeholder = 'Search places by name or alias (e.g. Somnath, Station, Parking)...',
  isLoading = false,
  autoFocus = false,
  size = 'normal',
}: PlaceSearchProps) {
  const [query, setQuery] = useState<string>('');
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Compute live search suggestions
  const searchResult = searchPlaces(query, places);
  const suggestions = searchResult.suggestions;

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  const handleSelect = (place: Place) => {
    onSelectPlace(place.id);
    setQuery('');
    setIsOpen(false);
    setHighlightedIndex(-1);
  };

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const trimmed = query.trim();
    if (!trimmed) return;

    if (searchResult.match) {
      handleSelect(searchResult.match);
    } else if (suggestions.length === 1) {
      handleSelect(suggestions[0]);
    } else if (suggestions.length > 0 && highlightedIndex >= 0 && suggestions[highlightedIndex]) {
      handleSelect(suggestions[highlightedIndex]);
    } else {
      // Unknown search query
      onUnknownSearch(trimmed);
      setIsOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setHighlightedIndex(0);
      } else {
        setHighlightedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (isOpen) {
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleSearchSubmit();
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setHighlightedIndex(-1);
    }
  };

  const getLocationIcon = (id: PlaceId) => {
    switch (id) {
      case 'somnath-temple':
        return Building;
      case 'railway-station':
        return Train;
      case 'parking-zone':
        return Car;
      default:
        return MapPin;
    }
  };

  const isLarge = size === 'large';
  const isCompact = size === 'compact';

  return (
    <div ref={containerRef} className="relative w-full">
      <form
        role="search"
        onSubmit={handleSearchSubmit}
        className="flex w-full items-center gap-2"
      >
        <label htmlFor="place-search-input" className="sr-only">
          Search monitored locations by name, ID, or alias (e.g. Somnath, Station, Parking)
        </label>

        {/* Input Wrapper */}
        <div className="relative flex-1">
          <div className={`pointer-events-none absolute inset-y-0 left-0 flex items-center text-zinc-400 ${isLarge ? 'pl-4' : 'pl-3'}`}>
            <Search className={isLarge ? 'h-5 w-5 text-blue-600 dark:text-blue-400' : 'h-4 w-4'} aria-hidden="true" />
          </div>

          <input
            ref={inputRef}
            id="place-search-input"
            type="search"
            role="combobox"
            aria-expanded={isOpen && suggestions.length > 0}
            aria-controls="place-search-suggestions"
            aria-autocomplete="list"
            value={query}
            autoFocus={autoFocus}
            disabled={isLoading}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
              setHighlightedIndex(-1);
            }}
            onFocus={() => {
              if (query.trim().length > 0) setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className={`w-full rounded-2xl border border-zinc-200 bg-white shadow-sm transition placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-blue-400 ${
              isLarge
                ? 'py-3.5 pl-12 pr-10 text-sm sm:text-base font-medium shadow-md shadow-zinc-200/50 dark:shadow-none'
                : isCompact
                ? 'py-1.5 pl-8 pr-7 text-xs'
                : 'py-2.5 pl-9 pr-8 text-xs'
            }`}
          />

          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setIsOpen(false);
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className={`absolute inset-y-0 right-0 flex items-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 ${isLarge ? 'pr-3.5' : 'pr-2.5'}`}
            >
              <X className={isLarge ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
            </button>
          )}
        </div>

        {/* Search Action Button */}
        <button
          type="submit"
          disabled={isLoading || !query.trim()}
          className={`inline-flex items-center gap-1.5 rounded-2xl bg-blue-600 font-bold text-white shadow-md shadow-blue-500/20 transition hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-700 ${
            isLarge
              ? 'px-6 py-3.5 text-sm sm:text-base shrink-0'
              : isCompact
              ? 'px-3 py-1.5 text-xs shrink-0'
              : 'px-4 py-2.5 text-xs shrink-0'
          }`}
        >
          <Search className={isLarge ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
          <span>Search</span>
        </button>
      </form>

      {/* Live Suggestions Dropdown */}
      {isOpen && query.trim() && (
        <div
          id="place-search-suggestions"
          role="listbox"
          className="absolute z-50 mt-2 w-full rounded-2xl border border-zinc-200 bg-white/95 p-2 shadow-2xl backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/95"
        >
          {suggestions.length === 0 ? (
            <div className="p-3.5 text-center text-xs text-zinc-500 dark:text-zinc-400">
              No matching authorized locations found. Press <kbd className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-[10px] dark:bg-zinc-800">Enter</kbd> to search.
            </div>
          ) : (
            <div className="space-y-1">
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Matching Authorized Venues
              </div>

              {suggestions.map((place, index) => {
                const isSelected = selectedPlaceId === place.id;
                const isHighlighted = highlightedIndex === index;
                const IconComponent = getLocationIcon(place.id);

                return (
                  <button
                    key={place.id}
                    role="option"
                    aria-selected={isSelected}
                    type="button"
                    onClick={() => handleSelect(place)}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs transition ${
                      isHighlighted
                        ? 'bg-blue-50 text-blue-900 dark:bg-blue-950/60 dark:text-blue-200'
                        : isSelected
                        ? 'bg-zinc-100 font-semibold text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                        : 'text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                          isSelected
                            ? 'bg-blue-600 text-white'
                            : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
                        }`}
                      >
                        <IconComponent className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-bold text-zinc-900 dark:text-zinc-100 text-xs sm:text-sm">
                          {place.name}
                        </div>
                        <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          Capacity: {place.capacity.toLocaleString()} persons &bull; ID: {place.id}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 font-semibold">
                      <span>View Telemetry</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
