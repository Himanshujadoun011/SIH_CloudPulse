'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth/auth-context';
import type { UserRole } from '@/lib/types/auth';
import { ShieldAlert, LogIn, Sparkles, ArrowRight } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: UserRole;
  fallbackTitle?: string;
  fallbackMessage?: string;
}

export function ProtectedRoute({
  children,
  requiredRole = 'operator',
  fallbackTitle = 'Operator Telemetry Authorization Required',
  fallbackMessage = 'This operational control view requires authorized venue staff credentials. In Demo Auth Mode, you can elevate your test role instantly with one click.',
}: ProtectedRouteProps) {
  const { user, session, switchRole, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-primary border-t-transparent" />
          <span className="font-body-sm text-xs text-on-surface-variant font-medium">
            Verifying session credentials...
          </span>
        </div>
      </div>
    );
  }

  const roleHierarchy: Record<UserRole, number> = {
    visitor: 1,
    operator: 2,
    admin: 3,
  };

  const userLevel = user ? roleHierarchy[user.role] || 1 : 0;
  const requiredLevel = roleHierarchy[requiredRole] || 2;
  const hasAccess = session.isAuthenticated && userLevel >= requiredLevel;

  if (hasAccess) {
    return <>{children}</>;
  }

  return (
    <div className="my-6 rounded-3xl border border-surface-container-highest bg-surface-container-lowest p-8 shadow-sm">
      <div className="flex flex-col items-center text-center max-w-lg mx-auto">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-4 text-amber-600">
          <ShieldAlert aria-hidden="true" className="h-7 w-7" />
        </div>

        <span className="font-label-md text-xs bg-amber-500/15 text-amber-800 dark:text-amber-200 px-3 py-1 rounded-full font-bold uppercase tracking-wider mb-2">
          {session.isAuthenticated ? `Current Role: ${user?.role}` : 'Guest Visitor Mode'}
        </span>

        <h3 className="font-headline-md text-xl font-bold text-on-background mb-2">
          {fallbackTitle}
        </h3>

        <p className="font-body-sm text-sm text-on-surface-variant mb-6 leading-relaxed">
          {fallbackMessage}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 w-full">
          <button
            type="button"
            onClick={() => switchRole(requiredRole)}
            className="flex items-center justify-center gap-2 bg-primary text-on-primary font-label-md text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-primary-container transition-all shadow-xs"
          >
            <Sparkles aria-hidden="true" className="h-4 w-4" />
            <span>Elevate to Demo {requiredRole === 'admin' ? 'Commander' : 'Operator'}</span>
          </button>

          <Link
            href={`/login?role=${requiredRole}`}
            className="flex items-center justify-center gap-2 bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-xs font-semibold px-5 py-2.5 rounded-xl border border-outline-variant/40 transition-all"
          >
            <LogIn aria-hidden="true" className="h-4 w-4" />
            <span>Sign In to Account</span>
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

