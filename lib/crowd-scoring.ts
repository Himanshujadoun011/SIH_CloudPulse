/**
 * CrowdPulse Risk Scoring Engine
 * Deterministic calculation of crowd density, utilization percentage,
 * composite risk scores, and risk categorization levels.
 */

import type { RiskLevel } from '@/lib/types/api';

export interface ScoreInputs {
  crowdCount: number;
  capacity: number;
  inboundCount: number;
  outboundCount: number;
  searchInterestScore: number;
  eventMultiplier: number;
}

export interface ScoreResult {
  capacityUtilizationPercent: number;
  riskScore: number;
  riskLevel: RiskLevel;
}

/**
 * Calculates crowd utilization percent, composite risk score (0-100), and categorical risk level.
 */
export function calculateCrowdRisk(inputs: ScoreInputs): ScoreResult {
  const {
    crowdCount,
    capacity,
    inboundCount,
    outboundCount,
    searchInterestScore,
    eventMultiplier,
  } = inputs;

  const validCapacity = Math.max(1, capacity);
  const utilizationPercent = parseFloat(((crowdCount / validCapacity) * 100).toFixed(2));

  // 1. Occupancy Score (60% weight)
  const occupancyRatio = Math.min(1.2, crowdCount / validCapacity);
  const occupancyScore = Math.min(100, (occupancyRatio / 1.0) * 100);

  // 2. Velocity & Inflow Momentum Score (20% weight)
  const inflowThreshold = validCapacity * 0.08; // 8% of capacity in 15 mins is high flow
  const inflowRatio = Math.min(1.0, inboundCount / Math.max(1, inflowThreshold));
  const netInflow = Math.max(0, inboundCount - outboundCount);
  const netInflowRatio = Math.min(1.0, netInflow / Math.max(1, validCapacity * 0.05));
  const velocityScore = inflowRatio * 60 + netInflowRatio * 40;

  // 3. External Surge Signals Score (20% weight)
  const searchNormalized = Math.min(100, Math.max(0, searchInterestScore));
  const eventBoostNormalized = Math.min(100, Math.max(0, ((eventMultiplier - 1.0) / 1.85) * 100));
  const externalSurgeScore = searchNormalized * 0.6 + eventBoostNormalized * 0.4;

  // Composite Weighted Score (0 to 100)
  const composite =
    occupancyScore * 0.6 +
    velocityScore * 0.2 +
    externalSurgeScore * 0.2;

  const riskScore = Math.min(100, Math.max(0, Math.round(composite)));

  // Risk Level Thresholds
  let riskLevel: RiskLevel = 'Low';
  if (riskScore >= 80) {
    riskLevel = 'Critical';
  } else if (riskScore >= 60) {
    riskLevel = 'High';
  } else if (riskScore >= 35) {
    riskLevel = 'Moderate';
  } else {
    riskLevel = 'Low';
  }

  return {
    capacityUtilizationPercent: utilizationPercent,
    riskScore,
    riskLevel,
  };
}

