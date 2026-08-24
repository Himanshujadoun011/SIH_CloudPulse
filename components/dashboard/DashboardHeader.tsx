/**
 * CrowdPulse Dashboard Header Component
 * Renders branding, active searched venue indicator, "Search another location" navigation, and refresh controls.
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { Activity, RefreshCw, Radio, Search } from 'lucide-react';
import type { Place } from '@/lib/types/api';

interface DashboardHeaderProps {
  currentPlace?: Place | null;
  lastUpdated?: string;
  isRefreshing?: boolean;
  onRefresh?: () => void;
}

export function DashboardHeader({
  currentPlace,
  lastUpdated,
  isRefreshing = false,
  onRefresh,
}: DashboardHeaderProps) {
  const formattedTime = lastUpdated
    ? new Date(lastUpdated).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : null;

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/80 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/80">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        {/* Brand & Home Link */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            title="Return to CrowdPulse Search"
            className="flex items-center gap-3 transition hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-xl"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
              <Activity className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                  CrowdPulse
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                  <Radio className="h-2.5 w-2.5 animate-pulse text-blue-600 dark:text-blue-400" />
                  Telemetry
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {currentPlace ? (
                  <span>Monitored Venue: <strong className="text-zinc-700 dark:text-zinc-200">{currentPlace.name}</strong></span>
                ) : (
                  'Live crowd intelligence & visit planning'
                )}
              </p>
            </div>
          </Link>
        </div>

        {/* Header Actions */}
        <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
          {/* Demo Badge */}
          <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
            Synthetic Demo
          </span>

          {formattedTime && (
            <span className="hidden sm:inline-block text-[11px] text-zinc-500 dark:text-zinc-400">
              Updated: <span className="font-mono font-medium text-zinc-700 dark:text-zinc-300">{formattedTime}</span>
            </span>
          )}

          {/* Search Another Location Button */}
          <Link
            href="/"
            title="Search another location"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-bold text-zinc-800 shadow-sm transition hover:bg-zinc-50 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            <Search className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            <span>Search another location</span>
          </Link>

          {/* Refresh Action */}
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              aria-label="Refresh telemetry data"
              title="Refresh telemetry data"
              className="inline-flex items-center justify-center rounded-xl border border-zinc-200 bg-white p-2 text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-blue-600' : ''}`}
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
