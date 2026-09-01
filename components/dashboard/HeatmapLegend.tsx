'use client';

import React from 'react';
import {
  Info,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react';
import type { RiskLevel } from '@/lib/types/api';

interface LegendTier {
  level: RiskLevel;
  label: string;
  dotBg: string;
  range: string;
  description: string;
  icon: React.ReactNode;
}

const LEGEND_TIERS: LegendTier[] = [
  {
    level: 'Low',
    label: 'Low Risk',
    dotBg: 'bg-primary',
    range: '< 35% Capacity',
    description: 'Uncrowded; smooth flow and optimal visiting conditions.',
    icon: <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-primary" />,
  },
  {
    level: 'Moderate',
    label: 'Moderate Risk',
    dotBg: 'bg-amber-500',
    range: '35% – 59% Capacity',
    description: 'Steady activity; minor wait times at entry corridors.',
    icon: <AlertCircle aria-hidden="true" className="h-4 w-4 text-amber-500" />,
  },
  {
    level: 'High',
    label: 'High Risk',
    dotBg: 'bg-orange-500',
    range: '60% – 79% Capacity',
    description: 'Dense crowd; significant waiting and queue congestion.',
    icon: <AlertTriangle aria-hidden="true" className="h-4 w-4 text-orange-500" />,
  },
  {
    level: 'Critical',
    label: 'Critical Risk',
    dotBg: 'bg-error',
    range: '≥ 80% Capacity',
    description: 'Crowd surge / near capacity; active gate diversion.',
    icon: <ShieldAlert aria-hidden="true" className="h-4 w-4 text-error" />,
  },
];

export function HeatmapLegend({ className = '' }: { className?: string }) {
  return (
    <div
      className={`rounded-2xl border border-surface-container-highest bg-surface-container-lowest p-4 shadow-xs ${className}`}
      aria-labelledby="heatmap-legend-heading"
    >
      <div className="flex items-center justify-between border-b border-surface-container-highest pb-2.5">
        <div className="flex items-center gap-2">
          <Info aria-hidden="true" className="h-4 w-4 text-primary" />
          <h3
            id="heatmap-legend-heading"
            className="font-headline-sm text-xs font-bold text-on-surface"
          >
            Crowd Density &amp; Risk Scale
          </h3>
        </div>
        <span className="font-label-md text-[10px] bg-surface-container px-2 py-0.5 rounded-full text-on-surface-variant font-semibold">
          K &ge; 10 Aggregation
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {LEGEND_TIERS.map((tier) => (
          <div
            key={tier.level}
            className="flex flex-col rounded-xl border border-surface-container bg-surface-container-low/50 p-2.5 transition-colors hover:bg-surface-container"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-block h-3 w-3 rounded-full ${tier.dotBg}`}
                  aria-hidden="true"
                />
                <span className="font-label-md text-xs font-bold text-on-surface">
                  {tier.label}
                </span>
              </div>
              {tier.icon}
            </div>

            <div className="mt-1 flex items-center justify-between text-[10px] text-on-surface-variant font-medium">
              <span>{tier.range}</span>
            </div>

            <p className="mt-1 text-[11px] leading-snug text-on-surface-variant font-body-sm">
              {tier.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}


