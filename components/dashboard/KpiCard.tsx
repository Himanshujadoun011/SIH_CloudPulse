/**
 * CrowdPulse KPI Card Component
 * Displays individual key performance metrics with icons, badges, progress bars, and trend context.
 */

import React from 'react';
import { Users, TrendingUp, Search, ShieldCheck, Flame, AlertTriangle, AlertCircle } from 'lucide-react';
import type { RiskLevel } from '@/lib/types/api';
import { getRiskColorMeta } from '@/lib/mock-heatmap-data';

export interface KpiCardProps {
  title: string;
  value: string;
  subValue?: string;
  iconType: 'level' | 'count' | 'mobility' | 'search';
  riskLevel?: RiskLevel;
  progressPercent?: number;
  highlightText?: string;
}

export function KpiCard({
  title,
  value,
  subValue,
  iconType,
  riskLevel = 'Low',
  progressPercent,
  highlightText,
}: KpiCardProps) {
  const meta = getRiskColorMeta(riskLevel);

  const renderIcon = () => {
    switch (iconType) {
      case 'level':
        if (riskLevel === 'Critical') return <Flame className="h-4 w-4 text-red-600 dark:text-red-400" />;
        if (riskLevel === 'High') return <AlertTriangle className="h-4 w-4 text-orange-600 dark:text-orange-400" />;
        if (riskLevel === 'Moderate') return <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />;
        return <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />;
      case 'count':
        return <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'mobility':
        return <TrendingUp className="h-4 w-4 text-purple-600 dark:text-purple-400" />;
      case 'search':
        return <Search className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />;
    }
  };

  return (
    <div className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 shadow-sm transition-all hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-zinc-700">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            {title}
          </span>
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-50 dark:bg-zinc-800/80">
            {renderIcon()}
          </div>
        </div>

        {/* Main Value */}
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {value}
          </span>
          {highlightText && (
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
            >
              {highlightText}
            </span>
          )}
        </div>

        {/* Progress Bar for Utilization */}
        {typeof progressPercent === 'number' && (
          <div className="mt-2.5">
            <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${Math.min(100, Math.max(0, progressPercent))}%`,
                  backgroundColor: meta.hex,
                }}
              />
            </div>
            <div className="mt-1 flex justify-between text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">
              <span>0%</span>
              <span>{progressPercent}% Load</span>
              <span>100%</span>
            </div>
          </div>
        )}
      </div>

      {/* Sub Value / Footer Context */}
      {subValue && (
        <div className="mt-3 border-t border-zinc-100 pt-2 text-xs text-zinc-600 dark:border-zinc-800/80 dark:text-zinc-400">
          {subValue}
        </div>
      )}
    </div>
  );
}

