'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Radar,
  Eye,
  EyeOff,
  ShieldCheck,
  Radio,
  ArrowRight,
  Sparkles,
  Users,
  Lock,
  CheckCircle2,
  AlertCircle,
  Building,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '@/lib/auth/auth-context';
import { LoginSchema } from '@/lib/validations/auth';
import type { UserRole } from '@/lib/types/auth';
import { DEMO_USERS } from '@/lib/auth/demo-users';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/dashboard';
  const initialRoleParam = searchParams.get('role') as UserRole | null;

  const { login, loginAsDemoRole, continueAsVisitor } = useAuth();

  const [email, setEmail] = useState('admin@crowdpulse.in');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [selectedPersona, setSelectedPersona] = useState<UserRole>(
    initialRoleParam || 'admin'
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSelectPersona = (role: UserRole) => {
    setSelectedPersona(role);
    setErrorMessage(null);
    if (role === 'admin') {
      setEmail('admin@crowdpulse.in');
      setPassword('admin123');
    } else if (role === 'operator') {
      setEmail('operator@crowdpulse.in');
      setPassword('operator123');
    } else {
      setEmail('visitor@crowdpulse.in');
      setPassword('visitor123');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Zod client validation
    const valResult = LoginSchema.safeParse({ email, password, rememberMe });
    if (!valResult.success) {
      const issue = valResult.error.issues[0];
      setErrorMessage(issue?.message || 'Invalid input credentials');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await login({ email, password, rememberMe });
      if (res.success) {
        router.push(redirectUrl);
      } else {
        setErrorMessage(res.error || 'Authentication failed. Please try again.');
      }
    } catch {
      setErrorMessage('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemoSign = async (role: UserRole) => {
    setIsSubmitting(true);
    try {
      await loginAsDemoRole(role);
      router.push(redirectUrl);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGuestVisitor = async () => {
    setIsSubmitting(true);
    try {
      await continueAsVisitor();
      router.push('/dashboard');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-background topo-bg flex flex-col font-body-md antialiased selection:bg-primary-container selection:text-on-primary-container">
      {/* Top Simple Nav */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-surface-container-highest/60 bg-surface/80 backdrop-blur-md">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-xl bg-primary-container/20 flex items-center justify-center border border-primary/25 transition-transform group-hover:scale-105">
            <Radar aria-hidden="true" className="h-4 w-4 text-primary" />
          </div>
          <span className="font-headline-md text-xl font-bold text-primary tracking-tight">
            CrowdPulse
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <span className="hidden sm:flex items-center gap-1.5 font-numeric-data text-[11px] font-semibold bg-surface-container-high px-2.5 py-1 rounded-full text-on-surface-variant border border-outline-variant/60">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Demo Auth Mode
          </span>
          <Link
            href="/"
            className="text-xs font-semibold text-on-surface-variant hover:text-primary transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </header>

      {/* Main Split Grid */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 md:p-10">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: Branding, Mission, Privacy Shield */}
          <div className="lg:col-span-6 bg-surface-container-lowest rounded-3xl p-6 sm:p-8 md:p-10 border border-surface-container-highest shadow-sm flex flex-col justify-between relative overflow-hidden">
            {/* Subtle decorative glow */}
            <div className="absolute -top-24 -left-24 w-56 h-56 rounded-full bg-primary/10 blur-3xl pointer-events-none" />

            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold mb-4">
                <Radio aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Next-Gen Civic Telemetry</span>
              </div>

              <h1 className="font-display-lg text-2xl sm:text-3xl md:text-4xl font-bold text-on-background tracking-tight mb-3">
                Privacy-Preserving Crowd Intelligence
              </h1>

              <p className="font-body-sm text-sm text-on-surface-variant leading-relaxed mb-6">
                CrowdPulse empowers civic authorities, mass transit hubs, and pilgrim
                facilities with real-time early surge forecasts without ever harvesting
                personal identifiers or tracking individual trajectories.
              </p>

              {/* Zero-Trust Value Highlights */}
              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-surface-container/60 border border-outline-variant/30">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                    <ShieldCheck aria-hidden="true" className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="font-label-md text-xs font-bold text-on-surface">
                      $K \ge 10$ Aggregation Guarantee
                    </h2>
                    <p className="text-[11px] text-on-surface-variant">
                      Data is strictly suppressed whenever fewer than 10 devices contribute.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-2xl bg-surface-container/60 border border-outline-variant/30">
                  <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <Building aria-hidden="true" className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="font-label-md text-xs font-bold text-on-surface">
                      3 Monitored Demo Sectors
                    </h2>
                    <p className="text-[11px] text-on-surface-variant">
                      Somnath Temple, Railway Station, and Parking Zone live telemetry.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-2xl bg-surface-container/60 border border-outline-variant/30">
                  <div className="w-7 h-7 rounded-lg bg-secondary/10 text-secondary flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles aria-hidden="true" className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="font-label-md text-xs font-bold text-on-surface">
                      24-Hour &amp; 7-Day Horizon AI
                    </h2>
                    <p className="text-[11px] text-on-surface-variant">
                      Continuous spatial density gradient modeling with confidence intervals.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom aggregate trust badge */}
            <div className="mt-8 pt-4 border-t border-surface-container-highest flex items-center justify-between text-xs text-on-surface-variant">
              <span className="flex items-center gap-1.5 font-mono text-[11px]">
                <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 text-emerald-500" />
                Zero PII • GDPR / DPDP Compliant
              </span>
              <span className="font-numeric-data text-[11px] font-semibold">v1.2 Demo</span>
            </div>
          </div>

          {/* Right Column: Sign-in Card */}
          <div className="lg:col-span-6 bg-surface-container-lowest rounded-3xl p-6 sm:p-8 md:p-10 border border-surface-container-highest shadow-lg flex flex-col justify-between">
            <div>
              <div className="mb-6">
                <span className="font-label-md text-xs text-primary font-bold uppercase tracking-wider block mb-1">
                  Demo Authentication
                </span>
                <h2 className="font-headline-md text-2xl font-bold text-on-surface">
                  Welcome back
                </h2>
                <p className="font-body-sm text-xs text-on-surface-variant mt-1">
                  Sign in to access privacy-first crowd intelligence.
                </p>
              </div>

              {/* 1-Click Demo Persona Quick-Select Pills */}
              <div className="mb-6 bg-surface-container/70 p-3 rounded-2xl border border-outline-variant/40">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-on-surface flex items-center gap-1">
                    <UserCheck aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
                    1-Click Demo Persona:
                  </span>
                  <span className="text-[10px] text-on-surface-variant font-mono">
                    Instant Sign In
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSelectPersona('admin')}
                    className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all border text-center ${
                      selectedPersona === 'admin'
                        ? 'bg-primary text-on-primary border-primary shadow-xs'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container border-outline-variant/40'
                    }`}
                  >
                    Commander
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectPersona('operator')}
                    className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all border text-center ${
                      selectedPersona === 'operator'
                        ? 'bg-primary text-on-primary border-primary shadow-xs'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container border-outline-variant/40'
                    }`}
                  >
                    Operator
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectPersona('visitor')}
                    className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all border text-center ${
                      selectedPersona === 'visitor'
                        ? 'bg-primary text-on-primary border-primary shadow-xs'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container border-outline-variant/40'
                    }`}
                  >
                    Visitor
                  </button>
                </div>
                <p className="text-[10px] text-on-surface-variant mt-2 text-center">
                  Selected:{' '}
                  <strong className="text-on-surface">
                    {selectedPersona === 'admin'
                      ? `${DEMO_USERS.admin.name} (${DEMO_USERS.admin.title})`
                      : selectedPersona === 'operator'
                      ? `${DEMO_USERS.operator.name} (${DEMO_USERS.operator.title})`
                      : `${DEMO_USERS.visitor.name} (${DEMO_USERS.visitor.title})`}
                  </strong>
                </p>
              </div>

              {/* Error Alert Message */}
              {errorMessage && (
                <div className="mb-4 p-3 rounded-2xl bg-error/10 border border-error/30 text-error text-xs flex items-center gap-2 font-medium animate-fadeIn">
                  <AlertCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Credential Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="email"
                    className="block font-label-md text-xs font-bold text-on-surface mb-1"
                  >
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@crowdpulse.in"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-surface-container-highest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all font-mono"
                  />
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="block font-label-md text-xs font-bold text-on-surface mb-1"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-surface-container-low border border-surface-container-highest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-on-surface-variant hover:text-on-surface"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff aria-hidden="true" className="h-4 w-4" />
                      ) : (
                        <Eye aria-hidden="true" className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-on-surface-variant font-medium">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded text-primary border-outline-variant focus:ring-primary accent-primary"
                    />
                    <span>Remember this session</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => handleQuickDemoSign(selectedPersona)}
                    className="text-xs font-bold text-primary hover:underline"
                  >
                    Instant Auto-Fill
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 rounded-xl bg-primary text-on-primary font-label-md text-xs font-bold hover:bg-primary-container transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 active:scale-98"
                >
                  {isSubmitting ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <>
                      <span>Sign In with Demo Credentials</span>
                      <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Alternative Guest Visitor & Privacy Note */}
            <div className="mt-6 pt-4 border-t border-surface-container-highest space-y-3">
              <button
                type="button"
                onClick={handleGuestVisitor}
                className="w-full py-2 px-3 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-xs font-semibold border border-outline-variant/40 transition-all flex items-center justify-center gap-1.5"
              >
                <Users aria-hidden="true" className="h-3.5 w-3.5 text-on-surface-variant" />
                <span>Continue as Demo Visitor (Public Mode)</span>
              </button>

              <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/30 text-[11px] text-on-surface-variant flex items-start gap-2">
                <Lock aria-hidden="true" className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                <p>
                  <strong>Privacy Note:</strong> CrowdPulse uses aggregate operational
                  insights. It does not identify or track individual visitors.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-primary border-t-transparent" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
