/**
 * CrowdPulse Risk Action Rules Engine
 * Provides rule-based operational recommendations for authorities and visiting guidance for citizens.
 * Explicitly designated as decision support guidance, not an automated emergency command system.
 */

import type { RiskLevel } from '@/lib/types/api';

export interface ActionItem {
  id: string;
  step: string;
  detail: string;
  targetRole: 'authority' | 'citizen';
  priority: 'high' | 'critical';
}

export interface RiskAlertData {
  id: string;
  riskLevel: RiskLevel;
  severity: 'warning' | 'critical';
  title: string;
  summary: string;
  triggerCondition: string;
  authorityActions: ActionItem[];
  citizenRecommendation: string;
  decisionSupportDisclaimer: string;
}

export const DECISION_SUPPORT_DISCLAIMER =
  'Operational Decision Support Advisory: Recommendations are generated from synthetic aggregate crowd models for planning and situational awareness. This interface does not issue automated emergency commands, trigger real-world sirens, or replace authorized emergency personnel protocols.';

export function getRiskAlertData(
  riskLevel: RiskLevel,
  placeName: string,
  capacityUtilizationPercent: number
): RiskAlertData | null {
  // Alerts are triggered ONLY for High and Critical risk tiers
  if (riskLevel !== 'High' && riskLevel !== 'Critical') {
    return null;
  }

  if (riskLevel === 'Critical') {
    return {
      id: `alert-critical-${Date.now()}`,
      riskLevel: 'Critical',
      severity: 'critical',
      title: `Critical Crowd Surge Alert: ${placeName}`,
      summary: `${placeName} is operating at ${capacityUtilizationPercent}% capacity. Inflow momentum poses potential bottleneck congestion. Immediate crowd mitigation protocol recommended.`,
      triggerCondition: `Capacity utilization ≥ 80% (Current: ${capacityUtilizationPercent}%)`,
      authorityActions: [
        {
          id: 'crit-1',
          step: 'Restrict Primary Entry Gates',
          detail: 'Temporarily throttle ingress at main archway gates to relieve queue buildup in sanctum corridors.',
          targetRole: 'authority',
          priority: 'critical',
        },
        {
          id: 'crit-2',
          step: 'Reroute Queue to Auxiliary Holding Corridors',
          detail: 'Divert incoming queue lines into holding lawns B & C and open the north egress pathway.',
          targetRole: 'authority',
          priority: 'critical',
        },
        {
          id: 'crit-3',
          step: 'Activate Facility Emergency Crowd Protocol',
          detail: 'Alert on-duty medical aid stations, volunteer marshals, and local transit shuttle dispatchers.',
          targetRole: 'authority',
          priority: 'critical',
        },
      ],
      citizenRecommendation:
        'Darshan and access queues currently exceed 45+ minutes. We strongly advise postponing arrival until after predicted peak hours (e.g. after 02:00 PM) or using designated senior citizen bypass corridors.',
      decisionSupportDisclaimer: DECISION_SUPPORT_DISCLAIMER,
    };
  }

  // High Risk
  return {
    id: `alert-high-${Date.now()}`,
    riskLevel: 'High',
    severity: 'warning',
    title: `Elevated Density Advisory: ${placeName}`,
    summary: `${placeName} is at ${capacityUtilizationPercent}% capacity with rising search signals. Preemptive queue management is advised before peak arrival.`,
    triggerCondition: `Capacity utilization between 60% – 79% (Current: ${capacityUtilizationPercent}%)`,
    authorityActions: [
      {
        id: 'high-1',
        step: 'Deploy Additional Staff to Queue Bottlenecks',
        detail: 'Station volunteer marshals at shoe-stand intersections and sanctum security checkpoints.',
        targetRole: 'authority',
        priority: 'high',
      },
      {
        id: 'high-2',
        step: 'Open Secondary Queue Lanes and Entry Gates',
        detail: 'Activate auxiliary barcode scanners at Gate 2 to reduce front-gate line length.',
        targetRole: 'authority',
        priority: 'high',
      },
      {
        id: 'high-3',
        step: 'Broadcast Live Visitor Advisory',
        detail: 'Publish wait-time estimates on terminal display boards and connecting railway shuttle hubs.',
        targetRole: 'authority',
        priority: 'high',
      },
    ],
    citizenRecommendation:
      'Expect moderate queue wait times (20–30 minutes). Consider visiting after the current surge window or utilizing shaded queue shelters.',
    decisionSupportDisclaimer: DECISION_SUPPORT_DISCLAIMER,
  };
}

