/**
 * CrowdPulse Dashboard Types and Helper Contracts
 */

import type { Place, PlaceId, RiskLevel, LiveCrowdData } from '@/lib/types/api';

export type { Place, PlaceId, RiskLevel, LiveCrowdData };

export interface SuggestedAction {
  title: string;
  action: string;
  citizenGuidance: string;
  urgency: 'normal' | 'priority' | 'urgent';
}

export function getSuggestedAction(riskLevel: RiskLevel): SuggestedAction {
  switch (riskLevel) {
    case 'Critical':
      return {
        title: 'Crowd Surge Mitigation Protocol',
        action: 'Deploy crowd-control staff, open auxiliary exit corridors, and stagger darshan queue lines.',
        citizenGuidance: 'Heavy congestion expected. Consider postponing visit or using designated bypass lanes.',
        urgency: 'urgent',
      };
    case 'High':
      return {
        title: 'Elevated Density Caution',
        action: 'Activate secondary staging zones and prepare transit shuttles for high outflow.',
        citizenGuidance: 'Expect 30–45 minute queue wait times. Ensure hydration and follow volunteer instructions.',
        urgency: 'priority',
      };
    case 'Moderate':
      return {
        title: 'Standard Throughput Monitoring',
        action: 'Maintain regular entry schedules and monitor train/transit arrival batches.',
        citizenGuidance: 'Moderate crowd present. Normal queue movement with minor waiting periods.',
        urgency: 'normal',
      };
    case 'Low':
    default:
      return {
        title: 'Optimal Visit Conditions',
        action: 'Regular operational schedule. All entrances and parking facilities unobstructed.',
        citizenGuidance: 'Ideal window for darshan and travel. Minimal waiting times across all facilities.',
        urgency: 'normal',
      };
  }
}
