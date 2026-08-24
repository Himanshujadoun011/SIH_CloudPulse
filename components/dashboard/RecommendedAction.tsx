/**
 * CrowdPulse Recommended Action Component
 * Displays actionable operational checklists with role targeting and priority indicators.
 */

import React from 'react';
import { CheckSquare, ShieldAlert } from 'lucide-react';
import type { ActionItem } from '@/lib/risk-actions';

interface RecommendedActionProps {
  action: ActionItem;
  index: number;
}

export function RecommendedAction({ action, index }: RecommendedActionProps) {
  const isCritical = action.priority === 'critical';

  return (
    <div className="flex items-start gap-3 rounded-xl border border-zinc-200/90 bg-white p-3.5 shadow-sm transition-all hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-zinc-700">
      {/* Step Number Badge */}
      <div
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
          isCritical
            ? 'bg-red-100 text-red-800 dark:bg-red-950/80 dark:text-red-300'
            : 'bg-orange-100 text-orange-800 dark:bg-orange-950/80 dark:text-orange-300'
        }`}
      >
        {index + 1}
      </div>

      {/* Action Content */}
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
            {action.step}
          </h4>
          <span
            className={`inline-flex items-center gap-1 rounded px-1.5 py-0.2 text-[9px] font-bold uppercase tracking-wider ${
              isCritical
                ? 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-900'
                : 'bg-orange-50 text-orange-700 border border-orange-200 dark:bg-orange-950/40 dark:text-orange-400 dark:border-orange-900'
            }`}
          >
            <ShieldAlert className="h-2.5 w-2.5" />
            {action.priority} Priority
          </span>
        </div>

        <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
          {action.detail}
        </p>
      </div>

      {/* Protocol Checklist Indicator */}
      <div className="hidden sm:flex items-center text-zinc-400 dark:text-zinc-500">
        <CheckSquare className="h-4 w-4" aria-hidden="true" />
      </div>
    </div>
  );
}
