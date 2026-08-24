/**
 * CrowdPulse Risk Status Card Component
 * Displays composite risk score (0-100), categorical status, contextual explanation,
 * and suggested actions for authorities and citizens.
 */

import React from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Flame,
  CheckCircle2,
  Lightbulb,
  ArrowRight,
} from 'lucide-react';
import type { RiskLevel } from '@/lib/types/api';
import { getRiskColorMeta } from '@/lib/mock-heatmap-data';
import { getSuggestedAction } from '@/lib/dashboard-types';

interface RiskStatusCardProps {
  riskScore: number;
  riskLevel: RiskLevel;
  capacityUtilizationPercent: number;
  placeName: string;
}

export function RiskStatusCard({
  riskScore,
  riskLevel,
  capacityUtilizationPercent,
  placeName,
}: RiskStatusCardProps) {
  const meta = getRiskColorMeta(riskLevel);
  const actionPlan = getSuggestedAction(riskLevel);

  const getRiskIcon = () => {
    switch (riskLevel) {
      case 'Critical':
        return <Flame className="h-6 w-6 text-red-600 dark:text-red-400" />;
      case 'High':
        return <AlertTriangle className="h-6 w-6 text-orange-600 dark:text-orange-400" />;
      case 'Moderate':
        return <ShieldAlert className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />;
      case 'Low':
      default:
        return <ShieldCheck className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />;
    }
  };

  const getExplanation = () => {
    if (riskLevel === 'Critical') {
      return `${placeName} is operating at ${capacityUtilizationPercent}% capacity with severe queue congestion and elevated search interest. Crowd surge mitigation protocols are recommended.`;
    }
    if (riskLevel === 'High') {
      return `${placeName} is at ${capacityUtilizationPercent}% capacity. Inflow rates are exceeding standard queue thresholds, indicating an approaching surge.`;
    }
    if (riskLevel === 'Moderate') {
      return `${placeName} is maintaining steady traffic at ${capacityUtilizationPercent}% capacity. Queues are moving steadily with normal passenger/pilgrim turnover.`;
    }
    return `${placeName} is at ${capacityUtilizationPercent}% capacity with low queue delay and unobstructed entry corridors. Conditions are optimal for visiting.`;
  };

  return (
    <section
      aria-label="Risk Assessment & Action Recommendations"
      className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 sm:p-6"
    >
      {/* Top Header: Score & Badge */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-100 pb-5 dark:border-zinc-800">
        <div className="flex items-center gap-3.5">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-xl border shadow-inner"
            style={{
              backgroundColor: `${meta.hex}15`,
              borderColor: `${meta.hex}40`,
            }}
          >
            {getRiskIcon()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                Risk Assessment: {placeName}
              </h2>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${meta.badgeClass}`}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: meta.hex }}
                  aria-hidden="true"
                />
                {riskLevel} Status
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Multi-signal index combining density load, inflow momentum, and search volume
            </p>
          </div>
        </div>

        {/* Big Score Visual */}
        <div className="flex items-baseline gap-2 sm:text-right">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Composite Risk Score:
          </span>
          <span
            className="text-3xl font-extrabold tracking-tight"
            style={{ color: meta.hex }}
          >
            {riskScore}
          </span>
          <span className="text-sm font-semibold text-zinc-400">/ 100</span>
        </div>
      </div>

      {/* Risk Explanation */}
      <div className="rounded-xl bg-zinc-50 p-3.5 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800/70 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
        <span className="font-semibold text-zinc-900 dark:text-zinc-100">Analysis: </span>
        {getExplanation()}
      </div>

      {/* Suggested Actions Grid */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 pt-1">
        {/* Authority Recommended Action */}
        <div className="flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              Authority Action Plan
            </div>
            <h3 className="mt-1 text-sm font-bold text-zinc-900 dark:text-zinc-100">
              {actionPlan.title}
            </h3>
            <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {actionPlan.action}
            </p>
          </div>
          <div className="mt-3 flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
            <span>Protocol Active</span>
            <ArrowRight className="h-3 w-3" />
          </div>
        </div>

        {/* Citizen Visiting Guidance */}
        <div className="flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
              Citizen Visiting Guidance
            </div>
            <h3 className="mt-1 text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Visitor Advisory
            </h3>
            <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {actionPlan.citizenGuidance}
            </p>
          </div>
          <div className="mt-3 text-[11px] text-zinc-400 dark:text-zinc-500">
            Based on current 15-minute telemetry window
          </div>
        </div>
      </div>
    </section>
  );
}
