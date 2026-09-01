'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import {
  Sliders,
  ShieldCheck,
  Map,
  Layers,
  Bell,
  Clock,
  CheckCircle2,
  RotateCcw,
  Check,
  Lock,
  EyeOff,
  Activity,
  ArrowRight,
} from 'lucide-react';
import { TopAppBar } from '@/components/layout/TopAppBar';
import { useAuth } from '@/lib/auth/auth-context';
import { PLACES } from '@/lib/places';
import type { PlaceId } from '@/lib/types/api';
import type { UserProfile, UserPreferences } from '@/lib/types/auth';

interface SettingsFormProps {
  user: UserProfile | null;
  onSave: (prefs: Partial<UserPreferences>) => Promise<void>;
  onResetDefaults: () => Promise<void>;
  isSaving: boolean;
}

function SettingsForm({ user, onSave, onResetDefaults, isSaving }: SettingsFormProps) {
  const [refreshRate, setRefreshRate] = useState(user?.preferences.refreshRateSeconds || 10);
  const [mapPerspective, setMapPerspective] = useState<'2D' | '3D'>(
    user?.preferences.mapPerspective || '3D'
  );
  const [defaultPlace, setDefaultPlace] = useState<PlaceId>(
    user?.preferences.defaultPlaceId || 'somnath-temple'
  );
  const [riskThreshold, setRiskThreshold] = useState<'Moderate' | 'High' | 'Critical'>(
    user?.preferences.riskThreshold || 'High'
  );
  const [alertNotifications, setAlertNotifications] = useState(
    user?.preferences.alertNotifications ?? true
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      refreshRateSeconds: refreshRate,
      mapPerspective,
      defaultPlaceId: defaultPlace,
      riskThreshold,
      alertNotifications,
    });
  };

  const handleReset = () => {
    setRefreshRate(10);
    setMapPerspective('3D');
    setDefaultPlace('somnath-temple');
    setRiskThreshold('High');
    setAlertNotifications(true);
    onResetDefaults();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Section 1: Telemetry & Spatial Refresh */}
      <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-surface-container-highest shadow-sm">
        <div className="flex items-center gap-2.5 mb-2 pb-2 border-b border-surface-container-highest">
          <Activity aria-hidden="true" className="h-5 w-5 text-primary" />
          <h2 className="font-headline-sm text-base font-bold text-on-surface">
            Telemetry &amp; Spatial View Engine
          </h2>
        </div>
        <p className="font-body-sm text-xs text-on-surface-variant mb-6">
          Configure real-time telemetry polling intervals and default spatial map rendering perspective.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Telemetry Polling Rate */}
          <div>
            <label className="block font-label-md text-xs font-bold text-on-surface mb-2">
              Live Telemetry Refresh Interval
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { sec: 5, label: '5s • High Vel.' },
                { sec: 10, label: '10s • Standard' },
                { sec: 30, label: '30s • Conserve' },
              ].map((item) => (
                <button
                  key={item.sec}
                  type="button"
                  onClick={() => setRefreshRate(item.sec)}
                  className={`p-3 rounded-2xl border text-center transition-all ${
                    refreshRate === item.sec
                      ? 'bg-primary text-on-primary border-primary font-bold shadow-xs'
                      : 'bg-surface-container-low text-on-surface hover:bg-surface-container border-outline-variant/40'
                  }`}
                >
                  <span className="font-numeric-data text-sm block">{item.sec}s</span>
                  <span className="text-[10px] opacity-80 block">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Default Map Perspective */}
          <div>
            <label className="block font-label-md text-xs font-bold text-on-surface mb-2">
              Default Map Perspective
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMapPerspective('2D')}
                className={`p-3 rounded-2xl border flex items-center justify-center gap-2 transition-all ${
                  mapPerspective === '2D'
                    ? 'bg-primary text-on-primary border-primary font-bold shadow-xs'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container border-outline-variant/40'
                }`}
              >
                <Map aria-hidden="true" className="h-4 w-4" />
                <span className="text-xs font-bold">2D Flat Map</span>
              </button>

              <button
                type="button"
                onClick={() => setMapPerspective('3D')}
                className={`p-3 rounded-2xl border flex items-center justify-center gap-2 transition-all ${
                  mapPerspective === '3D'
                    ? 'bg-primary text-on-primary border-primary font-bold shadow-xs'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container border-outline-variant/40'
                }`}
              >
                <Layers aria-hidden="true" className="h-4 w-4" />
                <span className="text-xs font-bold">3D Tilted Grid</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Default Venue & Alert Thresholds */}
      <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-surface-container-highest shadow-sm">
        <div className="flex items-center gap-2.5 mb-2 pb-2 border-b border-surface-container-highest">
          <Bell aria-hidden="true" className="h-5 w-5 text-primary" />
          <h2 className="font-headline-sm text-base font-bold text-on-surface">
            Venue Targeting &amp; Alert Sensitivity
          </h2>
        </div>
        <p className="font-body-sm text-xs text-on-surface-variant mb-6">
          Select your primary monitored facility and define real-time threshold alert triggers.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Default Monitored Place */}
          <div>
            <label className="block font-label-md text-xs font-bold text-on-surface mb-2">
              Default Target Sector
            </label>
            <select
              value={defaultPlace}
              onChange={(e) => setDefaultPlace(e.target.value as PlaceId)}
              className="w-full px-3.5 py-3 rounded-2xl bg-surface-container-low border border-surface-container-highest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium"
            >
              {PLACES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (Cap: {p.capacity.toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          {/* Risk Alert Sensitivity */}
          <div>
            <label className="block font-label-md text-xs font-bold text-on-surface mb-2">
              Risk Alert Sensitivity Threshold
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Moderate', 'High', 'Critical'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setRiskThreshold(lvl)}
                  className={`p-2.5 rounded-2xl border text-center transition-all ${
                    riskThreshold === lvl
                      ? lvl === 'Critical'
                        ? 'bg-error text-on-error border-error font-bold shadow-xs'
                        : lvl === 'High'
                        ? 'bg-amber-600 text-white border-amber-600 font-bold shadow-xs'
                        : 'bg-teal-700 text-white border-teal-700 font-bold shadow-xs'
                      : 'bg-surface-container-low text-on-surface hover:bg-surface-container border-outline-variant/40'
                  }`}
                >
                  <span className="text-xs font-bold block">{lvl}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-surface-container-highest">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={alertNotifications}
              onChange={(e) => setAlertNotifications(e.target.checked)}
              className="w-5 h-5 rounded-lg text-primary border-outline-variant focus:ring-primary accent-primary"
            />
            <div>
              <span className="font-label-md text-xs font-bold text-on-surface block">
                Real-Time Dispatch Toast Notifications
              </span>
              <span className="font-body-sm text-[11px] text-on-surface-variant">
                Show instant field feedback banners when authority interventions are deployed.
              </span>
            </div>
          </label>
        </div>
      </div>

      {/* Section 3: Privacy & Anonymity Verification */}
      <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-surface-container-highest shadow-sm">
        <div className="flex items-center gap-2.5 mb-2 pb-2 border-b border-surface-container-highest">
          <ShieldCheck aria-hidden="true" className="h-5 w-5 text-emerald-600" />
          <h2 className="font-headline-sm text-base font-bold text-on-surface">
            Privacy Protection &amp; K-Anonymity Assurance
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-4">
          <div className="p-3.5 bg-surface-container-low rounded-2xl border border-surface-container-highest">
            <div className="flex items-center gap-2 font-bold text-xs text-on-surface mb-1">
              <Lock aria-hidden="true" className="h-4 w-4 text-emerald-600" />
              <span>K-Anonymity Guard</span>
            </div>
            <p className="text-[11px] text-on-surface-variant">
              Enforced at <strong className="text-emerald-600">K &ge; 10</strong>. Fewer than 10 contributors are never published.
            </p>
          </div>

          <div className="p-3.5 bg-surface-container-low rounded-2xl border border-surface-container-highest">
            <div className="flex items-center gap-2 font-bold text-xs text-on-surface mb-1">
              <Clock aria-hidden="true" className="h-4 w-4 text-primary" />
              <span>Temporal Bucket</span>
            </div>
            <p className="text-[11px] text-on-surface-variant">
              Standardized 15-minute operational rolling aggregations.
            </p>
          </div>

          <div className="p-3.5 bg-surface-container-low rounded-2xl border border-surface-container-highest">
            <div className="flex items-center gap-2 font-bold text-xs text-on-surface mb-1">
              <EyeOff aria-hidden="true" className="h-4 w-4 text-secondary" />
              <span>Zero Device ID</span>
            </div>
            <p className="text-[11px] text-on-surface-variant">
              No IMEI, MAC, cookies, or facial biometrics are ever ingested.
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={handleReset}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-xs font-semibold border border-outline-variant/40 transition-all"
        >
          <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
          <span>Reset to Defaults</span>
        </button>

        <button
          type="submit"
          disabled={isSaving}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-xs font-bold hover:bg-primary-container transition-all shadow-sm active:scale-98 disabled:opacity-50"
        >
          {isSaving ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <>
              <Check aria-hidden="true" className="h-4 w-4" />
              <span>Save System Preferences</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}

function SettingsContent() {
  const { user, updatePreferences } = useAuth();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSave = async (prefs: Partial<UserPreferences>) => {
    setIsSaving(true);
    await updatePreferences(prefs);
    setIsSaving(false);
    showToast('System settings saved successfully (Demo Session)');
  };

  const handleResetDefaults = async () => {
    await updatePreferences({
      refreshRateSeconds: 10,
      mapPerspective: '3D',
      defaultPlaceId: 'somnath-temple',
      riskThreshold: 'High',
      alertNotifications: true,
    });
    showToast('Restored default Guardian Architect telemetry parameters');
  };

  return (
    <div className="bg-background text-on-background min-h-screen topo-bg overflow-x-hidden font-body-md antialiased flex flex-col">
      <TopAppBar currentPlaceName="Settings" />

      <main className="flex-grow pt-20 pb-12 px-4 md:px-8 flex flex-col gap-6 max-w-5xl mx-auto w-full">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="font-label-md text-xs bg-primary/10 text-primary px-3 py-1 rounded-full font-bold flex items-center gap-1.5 border border-primary/20">
                <Sliders aria-hidden="true" className="h-3 w-3" />
                Operational Telemetry Config
              </span>
              <span className="font-label-md text-xs bg-surface-container text-on-surface-variant px-3 py-1 rounded-full border border-outline-variant/30">
                Guardian Architect
              </span>
            </div>
            <h1 className="font-display-lg text-3xl sm:text-4xl text-on-background font-bold tracking-tight">
              System Settings &amp; Display Preferences
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/profile"
              className="flex items-center gap-1.5 font-label-md text-xs text-primary bg-primary-container/10 hover:bg-primary-container/20 px-4 py-2 rounded-xl transition-colors border border-primary/20 hover-lift font-semibold"
            >
              <span>User Profile</span>
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <SettingsForm
          key={user?.id || 'guest'}
          user={user}
          onSave={handleSave}
          onResetDefaults={handleResetDefaults}
          isSaving={isSaving}
        />

        {/* Action Toast Feedback */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-[9999] bg-surface-container-lowest border border-primary/50 text-on-surface px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold animate-fadeIn max-w-sm">
            <CheckCircle2 aria-hidden="true" className="h-5 w-5 text-primary shrink-0" />
            <span className="flex-1">{toastMessage}</span>
          </div>
        )}
      </main>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-primary border-t-transparent" />
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}

