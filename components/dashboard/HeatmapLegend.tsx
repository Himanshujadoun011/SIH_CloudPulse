/**
 * CrowdPulse Heatmap Legend Component
 * Displays multi-signal risk tiers with color swatches, icon indicators,
 * capacity thresholds, and accessible text descriptions.
 */

import React from 'react';
import { ShieldCheck, AlertCircle, AlertTriangle, Flame, Info } from 'lucide-react';
import type { RiskLevel } from '@/lib/types/api';

interface LegendTier {
  level: RiskLevel;
  label: string;
  colorName: string;
  dotBg: string;
  ringColor: string;
  range: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const LEGEND_TIERS: LegendTier[] = [
  {
    level: 'Low',
    label: 'Low Risk',
    colorName: 'Green',
    dotBg: 'bg-emerald-500',
    ringColor: 'ring-emerald-400/40',
    range: '< 35% Capacity',
    description: 'Uncrowded; smooth flow and optimal visiting conditions.',
    icon: ShieldCheck,
  },
  {
    level: 'Moderate',
    label: 'Moderate Risk',
    colorName: 'Yellow',
    dotBg: 'bg-yellow-500',
    ringColor: 'ring-yellow-400/40',
    range: '35% – 59% Capacity',
    description: 'Steady activity; minor wait times at queues.',
    icon: AlertCircle,
  },
  {
    level: 'High',
    label: 'High Risk',
    colorName: 'Orange',
    dotBg: 'bg-orange-500',
    ringColor: 'ring-orange-400/40',
    range: '60% – 79% Capacity',
    description: 'Dense crowd; significant waiting and queue congestion.',
    icon: AlertTriangle,
  },
  {
    level: 'Critical',
    label: 'Critical Risk',
    colorName: 'Red',
    dotBg: 'bg-red-500',
    ringColor: 'ring-red-400/40',
    range: '≥ 80% Capacity',
    description: 'Crowd surge / near capacity; active diversion protocols.',
    icon: Flame,
  },
];

interface HeatmapLegendProps {
  className?: string;
}

export function HeatmapLegend({ className = '' }: HeatmapLegendProps) {
  return (
    <div
      className={`rounded-xl border border-zinc-200 bg-white/90 p-4 shadow-sm backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/90 ${className}`}
      aria-labelledby="heatmap-legend-heading"
    >
      <div className="flex items-center justify-between border-b border-zinc-100 pb-3 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
          <h2
            id="heatmap-legend-heading"
            className="text-sm font-semibold text-zinc-900 dark:text-zinc-100"
          >
            Crowd Density & Risk Legend
          </h2>
        </div>
        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
          Synthetic Demo Data
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {LEGEND_TIERS.map((tier) => {
          const IconComponent = tier.icon;
          return (
            <div
              key={tier.level}
              className="flex flex-col rounded-lg border border-zinc-100 bg-zinc-50/50 p-2.5 transition-colors hover:bg-zinc-100/60 dark:border-zinc-800/80 dark:bg-zinc-800/40 dark:hover:bg-zinc-800/70"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-block h-3.5 w-3.5 rounded-full ring-4 ${tier.dotBg} ${tier.ringColor}`}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                    {tier.label}
                  </span>
                </div>
                <IconComponent className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" aria-hidden="true" />
              </div>

              <div className="mt-1 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                <span>{tier.range}</span>
                <span className="font-mono text-[10px] uppercase opacity-75">({tier.colorName})</span>
              </div>

              <p className="mt-1 text-[11px] leading-snug text-zinc-600 dark:text-zinc-300">
                {tier.description}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex items-start gap-1.5 rounded-md bg-blue-50/70 px-2.5 py-1.5 text-[11px] text-blue-800 dark:bg-blue-950/40 dark:text-blue-300">
        <span className="font-semibold">Note:</span>
        <span>
          Circles indicate aggregate monitored density zones. Radii reflect relative physical staging areas, not individual location points.
        </span>
      </div>
    </div>
  );
}

