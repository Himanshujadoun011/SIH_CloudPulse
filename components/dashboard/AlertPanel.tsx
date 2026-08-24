/**
 * CrowdPulse Alert & Recommendation Panel
 * Rule-based decision support panel triggered only on High and Critical crowd risk levels.
 * Contains authority action checklists, citizen visiting guidance, and explicit decision support disclaimers.
 */

import React from 'react';
import {
  Flame,
  AlertTriangle,
  ShieldAlert,
  Users,
  Lightbulb,
  Info,
  CheckCircle2,
} from 'lucide-react';
import type { RiskLevel } from '@/lib/types/api';
import { getRiskAlertData } from '@/lib/risk-actions';
import { RecommendedAction } from '@/components/dashboard/RecommendedAction';

interface AlertPanelProps {
  riskLevel: RiskLevel;
  placeName: string;
  capacityUtilizationPercent: number;
}

export function AlertPanel({
  riskLevel,
  placeName,
  capacityUtilizationPercent,
}: AlertPanelProps) {
  const alertData = getRiskAlertData(riskLevel, placeName, capacityUtilizationPercent);

  // If risk is Low or Moderate, no active alert panel is required
  if (!alertData) {
    return (
      <div
        role="region"
        aria-label="Operational Status"
        className="flex items-center justify-between rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4 text-xs text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-300"
      >
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            <strong className="font-semibold">Normal Operational Conditions:</strong> No active surge alerts for {placeName}. Standard queue movement with capacity load at {capacityUtilizationPercent}%.
          </span>
        </div>
        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200 shrink-0">
          All Corridors Clear
        </span>
      </div>
    );
  }

  const isCritical = alertData.severity === 'critical';

  return (
    <section
      role="alert"
      aria-live="assertive"
      aria-label={`${alertData.title} - Operational Decision Support`}
      className={`flex flex-col gap-5 rounded-2xl border p-5 shadow-sm transition-all sm:p-6 ${
        isCritical
          ? 'border-red-300 bg-red-50/60 dark:border-red-900/80 dark:bg-red-950/30'
          : 'border-orange-300 bg-orange-50/60 dark:border-orange-900/80 dark:bg-orange-950/30'
      }`}
    >
      {/* Alert Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between border-b pb-4 border-zinc-200/80 dark:border-zinc-800">
        <div className="flex items-start gap-3.5">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border shadow-inner ${
              isCritical
                ? 'border-red-300 bg-red-100 text-red-700 dark:border-red-800 dark:bg-red-900/60 dark:text-red-300'
                : 'border-orange-300 bg-orange-100 text-orange-700 dark:border-orange-800 dark:bg-orange-900/60 dark:text-orange-300'
            }`}
          >
            {isCritical ? (
              <Flame className="h-6 w-6 animate-pulse" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider ${
                  isCritical
                    ? 'border-red-300 bg-red-100 text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-200'
                    : 'border-orange-300 bg-orange-100 text-orange-900 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-200'
                }`}
              >
                <ShieldAlert className="h-3 w-3" />
                {isCritical ? 'Critical Surge Alert' : 'Elevated Density Advisory'}
              </span>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
                {alertData.triggerCondition}
              </span>
            </div>

            <h3 className="mt-1.5 text-base font-bold text-zinc-900 dark:text-zinc-50">
              {alertData.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
              {alertData.summary}
            </p>
          </div>
        </div>
      </div>

      {/* Authority Action Checklist */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            Rule-Based Operational Protocols (Facility Authorities)
          </h4>
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            {alertData.authorityActions.length} Action Directives
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          {alertData.authorityActions.map((act, i) => (
            <RecommendedAction key={act.id} action={act} index={i} />
          ))}
        </div>
      </div>

      {/* Citizen Advisory Box */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200/80 bg-amber-50/80 p-4 dark:border-amber-900/60 dark:bg-amber-950/40">
        <Lightbulb className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-200">
            Citizen Visiting Guidance & Peak Avoidance
          </h4>
          <p className="mt-1 text-xs text-amber-900/90 dark:text-amber-300 leading-relaxed">
            {alertData.citizenRecommendation}
          </p>
        </div>
      </div>

      {/* Decision Support Legal / Methodological Disclaimer */}
      <div className="flex items-start gap-2 rounded-lg bg-zinc-100/90 p-3 text-[11px] leading-relaxed text-zinc-600 dark:bg-zinc-800/60 dark:text-zinc-400 border border-zinc-200/60 dark:border-zinc-800">
        <Info className="h-4 w-4 text-zinc-500 dark:text-zinc-400 shrink-0 mt-0.5" />
        <p>
          <strong className="font-semibold text-zinc-800 dark:text-zinc-200">Decision Support Advisory: </strong>
          {alertData.decisionSupportDisclaimer}
        </p>
      </div>
    </section>
  );
}

