/**
 * CrowdPulse Venue Operating Hours Configuration
 * Centralized, reusable operating hours definitions with local timezone metadata.
 */

export interface TempleOperatingHours {
  placeId: string;
  venueName: string;
  timezone: string; // IANA Timezone Identifier
  utcOffsetMinutes: number; // Offset from UTC in minutes (+330 for IST)
  utcOffsetHours: number; // 5.5 for IST
  summerSchedule: {
    morningSession: {
      openHourLocal: number; // 5.0 (05:00 IST)
      peakStartHourLocal: number; // 7.0 (07:00 IST)
      peakEndHourLocal: number; // 10.5 (10:30 IST)
      closeHourLocal: number; // 12.0 (12:00 IST)
    };
    middayClosure: {
      startHourLocal: number; // 12.0 (12:00 IST)
      endHourLocal: number; // 16.0 (16:00 IST)
    };
    eveningSession: {
      openHourLocal: number; // 16.0 (16:00 IST)
      peakStartHourLocal: number; // 18.5 (18:30 IST)
      peakEndHourLocal: number; // 20.5 (20:30 IST)
      closeHourLocal: number; // 21.5 (21:30 IST)
    };
    nightClosure: {
      startHourLocal: number; // 21.5 (21:30 IST)
      endHourLocal: number; // 5.0 (05:00 IST next day)
    };
    residualOccupancyFraction: {
      middayMin: number; // 0.02 (2% of capacity)
      middayMax: number; // 0.08 (8% of capacity)
      nightMin: number; // 0.015 (1.5% of capacity)
      nightMax: number; // 0.04 (4% of capacity)
    };
  };
}

export const MATHURA_OPERATING_HOURS: TempleOperatingHours = {
  placeId: 'mathura-janmabhoomi',
  venueName: 'Shri Krishna Janmasthan Temple, Mathura',
  timezone: 'Asia/Kolkata',
  utcOffsetMinutes: 330,
  utcOffsetHours: 5.5,
  summerSchedule: {
    morningSession: {
      openHourLocal: 5.0, // 05:00 IST
      peakStartHourLocal: 7.0, // 07:00 IST
      peakEndHourLocal: 10.5, // 10:30 IST
      closeHourLocal: 12.0, // 12:00 IST
    },
    middayClosure: {
      startHourLocal: 12.0, // 12:00 IST
      endHourLocal: 16.0, // 16:00 IST
    },
    eveningSession: {
      openHourLocal: 16.0, // 16:00 IST
      peakStartHourLocal: 18.5, // 18:30 IST
      peakEndHourLocal: 20.5, // 20:30 IST
      closeHourLocal: 21.5, // 21:30 IST
    },
    nightClosure: {
      startHourLocal: 21.5, // 21:30 IST
      endHourLocal: 5.0, // 05:00 IST
    },
    residualOccupancyFraction: {
      middayMin: 0.02,
      middayMax: 0.08,
      nightMin: 0.015,
      nightMax: 0.04,
    },
  },
};

export interface SomnathSeasonalSchedule {
  darshanOpenHourLocal: number;
  darshanCloseHourLocal: number;
  morningAarti: { start: number; end: number; peak: number };
  noonAarti: { start: number; end: number; peak: number };
  eveningAarti: { start: number; end: number; peak: number };
  soundAndLightShow: { start: number; end: number; peak: number };
  residualOccupancyFraction: { nightMin: number; nightMax: number };
}

export interface SomnathOperatingHoursConfig {
  placeId: string;
  venueName: string;
  timezone: string;
  utcOffsetMinutes: number;
  utcOffsetHours: number;
  seasons: {
    summer: SomnathSeasonalSchedule;
    winter: SomnathSeasonalSchedule;
  };
}

export const SOMNATH_OPERATING_HOURS: SomnathOperatingHoursConfig = {
  placeId: 'somnath-temple',
  venueName: 'Shree Somnath Temple',
  timezone: 'Asia/Kolkata',
  utcOffsetMinutes: 330,
  utcOffsetHours: 5.5,
  seasons: {
    summer: {
      darshanOpenHourLocal: 6.0, // 06:00 IST
      darshanCloseHourLocal: 22.0, // 22:00 IST
      morningAarti: { start: 7.0, end: 8.0, peak: 7.25 },
      noonAarti: { start: 11.5, end: 12.5, peak: 12.0 },
      eveningAarti: { start: 19.0, end: 20.0, peak: 19.5 },
      soundAndLightShow: { start: 20.0, end: 21.0, peak: 20.5 },
      residualOccupancyFraction: { nightMin: 0.02, nightMax: 0.04 },
    },
    winter: {
      darshanOpenHourLocal: 6.0, // 06:00 IST
      darshanCloseHourLocal: 21.5, // 21:30 IST
      morningAarti: { start: 7.0, end: 8.0, peak: 7.25 },
      noonAarti: { start: 11.5, end: 12.5, peak: 12.0 },
      eveningAarti: { start: 19.0, end: 20.0, peak: 19.25 },
      soundAndLightShow: { start: 19.5, end: 20.5, peak: 20.0 }, // Earlier in winter (19:30 - 20:30)
      residualOccupancyFraction: { nightMin: 0.02, nightMax: 0.04 },
    },
  },
};

/**
 * Calculates normalized crowd demand (0.0 to 1.0) for Shree Somnath Temple
 * given local IST hour fraction (0.00 to 24.00) and selected season.
 */
export function somnathDiurnalCurve(hLocal: number, season: 'summer' | 'winter' = 'summer'): number {
  const schedule = SOMNATH_OPERATING_HOURS.seasons[season] || SOMNATH_OPERATING_HOURS.seasons.summer;

  if (season === 'winter') {
    // Winter Profile (06:00 - 21:30)
    if (hLocal < 6.0) {
      return 0.03; // 3% pre-dawn residual (~240 people)
    }
    if (hLocal >= 6.0 && hLocal < 7.0) {
      // 06:00 - 07:00: Sharp arrival rise
      const progress = (hLocal - 6.0) / 1.0;
      return 0.06 + progress * 0.70; // 6% -> 76%
    }
    if (hLocal >= 7.0 && hLocal <= 8.5) {
      // Morning Aarti Peak (07:00 - 08:30 IST)
      const mPeak = Math.exp(-Math.pow(hLocal - 7.25, 2) / 1.5);
      return 0.65 + 0.17 * mPeak; // ~0.82
    }
    if (hLocal > 8.5 && hLocal < 11.5) {
      // Mid-morning moderate darshan
      const base = Math.exp(-Math.pow(hLocal - 10.0, 2) / 4.0);
      return 0.45 + 0.10 * base; // ~0.55
    }
    if (hLocal >= 11.5 && hLocal <= 13.0) {
      // Secondary Noon Aarti Peak (11:30 - 13:00 IST)
      const nPeak = Math.exp(-Math.pow(hLocal - 12.0, 2) / 1.2);
      return 0.46 + 0.13 * nPeak; // ~0.59
    }
    if (hLocal > 13.0 && hLocal < 16.5) {
      // Afternoon moderate darshan
      return 0.32;
    }
    if (hLocal >= 16.5 && hLocal < 18.5) {
      // Evening arrival buildup
      const progress = (hLocal - 16.5) / 2.0;
      return 0.38 + progress * 0.45; // 38% -> 83%
    }
    if (hLocal >= 18.5 && hLocal <= 20.5) {
      // Strong Evening Aarti + Jay Somnath show (18:30 - 20:30 IST)
      const ePeak = Math.exp(-Math.pow(hLocal - 19.5, 2) / 2.0);
      return 0.78 + 0.14 * ePeak; // ~0.92
    }
    if (hLocal > 20.5 && hLocal <= schedule.darshanCloseHourLocal) {
      // 20:30 - 21:30: Decline toward closure
      const progress = (hLocal - 20.5) / (schedule.darshanCloseHourLocal - 20.5);
      return 0.82 - progress * 0.74; // Drops to ~0.08
    }
    // Night closure (> 21:30 IST)
    return 0.03;
  }

  // Summer Profile (Default, 06:00 - 22:00)
  if (hLocal < 6.0) {
    return 0.03; // 3% pre-dawn residual (~240 people)
  }
  if (hLocal >= 6.0 && hLocal < 7.0) {
    // 06:00 - 07:00: Sharp arrival rise
    const progress = (hLocal - 6.0) / 1.0;
    return 0.05 + progress * 0.68; // 5% -> 73%
  }
  if (hLocal >= 7.0 && hLocal <= 8.5) {
    // Morning Aarti Peak (07:00 - 08:30 IST)
    const mPeak = Math.exp(-Math.pow(hLocal - 7.3, 2) / 1.5);
    return 0.62 + 0.15 * mPeak; // ~0.77
  }
  if (hLocal > 8.5 && hLocal < 11.5) {
    // Mid-morning moderate darshan
    const base = Math.exp(-Math.pow(hLocal - 10.0, 2) / 4.0);
    return 0.44 + 0.09 * base; // ~0.53
  }
  if (hLocal >= 11.5 && hLocal <= 13.0) {
    // Secondary Noon Aarti Peak (11:30 - 13:00 IST)
    const nPeak = Math.exp(-Math.pow(hLocal - 12.0, 2) / 1.2);
    return 0.45 + 0.13 * nPeak; // ~0.58
  }
  if (hLocal > 13.0 && hLocal < 17.0) {
    // Afternoon moderate darshan
    return 0.30;
  }
  if (hLocal >= 17.0 && hLocal < 19.0) {
    // Evening arrival buildup
    const progress = (hLocal - 17.0) / 2.0;
    return 0.36 + progress * 0.44; // 36% -> 80%
  }
  if (hLocal >= 19.0 && hLocal <= 21.0) {
    // Strongest/Sustained Evening Aarti (19:00-20:00) + Jay Somnath Show (20:00-21:00)
    const ePeak = Math.exp(-Math.pow(hLocal - 20.0, 2) / 2.5);
    return 0.77 + 0.14 * ePeak; // ~0.91
  }
  if (hLocal > 21.0 && hLocal <= schedule.darshanCloseHourLocal) {
    // 21:00 - 22:00: Decline toward closure
    const progress = (hLocal - 21.0) / (schedule.darshanCloseHourLocal - 21.0);
    return 0.80 - progress * 0.72; // Drops to ~0.08
  }
  // Night closure (> 22:00 IST)
  return 0.03;
}

/**
 * Converts a UTC timestamp (ms or Date) to local hour fraction (0.00 to 23.99)
 * for a specified UTC offset in hours.
 */
export function getLocalHourFraction(utcMs: number, utcOffsetHours = 5.5): number {
  const localMs = utcMs + utcOffsetHours * 3600 * 1000;
  const localDate = new Date(localMs);
  return localDate.getUTCHours() + localDate.getUTCMinutes() / 60 + localDate.getUTCSeconds() / 3600;
}

/**
 * Calculates normalized crowd demand (0.0 to 1.0) for any venue
 * given local IST hour fraction (0.00 to 24.00) and season.
 */
export function getPlaceDiurnalFraction(
  placeId: string,
  localH: number,
  season: 'summer' | 'winter' = 'summer'
): number {
  if (placeId === 'somnath-temple') {
    return somnathDiurnalCurve(localH, season);
  }

  if (placeId === 'mathura-janmabhoomi') {
    // 05:00 - 12:00 morning session
    if (localH < 5.0) return 0.02;
    if (localH >= 5.0 && localH < 7.0) return 0.1 + ((localH - 5.0) / 2.0) * 0.65;
    if (localH >= 7.0 && localH <= 10.5) {
      const peak = Math.exp(-Math.pow(localH - 8.5, 2) / 2.0);
      return 0.72 + 0.18 * peak;
    }
    if (localH > 10.5 && localH < 12.0) return 0.45;
    if (localH >= 12.0 && localH < 16.0) return 0.04; // Midday Temple Closure
    if (localH >= 16.0 && localH < 18.0) return 0.25 + ((localH - 16.0) / 2.0) * 0.55;
    if (localH >= 18.0 && localH <= 20.5) {
      const ePeak = Math.exp(-Math.pow(localH - 19.2, 2) / 1.8);
      return 0.78 + 0.16 * ePeak;
    }
    if (localH > 20.5 && localH <= 21.5) return 0.35;
    return 0.02;
  }

  if (placeId === 'railway-station') {
    // Train arrival schedule peaks
    if (localH < 4.0) return 0.08;
    if (localH >= 4.0 && localH < 7.0) return 0.25;
    if (localH >= 7.0 && localH <= 10.5) {
      const mPeak = Math.exp(-Math.pow(localH - 8.5, 2) / 1.5);
      return 0.65 + 0.22 * mPeak;
    }
    if (localH > 10.5 && localH < 16.0) return 0.42;
    if (localH >= 16.0 && localH <= 20.5) {
      const ePeak = Math.exp(-Math.pow(localH - 18.0, 2) / 2.0);
      return 0.68 + 0.24 * ePeak;
    }
    if (localH > 20.5 && localH < 23.0) return 0.35;
    return 0.10;
  }

  // parking-zone
  if (localH < 5.5) return 0.03;
  if (localH >= 5.5 && localH < 7.0) return 0.2 + ((localH - 5.5) / 1.5) * 0.55;
  if (localH >= 7.0 && localH <= 11.0) {
    const peak = Math.exp(-Math.pow(localH - 8.5, 2) / 2.0);
    return 0.6 + 0.22 * peak;
  }
  if (localH > 11.0 && localH < 16.0) return 0.32;
  if (localH >= 16.0 && localH <= 21.0) {
    const ePeak = Math.exp(-Math.pow(localH - 19.0, 2) / 2.2);
    return 0.65 + 0.25 * ePeak;
  }
  if (localH > 21.0 && localH < 23.0) return 0.25;
  return 0.04;
}

