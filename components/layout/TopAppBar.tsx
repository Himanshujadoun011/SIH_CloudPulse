'use client';

import React, { useState, Suspense, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams, useRouter } from 'next/navigation';
import {
  Radar,
  Radio,
  Settings,
  HelpCircle,
  User,
  Menu,
  X,
  ChevronRight,
  Sliders,
  LogIn,
  LogOut,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '@/lib/auth/auth-context';
import type { UserRole } from '@/lib/types/auth';

interface TopAppBarProps {
  currentPlaceName?: string;
  isDemoMode?: boolean;
}

function TopAppBarContent({ currentPlaceName = 'Somnath Temple', isDemoMode = true }: TopAppBarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const placeIdParam = searchParams.get('placeId') || 'somnath-temple';

  const { user, session, logout, switchRole } = useAuth();

  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentTimeStr, setCurrentTimeStr] = useState<string>('');

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  React.useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setCurrentTimeStr(
        d.toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        }) + ' IST'
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const isSearchPage = pathname === '/' || pathname === '/search';

  const navItems = isSearchPage
    ? [{ label: 'Search', href: '/', path: '/' }]
    : [
        { label: 'Search', href: '/', path: '/' },
        { label: 'Dashboard', href: `/dashboard?placeId=${encodeURIComponent(placeIdParam)}`, path: '/dashboard' },
        { label: 'Forecasts', href: `/forecast?placeId=${encodeURIComponent(placeIdParam)}`, path: '/forecast' },
        { label: 'Live Map', href: `/map?placeId=${encodeURIComponent(placeIdParam)}`, path: '/map' },
        { label: 'Privacy', href: '/privacy', path: '/privacy' },
      ];

  const isActive = (itemPath: string) => {
    if (itemPath === '/' && (pathname === '/' || pathname === '/search')) return true;
    if (itemPath === '/dashboard' && pathname === '/dashboard') return true;
    if (itemPath === '/forecast' && pathname === '/forecast') return true;
    if (itemPath === '/map' && pathname === '/map') return true;
    if (itemPath === '/privacy' && pathname === '/privacy') return true;
    if (itemPath === '/profile' && pathname === '/profile') return true;
    if (itemPath === '/settings' && pathname === '/settings') return true;
    return false;
  };

  const roleBadgeStyle = (role?: UserRole) => {
    switch (role) {
      case 'admin':
        return 'bg-error/15 text-error border-error/30';
      case 'operator':
        return 'bg-primary/15 text-primary border-primary/30';
      default:
        return 'bg-secondary/15 text-secondary border-secondary/30';
    }
  };

  const handleSignOut = async () => {
    setProfileDropdownOpen(false);
    await logout();
    router.push('/login');
  };

  return (
    <>
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 md:px-8 py-3 bg-surface/90 backdrop-blur-md border-b border-surface-container-highest shadow-sm">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-primary-container/20 flex items-center justify-center border border-primary/25 transition-transform group-hover:scale-105">
              <Radar aria-hidden="true" className="h-5 w-5 text-primary" />
            </div>
            <span className="font-headline-md text-xl md:text-2xl font-bold text-primary tracking-tight">
              CrowdPulse
            </span>
          </Link>

          {/* Current Monitored Place (when on dashboard/forecast/map) */}
          {pathname !== '/' && (
            <div className="hidden lg:flex items-center gap-1.5 pl-3 ml-3 border-l border-outline-variant/40">
              <span className="font-label-md text-on-surface-variant font-medium">
                {currentPlaceName}
              </span>
            </div>
          )}
        </div>

        {/* Navigation Links (Desktop) */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8">
          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`font-label-md transition-all py-1 ${
                  active
                    ? 'text-primary font-bold border-b-2 border-primary'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Trailing Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Status Badges & Real-Time Clock */}
          <div className="hidden sm:flex items-center gap-2">
            <span className="font-numeric-data text-[11px] font-semibold bg-surface-container-high px-2.5 py-1 rounded-full text-on-surface-variant border border-outline-variant/60 flex items-center gap-1.5 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {currentTimeStr || 'Live Telemetry'}
            </span>
            {isDemoMode && (
              <span className="font-label-md text-[11px] bg-secondary-container/50 text-on-secondary-container px-2.5 py-1 rounded-full flex items-center gap-1 font-semibold">
                <Radio aria-hidden="true" className="h-3 w-3" />
                Real-Time
              </span>
            )}
          </div>

          {/* Action Icons */}
          <div className="flex items-center gap-1 text-on-surface-variant">
            <Link
              href="/settings"
              aria-label="System Settings"
              className="p-1.5 rounded-full hover:bg-surface-container-high hover:text-primary transition-all scale-95 active:scale-90"
              title="Settings"
            >
              <Settings aria-hidden="true" className="h-4 w-4" />
            </Link>

            <button
              type="button"
              aria-label="System Help"
              onClick={() => setShowHelp((v) => !v)}
              className="p-1.5 rounded-full hover:bg-surface-container-high hover:text-primary transition-all scale-95 active:scale-90"
              title="Documentation & Privacy Help"
            >
              <HelpCircle aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>

          {/* Profile & Auth Area */}
          <div className="relative" ref={dropdownRef}>
            {session.isAuthenticated && user ? (
              <button
                type="button"
                onClick={() => setProfileDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2 p-1 rounded-full hover:bg-surface-container-high transition-all border border-primary/20 shadow-xs active:scale-95"
                aria-label="Open User Profile Menu"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/30 via-primary/10 to-surface-container flex items-center justify-center font-bold text-xs text-primary border border-primary/30">
                  {user.avatar || 'OP'}
                </div>
                <ChevronDown aria-hidden="true" className="h-3 w-3 text-on-surface-variant hidden sm:block pr-0.5" />
              </button>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 bg-primary text-on-primary font-label-md text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-primary-container transition-all shadow-xs"
              >
                <LogIn aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </Link>
            )}

            {/* Profile Dropdown Menu */}
            {profileDropdownOpen && user && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-surface-container-lowest border border-surface-container-highest shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95">
                {/* Header User Card */}
                <div className="pb-3 border-b border-surface-container-highest">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-primary-container/20 text-primary font-bold text-xs flex items-center justify-center border border-primary/25">
                      {user.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-label-md text-xs font-bold text-on-surface truncate">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-on-surface-variant font-mono truncate">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${roleBadgeStyle(
                        user.role
                      )}`}
                    >
                      {user.role === 'admin' ? 'Commander (Admin)' : user.role === 'operator' ? 'Operator' : 'Visitor'}
                    </span>
                    <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Demo Session
                    </span>
                  </div>
                </div>

                {/* Quick Role Switcher (for hackathon demo testing) */}
                <div className="py-2.5 border-b border-surface-container-highest">
                  <p className="text-[10px] uppercase font-bold text-on-surface-variant tracking-wider mb-1.5 flex items-center gap-1">
                    <Sparkles aria-hidden="true" className="h-3 w-3 text-primary" />
                    <span>Switch Demo Persona</span>
                  </p>
                  <div className="grid grid-cols-3 gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        switchRole('admin');
                        setProfileDropdownOpen(false);
                      }}
                      className={`text-[10px] font-bold py-1 px-1.5 rounded-lg border text-center transition-all ${
                        user.role === 'admin'
                          ? 'bg-error/15 text-error border-error/40 shadow-xs'
                          : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                      }`}
                    >
                      Admin
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        switchRole('operator');
                        setProfileDropdownOpen(false);
                      }}
                      className={`text-[10px] font-bold py-1 px-1.5 rounded-lg border text-center transition-all ${
                        user.role === 'operator'
                          ? 'bg-primary/15 text-primary border-primary/40 shadow-xs'
                          : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                      }`}
                    >
                      Operator
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        switchRole('visitor');
                        setProfileDropdownOpen(false);
                      }}
                      className={`text-[10px] font-bold py-1 px-1.5 rounded-lg border text-center transition-all ${
                        user.role === 'visitor'
                          ? 'bg-secondary/15 text-secondary border-secondary/40 shadow-xs'
                          : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                      }`}
                    >
                      Visitor
                    </button>
                  </div>
                </div>

                {/* Navigation Links */}
                <div className="py-1.5 space-y-0.5 text-xs font-medium">
                  <Link
                    href="/profile"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-on-surface hover:bg-surface-container transition-all"
                  >
                    <User aria-hidden="true" className="h-4 w-4 text-primary" />
                    <span>User Profile &amp; Venues</span>
                  </Link>

                  <Link
                    href="/settings"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-on-surface hover:bg-surface-container transition-all"
                  >
                    <Settings aria-hidden="true" className="h-4 w-4 text-primary" />
                    <span>System Settings</span>
                  </Link>
                </div>

                {/* Sign Out Button */}
                <div className="pt-2 border-t border-surface-container-highest">
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl text-xs font-bold text-error bg-error/10 hover:bg-error/20 transition-all"
                  >
                    <LogOut aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Sign Out (Demo)</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="md:hidden p-1.5 text-on-surface-variant hover:text-primary"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X aria-hidden="true" className="h-5 w-5" />
            ) : (
              <Menu aria-hidden="true" className="h-5 w-5" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed top-[57px] left-0 w-full bg-surface-container-lowest/95 backdrop-blur-lg border-b border-surface-container-highest z-40 p-4 shadow-xl flex flex-col gap-2">
          {user && (
            <div className="p-3 bg-surface-container rounded-2xl flex items-center justify-between mb-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-primary/20 text-primary font-bold text-xs flex items-center justify-center">
                  {user.avatar}
                </div>
                <div>
                  <p className="font-label-md text-xs font-bold text-on-surface">{user.name}</p>
                  <p className="text-[10px] text-on-surface-variant font-mono">{user.role.toUpperCase()}</p>
                </div>
              </div>
              <Link
                href="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs text-primary font-bold hover:underline"
              >
                Profile
              </Link>
            </div>
          )}

          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between p-2.5 rounded-xl font-label-md ${
                  active
                    ? 'bg-primary-container/10 text-primary font-bold'
                    : 'text-on-surface hover:bg-surface-container'
                }`}
              >
                <span>{item.label}</span>
                <ChevronRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            );
          })}

          <div className="pt-2 border-t border-surface-container-highest flex gap-2">
            <Link
              href="/settings"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 text-center py-2 bg-surface-container text-on-surface text-xs font-semibold rounded-xl"
            >
              Settings
            </Link>
            {session.isAuthenticated ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleSignOut();
                }}
                className="flex-1 text-center py-2 bg-error/10 text-error text-xs font-semibold rounded-xl"
              >
                Sign Out
              </button>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-2 bg-primary text-on-primary text-xs font-bold rounded-xl"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foundation-navy/40 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 border border-surface-container-highest shadow-2xl relative animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center pb-3 border-b border-surface-container-highest">
              <h3 className="font-headline-sm text-lg text-on-surface flex items-center gap-2 font-bold">
                <Sliders aria-hidden="true" className="h-5 w-5 text-primary" />
                System Settings
              </h3>
              <button
                onClick={() => setShowSettings(false)}
                className="text-on-surface-variant hover:text-on-surface p-1 rounded-lg"
                aria-label="Close Settings"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>

            <div className="py-4 space-y-3 text-sm text-on-surface-variant font-body-sm">
              <div className="flex justify-between items-center py-2 border-b border-surface-container">
                <span>Data Mode</span>
                <span className="font-semibold text-primary">Synthetic Aggregated v1.2</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-surface-container">
                <span>Temporal Window</span>
                <span className="font-semibold text-on-surface">15 Minutes</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-surface-container">
                <span>K-Anonymity Guard</span>
                <span className="font-semibold text-emerald-600">Active (K &ge; 10)</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span>Telemetry Units</span>
                <span className="font-semibold text-on-surface">Standard (Capacity %)</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="w-full mt-2 bg-primary text-on-primary font-label-md py-2.5 rounded-xl hover:bg-primary-container transition-colors shadow-xs font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foundation-navy/40 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest rounded-2xl max-w-lg w-full p-6 border border-surface-container-highest shadow-2xl relative animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center pb-3 border-b border-surface-container-highest">
              <h3 className="font-headline-sm text-lg text-on-surface flex items-center gap-2 font-bold">
                <HelpCircle aria-hidden="true" className="h-5 w-5 text-primary" />
                Guardian Architect Intelligence Guide
              </h3>
              <button
                onClick={() => setShowHelp(false)}
                className="text-on-surface-variant hover:text-on-surface p-1 rounded-lg"
                aria-label="Close Guide"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>

            <div className="py-4 space-y-3 text-sm text-on-surface-variant font-body-sm max-h-[60vh] overflow-y-auto">
              <p>
                <strong>CrowdPulse</strong> is a privacy-first crowd intelligence and prediction dashboard designed for mass transit hubs, pilgrimage sites, and civic venues.
              </p>
              <div className="p-3 bg-surface-container rounded-xl">
                <p className="font-bold text-on-surface mb-1">Privacy Guarantee:</p>
                <ul className="list-disc list-inside space-y-1 text-xs">
                  <li>No device MAC/IMEI or tracking dots.</li>
                  <li>Aggregated 15-minute coarse grids.</li>
                  <li>Suppression when contributor count is less than 10.</li>
                </ul>
              </div>
              <p className="text-xs">
                For operational support or alert inquiries, refer to the Privacy Shield specifications or consult local civic safety protocols.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowHelp(false)}
              className="w-full mt-2 bg-primary text-on-primary font-label-md py-2.5 rounded-xl hover:bg-primary-container transition-colors shadow-xs font-semibold"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function TopAppBar(props: TopAppBarProps) {
  return (
    <Suspense
      fallback={
        <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 md:px-8 py-3 bg-surface/90 backdrop-blur-md border-b border-surface-container-highest shadow-sm">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-primary-container/20 flex items-center justify-center border border-primary/25">
                <Radar aria-hidden="true" className="h-5 w-5 text-primary" />
              </div>
              <span className="font-headline-md text-xl md:text-2xl font-bold text-primary tracking-tight">CrowdPulse</span>
            </Link>
          </div>
        </header>
      }
    >
      <TopAppBarContent {...props} />
    </Suspense>
  );
}
