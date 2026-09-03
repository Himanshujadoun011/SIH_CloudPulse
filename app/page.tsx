'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Search,
  ArrowRight,
  MapPin,
  ShieldCheck,
  Radio,
  Shield,
  TrendingUp,
  Users,
  Lock,
  X,
  Radar,
  CheckCircle2,
} from 'lucide-react';
import { PLACES } from '@/lib/places';
import type { Place, PlaceId } from '@/lib/types/api';
import { ShaderCanvas } from '@/components/visuals/ShaderCanvas';
import { PulseWireframe } from '@/components/visuals/PulseWireframe';
import { TopAppBar } from '@/components/layout/TopAppBar';
import { useAuth } from '@/lib/auth/auth-context';

export default function HomePage() {
  const router = useRouter();
  const { session } = useAuth();
  const [places, setPlaces] = useState<Place[]>(PLACES);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [showOperatorModal, setShowOperatorModal] = useState(false);

  useEffect(() => {
    if (!session.isAuthenticated) {
      router.replace('/login');
    }
  }, [session.isAuthenticated, router]);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/places')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data?.places && Array.isArray(data.places) && data.places.length > 0) {
          setPlaces(data.places);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSelectPlace = (placeId: PlaceId) => {
    router.push(`/dashboard?placeId=${encodeURIComponent(placeId)}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;

    // Find best match in places
    const match = places.find(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        Boolean(p.aliases && p.aliases.some((a: string) => a.toLowerCase().includes(q)))
    );

    if (match) {
      router.push(`/dashboard?placeId=${encodeURIComponent(match.id)}`);
    } else {
      router.push(`/dashboard?placeId=${encodeURIComponent(q)}`);
    }
  };

  const filteredPlaces = searchQuery.trim()
    ? places.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          Boolean(p.aliases && p.aliases.some((a: string) => a.toLowerCase().includes(searchQuery.toLowerCase())))
      )
    : places;

  if (!session.isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-primary border-t-transparent" />
          <span className="font-body-sm text-xs text-on-surface-variant font-medium">
            Redirecting to CrowdPulse Login...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background text-on-background min-h-screen relative overflow-x-hidden flex flex-col font-body-md antialiased">
      {/* TopAppBar */}
      <TopAppBar />

      {/* Main Content */}
      <main className="flex-1 pt-[72px]">
        {/* Hero Section */}
        <section className="relative min-h-[88vh] flex items-center overflow-hidden px-4 md:px-8 py-12">
          {/* Background Shader */}
          <ShaderCanvas className="absolute inset-0 w-full h-full -z-20 opacity-35 mix-blend-multiply pointer-events-none" />

          {/* Subtle Topographic overlay */}
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent pointer-events-none" />

          <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center relative z-10">
            {/* Left Column: Search & Copy */}
            <div className="lg:col-span-7 flex flex-col gap-6 z-20">
              <div className="flex flex-col gap-3">
                <span className="font-label-md text-xs text-primary tracking-widest uppercase bg-primary-container/20 w-fit px-3 py-1 rounded-full border border-primary/20 backdrop-blur-xs font-semibold">
                  CIVIC CONNECT
                </span>
                <h1 className="font-display-lg text-4xl sm:text-5xl lg:text-6xl text-on-surface font-bold tracking-tight">
                  Predict crowds before they become unsafe.
                </h1>
                <p className="font-body-lg text-lg text-on-surface-variant max-w-2xl leading-relaxed">
                  Search a monitored location to view live crowd intelligence, risk forecasts, and safer visiting guidance.
                </p>
              </div>

              {/* Search Component */}
              <div className="relative w-full max-w-xl">
                <form
                  onSubmit={handleSearchSubmit}
                  className="bg-surface-container-lowest/90 backdrop-blur-xl rounded-2xl p-2 border border-outline-variant/60 shadow-lg flex items-center gap-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all"
                >
                  <label className="sr-only" htmlFor="location-search">
                    Search a monitored location
                  </label>
                  <div className="flex items-center flex-1 px-3">
                    <Search aria-hidden="true" className="h-5 w-5 text-outline shrink-0" />
                    <input
                      id="location-search"
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onFocus={() => setIsFocused(true)}
                      onBlur={() => setTimeout(() => setIsFocused(false), 200)}
                      placeholder="Try Somnath Temple, Mathura, or Railway Station"
                      className="w-full bg-transparent border-none focus:outline-hidden focus:ring-0 font-body-md text-on-surface placeholder:text-outline-variant px-3 py-2 text-sm sm:text-base"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-primary text-on-primary font-label-md px-5 py-2.5 rounded-xl hover:bg-primary-container transition-colors shadow-sm hover-lift flex items-center gap-1 shrink-0 font-semibold"
                  >
                    <span>Search</span>
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </button>
                </form>

                {/* Autocomplete Dropdown */}
                {isFocused && (
                  <div className="absolute top-full left-0 w-full mt-2 bg-surface-container-lowest rounded-2xl shadow-xl border border-surface-container-highest z-30 max-h-60 overflow-y-auto p-2">
                    <div className="text-[11px] font-label-md text-outline px-3 py-1 uppercase tracking-wider font-bold">
                      Monitored Venues ({filteredPlaces.length})
                    </div>
                    {filteredPlaces.length > 0 ? (
                      filteredPlaces.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onMouseDown={() => handleSelectPlace(p.id)}
                          className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-surface-container flex items-center justify-between transition-colors group"
                        >
                          <div className="flex items-center gap-2">
                            <MapPin aria-hidden="true" className="h-4 w-4 text-primary shrink-0" />
                            <span className="font-body-md text-sm font-semibold text-on-surface group-hover:text-primary">
                              {p.name}
                            </span>
                          </div>
                          <span className="text-xs text-outline font-label-md">
                            {p.capacity.toLocaleString()} cap
                          </span>
                        </button>
                      ))
                    ) : (
                      <div className="px-3 py-3 text-xs text-on-surface-variant">
                        No registered sensor cluster for &ldquo;{searchQuery}&rdquo;.
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Quick Links / Trending */}
              <div className="flex flex-wrap gap-2 items-center mt-1">
                <span className="font-label-md text-xs text-outline font-semibold">Trending:</span>
                {places.map((place) => (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => handleSelectPlace(place.id)}
                    className="font-body-sm text-xs text-on-surface-variant bg-surface-container-low hover:bg-surface-container hover:text-primary transition-all px-3 py-1.5 rounded-full border border-outline-variant/40 hover-lift flex items-center gap-1 font-medium"
                  >
                    <span>{place.name}</span>
                  </button>
                ))}
              </div>

              {/* Trust Strip */}
              <div className="flex items-center gap-2 mt-4 text-outline font-body-sm text-xs bg-surface-container-lowest/80 backdrop-blur-xs px-3.5 py-2 rounded-xl border border-outline-variant/30 w-fit">
                <ShieldCheck aria-hidden="true" className="h-4 w-4 text-primary shrink-0" />
                <span>Synthetic aggregated demo data — no individual tracking</span>
              </div>
            </div>

            {/* Right Column: 3D Visuals */}
            <div className="lg:col-span-5 relative h-[460px] hidden lg:flex items-center justify-center perspective-1000">
              {/* Glass Container */}
              <div className="absolute inset-0 bg-surface/30 backdrop-blur-xs rounded-3xl border border-surface-container-highest shadow-2xl transform rotate-y-[-5deg] rotate-x-[5deg] scale-105" />

              {/* 3D Wireframe Scene */}
              <div className="absolute inset-4 rounded-2xl overflow-hidden bg-foundation-navy/5 flex items-center justify-center">
                <PulseWireframe className="absolute inset-0 w-full h-full opacity-85" />
              </div>

              {/* Floating Civic Safety Preview Card */}
              <div className="absolute -right-6 -bottom-6 w-72 bg-surface-container-lowest/95 backdrop-blur-md rounded-2xl p-4 shadow-2xl border-2 border-primary/25 z-20 transform rotate-[2deg] hover-lift">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="font-label-md text-[10px] uppercase tracking-wider font-bold text-primary">
                      Privacy-First Intelligence
                    </span>
                  </div>
                  <span className="text-[9px] font-bold text-on-surface-variant bg-surface-container px-2 py-0.5 rounded-full border border-surface-container-highest">
                    K &ge; 10
                  </span>
                </div>
                <div className="font-headline-sm text-base font-bold text-on-surface leading-snug">
                  Predict Crowds. Protect Privacy.
                </div>
                <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-surface-container-highest text-xs">
                  <span className="text-on-surface-variant font-medium flex items-center gap-1">
                    <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
                    Predictive Safety Shield
                  </span>
                  <span className="font-bold text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-full text-[11px]">
                    Live 24/7
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How CrowdPulse Works */}
        <section className="py-16 bg-surface-container-lowest relative z-10 border-t border-outline-variant/20">
          <div className="max-w-7xl mx-auto px-4 md:px-8">
            <div className="text-center mb-12">
              <h2 className="font-headline-lg text-2xl sm:text-3xl text-on-surface mb-2 font-bold">
                How CrowdPulse Works
              </h2>
              <p className="font-body-md text-on-surface-variant max-w-xl mx-auto">
                Translating complex urban data into intelligent, proactive oversight while preserving absolute privacy.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Step 1 */}
              <div className="bg-surface rounded-2xl p-6 border border-outline-variant/30 hover-lift relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-full -z-10 group-hover:bg-primary/10 transition-colors" />
                <div className="w-12 h-12 bg-surface-container rounded-xl flex items-center justify-center mb-4 border border-outline-variant/50 text-primary">
                  <Radio aria-hidden="true" className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-headline-sm text-lg text-on-surface mb-1 font-semibold">Signals</h3>
                <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
                  Ingests multi-modal aggregate data streams from designated urban nodes and venues.
                </p>
              </div>

              {/* Step 2 */}
              <div className="bg-surface rounded-2xl p-6 border border-outline-variant/30 hover-lift relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-secondary-container/20 rounded-bl-full -z-10 group-hover:bg-secondary-container/40 transition-colors" />
                <div className="w-12 h-12 bg-surface-container rounded-xl flex items-center justify-center mb-4 border border-outline-variant/50 text-tertiary">
                  <Lock aria-hidden="true" className="h-6 w-6 text-tertiary" />
                </div>
                <h3 className="font-headline-sm text-lg text-on-surface mb-1 font-semibold">Privacy Aggregation</h3>
                <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
                  Anonymizes and clusters data into 15-minute grids (K&ge;10), strictly preventing individual tracking.
                </p>
              </div>

              {/* Step 3 */}
              <div className="bg-surface rounded-2xl p-6 border border-outline-variant/30 hover-lift relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-tertiary-container/10 rounded-bl-full -z-10 group-hover:bg-tertiary-container/20 transition-colors" />
                <div className="w-12 h-12 bg-surface-container rounded-xl flex items-center justify-center mb-4 border border-outline-variant/50 text-tertiary">
                  <TrendingUp aria-hidden="true" className="h-6 w-6 text-tertiary" />
                </div>
                <h3 className="font-headline-sm text-lg text-on-surface mb-1 font-semibold">AI Risk Forecast</h3>
                <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
                  Predictive models calculate density pressure points and capacity thresholds 24h/7d in advance.
                </p>
              </div>

              {/* Step 4 */}
              <div className="bg-surface rounded-2xl p-6 border border-outline-variant/30 hover-lift relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-primary-container/10 rounded-bl-full -z-10 group-hover:bg-primary-container/20 transition-colors" />
                <div className="w-12 h-12 bg-surface-container rounded-xl flex items-center justify-center mb-4 border border-outline-variant/50 text-primary">
                  <CheckCircle2 aria-hidden="true" className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-headline-sm text-lg text-on-surface mb-1 font-semibold">Safer Action</h3>
                <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
                  Disseminates actionable guidance for operational safety, gate diversion, and visitor planning.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 relative z-10 px-4 md:px-8">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* For Citizens */}
            <div className="bg-surface/80 backdrop-blur-lg rounded-3xl p-8 border border-outline-variant/40 shadow-sm flex flex-col gap-4 hover-lift">
              <div className="flex items-center gap-2">
                <Users aria-hidden="true" className="h-7 w-7 text-primary" />
                <h3 className="font-headline-md text-2xl text-on-surface font-bold">For Citizens</h3>
              </div>
              <p className="font-body-md text-sm text-on-surface-variant flex-grow leading-relaxed">
                Plan your visits to civic and religious spaces safely. Check live crowd levels, optimal visit windows, and avoid peak congestion times.
              </p>
              <Link
                href="/dashboard?placeId=somnath-temple"
                className="font-label-md text-primary hover:text-primary-container transition-colors flex items-center gap-1 self-start mt-2 font-bold"
              >
                <span>Explore Public Crowd Outlook</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>

            {/* For Authorities */}
            <div className="bg-surface-container-high rounded-3xl p-8 border border-outline-variant/40 shadow-sm flex flex-col gap-4 hover-lift relative overflow-hidden">
              <div className="relative z-10 flex flex-col h-full">
                <div className="flex items-center gap-2">
                  <Shield aria-hidden="true" className="h-7 w-7 text-tertiary" />
                  <h3 className="font-headline-md text-2xl text-on-surface font-bold">For Authorities</h3>
                </div>
                <p className="font-body-md text-sm text-on-surface-variant flex-grow mt-2 leading-relaxed">
                  Access analytical risk forecasts, manage sensor telemetry clusters, and deploy queue-diversion protocols through the Guardian Architect suite.
                </p>
                <button
                  type="button"
                  onClick={() => setShowOperatorModal(true)}
                  className="bg-foundation-navy text-surface-container-lowest font-label-md px-6 py-2.5 rounded-xl hover:bg-foundation-navy/90 transition-colors shadow-sm mt-4 self-start font-semibold"
                >
                  Request Operator Access
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Operator Access Modal */}
      {showOperatorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foundation-navy/40 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 border border-surface-container-highest shadow-2xl relative animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center pb-3 border-b border-surface-container-highest">
              <h3 className="font-headline-sm text-lg font-bold text-on-surface flex items-center gap-2">
                <ShieldCheck aria-hidden="true" className="h-5 w-5 text-primary" />
                Operator Access Portal
              </h3>
              <button
                onClick={() => setShowOperatorModal(false)}
                className="text-on-surface-variant hover:text-on-surface p-1 rounded-lg"
                aria-label="Close Operator Modal"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>
            <div className="py-4 space-y-3 text-sm text-on-surface-variant font-body-sm">
              <p>
                This demo currently operates in <strong>Synthetic Mode</strong> for hackathon review.
                Full operator control room features and automated gate triggers are pre-configured in the live dashboard.
              </p>
              <div className="p-3 bg-surface-container rounded-xl text-xs">
                <strong>Simulated Active Node:</strong> Somnath Temple Central Sector
              </div>
            </div>
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => {
                  setShowOperatorModal(false);
                  router.push('/dashboard?placeId=somnath-temple');
                }}
                className="flex-1 bg-primary text-on-primary font-label-md py-2.5 rounded-xl hover:bg-primary-container transition-colors text-center font-semibold"
              >
                Open Somnath Control Panel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-surface-container-highest bg-surface-container-low py-6 px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-on-surface-variant font-body-sm">
          <div className="flex items-center gap-2">
            <Radar aria-hidden="true" className="h-4 w-4 text-primary" />
            <span className="font-bold text-on-surface">CrowdPulse</span>
            <span>&bull; Synthetic Aggregated Intelligence Demo</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-primary transition-colors underline">
              Privacy Disclosures
            </Link>
            <span>Decision support — follow local authority protocols.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
