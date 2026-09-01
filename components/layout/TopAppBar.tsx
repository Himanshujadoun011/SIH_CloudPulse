'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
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
} from 'lucide-react';

interface TopAppBarProps {
  currentPlaceName?: string;
  isDemoMode?: boolean;
}

function TopAppBarContent({ currentPlaceName = 'Somnath Temple', isDemoMode = true }: TopAppBarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const placeIdParam = searchParams.get('placeId') || 'somnath-temple';

  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentTimeStr, setCurrentTimeStr] = useState<string>('');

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

  const navItems = [
    { label: 'Dashboard', href: `/dashboard?placeId=${encodeURIComponent(placeIdParam)}`, path: '/dashboard' },
    { label: 'Forecasts', href: `/forecast?placeId=${encodeURIComponent(placeIdParam)}`, path: '/forecast' },
    { label: 'Live Map', href: `/map?placeId=${encodeURIComponent(placeIdParam)}`, path: '/map' },
    { label: 'Privacy', href: '/privacy', path: '/privacy' },
  ];

  const isActive = (itemPath: string) => {
    if (itemPath === '/dashboard' && pathname === '/dashboard') return true;
    if (itemPath === '/forecast' && pathname === '/forecast') return true;
    if (itemPath === '/map' && pathname === '/map') return true;
    if (itemPath === '/privacy' && pathname === '/privacy') return true;
    return false;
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
            <button
              type="button"
              aria-label="System Settings"
              onClick={() => setShowSettings((v) => !v)}
              className="p-1.5 rounded-full hover:bg-surface-container-high hover:text-primary transition-all scale-95 active:scale-90"
              title="Settings"
            >
              <Settings aria-hidden="true" className="h-4 w-4" />
            </button>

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

          {/* Operator Profile Avatar */}
          <div className="w-8 h-8 rounded-full border border-primary/30 overflow-hidden bg-surface-container-high flex items-center justify-center shadow-xs">
            <div className="w-full h-full bg-gradient-to-br from-primary/20 via-surface-container to-secondary/30 flex items-center justify-center">
              <User aria-hidden="true" className="h-4 w-4 text-primary" />
            </div>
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
        <div className="md:hidden fixed top-[57px] left-0 w-full bg-surface-container-lowest/95 backdrop-blur-lg border-b border-surface-container-highest z-40 p-4 shadow-xl flex flex-col gap-3">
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
