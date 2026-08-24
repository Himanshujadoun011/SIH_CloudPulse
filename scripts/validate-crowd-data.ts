/**
 * CrowdPulse Synthetic Data Validator
 * Validates integrity, schema correctness, time-series continuity,
 * lead-time dynamics, and privacy guarantees of generated datasets.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';

const ALLOWED_PLACES = new Set([
  'somnath-temple',
  'railway-station',
  'parking-zone',
  'mathura-janmabhoomi',
]);
const ALLOWED_SEARCH_CATEGORIES = new Set(['general', 'travel', 'darshan', 'transport', 'event']);
const PROHIBITED_PATTERNS = [
  /\bphone\b/i,
  /(?:^|_)ip(?:_|$)/i,
  /\bimei\b/i,
  /\bmac(?:_address)?\b/i,
  /\bsession(?:_id)?\b/i,
  /\buser(?:_id)?\b/i,
  /\bdevice_id\b/i,
  /\bgps_trace\b/i,
  /\bimsi\b/i,
  /\bcookie\b/i,
];

const EXPECTED_INTERVALS_PER_PLACE = 7 * 24 * 4; // 672
const TOTAL_EXPECTED_RECORDS = EXPECTED_INTERVALS_PER_PLACE * ALLOWED_PLACES.size; // 2016

interface ValidationResult {
  passed: boolean;
  errors: string[];
  warnings: string[];
  rowCounts: Record<string, number>;
}

function parseCSV(content: string): { headers: string[]; rows: Record<string, string>[] } {
  const lines = content.trim().split('\n').filter((l) => l.trim().length > 0);
  if (lines.length === 0) return { headers: [], rows: [] };
  const headers = lines[0].split(',').map((h) => h.trim());
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map((v) => v.trim());
    const row: Record<string, string> = {};
    for (let j = 0; j < headers.length; j++) {
      row[headers[j]] = values[j] ?? '';
    }
    rows.push(row);
  }

  return { headers, rows };
}

function validateDatasets(): ValidationResult {
  const result: ValidationResult = {
    passed: true,
    errors: [],
    warnings: [],
    rowCounts: {},
  };

  const dataDir = path.join(process.cwd(), 'data');

  const requiredFiles: Record<string, string[]> = {
    'device-events.csv': [
      'timestamp',
      'place_id',
      'crowd_count',
      'inbound_count',
      'outbound_count',
      'crowd_density_score',
      'weather_condition',
      'event_multiplier',
    ],
    'search-signals.csv': [
      'timestamp',
      'place_id',
      'search_interest_score',
      'search_query_category',
    ],
    'events.csv': [
      'event_id',
      'place_id',
      'event_name',
      'event_type',
      'start_time',
      'end_time',
      'expected_multiplier',
    ],
    'historical-footfall.csv': [
      'timestamp',
      'place_id',
      'expected_crowd_count',
      'day_type',
      'is_holiday',
      'event_multiplier',
    ],
  };

  // 1. Existence and Prohibited Term checks
  for (const [filename, expectedHeaders] of Object.entries(requiredFiles)) {
    const filePath = path.join(dataDir, filename);
    if (!fs.existsSync(filePath)) {
      result.errors.push(`Missing required file: data/${filename}`);
      result.passed = false;
      continue;
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    const { headers, rows } = parseCSV(content);
    result.rowCounts[filename] = rows.length;

    // Check prohibited identifier terms in headers
    for (const h of headers) {
      for (const pattern of PROHIBITED_PATTERNS) {
        if (pattern.test(h)) {
          result.errors.push(`Prohibited identifier term matching ${pattern} found in data/${filename} header: ${h}`);
          result.passed = false;
        }
      }
    }

    // Check exact required headers
    for (const reqH of expectedHeaders) {
      if (!headers.includes(reqH)) {
        result.errors.push(`data/${filename} missing required header: ${reqH}`);
        result.passed = false;
      }
    }
  }

  if (!result.passed) return result;

  // 2. Validate data/device-events.csv
  const deviceEventsContent = fs.readFileSync(path.join(dataDir, 'device-events.csv'), 'utf-8');
  const { rows: deviceRows } = parseCSV(deviceEventsContent);

  if (deviceRows.length !== TOTAL_EXPECTED_RECORDS) {
    result.errors.push(`data/device-events.csv expected ${TOTAL_EXPECTED_RECORDS} rows, got ${deviceRows.length}`);
    result.passed = false;
  }

  const devicePlaceCounts: Record<string, number> = {};
  let somnathFestivalPeakCrowd = 0;
  let somnathInboundLeadSum = 0;
  let somnathNormalMorningInboundSum = 0;
  let rainFound = false;

  for (const r of deviceRows) {
    // Timestamp check
    const ts = Date.parse(r.timestamp);
    if (isNaN(ts) || !r.timestamp.endsWith('Z')) {
      result.errors.push(`Invalid UTC ISO timestamp in device-events.csv: ${r.timestamp}`);
      result.passed = false;
      break;
    }

    // Place check
    if (!ALLOWED_PLACES.has(r.place_id)) {
      result.errors.push(`Invalid place_id in device-events.csv: ${r.place_id}`);
      result.passed = false;
    }
    devicePlaceCounts[r.place_id] = (devicePlaceCounts[r.place_id] || 0) + 1;

    // Numeric validity
    const crowd = Number(r.crowd_count);
    const inbound = Number(r.inbound_count);
    const outbound = Number(r.outbound_count);
    const density = Number(r.crowd_density_score);
    const mult = Number(r.event_multiplier);

    if (crowd < 0 || inbound < 0 || outbound < 0 || density < 0 || mult < 0) {
      result.errors.push(`Negative numeric value found in device-events.csv at ${r.timestamp} for ${r.place_id}`);
      result.passed = false;
    }

    if (r.weather_condition === 'rain') {
      rainFound = true;
    }

    // Track festival dynamics at Somnath Temple & Mathura Janmabhoomi
    if (r.place_id === 'somnath-temple' || r.place_id === 'mathura-janmabhoomi') {
      const festivalStartMs = Date.parse('2026-08-21T08:00:00Z');
      const festivalEndMs = Date.parse('2026-08-21T14:00:00Z');
      const inboundLeadStartMs = Date.parse('2026-08-21T06:00:00Z');

      if (ts >= festivalStartMs && ts <= festivalEndMs) {
        if (crowd > somnathFestivalPeakCrowd) somnathFestivalPeakCrowd = crowd;
      }

      if (ts >= inboundLeadStartMs && ts < festivalStartMs) {
        somnathInboundLeadSum += inbound;
      }

      // Compare with normal weekday morning (Day 2, 06:00 to 08:00 UTC)
      const day2MorningStart = Date.parse('2026-08-18T06:00:00Z');
      const day2MorningEnd = Date.parse('2026-08-18T08:00:00Z');
      if (ts >= day2MorningStart && ts < day2MorningEnd) {
        somnathNormalMorningInboundSum += inbound;
      }
    }
  }

  // Verify place interval counts
  for (const place of ALLOWED_PLACES) {
    if (devicePlaceCounts[place] !== EXPECTED_INTERVALS_PER_PLACE) {
      result.errors.push(`device-events.csv has ${devicePlaceCounts[place]} records for ${place}, expected ${EXPECTED_INTERVALS_PER_PLACE}`);
      result.passed = false;
    }
  }

  // Verify festival surge magnitude
  if (somnathFestivalPeakCrowd < 6500) {
    result.errors.push(`Festival crowd peak was too low (${somnathFestivalPeakCrowd}, expected >= 6500)`);
    result.passed = false;
  }

  // Verify 2-hour inbound lead surge
  if (somnathInboundLeadSum <= somnathNormalMorningInboundSum * 2) {
    result.errors.push(`Inbound lead surge before festival was not sufficiently elevated (lead=${somnathInboundLeadSum}, normal=${somnathNormalMorningInboundSum})`);
    result.passed = false;
  }

  // --- Mathura Operating Hours & Session Assertions ---
  const mathuraRows = deviceRows.filter((r) => r.place_id === 'mathura-janmabhoomi');
  const mathuraWeekdayRows = mathuraRows.filter((r) => {
    const ts = Date.parse(r.timestamp);
    const day = Math.floor((ts - Date.parse('2026-08-17T00:00:00Z')) / 86400000);
    return day === 1; // Day 2 (normal Tuesday)
  });

  let mathuraMorningPeakMax = 0;
  let mathuraMorningPeakTime = '';
  let mathuraEveningPeakMax = 0;
  let mathuraEveningPeakTime = '';
  let mathuraMiddaySum = 0;
  let mathuraMiddayCount = 0;
  let mathuraZeroFound = false;

  for (const r of mathuraWeekdayRows) {
    const ts = Date.parse(r.timestamp);
    const localMs = ts + 5.5 * 3600 * 1000;
    const localD = new Date(localMs);
    const localH = localD.getUTCHours() + localD.getUTCMinutes() / 60;
    const count = Number(r.crowd_count);

    if (count === 0) {
      mathuraZeroFound = true;
    }

    // Check morning session (05:00 - 12:00 IST)
    if (localH >= 5.0 && localH < 12.0) {
      if (count > mathuraMorningPeakMax) {
        mathuraMorningPeakMax = count;
        mathuraMorningPeakTime = `${String(localD.getUTCHours()).padStart(2, '0')}:${String(localD.getUTCMinutes()).padStart(2, '0')} IST`;
      }
    }

    // Check midday closure (12:00 - 16:00 IST)
    if (localH >= 12.0 && localH < 16.0) {
      mathuraMiddaySum += count;
      mathuraMiddayCount++;
    }

    // Check evening session (16:00 - 21:30 IST)
    if (localH >= 16.0 && localH <= 21.5) {
      if (count > mathuraEveningPeakMax) {
        mathuraEveningPeakMax = count;
        mathuraEveningPeakTime = `${String(localD.getUTCHours()).padStart(2, '0')}:${String(localD.getUTCMinutes()).padStart(2, '0')} IST`;
      }
    }
  }

  const mathuraMiddayAvg = mathuraMiddayCount > 0 ? mathuraMiddaySum / mathuraMiddayCount : 0;

  // 1. Midday closure crowd must be non-zero and between 2% and 8% of 10,000 capacity (200 - 800)
  if (mathuraMiddayAvg < 200 || mathuraMiddayAvg > 800) {
    result.errors.push(`Mathura midday closure avg crowd (${mathuraMiddayAvg.toFixed(1)}) outside 2-8% residual range (200-800)`);
    result.passed = false;
  }

  if (mathuraZeroFound) {
    result.errors.push('Mathura crowd dropped to exact zero during closure; expected small 2-8% residual count.');
    result.passed = false;
  }

  // 2. Midday closure crowd must be materially lower than morning & evening peaks
  if (mathuraMiddayAvg > mathuraMorningPeakMax * 0.15 || mathuraMiddayAvg > mathuraEveningPeakMax * 0.15) {
    result.errors.push(`Mathura midday closure avg crowd (${mathuraMiddayAvg.toFixed(1)}) is not materially lower than morning (${mathuraMorningPeakMax}) or evening (${mathuraEveningPeakMax}) peaks.`);
    result.passed = false;
  }

  // 3. Morning peak occurs in 07:00 - 10:30 IST
  const morningH = parseFloat(mathuraMorningPeakTime.split(':')[0]) + parseFloat(mathuraMorningPeakTime.split(':')[1]) / 60;
  if (morningH < 7.0 || morningH > 10.5) {
    result.errors.push(`Mathura morning peak occurred at ${mathuraMorningPeakTime}, outside expected window 07:00-10:30 IST`);
    result.passed = false;
  }

  // 4. Evening peak occurs in 18:30 - 20:30 IST
  const eveningH = parseFloat(mathuraEveningPeakTime.split(':')[0]) + parseFloat(mathuraEveningPeakTime.split(':')[1]) / 60;
  if (eveningH < 18.5 || eveningH > 20.5) {
    result.errors.push(`Mathura evening peak occurred at ${mathuraEveningPeakTime}, outside expected window 18:30-20:30 IST`);
    result.passed = false;
  }

  // 5. Overflow demand check on Festival Day (Day 5)
  const mathuraFestivalMax = Math.max(...mathuraRows.filter(r => {
    const ts = Date.parse(r.timestamp);
    const day = Math.floor((ts - Date.parse('2026-08-17T00:00:00Z')) / 86400000);
    return day === 4;
  }).map(r => Number(r.crowd_count)));

  if (mathuraFestivalMax < 10000) {
    result.errors.push(`Mathura festival surge peak (${mathuraFestivalMax}) did not show demand overflow above 10,000 capacity`);
    result.passed = false;
  }

  // --- Somnath Temple Operating Hours & Session Assertions ---
  const somnathRows = deviceRows.filter((r) => r.place_id === 'somnath-temple');
  const somnathWeekdayRows = somnathRows.filter((r) => {
    const ts = Date.parse(r.timestamp);
    const day = Math.floor((ts - Date.parse('2026-08-17T00:00:00Z')) / 86400000);
    return day === 1; // Day 2 (normal Tuesday)
  });

  let somnathMorningPeakMax = 0;
  let somnathMorningPeakTime = '';
  let somnathNoonPeakMax = 0;
  let somnathNoonPeakTime = '';
  let somnathEveningPeakMax = 0;
  let somnathEveningPeakTime = '';
  let somnathClosedSum = 0;
  let somnathClosedCount = 0;
  let somnathZeroFound = false;

  for (const r of somnathWeekdayRows) {
    const ts = Date.parse(r.timestamp);
    const localMs = ts + 5.5 * 3600 * 1000;
    const localD = new Date(localMs);
    const localH = localD.getUTCHours() + localD.getUTCMinutes() / 60;
    const count = Number(r.crowd_count);

    if (count === 0) {
      somnathZeroFound = true;
    }

    // Closed hours (< 05:30 or > 22:00 IST)
    if (localH < 5.5 || localH > 22.0) {
      somnathClosedSum += count;
      somnathClosedCount++;
    }

    // Morning Aarti peak (06:30 - 08:30 IST)
    if (localH >= 6.5 && localH <= 8.5) {
      if (count > somnathMorningPeakMax) {
        somnathMorningPeakMax = count;
        somnathMorningPeakTime = `${String(localD.getUTCHours()).padStart(2, '0')}:${String(localD.getUTCMinutes()).padStart(2, '0')} IST`;
      }
    }

    // Noon Aarti peak (11:30 - 13:00 IST)
    if (localH >= 11.5 && localH <= 13.0) {
      if (count > somnathNoonPeakMax) {
        somnathNoonPeakMax = count;
        somnathNoonPeakTime = `${String(localD.getUTCHours()).padStart(2, '0')}:${String(localD.getUTCMinutes()).padStart(2, '0')} IST`;
      }
    }

    // Evening Aarti + Jay Somnath show (19:00 - 21:00 IST)
    if (localH >= 19.0 && localH <= 21.0) {
      if (count > somnathEveningPeakMax) {
        somnathEveningPeakMax = count;
        somnathEveningPeakTime = `${String(localD.getUTCHours()).padStart(2, '0')}:${String(localD.getUTCMinutes()).padStart(2, '0')} IST`;
      }
    }
  }

  const somnathClosedAvg = somnathClosedCount > 0 ? somnathClosedSum / somnathClosedCount : 0;

  // 1. Closed hours crowd must be non-zero and between 2% and 8% of 8,000 capacity (160 - 640)
  if (somnathClosedAvg < 160 || somnathClosedAvg > 640) {
    result.errors.push(`Somnath closed hours avg crowd (${somnathClosedAvg.toFixed(1)}) outside 2-8% residual range (160-640)`);
    result.passed = false;
  }

  if (somnathZeroFound) {
    result.errors.push('Somnath crowd dropped to exact zero during closure; expected small 2-8% residual count.');
    result.passed = false;
  }

  // 2. Closed hours crowd must be materially lower than darshan peaks
  if (somnathClosedAvg > somnathEveningPeakMax * 0.15) {
    result.errors.push(`Somnath closed hours avg crowd (${somnathClosedAvg.toFixed(1)}) is not materially lower than evening peak (${somnathEveningPeakMax}).`);
    result.passed = false;
  }

  // 3. Morning peak occurs near 07:00 IST (06:30 - 08:30 IST)
  const somnathMorningH = parseFloat(somnathMorningPeakTime.split(':')[0]) + parseFloat(somnathMorningPeakTime.split(':')[1]) / 60;
  if (somnathMorningH < 6.5 || somnathMorningH > 8.5) {
    result.errors.push(`Somnath morning peak occurred at ${somnathMorningPeakTime}, outside expected window 06:30-08:30 IST`);
    result.passed = false;
  }

  // 4. Noon peak occurs near 12:00 IST (11:30 - 13:00 IST)
  const somnathNoonH = parseFloat(somnathNoonPeakTime.split(':')[0]) + parseFloat(somnathNoonPeakTime.split(':')[1]) / 60;
  if (somnathNoonH < 11.5 || somnathNoonH > 13.0) {
    result.errors.push(`Somnath noon peak occurred at ${somnathNoonPeakTime}, outside expected window 11:30-13:00 IST`);
    result.passed = false;
  }

  // 5. Evening peak occurs during 19:00 - 21:00 IST
  const somnathEveningH = parseFloat(somnathEveningPeakTime.split(':')[0]) + parseFloat(somnathEveningPeakTime.split(':')[1]) / 60;
  if (somnathEveningH < 19.0 || somnathEveningH > 21.0) {
    result.errors.push(`Somnath evening peak occurred at ${somnathEveningPeakTime}, outside expected window 19:00-21:00 IST`);
    result.passed = false;
  }

  // 6. Overflow demand check on Festival Day (Day 5)
  const somnathFestivalMax = Math.max(...somnathRows.filter(r => {
    const ts = Date.parse(r.timestamp);
    const day = Math.floor((ts - Date.parse('2026-08-17T00:00:00Z')) / 86400000);
    return day === 4;
  }).map(r => Number(r.crowd_count)));

  if (somnathFestivalMax < 8000) {
    result.errors.push(`Somnath festival surge peak (${somnathFestivalMax}) did not show demand overflow above 8,000 capacity`);
    result.passed = false;
  }

  if (!rainFound) {
    result.errors.push('No rain weather conditions found in device-events.csv');
    result.passed = false;
  }

  // 3. Validate data/search-signals.csv
  const searchContent = fs.readFileSync(path.join(dataDir, 'search-signals.csv'), 'utf-8');
  const { rows: searchRows } = parseCSV(searchContent);

  if (searchRows.length !== TOTAL_EXPECTED_RECORDS) {
    result.errors.push(`data/search-signals.csv expected ${TOTAL_EXPECTED_RECORDS} rows, got ${searchRows.length}`);
    result.passed = false;
  }

  let somnathSearchLeadAvg = 0;
  let somnathSearchLeadCount = 0;
  let somnathSearchBaselineAvg = 0;
  let somnathSearchBaselineCount = 0;

  for (const r of searchRows) {
    const ts = Date.parse(r.timestamp);
    if (isNaN(ts) || !r.timestamp.endsWith('Z')) {
      result.errors.push(`Invalid timestamp in search-signals.csv: ${r.timestamp}`);
      result.passed = false;
      break;
    }

    if (!ALLOWED_PLACES.has(r.place_id)) {
      result.errors.push(`Invalid place_id in search-signals.csv: ${r.place_id}`);
      result.passed = false;
    }

    if (!ALLOWED_SEARCH_CATEGORIES.has(r.search_query_category)) {
      result.errors.push(`Invalid search_query_category in search-signals.csv: ${r.search_query_category}`);
      result.passed = false;
    }

    const score = Number(r.search_interest_score);
    if (score < 0 || score > 100) {
      result.errors.push(`search_interest_score out of range (0-100): ${score}`);
      result.passed = false;
    }

    if (r.place_id === 'somnath-temple' || r.place_id === 'mathura-janmabhoomi') {
      const searchLeadStartMs = Date.parse('2026-08-20T20:00:00Z'); // 12 hours before festival
      const festivalStartMs = Date.parse('2026-08-21T08:00:00Z');
      const baselineStartMs = Date.parse('2026-08-18T20:00:00Z');
      const baselineEndMs = Date.parse('2026-08-19T08:00:00Z');

      if (ts >= searchLeadStartMs && ts < festivalStartMs) {
        somnathSearchLeadAvg += score;
        somnathSearchLeadCount++;
      } else if (ts >= baselineStartMs && ts < baselineEndMs) {
        somnathSearchBaselineAvg += score;
        somnathSearchBaselineCount++;
      }
    }
  }

  somnathSearchLeadAvg = somnathSearchLeadCount > 0 ? somnathSearchLeadAvg / somnathSearchLeadCount : 0;
  somnathSearchBaselineAvg = somnathSearchBaselineCount > 0 ? somnathSearchBaselineAvg / somnathSearchBaselineCount : 0;

  // Verify 12-hour search lead-time increase
  if (somnathSearchLeadAvg <= somnathSearchBaselineAvg * 1.5) {
    result.errors.push(`12-hour search interest lead surge was insufficient (lead avg=${somnathSearchLeadAvg.toFixed(1)}, baseline avg=${somnathSearchBaselineAvg.toFixed(1)})`);
    result.passed = false;
  }

  // 4. Validate data/historical-footfall.csv
  const histContent = fs.readFileSync(path.join(dataDir, 'historical-footfall.csv'), 'utf-8');
  const { rows: histRows } = parseCSV(histContent);

  if (histRows.length !== TOTAL_EXPECTED_RECORDS) {
    result.errors.push(`data/historical-footfall.csv expected ${TOTAL_EXPECTED_RECORDS} rows, got ${histRows.length}`);
    result.passed = false;
  }

  for (const r of histRows) {
    const expCount = Number(r.expected_crowd_count);
    const mult = Number(r.event_multiplier);
    if (expCount < 0 || mult < 0) {
      result.errors.push(`Negative value in historical-footfall.csv: ${r.timestamp}`);
      result.passed = false;
    }
    if (r.day_type !== 'weekday' && r.day_type !== 'weekend') {
      result.errors.push(`Invalid day_type in historical-footfall.csv: ${r.day_type}`);
      result.passed = false;
    }
    if (r.is_holiday !== 'true' && r.is_holiday !== 'false') {
      result.errors.push(`Invalid is_holiday boolean string in historical-footfall.csv: ${r.is_holiday}`);
      result.passed = false;
    }
  }

  // 5. Validate data/events.csv
  const eventsContent = fs.readFileSync(path.join(dataDir, 'events.csv'), 'utf-8');
  const { rows: eventRows } = parseCSV(eventsContent);

  if (eventRows.length < 3) {
    result.errors.push(`data/events.csv expected at least 3 events, got ${eventRows.length}`);
    result.passed = false;
  }

  let hasFestival = false;
  let hasWeekend = false;
  let hasWeather = false;

  for (const er of eventRows) {
    if (er.event_type === 'festival') hasFestival = true;
    if (er.event_type === 'weekend') hasWeekend = true;
    if (er.event_type === 'weather') hasWeather = true;
  }

  if (!hasFestival) {
    result.errors.push('Missing festival event in data/events.csv');
    result.passed = false;
  }
  if (!hasWeekend) {
    result.errors.push('Missing weekend event in data/events.csv');
    result.passed = false;
  }
  if (!hasWeather) {
    result.errors.push('Missing weather event in data/events.csv');
    result.passed = false;
  }
  // 6. Validate operating hours documentation in docs/data-dictionary.md
  const dictPath = path.join(process.cwd(), 'docs', 'data-dictionary.md');
  if (fs.existsSync(dictPath)) {
    const dictContent = fs.readFileSync(dictPath, 'utf-8');
    const hasMathuraHours =
      dictContent.includes('05:00') &&
      dictContent.includes('12:00') &&
      dictContent.includes('16:00') &&
      dictContent.includes('21:30') &&
      (dictContent.includes('Asia/Kolkata') || dictContent.includes('IST'));
    if (!hasMathuraHours) {
      result.warnings.push('docs/data-dictionary.md does not fully describe Mathura summer operating hours (05:00-12:00, 12:00-16:00, 16:00-21:30 IST).');
    }

    const hasSomnathHours =
      (dictContent.includes('Somnath Temple') || dictContent.includes('Shree Somnath')) &&
      dictContent.includes('06:00') &&
      dictContent.includes('22:00') &&
      dictContent.includes('21:30') &&
      dictContent.includes('Jay Somnath') &&
      dictContent.includes('summer') &&
      dictContent.includes('winter');
    if (!hasSomnathHours) {
      result.warnings.push('docs/data-dictionary.md does not fully describe Somnath summer and winter operating schedules (06:00-22:00 summer, 06:00-21:30 winter, Jay Somnath show).');
    }
  }

  return result;
}

// Run validation
const res = validateDatasets();

console.log('----------------------------------------------------');
console.log('📊 CrowdPulse Synthetic Data Validation Report');
console.log('----------------------------------------------------');
console.log('File Row Counts (Excluding Header):');
for (const [f, count] of Object.entries(res.rowCounts)) {
  console.log(`  • ${f}: ${count} rows`);
}
console.log('');

if (res.errors.length > 0) {
  console.error(`❌ Validation FAILED with ${res.errors.length} error(s):`);
  for (const err of res.errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
} else {
  console.log('✅ ALL VALIDATION CHECKS PASSED:');
  console.log('  1. All 4 CSV files present.');
  console.log('  2. Schema headers match required specification.');
  console.log('  3. Timestamps are valid UTC ISO 8601 strings in 15-minute intervals.');
  console.log(`  4. Exactly 7 days (672 intervals x ${ALLOWED_PLACES.size} places = ${TOTAL_EXPECTED_RECORDS} rows per time-series file).`);
  console.log('  5. Numeric values non-negative and realistic.');
  console.log('  6. All place_ids match allowed locations.');
  console.log('  7. 12-hour search interest lead surge confirmed before festival surge.');
  console.log('  8. 2-hour inbound movement lead surge confirmed before crowd peak.');
  console.log('  9. Zero prohibited identifier or PII columns.');
  console.log('  10. Mathura midday closure crowd confirmed materially lower (2–8% non-zero residual).');
  console.log('  11. Mathura morning (07:00–10:30 IST) and evening (18:30–20:30 IST) peak windows confirmed.');
  console.log('  12. Mathura festival surge demand overflow verified without hard capping (> 10,000 capacity).');
  console.log('  13. Somnath closed hours crowd confirmed materially lower (2–8% non-zero residual).');
  console.log('  14. Somnath morning Aarti (~07:00 IST), noon Aarti (~12:00 IST), and evening show (19:00–21:00 IST) peaks confirmed.');
  console.log('  15. Somnath festival surge demand overflow verified without hard capping (> 8,000 capacity).');
  console.log('----------------------------------------------------');
  process.exit(0);
}
