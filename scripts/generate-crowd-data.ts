/**
 * CrowdPulse Synthetic Data Simulator
 * Generates deterministic, privacy-safe demo datasets for CrowdPulse.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';

// --- Deterministic Pseudo-Random Number Generator (Mulberry32) ---
function createRNG(seed: number) {
  let s = seed >>> 0;
  return function next(): number {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = createRNG(20260823);

// Gaussian approximation
function randomGaussian(mean: number, stdev: number): number {
  const u1 = Math.max(1e-6, rng());
  const u2 = rng();
  const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  return mean + z0 * stdev;
}

// --- Configuration & Constants ---
interface LocationConfig {
  place_id: string;
  name: string;
  capacity: number;
  baseDiurnalCurve: (hourFraction: number) => number; // Normalized 0..1 curve across 24 hours
}

// --- Mathura Summer Operating Hours Config ---
const MATHURA_OPERATING_HOURS = {
  placeId: 'mathura-janmabhoomi',
  venueName: 'Shri Krishna Janmasthan Temple, Mathura',
  timezone: 'Asia/Kolkata',
  utcOffsetHours: 5.5,
  summerSchedule: {
    morningSession: { open: 5.0, peakStart: 7.0, peakEnd: 10.5, close: 12.0 },
    middayClosure: { start: 12.0, end: 16.0 },
    eveningSession: { open: 16.0, peakStart: 18.5, peakEnd: 20.5, close: 21.5 },
    nightClosure: { start: 21.5, end: 5.0 },
    residualFraction: { midday: 0.045, night: 0.025 },
  },
};

function getLocalHourIST(utcMs: number): number {
  const localMs = utcMs + 5.5 * 3600 * 1000;
  const d = new Date(localMs);
  return d.getUTCHours() + d.getUTCMinutes() / 60;
}

function mathuraSummerDiurnalCurve(hLocal: number): number {
  const { morningSession, middayClosure, eveningSession, residualFraction } =
    MATHURA_OPERATING_HOURS.summerSchedule;

  if (hLocal < morningSession.open) {
    return residualFraction.night;
  }
  if (hLocal >= morningSession.open && hLocal < morningSession.close) {
    // Morning session: 05:00 - 12:00 IST
    if (hLocal < morningSession.peakStart) {
      const progress = (hLocal - morningSession.open) / (morningSession.peakStart - morningSession.open);
      return 0.04 + progress * 0.74; // Rises from 4% to 78%
    }
    if (hLocal <= morningSession.peakEnd) {
      // Morning Peak: 07:00 - 10:30 IST
      const peakCenter = 8.75;
      const peakShape = Math.exp(-Math.pow(hLocal - peakCenter, 2) / 3.0);
      return 0.75 + 0.13 * peakShape; // 0.82 - 0.88
    }
    // 10:30 - 12:00: Decline before noon closure
    const declineProgress = (hLocal - morningSession.peakEnd) / (morningSession.close - morningSession.peakEnd);
    return 0.78 - declineProgress * 0.63; // Drops to 0.15
  }
  if (hLocal >= middayClosure.start && hLocal < middayClosure.end) {
    // Midday closure: 12:00 - 16:00 IST
    // 2% - 8% residual (~4.5% = ~450 people for security, shade queues, parking)
    return residualFraction.midday;
  }
  if (hLocal >= eveningSession.open && hLocal < eveningSession.close) {
    // Evening session: 16:00 - 21:30 IST
    if (hLocal < eveningSession.peakStart) {
      const progress = (hLocal - eveningSession.open) / (eveningSession.peakStart - eveningSession.open);
      return 0.12 + progress * 0.70; // Rises from 12% to 82%
    }
    if (hLocal <= eveningSession.peakEnd) {
      // Evening Peak: 18:30 - 20:30 IST (Sandhya & Shayan Aarti)
      const peakCenter = 19.5;
      const peakShape = Math.exp(-Math.pow(hLocal - peakCenter, 2) / 2.0);
      return 0.80 + 0.14 * peakShape; // 0.87 - 0.94
    }
    // 20:30 - 21:30: Decline before 21:30 closure
    const declineProgress = (hLocal - eveningSession.peakEnd) / (eveningSession.close - eveningSession.peakEnd);
    return 0.82 - declineProgress * 0.74; // Drops to 0.08
  }
  // Post 21:30 Night closure
  return residualFraction.night;
}

// --- Somnath Operating Hours Config ---
const SOMNATH_OPERATING_HOURS = {
  placeId: 'somnath-temple',
  venueName: 'Shree Somnath Temple',
  timezone: 'Asia/Kolkata',
  utcOffsetHours: 5.5,
  seasons: {
    summer: {
      darshanOpen: 6.0,
      darshanClose: 22.0,
      morningAarti: { start: 7.0, end: 8.0, peak: 7.25 },
      noonAarti: { start: 11.5, end: 12.5, peak: 12.0 },
      eveningAarti: { start: 19.0, end: 20.0, peak: 19.5 },
      soundAndLightShow: { start: 20.0, end: 21.0, peak: 20.5 },
      residual: 0.03,
    },
    winter: {
      darshanOpen: 6.0,
      darshanClose: 21.5,
      morningAarti: { start: 7.0, end: 8.0, peak: 7.25 },
      noonAarti: { start: 11.5, end: 12.5, peak: 12.0 },
      eveningAarti: { start: 19.0, end: 20.0, peak: 19.25 },
      soundAndLightShow: { start: 19.5, end: 20.5, peak: 20.0 },
      residual: 0.03,
    },
  },
};

function somnathSummerDiurnalCurve(hLocal: number): number {
  const schedule = SOMNATH_OPERATING_HOURS.seasons.summer;
  // Summer Profile (06:00 - 22:00 IST)
  if (hLocal < schedule.darshanOpen) {
    return schedule.residual; // 3% pre-dawn residual (~240 people)
  }
  if (hLocal >= schedule.darshanOpen && hLocal < 7.0) {
    // 06:00 - 07:00: Sharp arrival rise
    const progress = (hLocal - schedule.darshanOpen) / 1.0;
    return 0.05 + progress * 0.68; // 5% -> 73%
  }
  if (hLocal >= 7.0 && hLocal <= 8.5) {
    // Morning Aarti Peak (07:00 - 08:30 IST)
    const mPeak = Math.exp(-Math.pow(hLocal - schedule.morningAarti.peak, 2) / 1.5);
    return 0.62 + 0.15 * mPeak; // ~0.77
  }
  if (hLocal > 8.5 && hLocal < 11.5) {
    // Mid-morning moderate darshan
    const base = Math.exp(-Math.pow(hLocal - 10.0, 2) / 4.0);
    return 0.44 + 0.09 * base; // ~0.53
  }
  if (hLocal >= 11.5 && hLocal <= 13.0) {
    // Secondary Noon Aarti Peak (11:30 - 13:00 IST)
    const nPeak = Math.exp(-Math.pow(hLocal - schedule.noonAarti.peak, 2) / 1.2);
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
    const ePeak = Math.exp(-Math.pow(hLocal - schedule.soundAndLightShow.peak, 2) / 2.5);
    return 0.77 + 0.14 * ePeak; // ~0.91
  }
  if (hLocal > 21.0 && hLocal <= schedule.darshanClose) {
    // 21:00 - 22:00: Decline toward closure
    const progress = (hLocal - 21.0) / (schedule.darshanClose - 21.0);
    return 0.80 - progress * 0.72; // Drops to ~0.08
  }
  // Night closure (> 22:00 IST)
  return schedule.residual;
}

const LOCATIONS: LocationConfig[] = [
  {
    place_id: 'somnath-temple',
    name: 'Shree Somnath Temple',
    capacity: 8000,
    // Diurnal curve mapped explicitly to Asia/Kolkata (IST) summer temple operating hours
    baseDiurnalCurve: (hUtc: number) => {
      const hLocal = (hUtc + 5.5) % 24;
      return somnathSummerDiurnalCurve(hLocal);
    },
  },
  {
    place_id: 'railway-station',
    name: 'Railway Station',
    capacity: 4000,
    // Station has regular arrival/departure batches (morning, mid-afternoon, night)
    baseDiurnalCurve: (h: number) => {
      const mPeak = 0.8 * Math.exp(-Math.pow(h - 6.5, 2) / 3);
      const aPeak = 0.7 * Math.exp(-Math.pow(h - 14.0, 2) / 6);
      const ePeak = 0.9 * Math.exp(-Math.pow(h - 20.0, 2) / 4);
      const nightBase = 0.12;
      return Math.min(1.0, nightBase + mPeak + aPeak + ePeak);
    },
  },
  {
    place_id: 'parking-zone',
    name: 'Parking Zone',
    capacity: 1500,
    // Parking fills up before temple peaks and stays occupied during visits
    baseDiurnalCurve: (h: number) => {
      const mPeak = 0.75 * Math.exp(-Math.pow(h - 8.5, 2) / 5);
      const ePeak = 0.95 * Math.exp(-Math.pow(h - 19.0, 2) / 6);
      const nightBase = 0.05;
      return Math.min(1.0, nightBase + mPeak + ePeak);
    },
  },
  {
    place_id: 'mathura-janmabhoomi',
    name: 'Shri Krishna Janmasthan Temple, Mathura',
    capacity: 10000,
    // Diurnal curve mapped explicitly to Asia/Kolkata (IST) summer temple operating hours
    baseDiurnalCurve: (hUtc: number) => {
      // Convert UTC hour fraction to local Asia/Kolkata IST (UTC + 5.5)
      const hLocal = (hUtc + 5.5) % 24;
      return mathuraSummerDiurnalCurve(hLocal);
    },
  },
];

// Time Window: 7 Days (15-minute intervals)
// Start: 2026-08-17T00:00:00Z (Monday, Day 1)
// End:   2026-08-23T23:45:00Z (Sunday, Day 7)
const START_TIME_MS = Date.parse('2026-08-17T00:00:00Z');
const INTERVAL_MINUTES = 15;
const INTERVAL_MS = INTERVAL_MINUTES * 60 * 1000;
const TOTAL_INTERVALS = 7 * 24 * 4; // 672 intervals

// Events definition
interface EventDefinition {
  event_id: string;
  place_id: string;
  event_name: string;
  event_type: string;
  start_time: string;
  end_time: string;
  expected_multiplier: number;
}

const EVENTS: EventDefinition[] = [
  {
    event_id: 'evt-festival-somnath-001',
    place_id: 'somnath-temple',
    event_name: 'Somnath Mahotsav & Maha Aarti',
    event_type: 'festival',
    start_time: '2026-08-21T08:00:00Z', // Day 5, 08:00 UTC
    end_time: '2026-08-21T14:00:00Z',   // Day 5, 14:00 UTC
    expected_multiplier: 2.85,
  },
  {
    event_id: 'evt-weekend-inflow-002',
    place_id: 'somnath-temple',
    event_name: 'Weekend Pilgrim Inflow',
    event_type: 'weekend',
    start_time: '2026-08-22T06:00:00Z', // Day 6
    end_time: '2026-08-23T21:00:00Z',   // Day 7
    expected_multiplier: 1.35,
  },
  {
    event_id: 'evt-weather-rain-003',
    place_id: 'somnath-temple',
    event_name: 'Coastal Heavy Rainstorm',
    event_type: 'weather',
    start_time: '2026-08-22T14:00:00Z', // Day 6 afternoon
    end_time: '2026-08-22T18:00:00Z',
    expected_multiplier: 0.60,
  },
  {
    event_id: 'evt-weather-rain-004',
    place_id: 'parking-zone',
    event_name: 'Rain-Induced Parking Hold',
    event_type: 'weather',
    start_time: '2026-08-22T14:00:00Z', // Day 6 afternoon
    end_time: '2026-08-22T18:00:00Z',
    expected_multiplier: 1.45,
  },
  {
    event_id: 'evt-festival-mathura-005',
    place_id: 'mathura-janmabhoomi',
    event_name: 'Shri Krishna Janmashtami Mahotsav',
    event_type: 'festival',
    start_time: '2026-08-21T08:00:00Z', // Day 5, 08:00 UTC
    end_time: '2026-08-21T14:00:00Z',   // Day 5, 14:00 UTC
    expected_multiplier: 2.95,
  },
];

// Helper to check if a timestamp is within an event window
function getEventInfo(placeId: string, timestampMs: number) {
  let multiplier = 1.0;
  let isFestival = false;
  let isRain = false;

  for (const evt of EVENTS) {
    const startMs = Date.parse(evt.start_time);
    const endMs = Date.parse(evt.end_time);
    if (timestampMs >= startMs && timestampMs <= endMs) {
      if (evt.place_id === placeId) {
        multiplier *= evt.expected_multiplier;
      }
      if (evt.event_type === 'festival') {
        if (placeId === 'somnath-temple' || placeId === 'mathura-janmabhoomi') isFestival = true;
        if (placeId === 'parking-zone') multiplier = Math.max(multiplier, 2.2);
        if (placeId === 'railway-station') multiplier = Math.max(multiplier, 1.9);
      }
      if (evt.event_type === 'weather' && (placeId === 'somnath-temple' || placeId === 'parking-zone' || placeId === 'mathura-janmabhoomi')) {
        isRain = true;
      }
    }
  }

  return { multiplier, isFestival, isRain };
}

// --- Main Data Generation Logic ---
function generateData() {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const deviceEventsRows: string[] = [
    'timestamp,place_id,crowd_count,inbound_count,outbound_count,crowd_density_score,weather_condition,event_multiplier',
  ];

  const searchSignalsRows: string[] = [
    'timestamp,place_id,search_interest_score,search_query_category',
  ];

  const historicalFootfallRows: string[] = [
    'timestamp,place_id,expected_crowd_count,day_type,is_holiday,event_multiplier',
  ];

  const eventsRows: string[] = [
    'event_id,place_id,event_name,event_type,start_time,end_time,expected_multiplier',
  ];

  // Populate events.csv
  for (const evt of EVENTS) {
    eventsRows.push(
      `${evt.event_id},${evt.place_id},${evt.event_name},${evt.event_type},${evt.start_time},${evt.end_time},${evt.expected_multiplier.toFixed(2)}`
    );
  }

  // Key Festival Time Reference: Day 5, 2026-08-21T08:00:00Z to 14:00:00Z
  const festivalStartMs = Date.parse('2026-08-21T08:00:00Z');
  const festivalEndMs = Date.parse('2026-08-21T14:00:00Z');
  const festivalSearchLeadStartMs = festivalStartMs - (12 * 60 * 60 * 1000); // 12 hours before: Day 4, 20:00:00Z
  const festivalInboundLeadStartMs = festivalStartMs - (2 * 60 * 60 * 1000); // 2 hours before: Day 5, 06:00:00Z

  // Rain Window Reference: Day 6, 2026-08-22T14:00:00Z to 18:00:00Z
  const rainStartMs = Date.parse('2026-08-22T14:00:00Z');
  const rainEndMs = Date.parse('2026-08-22T18:00:00Z');

  // Type for search categories
  type SearchCategory = 'general' | 'travel' | 'darshan' | 'transport' | 'event';

  // Loop over every 15-minute interval for 7 days
  for (let i = 0; i < TOTAL_INTERVALS; i++) {
    const currentMs = START_TIME_MS + i * INTERVAL_MS;
    const dateObj = new Date(currentMs);
    const isoTimestamp = dateObj.toISOString();

    const dayIndex = Math.floor(i / (24 * 4)); // 0..6 (Day 1..Day 7)
    const hourFraction = (dateObj.getUTCHours()) + (dateObj.getUTCMinutes() / 60);
    const isWeekend = (dayIndex === 5 || dayIndex === 6); // Day 6 (Sat) & Day 7 (Sun)
    const isHoliday = (dayIndex === 4); // Day 5 (Festival Day)
    const dayType = isWeekend ? 'weekend' : 'weekday';

    // Weather condition determination
    let weather = 'clear';
    if (currentMs >= rainStartMs && currentMs <= rainEndMs) {
      weather = 'rain';
    } else if (currentMs >= (rainStartMs - 2 * 3600 * 1000) && currentMs < rainStartMs) {
      weather = 'cloudy';
    } else if (hourFraction >= 12 && hourFraction <= 16 && (dayIndex === 1 || dayIndex === 3)) {
      weather = 'humid';
    }

    for (const loc of LOCATIONS) {
      const { place_id, capacity, baseDiurnalCurve } = loc;
      const baseRatio = baseDiurnalCurve(hourFraction);
      const weekendMultiplier = isWeekend ? 1.3 : 1.0;

      // Base historical expected count
      const expectedBaseline = Math.round(capacity * baseRatio * (isWeekend ? 1.25 : 0.95));
      const { multiplier: currentEventMult } = getEventInfo(place_id, currentMs);

      // --- Historical Footfall Row ---
      const expectedCrowd = Math.max(10, Math.round(expectedBaseline * (isHoliday ? 2.5 : weekendMultiplier)));
      historicalFootfallRows.push(
        `${isoTimestamp},${place_id},${expectedCrowd},${dayType},${isHoliday},${(isHoliday ? 2.5 : weekendMultiplier).toFixed(2)}`
      );

      // --- Search Signals Calculation ---
      // Baseline search score follows diurnal rhythm
      let searchScore = Math.max(5, Math.round(baseRatio * 50 + randomGaussian(10, 3)));

      // Search Category selection
      let selectedCategory: SearchCategory = 'general';
      if (place_id === 'somnath-temple') {
        const localH = getLocalHourIST(currentMs);
        const isDarshanTime =
          (localH >= 6.5 && localH <= 8.5) ||
          (localH >= 11.5 && localH <= 13.0) ||
          (localH >= 18.5 && localH <= 21.0);
        selectedCategory = isHoliday ? 'event' : (isDarshanTime ? 'darshan' : 'general');
      } else if (place_id === 'mathura-janmabhoomi') {
        const localH = getLocalHourIST(currentMs);
        const isDarshanTime = (localH >= 6.5 && localH <= 11.0) || (localH >= 18.0 && localH <= 21.0);
        selectedCategory = isHoliday ? 'event' : (isDarshanTime ? 'darshan' : 'general');
      } else if (place_id === 'railway-station') {
        selectedCategory = isHoliday ? 'travel' : 'transport';
      } else {
        selectedCategory = isHoliday ? 'travel' : 'transport';
      }

      // Requirement: Search interest increases 12 hours before festival surge (starting Day 4 20:00 UTC)
      if (place_id === 'somnath-temple' || place_id === 'mathura-janmabhoomi') {
        if (currentMs >= festivalSearchLeadStartMs && currentMs < festivalStartMs) {
          // Ramp up from 12 hours prior to festival start
          const progress = (currentMs - festivalSearchLeadStartMs) / (festivalStartMs - festivalSearchLeadStartMs);
          const surgeBoost = 40 + Math.round(progress * 45); // Reaches 85-95
          searchScore = Math.min(100, Math.max(searchScore, surgeBoost));
          selectedCategory = 'event';
        } else if (currentMs >= festivalStartMs && currentMs <= festivalEndMs) {
          searchScore = Math.min(100, Math.round(92 + randomGaussian(5, 2)));
          selectedCategory = 'darshan';
        }
      } else if (place_id === 'railway-station' || place_id === 'parking-zone') {
        if (currentMs >= festivalSearchLeadStartMs && currentMs <= festivalEndMs) {
          searchScore = Math.min(95, Math.max(searchScore, Math.round(45 + (isHoliday ? 35 : 15))));
        }
      }

      searchSignalsRows.push(
        `${isoTimestamp},${place_id},${Math.min(100, Math.max(0, searchScore))},${selectedCategory}`
      );

      // --- Device Events (Crowd Observations) Calculation ---
      let crowdCount = Math.round(capacity * baseRatio * (isWeekend ? 1.25 : 0.95));

      // Inbound & Outbound baseline flow rates (people per 15 min)
      let inbound = Math.max(0, Math.round((capacity * 0.08) * baseRatio + randomGaussian(15, 5)));
      let outbound = Math.max(0, Math.round((capacity * 0.07) * baseRatio + randomGaussian(12, 4)));

      // Somnath specific session flow dynamics
      if (place_id === 'somnath-temple') {
        const localH = getLocalHourIST(currentMs);

        if (localH >= 5.5 && localH < 7.0) {
          // Morning Aarti arrival rise (05:30 - 07:00 IST)
          inbound = Math.round(320 + ((localH - 5.5) / 1.5) * 300 + randomGaussian(25, 8));
          outbound = Math.round(25 + randomGaussian(8, 2));
        } else if (localH >= 7.0 && localH <= 8.5) {
          // Morning Aarti peak (07:00 - 08:30 IST)
          inbound = Math.round(290 + randomGaussian(25, 8));
          outbound = Math.round(270 + randomGaussian(25, 8));
        } else if (localH >= 11.0 && localH < 12.0) {
          // Pre-noon Aarti arrival rise (11:00 - 12:00 IST)
          inbound = Math.round(260 + randomGaussian(25, 8));
          outbound = Math.round(140 + randomGaussian(15, 5));
        } else if (localH >= 12.0 && localH <= 13.0) {
          // Noon Aarti peak (12:00 - 13:00 IST)
          inbound = Math.round(240 + randomGaussian(20, 6));
          outbound = Math.round(250 + randomGaussian(20, 6));
        } else if (localH >= 17.5 && localH < 19.5) {
          // Evening Aarti & Show arrival surge (17:30 - 19:30 IST)
          inbound = Math.round(380 + ((localH - 17.5) / 2.0) * 360 + randomGaussian(30, 10));
          outbound = Math.round(45 + randomGaussian(12, 4));
        } else if (localH >= 19.5 && localH <= 21.0) {
          // Evening Aarti (19:00-20:00) + Jay Somnath show (20:00-21:00) sustained peak
          inbound = Math.round(330 + randomGaussian(25, 8));
          outbound = Math.round(310 + randomGaussian(25, 8));
        } else if (localH > 21.0 && localH <= 22.0) {
          // Closing egress
          inbound = Math.round(40 + randomGaussian(10, 3));
          outbound = Math.round(420 + randomGaussian(35, 10));
        } else if (localH > 22.0 || localH < 5.5) {
          // Night closure (< 05:30 or > 22:00 IST)
          inbound = Math.max(5, Math.round(10 + randomGaussian(3, 1)));
          outbound = Math.max(5, Math.round(10 + randomGaussian(3, 1)));
          crowdCount = Math.round(capacity * 0.03 + randomGaussian(8, 2));
        }
      }

      // Mathura specific session flow dynamics
      if (place_id === 'mathura-janmabhoomi') {
        const localH = getLocalHourIST(currentMs);

        if (localH >= 5.0 && localH < 7.0) {
          // Morning session opening & pre-peak inbound rise (05:00 - 07:00 IST)
          inbound = Math.round(380 + ((localH - 5.0) / 2.0) * 320 + randomGaussian(25, 8));
          outbound = Math.round(30 + randomGaussian(10, 3));
        } else if (localH >= 7.0 && localH <= 10.5) {
          // Morning peak darshan (07:00 - 10:30 IST)
          inbound = Math.round(320 + randomGaussian(30, 10));
          outbound = Math.round(310 + randomGaussian(30, 10));
        } else if (localH > 10.5 && localH < 12.0) {
          // Approaching noon closure
          inbound = Math.round(80 + randomGaussian(15, 5));
          outbound = Math.round(380 + ((localH - 10.5) / 1.5) * 260 + randomGaussian(30, 10));
        } else if (localH >= 12.0 && localH < 16.0) {
          // Midday closure: 12:00 - 16:00 IST
          // Residual occupancy: 2% to 8% (approx 250 - 550)
          inbound = Math.max(8, Math.round(15 + randomGaussian(5, 2)));
          outbound = Math.max(8, Math.round(15 + randomGaussian(5, 2)));
          crowdCount = Math.round(capacity * 0.045 + randomGaussian(15, 5));
        } else if (localH >= 15.5 && localH < 18.5) {
          // Evening session opening & pre-peak inbound rise (15:30 - 18:30 IST)
          inbound = Math.round(420 + ((localH - 15.5) / 3.0) * 380 + randomGaussian(30, 10));
          outbound = Math.round(40 + randomGaussian(15, 4));
        } else if (localH >= 18.5 && localH <= 20.5) {
          // Evening peak (18:30 - 20:30 IST)
          inbound = Math.round(360 + randomGaussian(30, 10));
          outbound = Math.round(340 + randomGaussian(30, 10));
        } else if (localH > 20.5 && localH <= 21.5) {
          // Closing decline by 21:30 IST
          inbound = Math.round(60 + randomGaussian(15, 5));
          outbound = Math.round(450 + randomGaussian(40, 12));
        } else {
          // Night closure (21:30 - 05:00 IST)
          inbound = Math.max(5, Math.round(10 + randomGaussian(3, 1)));
          outbound = Math.max(5, Math.round(10 + randomGaussian(3, 1)));
          crowdCount = Math.round(capacity * 0.025 + randomGaussian(10, 3));
        }
      }

      // Festival Surge & Pre-surge Inbound Dynamics:
      if (place_id === 'somnath-temple') {
        // Inbound movement increases 2 hours before crowd peak (Day 5, 06:00 - 08:00 UTC)
        if (currentMs >= festivalInboundLeadStartMs && currentMs < festivalStartMs) {
          const leadProgress = (currentMs - festivalInboundLeadStartMs) / (festivalStartMs - festivalInboundLeadStartMs);
          inbound = Math.round(550 + leadProgress * 750 + randomGaussian(50, 15));
          outbound = Math.round(80 + randomGaussian(20, 5));
          crowdCount = Math.round(crowdCount * 1.6 + leadProgress * 2200);
        } else if (currentMs >= festivalStartMs && currentMs <= festivalEndMs) {
          // Peak festival window (08:00 - 14:00 UTC) - Capacity 8000 -> Overflow to ~9200
          const peakProgress = Math.sin(((currentMs - festivalStartMs) / (festivalEndMs - festivalStartMs)) * Math.PI);
          crowdCount = Math.round(7400 + peakProgress * 1800 + randomGaussian(50, 20)); // Reaches ~9,200 (Overflow)
          inbound = Math.round(480 + peakProgress * 360 + randomGaussian(30, 10));
          outbound = Math.round(420 + peakProgress * 320 + randomGaussian(30, 10));
        } else if (currentMs > festivalEndMs && currentMs <= festivalEndMs + 2 * 3600 * 1000) {
          outbound = Math.round(700 + randomGaussian(50, 15));
          inbound = Math.round(120 + randomGaussian(20, 5));
          crowdCount = Math.max(400, Math.round(crowdCount * 1.3));
        }
      } else if (place_id === 'mathura-janmabhoomi') {
        // Mathura Festival Inbound Lead (2 hours prior: 06:00 - 08:00 UTC)
        if (currentMs >= festivalInboundLeadStartMs && currentMs < festivalStartMs) {
          const leadProgress = (currentMs - festivalInboundLeadStartMs) / (festivalStartMs - festivalInboundLeadStartMs);
          inbound = Math.round(750 + leadProgress * 1100 + randomGaussian(60, 15));
          outbound = Math.round(90 + randomGaussian(25, 5));
          crowdCount = Math.round(crowdCount * 1.65 + leadProgress * 3500);
        } else if (currentMs >= festivalStartMs && currentMs <= festivalEndMs) {
          // Peak festival window (08:00 - 14:00 UTC) - Capacity 10000 -> Overflow to ~11200
          const peakProgress = Math.sin(((currentMs - festivalStartMs) / (festivalEndMs - festivalStartMs)) * Math.PI);
          crowdCount = Math.round(9200 + peakProgress * 2100 + randomGaussian(60, 25)); // Reaches ~11,300 (Overflow)
          inbound = Math.round(550 + peakProgress * 450 + randomGaussian(40, 15));
          outbound = Math.round(500 + peakProgress * 400 + randomGaussian(40, 15));
        } else if (currentMs > festivalEndMs && currentMs <= festivalEndMs + 2 * 3600 * 1000) {
          outbound = Math.round(1100 + randomGaussian(70, 20));
          inbound = Math.round(180 + randomGaussian(30, 10));
          crowdCount = Math.max(500, Math.round(crowdCount * 1.3));
        }
      } else if (place_id === 'parking-zone') {
        if (currentMs >= festivalInboundLeadStartMs && currentMs <= festivalEndMs) {
          crowdCount = Math.min(1480, Math.round(capacity * 0.92 + randomGaussian(20, 8)));
          inbound = Math.round(180 + randomGaussian(20, 5));
          outbound = Math.round(150 + randomGaussian(20, 5));
        }
      } else if (place_id === 'railway-station') {
        if (currentMs >= festivalInboundLeadStartMs && currentMs <= festivalEndMs) {
          crowdCount = Math.min(3850, Math.round(capacity * 0.85 + randomGaussian(40, 12)));
        }
      }

      // Weather (Rain) Impact:
      if (weather === 'rain') {
        if (place_id === 'somnath-temple' || place_id === 'mathura-janmabhoomi') {
          crowdCount = Math.round(crowdCount * 0.45); // Sharp drop in outdoor footfall
          inbound = Math.round(inbound * 0.35);
          outbound = Math.round(outbound * 1.4); // People leaving quickly
        } else if (place_id === 'parking-zone') {
          crowdCount = Math.min(capacity, Math.round(crowdCount * 1.4 + 200)); // People staying in parked vehicles
          inbound = Math.round(inbound * 0.7);
          outbound = Math.round(outbound * 0.3); // Slow vehicle exit due to rain traffic
        } else if (place_id === 'railway-station') {
          crowdCount = Math.round(crowdCount * 1.15); // People sheltering inside waiting halls
        }
      }

      // Apply random minor jitter (retain overflow demand during surges without hard capping)
      const maxAllowed = currentEventMult > 1.2 ? Math.round(capacity * 1.6) : Math.round(capacity * 1.05);
      crowdCount = Math.max(0, Math.min(maxAllowed, crowdCount + Math.round(randomGaussian(0, 5))));
      inbound = Math.max(0, inbound);
      outbound = Math.max(0, outbound);

      const crowdDensityScore = parseFloat((crowdCount / capacity).toFixed(2));
      const eventMultiplier = parseFloat(currentEventMult.toFixed(2));

      deviceEventsRows.push(
        `${isoTimestamp},${place_id},${crowdCount},${inbound},${outbound},${crowdDensityScore.toFixed(2)},${weather},${eventMultiplier.toFixed(2)}`
      );
    }
  }

  // Write files
  fs.writeFileSync(path.join(dataDir, 'device-events.csv'), deviceEventsRows.join('\n') + '\n', 'utf-8');
  fs.writeFileSync(path.join(dataDir, 'search-signals.csv'), searchSignalsRows.join('\n') + '\n', 'utf-8');
  fs.writeFileSync(path.join(dataDir, 'events.csv'), eventsRows.join('\n') + '\n', 'utf-8');
  fs.writeFileSync(path.join(dataDir, 'historical-footfall.csv'), historicalFootfallRows.join('\n') + '\n', 'utf-8');

  console.log('✅ Successfully generated synthetic data:');
  console.log(`- data/device-events.csv: ${deviceEventsRows.length - 1} records`);
  console.log(`- data/search-signals.csv: ${searchSignalsRows.length - 1} records`);
  console.log(`- data/events.csv: ${eventsRows.length - 1} records`);
  console.log(`- data/historical-footfall.csv: ${historicalFootfallRows.length - 1} records`);
}

generateData();

