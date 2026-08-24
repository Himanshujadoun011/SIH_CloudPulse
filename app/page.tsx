/**
 * CrowdPulse Location-Search Landing Page (/)
 * Focuses on location search, example monitored venues, and privacy principles.
 * Directs users to /dashboard?placeId=<id> upon selecting or searching an authorized location.
 */

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Activity,
  ArrowRight,
  ShieldCheck,
  Building,
  Train,
  Car,
  Lock,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { PLACES } from '@/lib/places';
import type { Place, PlaceId } from '@/lib/types/api';
import { PlaceSearch } from '@/components/dashboard/PlaceSearch';
import { SearchResults } from '@/components/dashboard/SearchResults';

export default function HomePage() {
  const router = useRouter();
  const [places, setPlaces] = useState<Place[]>(PLACES);
  const [unauthorizedQuery, setUnauthorizedQuery] = useState<string | null>(null);

  // Fetch verified places from /api/places
  useEffect(() => {
    let isMounted = true;
    fetch('/api/places')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data?.places && Array.isArray(data.places) && data.places.length > 0) {
          setPlaces(data.places);
        }
      })
      .catch(() => {
        // Fallback to local PLACES
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSelectPlace = (placeId: PlaceId) => {
    setUnauthorizedQuery(null);
    router.push(`/dashboard?placeId=${encodeURIComponent(placeId)}`);
  };

  const getLocationIcon = (id: PlaceId) => {
    switch (id) {
      case 'somnath-temple':
      case 'mathura-janmabhoomi':
        return Building;
      case 'railway-station':
        return Train;
      case 'parking-zone':
        return Car;
      default:
        return Activity;
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-zinc-50 font-sans text-zinc-900 antialiased dark:bg-black dark:text-zinc-100 selection:bg-blue-500 selection:text-white">
      {/* Header */}
      <header className="border-b border-zinc-200/80 bg-white/80 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
              <Activity className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                CrowdPulse
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs text-zinc-500 dark:text-zinc-400">
                Crowd Intelligence Platform
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
              Synthetic Demo Mode
            </span>
          </div>
        </div>
      </header>

      {/* Main Search Hero Area */}
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex w-full flex-col items-center text-center">
          {/* Eyebrow Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/80 px-3.5 py-1.5 text-xs font-semibold text-blue-800 shadow-sm dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-300">
            <Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            <span>Search-Driven Crowd Telemetry</span>
          </div>

          {/* Headline */}
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl lg:text-6xl">
            Predict crowds before they become <span className="text-blue-600 dark:text-blue-400">unsafe</span>.
          </h1>

          {/* Short Explanation */}
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-base">
            A privacy-preserving crowd intelligence platform providing early surge forecasts,
            capacity load monitoring, and actionable decision support for mass transit hubs, pilgrimage centers, and public facilities.
          </p>

          {/* Location Search Bar Form */}
          <div className="mt-8 w-full max-w-2xl">
            <PlaceSearch
              places={places}
              onSelectPlace={handleSelectPlace}
              onUnknownSearch={(q) => setUnauthorizedQuery(q)}
              placeholder="Search by location name or alias (e.g. Somnath, Station, Parking)..."
              size="large"
              autoFocus
            />
          </div>

          {/* Unknown Search Alert Notification */}
          {unauthorizedQuery && (
            <div className="mt-4 w-full max-w-2xl text-left">
              <SearchResults
                unauthorizedQuery={unauthorizedQuery}
                places={places}
                onSelectPlace={handleSelectPlace}
                onClearSearch={() => setUnauthorizedQuery(null)}
              />
            </div>
          )}

          {/* Example Supported Locations Section */}
          <div className="mt-8 flex flex-col items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Example Supported Locations:
            </span>

            <div className="flex flex-wrap justify-center gap-2.5">
              {places.map((place) => {
                const IconComponent = getLocationIcon(place.id);
                return (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => handleSelectPlace(place.id)}
                    className="inline-flex items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-bold text-zinc-900 shadow-sm transition hover:border-blue-500 hover:bg-blue-50/50 hover:text-blue-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-blue-500 dark:hover:bg-blue-950/40 dark:hover:text-blue-200"
                  >
                    <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                      <IconComponent className="h-3.5 w-3.5" />
                    </div>
                    <span>{place.name}</span>
                    <span className="text-[10px] font-normal text-zinc-400 dark:text-zinc-500">
                      ({place.capacity.toLocaleString()} cap)
                    </span>
                    <ArrowRight className="h-3 w-3 text-zinc-400" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Privacy & Synthetic Guarantees Card */}
          <div className="mt-12 w-full max-w-2xl rounded-2xl border border-zinc-200/90 bg-white/90 p-4 text-left shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="flex items-center gap-2 text-xs font-bold text-zinc-900 dark:text-zinc-100">
              <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span>Privacy-First Architecture & Mathematical K-Anonymity</span>
            </div>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              CrowdPulse operates exclusively on simulated 15-minute aggregate telemetry buckets.
              No individual identities, GPS tracks, browser cookies, phone numbers, or MAC addresses are collected or displayed.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-white py-6 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Activity className="h-3.5 w-3.5" />
            </div>
            <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              CrowdPulse
            </span>
            <span className="text-xs text-zinc-400 dark:text-zinc-500">
              &copy; {new Date().getFullYear()} Synthetic Demo Data Platform.
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="flex items-center gap-1">
              <Lock className="h-3 w-3 text-emerald-600" /> Zero Personal Tracking
            </span>
            <span>&bull;</span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-blue-600" /> K-Anonymity Active
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
