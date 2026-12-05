/**
 * Pure calculation engines for Batch 5: Rooftop Solar Sizing, Cattle Live Weight (Schaeffer's Formula),
 * ISO Ball Bearing Size Finder, Cricket Net Run Rate (exact ball-notation parser + all-out rule),
 * and Birth-Date Zodiac (explicit Tropical vs Sidereal methods).
 */

// ============================================================================
// 1. ROOFTOP SOLAR SIZING CALCULATOR (BANGLADESH)
// ============================================================================

export interface SolarSizingInput {
  dailyLoadWattHours: number; // e.g., 4000 Wh = 4 kWh/day
  peakSunHoursPerDay: number; // BD average ~4.2 hrs/day (editable)
  systemEfficiency: number; // Default 0.78 (inverter + wiring + battery losses)
  panelWattage: number; // e.g., 550 W
  backupDays: number; // 0 for Grid-Tie, 1–2 for Off-Grid/Hybrid
  batteryVoltage: 12 | 24 | 48;
  batteryDodPercent: number; // 50% Lead-Acid, 80% LiFePO4
}

export interface SolarSizingResult {
  requiredArrayKw: number;
  panelCount: number;
  estimatedRoofAreaSqFt: number;
  recommendedInverterKva: number;
  requiredBatteryAh: number;
  estimatedMonthlyUnitsKwh: number;
}

export function calculateSolarSizing(input: SolarSizingInput): SolarSizingResult {
  const dailyWh = Math.max(0, input.dailyLoadWattHours);
  const sunHrs = Math.max(1, input.peakSunHoursPerDay || 4.2);
  const eff = Math.min(0.95, Math.max(0.5, input.systemEfficiency || 0.78));
  const panelW = Math.max(50, input.panelWattage || 550);

  const requiredWatts = dailyWh / (sunHrs * eff);
  const requiredArrayKw = Math.round((requiredWatts / 1000) * 100) / 100;
  const panelCount = dailyWh > 0 ? Math.ceil(requiredWatts / panelW) : 0;
  const installedKw = (panelCount * panelW) / 1000;
  // Standard rooftop mono-PERC layout requires ~100 sq ft per kW including walkways
  const estimatedRoofAreaSqFt = Math.round(installedKw * 100);
  const recommendedInverterKva = Math.max(1, Math.ceil(installedKw * 1.25 * 2) / 2);

  const dod = Math.min(0.95, Math.max(0.3, (input.batteryDodPercent || 50) / 100));
  const backupWh = dailyWh * Math.max(0, input.backupDays);
  const requiredBatteryAh =
    backupWh > 0 ? Math.ceil(backupWh / (input.batteryVoltage * dod * 0.9)) : 0;
  const estimatedMonthlyUnitsKwh = Math.round(installedKw * sunHrs * eff * 30);

  return {
    requiredArrayKw,
    panelCount,
    estimatedRoofAreaSqFt,
    recommendedInverterKva,
    requiredBatteryAh,
    estimatedMonthlyUnitsKwh,
  };
}

// ============================================================================
// 2. CATTLE LIVE WEIGHT CALCULATOR (SCHAEFFER'S FORMULA)
// ============================================================================

export interface CattleWeightInput {
  heartGirthInches: number; // বুকের বেড় (ইঞ্চি)
  bodyLengthInches: number; // শরীরের দৈর্ঘ্য — কাঁধের অগ্রভাগ থেকে পিন বোন (ইঞ্চি)
  dressingPercent?: number; // Default 55% dressed meat yield
}

export interface CattleWeightResult {
  liveWeightLbs: number;
  liveWeightKg: number;
  liveWeightMon: number; // 1 Mon = 40 kg in BD
  estimatedMeatKg: number;
  estimatedMeatMon: number;
}

export function calculateCattleLiveWeight(input: CattleWeightInput): CattleWeightResult {
  const g = Math.max(0, input.heartGirthInches);
  const l = Math.max(0, input.bodyLengthInches);
  // Schaeffer's Formula: (G^2 * L) / 300 = lbs
  const liveWeightLbs = (g * g * l) / 300;
  const liveWeightKg = liveWeightLbs / 2.20462;
  const dressing = Math.min(70, Math.max(40, input.dressingPercent ?? 55)) / 100;
  const estimatedMeatKg = liveWeightKg * dressing;

  return {
    liveWeightLbs: Math.round(liveWeightLbs * 10) / 10,
    liveWeightKg: Math.round(liveWeightKg * 10) / 10,
    liveWeightMon: Math.round((liveWeightKg / 40) * 100) / 100,
    estimatedMeatKg: Math.round(estimatedMeatKg * 10) / 10,
    estimatedMeatMon: Math.round((estimatedMeatKg / 40) * 100) / 100,
  };
}

// ============================================================================
// 3. ISO DEEP-GROOVE BALL BEARING SIZE FINDER
// ============================================================================

export interface BearingSpec {
  code: string;
  series: string;
  boreMm: number; // d
  outerMm: number; // D
  widthMm: number; // B
}

export const ISO_BEARING_CATALOG: BearingSpec[] = [
  { code: '608', series: '600', boreMm: 8, outerMm: 22, widthMm: 7 },
  { code: '6000', series: '6000', boreMm: 10, outerMm: 26, widthMm: 8 },
  { code: '6001', series: '6000', boreMm: 12, outerMm: 28, widthMm: 8 },
  { code: '6002', series: '6000', boreMm: 15, outerMm: 32, widthMm: 9 },
  { code: '6003', series: '6000', boreMm: 17, outerMm: 35, widthMm: 10 },
  { code: '6004', series: '6000', boreMm: 20, outerMm: 42, widthMm: 12 },
  { code: '6005', series: '6000', boreMm: 25, outerMm: 47, widthMm: 12 },
  { code: '6006', series: '6000', boreMm: 30, outerMm: 55, widthMm: 13 },
  { code: '6007', series: '6000', boreMm: 35, outerMm: 62, widthMm: 14 },
  { code: '6008', series: '6000', boreMm: 40, outerMm: 68, widthMm: 15 },
  { code: '6200', series: '6200', boreMm: 10, outerMm: 30, widthMm: 9 },
  { code: '6201', series: '6200', boreMm: 12, outerMm: 32, widthMm: 10 },
  { code: '6202', series: '6200', boreMm: 15, outerMm: 35, widthMm: 11 },
  { code: '6203', series: '6200', boreMm: 17, outerMm: 40, widthMm: 12 },
  { code: '6204', series: '6200', boreMm: 20, outerMm: 47, widthMm: 14 },
  { code: '6205', series: '6200', boreMm: 25, outerMm: 52, widthMm: 15 },
  { code: '6206', series: '6200', boreMm: 30, outerMm: 62, widthMm: 16 },
  { code: '6207', series: '6200', boreMm: 35, outerMm: 72, widthMm: 17 },
  { code: '6208', series: '6200', boreMm: 40, outerMm: 80, widthMm: 18 },
  { code: '6209', series: '6200', boreMm: 45, outerMm: 85, widthMm: 19 },
  { code: '6210', series: '6200', boreMm: 50, outerMm: 90, widthMm: 20 },
  { code: '6300', series: '6300', boreMm: 10, outerMm: 35, widthMm: 11 },
  { code: '6301', series: '6300', boreMm: 12, outerMm: 37, widthMm: 12 },
  { code: '6302', series: '6300', boreMm: 15, outerMm: 42, widthMm: 13 },
  { code: '6303', series: '6300', boreMm: 17, outerMm: 47, widthMm: 14 },
  { code: '6304', series: '6300', boreMm: 20, outerMm: 52, widthMm: 15 },
  { code: '6305', series: '6300', boreMm: 25, outerMm: 62, widthMm: 17 },
  { code: '6306', series: '6300', boreMm: 30, outerMm: 72, widthMm: 19 },
  { code: '6307', series: '6300', boreMm: 35, outerMm: 80, widthMm: 21 },
  { code: '6308', series: '6300', boreMm: 40, outerMm: 90, widthMm: 23 },
  { code: '6309', series: '6300', boreMm: 45, outerMm: 100, widthMm: 25 },
  { code: '6310', series: '6300', boreMm: 50, outerMm: 110, widthMm: 27 },
];

export function searchBearings(query: {
  code?: string;
  boreMm?: number | null;
  outerMm?: number | null;
  widthMm?: number | null;
}): BearingSpec[] {
  const codeTrim = (query.code ?? '').trim().toUpperCase().replace(/[^0-9A-Z]/g, '');
  return ISO_BEARING_CATALOG.filter((b) => {
    if (codeTrim && !b.code.includes(codeTrim)) return false;
    if (query.boreMm != null && query.boreMm > 0 && b.boreMm !== query.boreMm) return false;
    if (query.outerMm != null && query.outerMm > 0 && b.outerMm !== query.outerMm) return false;
    if (query.widthMm != null && query.widthMm > 0 && b.widthMm !== query.widthMm) return false;
    return true;
  });
}

// ============================================================================
// 4. CRICKET NET RUN RATE (NRR) CALCULATOR (EXACT BALL PARSER)
// ============================================================================

export interface ParsedOvers {
  valid: boolean;
  totalBalls: number;
  decimalOvers: number;
  error?: string;
}

/**
 * Parses cricket over notation strictly: "17.3" = 17 overs & 3 balls = 105 balls = 17.5 overs.
 * Explicitly rejects invalid ball digits >= 6 (e.g. "17.6" or "17.8").
 */
export function parseCricketOvers(raw: string): ParsedOvers {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: false, totalBalls: 0, decimalOvers: 0, error: 'empty' };
  const match = /^(\d+)(?:\.(\d))?$/.exec(trimmed);
  if (!match) return { valid: false, totalBalls: 0, decimalOvers: 0, error: 'invalid_format' };

  const completedOvers = Number(match[1]);
  const balls = match[2] !== undefined ? Number(match[2]) : 0;
  if (balls > 5) {
    return { valid: false, totalBalls: 0, decimalOvers: 0, error: 'balls_must_be_0_to_5' };
  }

  const totalBalls = completedOvers * 6 + balls;
  return {
    valid: true,
    totalBalls,
    decimalOvers: totalBalls / 6,
  };
}

export interface CricketMatchInput {
  id: string;
  runsScored: number;
  oversFacedRaw: string;
  teamAllOut: boolean;
  runsConceded: number;
  oversBowledRaw: string;
  opponentAllOut: boolean;
  matchQuotaOvers: number; // e.g., 20 (T20) or 50 (ODI)
}

export interface CricketNrrResult {
  valid: boolean;
  errorBn?: string;
  errorEn?: string;
  totalRunsScored: number;
  effectiveOversFaced: number;
  totalRunsConceded: number;
  effectiveOversBowled: number;
  runRateFor: number;
  runRateAgainst: number;
  netRunRate: number;
}

export function calculateCricketNrr(matches: CricketMatchInput[]): CricketNrrResult {
  let totalRunsScored = 0;
  let totalBallsFaced = 0;
  let totalRunsConceded = 0;
  let totalBallsBowled = 0;

  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    const quotaBalls = Math.max(1, Math.round(m.matchQuotaOvers * 6));

    const faced = m.teamAllOut
      ? { valid: true, totalBalls: quotaBalls, decimalOvers: m.matchQuotaOvers }
      : parseCricketOvers(m.oversFacedRaw);

    if (!faced.valid) {
      return {
        valid: false,
        errorBn: `ম্যাচ #${i + 1}: ব্যাটিং ওভার সঠিক নয়। দশমিকের পর কেবল ০ থেকে ৫ বল বসানো যাবে (যেমন ১৭.৩ ওভার = ১৭ ওভার ৩ বল)।`,
        errorEn: `Match #${i + 1}: Invalid overs faced. Cricket ball digit after decimal must be 0–5 (e.g., 17.3 = 17 overs 3 balls).`,
        totalRunsScored: 0,
        effectiveOversFaced: 0,
        totalRunsConceded: 0,
        effectiveOversBowled: 0,
        runRateFor: 0,
        runRateAgainst: 0,
        netRunRate: 0,
      };
    }

    const bowled = m.opponentAllOut
      ? { valid: true, totalBalls: quotaBalls, decimalOvers: m.matchQuotaOvers }
      : parseCricketOvers(m.oversBowledRaw);

    if (!bowled.valid) {
      return {
        valid: false,
        errorBn: `ম্যাচ #${i + 1}: বোলিং ওভার সঠিক নয়। দশমিকের পর কেবল ০ থেকে ৫ বল বসানো যাবে।`,
        errorEn: `Match #${i + 1}: Invalid overs bowled. Ball digit must be 0–5.`,
        totalRunsScored: 0,
        effectiveOversFaced: 0,
        totalRunsConceded: 0,
        effectiveOversBowled: 0,
        runRateFor: 0,
        runRateAgainst: 0,
        netRunRate: 0,
      };
    }

    totalRunsScored += Math.max(0, m.runsScored);
    totalBallsFaced += faced.totalBalls;
    totalRunsConceded += Math.max(0, m.runsConceded);
    totalBallsBowled += bowled.totalBalls;
  }

  if (totalBallsFaced === 0 || totalBallsBowled === 0) {
    return {
      valid: false,
      errorBn: 'হিসাবের জন্য ওভারের মান শূন্যের বেশি হতে হবে।',
      errorEn: 'Overs faced and overs bowled must be greater than zero.',
      totalRunsScored: 0,
      effectiveOversFaced: 0,
      totalRunsConceded: 0,
      effectiveOversBowled: 0,
      runRateFor: 0,
      runRateAgainst: 0,
      netRunRate: 0,
    };
  }

  const effectiveOversFaced = totalBallsFaced / 6;
  const effectiveOversBowled = totalBallsBowled / 6;
  const runRateFor = totalRunsScored / effectiveOversFaced;
  const runRateAgainst = totalRunsConceded / effectiveOversBowled;
  const netRunRate = runRateFor - runRateAgainst;

  return {
    valid: true,
    totalRunsScored,
    effectiveOversFaced: Math.round(effectiveOversFaced * 1000) / 1000,
    totalRunsConceded,
    effectiveOversBowled: Math.round(effectiveOversBowled * 1000) / 1000,
    runRateFor: Math.round(runRateFor * 1000) / 1000,
    runRateAgainst: Math.round(runRateAgainst * 1000) / 1000,
    netRunRate: Math.round(netRunRate * 1000) / 1000,
  };
}

// ============================================================================
// 5. BIRTH-DATE ZODIAC (EXPLICIT TROPICAL VS SIDEREAL METHODS)
// ============================================================================

export type ZodiacMethod = 'western-tropical' | 'vedic-sidereal-sun';

export interface ZodiacSignResult {
  valid: boolean;
  signBn: string;
  signEn: string;
  dateRangeBn: string;
  dateRangeEn: string;
  elementBn: string;
  elementEn: string;
}

const TROPICAL_SIGNS = [
  { nameBn: 'মকর (Capricorn)', nameEn: 'Capricorn', start: [12, 22], end: [1, 19], rangeBn: '২২ ডিসেম্বর – ১৯ জানুয়ারি', rangeEn: 'Dec 22 – Jan 19', elBn: 'পৃথিবী (Earth)', elEn: 'Earth' },
  { nameBn: 'কুম্ভ (Aquarius)', nameEn: 'Aquarius', start: [1, 20], end: [2, 18], rangeBn: '২০ জানুয়ারি – ১৮ ফেব্রুয়ারি', rangeEn: 'Jan 20 – Feb 18', elBn: 'বায়ু (Air)', elEn: 'Air' },
  { nameBn: 'মীন (Pisces)', nameEn: 'Pisces', start: [2, 19], end: [3, 20], rangeBn: '১৯ ফেব্রুয়ারি – ২০ মার্চ', rangeEn: 'Feb 19 – Mar 20', elBn: 'জল (Water)', elEn: 'Water' },
  { nameBn: 'মেষ (Aries)', nameEn: 'Aries', start: [3, 21], end: [4, 19], rangeBn: '২১ মার্চ – ১৯ এপ্রিল', rangeEn: 'Mar 21 – Apr 19', elBn: 'অগ্নি (Fire)', elEn: 'Fire' },
  { nameBn: 'বৃষ (Taurus)', nameEn: 'Taurus', start: [4, 20], end: [5, 20], rangeBn: '২০ এপ্রিল – ২০ মে', rangeEn: 'Apr 20 – May 20', elBn: 'পৃথিবী (Earth)', elEn: 'Earth' },
  { nameBn: 'মিথুন (Gemini)', nameEn: 'Gemini', start: [5, 21], end: [6, 20], rangeBn: '২১ মে – ২০ জুন', rangeEn: 'May 21 – Jun 20', elBn: 'বায়ু (Air)', elEn: 'Air' },
  { nameBn: 'কর্কট (Cancer)', nameEn: 'Cancer', start: [6, 21], end: [7, 22], rangeBn: '২১ জুন – ২২ জুলাই', rangeEn: 'Jun 21 – Jul 22', elBn: 'জল (Water)', elEn: 'Water' },
  { nameBn: 'সিংহ (Leo)', nameEn: 'Leo', start: [7, 23], end: [8, 22], rangeBn: '২৩ জুলাই – ২২ আগস্ট', rangeEn: 'Jul 23 – Aug 22', elBn: 'অগ্নি (Fire)', elEn: 'Fire' },
  { nameBn: 'কন্যা (Virgo)', nameEn: 'Virgo', start: [8, 23], end: [9, 22], rangeBn: '২৩ আগস্ট – ২২ সেপ্টেম্বর', rangeEn: 'Aug 23 – Sep 22', elBn: 'পৃথিবী (Earth)', elEn: 'Earth' },
  { nameBn: 'তুলা (Libra)', nameEn: 'Libra', start: [9, 23], end: [10, 22], rangeBn: '২৩ সেপ্টেম্বর – ২২ অক্টোবর', rangeEn: 'Sep 23 – Oct 22', elBn: 'বায়ু (Air)', elEn: 'Air' },
  { nameBn: 'বৃশ্চিক (Scorpio)', nameEn: 'Scorpio', start: [10, 23], end: [11, 21], rangeBn: '২৩ অক্টোবর – ২১ নভেম্বর', rangeEn: 'Oct 23 – Nov 21', elBn: 'জল (Water)', elEn: 'Water' },
  { nameBn: 'ধনু (Sagittarius)', nameEn: 'Sagittarius', start: [11, 22], end: [12, 21], rangeBn: '২২ নভেম্বর – ২১ ডিসেম্বর', rangeEn: 'Nov 22 – Dec 21', elBn: 'অগ্নি (Fire)', elEn: 'Fire' },
];

const SIDEREAL_SIGNS = [
  { nameBn: 'মকর (Makara / Capricorn)', nameEn: 'Makara (Capricorn)', start: [1, 15], end: [2, 12], rangeBn: '১৫ জানুয়ারি – ১২ ফেব্রুয়ারি', rangeEn: 'Jan 15 – Feb 12', elBn: 'পৃথিবী', elEn: 'Earth' },
  { nameBn: 'কুম্ভ (Kumbha / Aquarius)', nameEn: 'Kumbha (Aquarius)', start: [2, 13], end: [3, 14], rangeBn: '১৩ ফেব্রুয়ারি – ১৪ মার্চ', rangeEn: 'Feb 13 – Mar 14', elBn: 'বায়ু', elEn: 'Air' },
  { nameBn: 'মীন (Meena / Pisces)', nameEn: 'Meena (Pisces)', start: [3, 15], end: [4, 13], rangeBn: '১৫ মার্চ – ১৩ এপ্রিল', rangeEn: 'Mar 15 – Apr 13', elBn: 'জল', elEn: 'Water' },
  { nameBn: 'মেষ (Mesha / Aries)', nameEn: 'Mesha (Aries)', start: [4, 14], end: [5, 14], rangeBn: '১৪ এপ্রিল – ১৪ মে', rangeEn: 'Apr 14 – May 14', elBn: 'অগ্নি', elEn: 'Fire' },
  { nameBn: 'বৃষ (Vrishabha / Taurus)', nameEn: 'Vrishabha (Taurus)', start: [5, 15], end: [6, 14], rangeBn: '১৫ মে – ১৪ জুন', rangeEn: 'May 15 – Jun 14', elBn: 'পৃথিবী', elEn: 'Earth' },
  { nameBn: 'মিথুন (Mithuna / Gemini)', nameEn: 'Mithuna (Gemini)', start: [6, 15], end: [7, 15], rangeBn: '১৫ জুন – ১৫ জুলাই', rangeEn: 'Jun 15 – Jul 15', elBn: 'বায়ু', elEn: 'Air' },
  { nameBn: 'কর্কট (Karkata / Cancer)', nameEn: 'Karkata (Cancer)', start: [7, 16], end: [8, 16], rangeBn: '১৬ জুলাই – ১৬ আগস্ট', rangeEn: 'Jul 16 – Aug 16', elBn: 'জল', elEn: 'Water' },
  { nameBn: 'সিংহ (Simha / Leo)', nameEn: 'Simha (Leo)', start: [8, 17], end: [9, 16], rangeBn: '১৭ আগস্ট – ১৬ সেপ্টেম্বর', rangeEn: 'Aug 17 – Sep 16', elBn: 'অগ্নি', elEn: 'Fire' },
  { nameBn: 'কন্যা (Kanya / Virgo)', nameEn: 'Kanya (Virgo)', start: [9, 17], end: [10, 16], rangeBn: '১৭ সেপ্টেম্বর – ১৬ অক্টোবর', rangeEn: 'Sep 17 – Oct 16', elBn: 'পৃথিবী', elEn: 'Earth' },
  { nameBn: 'তুলা (Tula / Libra)', nameEn: 'Tula (Libra)', start: [10, 17], end: [11, 15], rangeBn: '১৭ অক্টোবর – ১৫ নভেম্বর', rangeEn: 'Oct 17 – Nov 15', elBn: 'বায়ু', elEn: 'Air' },
  { nameBn: 'বৃশ্চিক (Vrishchika / Scorpio)', nameEn: 'Vrishchika (Scorpio)', start: [11, 16], end: [12, 15], rangeBn: '১৬ নভেম্বর – ১৫ ডিসেম্বর', rangeEn: 'Nov 16 – Dec 15', elBn: 'জল', elEn: 'Water' },
  { nameBn: 'ধনু (Dhanu / Sagittarius)', nameEn: 'Dhanu (Sagittarius)', start: [12, 16], end: [1, 14], rangeBn: '১৬ ডিসেম্বর – ১৪ জানুয়ারি', rangeEn: 'Dec 16 – Jan 14', elBn: 'অগ্নি', elEn: 'Fire' },
];

export function calculateBirthDateZodiac(
  month: number,
  day: number,
  method: ZodiacMethod
): ZodiacSignResult {
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return { valid: false, signBn: '', signEn: '', dateRangeBn: '', dateRangeEn: '', elementBn: '', elementEn: '' };
  }
  const table = method === 'western-tropical' ? TROPICAL_SIGNS : SIDEREAL_SIGNS;
  const md = month * 100 + day;

  for (const s of table) {
    const startMd = s.start[0] * 100 + s.start[1];
    const endMd = s.end[0] * 100 + s.end[1];
    const matches =
      startMd <= endMd ? md >= startMd && md <= endMd : md >= startMd || md <= endMd;
    if (matches) {
      return {
        valid: true,
        signBn: s.nameBn,
        signEn: s.nameEn,
        dateRangeBn: s.rangeBn,
        dateRangeEn: s.rangeEn,
        elementBn: s.elBn,
        elementEn: s.elEn,
      };
    }
  }
  return { valid: false, signBn: '', signEn: '', dateRangeBn: '', dateRangeEn: '', elementBn: '', elementEn: '' };
}
