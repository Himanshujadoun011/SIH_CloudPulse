'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  ShieldCheck,
  Building,
  Briefcase,
  MapPin,
  CheckCircle2,
  XCircle,
  Sparkles,
  LogOut,
  Settings,
  ArrowRight,
  Radio,
  Clock,
  Check,
} from 'lucide-react';
import { TopAppBar } from '@/components/layout/TopAppBar';
import { useAuth } from '@/lib/auth/auth-context';
import { DEMO_PERMISSIONS } from '@/lib/auth/demo-users';
import { PLACES } from '@/lib/places';
import type { UserRole, UserProfile } from '@/lib/types/auth';

interface ProfileFormProps {
  user: UserProfile | null;
  onSave: (data: { name: string; title: string; organization: string; department: string }) => Promise<void>;
  isSaving: boolean;
}

function ProfileForm({ user, onSave, isSaving }: ProfileFormProps) {
  const [name, setName] = useState(user?.name || '');
  const [title, setTitle] = useState(user?.title || '');
  const [organization, setOrganization] = useState(user?.organization || '');
  const [department, setDepartment] = useState(user?.department || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ name, title, organization, department });
  };

  return (
    <div className="bg-surface-container-lowest rounded-3xl p-6 border border-surface-container-highest shadow-sm">
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-surface-container-highest">
        <div className="flex items-center gap-2">
          <User aria-hidden="true" className="h-5 w-5 text-primary" />
          <h3 className="font-headline-sm text-base font-bold text-on-surface">
            Profile Information
          </h3>
        </div>
        <span className="font-label-md text-xs text-on-surface-variant">
          Session Customization
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-label-md text-xs font-bold text-on-surface mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-surface-container-highest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div>
            <label className="block font-label-md text-xs font-bold text-on-surface mb-1">
              Job / Operational Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-surface-container-highest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div>
            <label className="block font-label-md text-xs font-bold text-on-surface mb-1">
              Organization
            </label>
            <input
              type="text"
              required
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-surface-container-highest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div>
            <label className="block font-label-md text-xs font-bold text-on-surface mb-1">
              Department / Wing
            </label>
            <input
              type="text"
              required
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-surface-container-highest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="bg-primary text-on-primary font-label-md text-xs font-bold px-6 py-2.5 rounded-xl hover:bg-primary-container transition-all flex items-center gap-2 shadow-xs active:scale-98 disabled:opacity-50"
          >
            {isSaving ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                <Check aria-hidden="true" className="h-4 w-4" />
                <span>Save Profile Changes</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

function ProfileContent() {
  const router = useRouter();
  const { user, updateProfile, switchRole, logout } = useAuth();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSaveProfile = async (data: {
    name: string;
    title: string;
    organization: string;
    department: string;
  }) => {
    setIsSaving(true);
    await updateProfile(data);
    setIsSaving(false);
    showToast('Profile updated successfully (Demo Session)');
  };

  const handleSwitchPersona = async (role: UserRole) => {
    await switchRole(role);
    showToast(`Switched persona to ${role === 'admin' ? 'Commander' : role === 'operator' ? 'Operator' : 'Visitor'}`);
  };

  const handleSignOut = async () => {
    await logout();
    router.push('/login');
  };

  const currentPermissions = user ? DEMO_PERMISSIONS[user.role] : DEMO_PERMISSIONS.visitor;

  return (
    <div className="bg-background text-on-background min-h-screen topo-bg overflow-x-hidden font-body-md antialiased flex flex-col">
      <TopAppBar currentPlaceName="User Profile" />

      <main className="flex-grow pt-20 pb-12 px-4 md:px-8 flex flex-col gap-6 max-w-6xl mx-auto w-full">
        {/* Page Context Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="font-label-md text-xs bg-primary/10 text-primary px-3 py-1 rounded-full font-bold flex items-center gap-1.5 border border-primary/20">
                <Radio aria-hidden="true" className="h-3 w-3" />
                Demo Auth Mode • Client Session
              </span>
              <span className="font-label-md text-xs bg-surface-container text-on-surface-variant px-3 py-1 rounded-full border border-outline-variant/30">
                Role-Based Access
              </span>
            </div>
            <h1 className="font-display-lg text-3xl sm:text-4xl text-on-background font-bold tracking-tight">
              User Profile &amp; Venue Permissions
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/settings"
              className="flex items-center gap-1.5 font-label-md text-xs text-primary bg-primary-container/10 hover:bg-primary-container/20 px-4 py-2 rounded-xl transition-colors border border-primary/20 hover-lift font-semibold"
            >
              <Settings aria-hidden="true" className="h-4 w-4" />
              <span>System Settings</span>
            </Link>
          </div>
        </div>

        {/* Profile Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (4 cols): User Card & Persona Switcher */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* Identity Card */}
            <div className="bg-surface-container-lowest rounded-3xl p-6 border border-surface-container-highest shadow-sm flex flex-col items-center text-center relative overflow-hidden">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/30 via-primary/10 to-surface-container flex items-center justify-center font-bold text-2xl text-primary border-2 border-primary/30 mb-4 shadow-sm">
                {user?.avatar || 'OP'}
              </div>

              <h2 className="font-headline-md text-xl font-bold text-on-surface">
                {user?.name || 'Guest User'}
              </h2>
              <p className="font-body-sm text-xs text-on-surface-variant font-mono mt-0.5">
                {user?.email || 'visitor@crowdpulse.in'}
              </p>

              <div className="mt-3 flex items-center gap-2">
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full border uppercase ${
                    user?.role === 'admin'
                      ? 'bg-error/15 text-error border-error/30'
                      : user?.role === 'operator'
                      ? 'bg-primary/15 text-primary border-primary/30'
                      : 'bg-secondary/15 text-secondary border-secondary/30'
                  }`}
                >
                  {user?.role === 'admin'
                    ? 'Commander (Admin)'
                    : user?.role === 'operator'
                    ? 'Venue Operator'
                    : 'Public Visitor'}
                </span>
              </div>

              <div className="mt-6 pt-4 border-t border-surface-container-highest w-full space-y-2 text-left text-xs">
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Briefcase aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
                    Role Title:
                  </span>
                  <span className="font-bold text-on-surface">{user?.title}</span>
                </div>
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Building aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
                    Department:
                  </span>
                  <span className="font-bold text-on-surface text-right truncate max-w-[160px]">
                    {user?.department}
                  </span>
                </div>
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Clock aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
                    Last Active:
                  </span>
                  <span className="font-mono text-on-surface">
                    {user?.lastLoginAt ? new Date(user.lastLoginAt).toLocaleTimeString() : 'Just now'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                className="mt-6 w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-bold text-error bg-error/10 hover:bg-error/20 transition-all border border-error/20"
              >
                <LogOut aria-hidden="true" className="h-4 w-4" />
                <span>Sign Out of Demo Session</span>
              </button>
            </div>

            {/* Persona Switcher Box */}
            <div className="bg-surface-container-lowest rounded-3xl p-6 border border-surface-container-highest shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles aria-hidden="true" className="h-4 w-4 text-primary" />
                <h3 className="font-headline-sm text-sm font-bold text-on-surface">
                  Switch Demo Persona
                </h3>
              </div>
              <p className="font-body-sm text-xs text-on-surface-variant mb-4">
                Instantly simulate different role authorizations to test gate dispatch,
                queue marshaling, and citizen visiting guidance.
              </p>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => handleSwitchPersona('admin')}
                  className={`w-full p-3 rounded-2xl border text-left transition-all flex items-center justify-between ${
                    user?.role === 'admin'
                      ? 'bg-error/10 border-error/40 text-on-surface shadow-xs'
                      : 'bg-surface-container/50 border-outline-variant/30 hover:bg-surface-container text-on-surface-variant'
                  }`}
                >
                  <div>
                    <div className="font-label-md text-xs font-bold text-on-surface flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-error" />
                      <span>Commander Aarav Patel</span>
                    </div>
                    <span className="text-[11px] text-on-surface-variant">
                      Security &amp; Emergency Director (Full Access)
                    </span>
                  </div>
                  {user?.role === 'admin' && (
                    <Check aria-hidden="true" className="h-4 w-4 text-error" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSwitchPersona('operator')}
                  className={`w-full p-3 rounded-2xl border text-left transition-all flex items-center justify-between ${
                    user?.role === 'operator'
                      ? 'bg-primary/10 border-primary/40 text-on-surface shadow-xs'
                      : 'bg-surface-container/50 border-outline-variant/30 hover:bg-surface-container text-on-surface-variant'
                  }`}
                >
                  <div>
                    <div className="font-label-md text-xs font-bold text-on-surface flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-primary" />
                      <span>Officer Meera Joshi</span>
                    </div>
                    <span className="text-[11px] text-on-surface-variant">
                      Venue Operations Manager (Dispatch Access)
                    </span>
                  </div>
                  {user?.role === 'operator' && (
                    <Check aria-hidden="true" className="h-4 w-4 text-primary" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSwitchPersona('visitor')}
                  className={`w-full p-3 rounded-2xl border text-left transition-all flex items-center justify-between ${
                    user?.role === 'visitor'
                      ? 'bg-secondary/10 border-secondary/40 text-on-surface shadow-xs'
                      : 'bg-surface-container/50 border-outline-variant/30 hover:bg-surface-container text-on-surface-variant'
                  }`}
                >
                  <div>
                    <div className="font-label-md text-xs font-bold text-on-surface flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-secondary" />
                      <span>Priya Sharma</span>
                    </div>
                    <span className="text-[11px] text-on-surface-variant">
                      Public Pilgrim / Citizen (View Only)
                    </span>
                  </div>
                  {user?.role === 'visitor' && (
                    <Check aria-hidden="true" className="h-4 w-4 text-secondary" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right Column (8 cols): Permissions Matrix, Venues & Profile Details */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Operational Permission Matrix */}
            <div className="bg-surface-container-lowest rounded-3xl p-6 border border-surface-container-highest shadow-sm">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-surface-container-highest">
                <div className="flex items-center gap-2">
                  <ShieldCheck aria-hidden="true" className="h-5 w-5 text-primary" />
                  <h3 className="font-headline-sm text-base font-bold text-on-surface">
                    Operational Permission Matrix
                  </h3>
                </div>
                <span className="font-label-md text-xs text-on-surface-variant">
                  Current Tier: <strong className="text-primary uppercase">{user?.role}</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-surface-container-low border border-surface-container-highest flex items-start gap-2.5">
                  {currentPermissions.canDispatchInterventions ? (
                    <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle aria-hidden="true" className="h-4 w-4 text-error shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-bold text-on-surface">Dispatch Emergency Actions</p>
                    <p className="text-[11px] text-on-surface-variant">
                      Trigger field diversion gates, holding lane deployments, and queue marshals.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-surface-container-low border border-surface-container-highest flex items-start gap-2.5">
                  {currentPermissions.canConfigureThresholds ? (
                    <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle aria-hidden="true" className="h-4 w-4 text-error shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-bold text-on-surface">Configure Surge Thresholds</p>
                    <p className="text-[11px] text-on-surface-variant">
                      Tune critical capacity percentages and seasonal surge weighting factors.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-surface-container-low border border-surface-container-highest flex items-start gap-2.5">
                  {currentPermissions.canExportTelemetry ? (
                    <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle aria-hidden="true" className="h-4 w-4 text-error shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-bold text-on-surface">Export Aggregate Telemetry</p>
                    <p className="text-[11px] text-on-surface-variant">
                      Download privacy-cleared 15-minute coarse grid crowd distributions.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-surface-container-low border border-surface-container-highest flex items-start gap-2.5">
                  {currentPermissions.canViewAuditLogs ? (
                    <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle aria-hidden="true" className="h-4 w-4 text-error shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-bold text-on-surface">View Security &amp; Audit Logs</p>
                    <p className="text-[11px] text-on-surface-variant">
                      Inspect field dispatch timestamps, sensor integrity, and K-anonymity reports.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Assigned Monitored Venues */}
            <div className="bg-surface-container-lowest rounded-3xl p-6 border border-surface-container-highest shadow-sm">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-surface-container-highest">
                <div className="flex items-center gap-2">
                  <MapPin aria-hidden="true" className="h-5 w-5 text-primary" />
                  <h3 className="font-headline-sm text-base font-bold text-on-surface">
                    Assigned Monitored Venues
                  </h3>
                </div>
                <span className="font-label-md text-xs text-on-surface-variant">
                  {user?.assignedVenues.length || 0} Sectors Authorized
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PLACES.map((place) => {
                  const isAssigned = user?.assignedVenues.includes(place.id);
                  return (
                    <div
                      key={place.id}
                      className="p-4 rounded-2xl bg-surface-container-low border border-surface-container-highest flex items-center justify-between hover-lift"
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-label-md text-xs font-bold text-on-surface">
                            {place.name}
                          </h4>
                          {isAssigned && (
                            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 px-1.5 py-0.2 rounded-md">
                              Assigned
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-on-surface-variant mt-0.5">
                          Standard Capacity: {place.capacity.toLocaleString()} visitors
                        </p>
                      </div>

                      <Link
                        href={`/dashboard?placeId=${encodeURIComponent(place.id)}`}
                        className="flex items-center gap-1 text-xs font-bold text-primary hover:underline bg-primary/10 px-2.5 py-1.5 rounded-xl border border-primary/20"
                      >
                        <span>Live</span>
                        <ArrowRight aria-hidden="true" className="h-3 w-3" />
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Edit Profile Form Component (keyed to user ID) */}
            <ProfileForm
              key={user?.id || 'guest'}
              user={user}
              onSave={handleSaveProfile}
              isSaving={isSaving}
            />
          </div>
        </div>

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

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-primary border-t-transparent" />
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}

