/**
 * Pure civil-calendar Age Calculation Engine for VibeDesk.
 * Supports:
 * 1. Exact age on today or a chosen target date (with leap-day & month-end handling)
 * 2. Bangladesh job circular cutoff eligibility check (32-yr Nov 2024 ordinance, 30, 35, or custom)
 * 3. Reverse lookup: Age -> exact birth date (Y+M/D) OR inclusive possible birth-date range (completed Y only)
 * 4. Two-person exact age difference
 *
 * All dates are handled strictly as civil calendar YYYY-MM-DD dates in UTC epoch days
 * to prevent local timezone or midnight DST drift.
 */

import { normalizeDigits } from './numberFormat';

export interface CivilDate {
  y: number;
  m: number; // 1..12
  d: number; // 1..31
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month1To12: number): number {
  if (month1To12 === 2) return isLeapYear(year) ? 29 : 28;
  if ([4, 6, 9, 11].includes(month1To12)) return 30;
  return 31;
}

export function toIso(date: CivilDate): string {
  return `${String(date.y).padStart(4, '0')}-${String(date.m).padStart(2, '0')}-${String(date.d).padStart(2, '0')}`;
}

export function civilToUtcDays(date: CivilDate): number {
  return Math.floor(Date.UTC(date.y, date.m - 1, date.d) / 86_400_000);
}

export function utcDaysToCivil(epochDays: number): CivilDate {
  const dt = new Date(epochDays * 86_400_000);
  return {
    y: dt.getUTCFullYear(),
    m: dt.getUTCMonth() + 1,
    d: dt.getUTCDate(),
  };
}

export function addDaysCivil(date: CivilDate, deltaDays: number): CivilDate {
  return utcDaysToCivil(civilToUtcDays(date) + deltaDays);
}

/**
 * Parses YYYY-MM-DD or DD/MM/YYYY or DD-MM-YYYY (including Bangla digits).
 */
export function parseCivilDate(raw: string): CivilDate | null {
  const cleaned = normalizeDigits(raw.trim());
  if (!cleaned) return null;

  let y: number;
  let m: number;
  let d: number;

  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(cleaned);
  const dmyMatch = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(cleaned);

  if (isoMatch) {
    y = Number(isoMatch[1]);
    m = Number(isoMatch[2]);
    d = Number(isoMatch[3]);
  } else if (dmyMatch) {
    d = Number(dmyMatch[1]);
    m = Number(dmyMatch[2]);
    y = Number(dmyMatch[3]);
  } else {
    return null;
  }

  if (y < 1850 || y > 2200 || m < 1 || m > 12) return null;
  if (d < 1 || d > daysInMonth(y, m)) return null;
  return { y, m, d };
}

/**
 * Computes exact completed years, months, and days between two ordered civil dates (from <= to).
 * Month-end & leap-day convention:
 * - Borrowed days come from the calendar month immediately preceding `to`.
 * - If born on Feb 29, on Feb 28 of a non-leap year the person has NOT yet completed the full year;
 *   on Mar 1 they complete the full year (0 months, 0 days).
 */
export function diffCivilYMD(
  from: CivilDate,
  to: CivilDate
): { years: number; months: number; days: number } {
  let years = to.y - from.y;
  let months = to.m - from.m;
  let days = to.d - from.d;

  // Feb 29 birth on Mar 1 of non-leap year completes the anniversary cleanly
  if (from.m === 2 && from.d === 29 && !isLeapYear(to.y) && to.m === 3 && to.d === 1) {
    return { years: to.y - from.y, months: 0, days: 0 };
  }

  if (days < 0) {
    months -= 1;
    const prevMonth = to.m === 1 ? 12 : to.m - 1;
    const prevMonthYear = to.m === 1 ? to.y - 1 : to.y;
    const prevMonthLen = daysInMonth(prevMonthYear, prevMonth);
    const clampedFromDay = Math.min(from.d, prevMonthLen);
    days = to.d + (prevMonthLen - clampedFromDay);
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return { years, months, days };
}

export type AgeErrorCode =
  | 'missing_birth_date'
  | 'invalid_birth_date'
  | 'invalid_target_date'
  | 'birth_after_target'
  | 'invalid_age_input'
  | 'missing_second_date'
  | 'invalid_second_date';

export interface ExactAgeCalculationResult {
  valid: boolean;
  errorCode?: AgeErrorCode;
  birthDateIso: string;
  targetDateIso: string;
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  totalWeeks: number;
  remainingDaysAfterWeeks: number;
  totalDays: number;
  totalHours: number;
  weekdayBornIndex: number; // 0 = Sun .. 6 = Sat
  nextBirthdayDateIso: string;
  nextBirthdayDays: number;
  isBirthdayToday: boolean;
  bornOnLeapDay: boolean;
}

export function calculateAgeOnDate(
  birthDateRaw: string,
  targetDateRaw: string
): ExactAgeCalculationResult {
  const empty: ExactAgeCalculationResult = {
    valid: false,
    birthDateIso: '',
    targetDateIso: '',
    years: 0,
    months: 0,
    days: 0,
    totalMonths: 0,
    totalWeeks: 0,
    remainingDaysAfterWeeks: 0,
    totalDays: 0,
    totalHours: 0,
    weekdayBornIndex: 0,
    nextBirthdayDateIso: '',
    nextBirthdayDays: 0,
    isBirthdayToday: false,
    bornOnLeapDay: false,
  };

  if (!birthDateRaw.trim()) {
    return { ...empty, errorCode: 'missing_birth_date' };
  }

  const dob = parseCivilDate(birthDateRaw);
  if (!dob) {
    return { ...empty, errorCode: 'invalid_birth_date' };
  }

  const target = parseCivilDate(targetDateRaw);
  if (!target) {
    return { ...empty, errorCode: 'invalid_target_date' };
  }

  const dobDays = civilToUtcDays(dob);
  const targetDays = civilToUtcDays(target);

  if (dobDays > targetDays) {
    return { ...empty, errorCode: 'birth_after_target' };
  }

  const { years, months, days } = diffCivilYMD(dob, target);
  const totalDays = targetDays - dobDays;
  const totalWeeks = Math.floor(totalDays / 7);
  const remainingDaysAfterWeeks = totalDays % 7;
  const totalMonths = years * 12 + months;
  const totalHours = totalDays * 24;
  const weekdayBornIndex = new Date(Date.UTC(dob.y, dob.m - 1, dob.d)).getUTCDay();
  const bornOnLeapDay = dob.m === 2 && dob.d === 29;

  // Next birthday anniversary (for Feb 29 in non-leap years, observed on Mar 1 per completed-year convention)
  const anniversaryForYear = (yr: number): CivilDate => {
    if (bornOnLeapDay && !isLeapYear(yr)) {
      return { y: yr, m: 3, d: 1 };
    }
    return { y: yr, m: dob.m, d: Math.min(dob.d, daysInMonth(yr, dob.m)) };
  };

  const thisYearAnniv = anniversaryForYear(target.y);
  const thisYearAnnivDays = civilToUtcDays(thisYearAnniv);
  const isBirthdayToday = thisYearAnnivDays === targetDays;

  const nextAnniv =
    thisYearAnnivDays > targetDays ? thisYearAnniv : anniversaryForYear(target.y + 1);
  const nextBirthdayDays = isBirthdayToday ? 0 : civilToUtcDays(nextAnniv) - targetDays;

  return {
    valid: true,
    birthDateIso: toIso(dob),
    targetDateIso: toIso(target),
    years,
    months,
    days,
    totalMonths,
    totalWeeks,
    remainingDaysAfterWeeks,
    totalDays,
    totalHours,
    weekdayBornIndex,
    nextBirthdayDateIso: toIso(nextAnniv),
    nextBirthdayDays,
    isBirthdayToday,
    bornOnLeapDay,
  };
}

// ==========================================
// 2. JOB CUTOFF ELIGIBILITY CHECK
// ==========================================

export interface JobCutoffResult {
  valid: boolean;
  errorCode?: AgeErrorCode;
  age: ExactAgeCalculationResult;
  minAgeYears: number;
  maxAgeYears: number;
  status: 'eligible' | 'underage' | 'overage';
  marginYears: number;
  marginMonths: number;
  marginDays: number;
  turnsMaxAgeOnIso: string;
}

export function calculateJobCutoffEligibility(
  birthDateRaw: string,
  cutoffDateRaw: string,
  maxAgeYears = 32,
  minAgeYears = 18
): JobCutoffResult {
  const age = calculateAgeOnDate(birthDateRaw, cutoffDateRaw);
  const safeMin = Math.max(0, Math.floor(minAgeYears));
  const safeMax = Math.max(safeMin, Math.floor(maxAgeYears));

  if (!age.valid) {
    return {
      valid: false,
      errorCode: age.errorCode,
      age,
      minAgeYears: safeMin,
      maxAgeYears: safeMax,
      status: 'overage',
      marginYears: 0,
      marginMonths: 0,
      marginDays: 0,
      turnsMaxAgeOnIso: '',
    };
  }

  const dob = parseCivilDate(age.birthDateIso)!;
  const cutoff = parseCivilDate(age.targetDateIso)!;

  const minAnniv: CivilDate =
    dob.m === 2 && dob.d === 29 && !isLeapYear(dob.y + safeMin)
      ? { y: dob.y + safeMin, m: 3, d: 1 }
      : { y: dob.y + safeMin, m: dob.m, d: Math.min(dob.d, daysInMonth(dob.y + safeMin, dob.m)) };

  const maxAnniv: CivilDate =
    dob.m === 2 && dob.d === 29 && !isLeapYear(dob.y + safeMax)
      ? { y: dob.y + safeMax, m: 3, d: 1 }
      : { y: dob.y + safeMax, m: dob.m, d: Math.min(dob.d, daysInMonth(dob.y + safeMax, dob.m)) };

  const isUnderage = age.years < safeMin;
  const isWithinMax =
    age.years < safeMax || (age.years === safeMax && age.months === 0 && age.days === 0);

  if (isUnderage) {
    const gap = diffCivilYMD(cutoff, minAnniv);
    return {
      valid: true,
      age,
      minAgeYears: safeMin,
      maxAgeYears: safeMax,
      status: 'underage',
      marginYears: gap.years,
      marginMonths: gap.months,
      marginDays: gap.days,
      turnsMaxAgeOnIso: toIso(maxAnniv),
    };
  }

  if (isWithinMax) {
    const rem = diffCivilYMD(cutoff, maxAnniv);
    return {
      valid: true,
      age,
      minAgeYears: safeMin,
      maxAgeYears: safeMax,
      status: 'eligible',
      marginYears: rem.years,
      marginMonths: rem.months,
      marginDays: rem.days,
      turnsMaxAgeOnIso: toIso(maxAnniv),
    };
  }

  const over = diffCivilYMD(maxAnniv, cutoff);
  return {
    valid: true,
    age,
    minAgeYears: safeMin,
    maxAgeYears: safeMax,
    status: 'overage',
    marginYears: over.years,
    marginMonths: over.months,
    marginDays: over.days,
    turnsMaxAgeOnIso: toIso(maxAnniv),
  };
}

// ==========================================
// 3. REVERSE LOOKUP: AGE -> BIRTH DATE OR DATE RANGE
// ==========================================

export interface ReverseBirthDateResult {
  valid: boolean;
  errorCode?: AgeErrorCode;
  mode: 'range' | 'exact';
  referenceDateIso: string;
  inputYears: number;
  inputMonths: number | null;
  inputDays: number | null;
  /** Inclusive earliest valid birth date when only completed years are entered */
  earliestBirthDateIso: string;
  /** Inclusive latest valid birth date when only completed years are entered */
  latestBirthDateIso: string;
  /** Estimated exact birth date when months and/or days are provided */
  exactBirthDateIso?: string;
  /** Total inclusive days in the possible range (for range mode) */
  rangeDayCount: number;
  /** Documented leap-day and boundary inclusivity convention */
  conventionCode: 'inclusive_completed_years_mar1_leap';
}

function subtractYearsMonthsDays(
  ref: CivilDate,
  years: number,
  months: number,
  days: number
): CivilDate {
  let targetYear = ref.y - years;
  let targetMonth = ref.m - months;
  while (targetMonth <= 0) {
    targetMonth += 12;
    targetYear -= 1;
  }
  const clampedDay = Math.min(ref.d, daysInMonth(targetYear, targetMonth));
  const afterYM: CivilDate = { y: targetYear, m: targetMonth, d: clampedDay };
  return addDaysCivil(afterYM, -days);
}

/**
 * Reverse lookup from age on a reference date to birth date:
 * - If ONLY completed years are provided (months === null && days === null):
 *   returns the exact mathematically tight inclusive range [earliestBirthDateIso, latestBirthDateIso]
 *   such that every birth date inside the range produces completed years === inputYears on refDate,
 *   while earliest - 1 day produces inputYears + 1 and latest + 1 day produces inputYears - 1.
 * - If months or days are provided:
 *   returns the computed exact birth date by calendar rollback from refDate.
 */
export function calculateBirthDateFromAge(
  referenceDateRaw: string,
  years: number | null,
  months: number | null = null,
  days: number | null = null
): ReverseBirthDateResult {
  const empty: ReverseBirthDateResult = {
    valid: false,
    mode: 'range',
    referenceDateIso: '',
    inputYears: 0,
    inputMonths: months,
    inputDays: days,
    earliestBirthDateIso: '',
    latestBirthDateIso: '',
    rangeDayCount: 0,
    conventionCode: 'inclusive_completed_years_mar1_leap',
  };

  const ref = parseCivilDate(referenceDateRaw);
  if (!ref) {
    return { ...empty, errorCode: 'invalid_target_date' };
  }

  if (
    years === null ||
    !Number.isInteger(years) ||
    years < 0 ||
    years > 150 ||
    (months !== null && (!Number.isInteger(months) || months < 0 || months > 11)) ||
    (days !== null && (!Number.isInteger(days) || days < 0 || days > 31))
  ) {
    return { ...empty, errorCode: 'invalid_age_input' };
  }

  const refIso = toIso(ref);

  // Case A: Completed years only -> exact inclusive date interval
  if (months === null && days === null) {
    // Initial estimate for latest & earliest
    let latest = subtractYearsMonthsDays(ref, years, 0, 0);
    // Tighten latest upward/downward using diffCivilYMD so boundary is exact even on Feb 28/29/Mar 1
    while (
      civilToUtcDays(addDaysCivil(latest, 1)) <= civilToUtcDays(ref) &&
      diffCivilYMD(addDaysCivil(latest, 1), ref).years === years
    ) {
      latest = addDaysCivil(latest, 1);
    }
    while (
      civilToUtcDays(latest) > civilToUtcDays(ref) ||
      diffCivilYMD(latest, ref).years < years
    ) {
      latest = addDaysCivil(latest, -1);
    }

    let earliest = addDaysCivil(subtractYearsMonthsDays(ref, years + 1, 0, 0), 1);
    // Tighten earliest using diffCivilYMD so earliest - 1 day yields years + 1
    while (diffCivilYMD(addDaysCivil(earliest, -1), ref).years === years) {
      earliest = addDaysCivil(earliest, -1);
    }
    while (diffCivilYMD(earliest, ref).years > years) {
      earliest = addDaysCivil(earliest, 1);
    }

    const rangeDayCount = civilToUtcDays(latest) - civilToUtcDays(earliest) + 1;

    return {
      valid: true,
      mode: 'range',
      referenceDateIso: refIso,
      inputYears: years,
      inputMonths: null,
      inputDays: null,
      earliestBirthDateIso: toIso(earliest),
      latestBirthDateIso: toIso(latest),
      rangeDayCount,
      conventionCode: 'inclusive_completed_years_mar1_leap',
    };
  }

  // Case B: Exact years + months and/or days -> exact birth date
  const safeMonths = months ?? 0;
  const safeDays = days ?? 0;
  const exactDob = subtractYearsMonthsDays(ref, years, safeMonths, safeDays);
  const exactIso = toIso(exactDob);

  return {
    valid: true,
    mode: 'exact',
    referenceDateIso: refIso,
    inputYears: years,
    inputMonths: safeMonths,
    inputDays: safeDays,
    earliestBirthDateIso: exactIso,
    latestBirthDateIso: exactIso,
    exactBirthDateIso: exactIso,
    rangeDayCount: 1,
    conventionCode: 'inclusive_completed_years_mar1_leap',
  };
}

// ==========================================
// 4. TWO-PERSON AGE DIFFERENCE
// ==========================================

export interface AgeDifferenceResult {
  valid: boolean;
  errorCode?: AgeErrorCode;
  firstDateIso: string;
  secondDateIso: string;
  olderPerson: 'first' | 'second' | 'same';
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  remainingDaysAfterWeeks: number;
}

export function calculateTwoPersonAgeDifference(
  firstBirthRaw: string,
  secondBirthRaw: string
): AgeDifferenceResult {
  const empty: AgeDifferenceResult = {
    valid: false,
    firstDateIso: '',
    secondDateIso: '',
    olderPerson: 'same',
    years: 0,
    months: 0,
    days: 0,
    totalDays: 0,
    totalWeeks: 0,
    remainingDaysAfterWeeks: 0,
  };

  if (!firstBirthRaw.trim()) return { ...empty, errorCode: 'missing_birth_date' };
  const d1 = parseCivilDate(firstBirthRaw);
  if (!d1) return { ...empty, errorCode: 'invalid_birth_date' };

  if (!secondBirthRaw.trim()) return { ...empty, errorCode: 'missing_second_date' };
  const d2 = parseCivilDate(secondBirthRaw);
  if (!d2) return { ...empty, errorCode: 'invalid_second_date' };

  const days1 = civilToUtcDays(d1);
  const days2 = civilToUtcDays(d2);

  if (days1 === days2) {
    return {
      valid: true,
      firstDateIso: toIso(d1),
      secondDateIso: toIso(d2),
      olderPerson: 'same',
      years: 0,
      months: 0,
      days: 0,
      totalDays: 0,
      totalWeeks: 0,
      remainingDaysAfterWeeks: 0,
    };
  }

  const olderPerson = days1 < days2 ? 'first' : 'second';
  const earlier = days1 < days2 ? d1 : d2;
  const later = days1 < days2 ? d2 : d1;
  const { years, months, days } = diffCivilYMD(earlier, later);
  const totalDays = Math.abs(days2 - days1);

  return {
    valid: true,
    firstDateIso: toIso(d1),
    secondDateIso: toIso(d2),
    olderPerson,
    years,
    months,
    days,
    totalDays,
    totalWeeks: Math.floor(totalDays / 7),
    remainingDaysAfterWeeks: totalDays % 7,
  };
}
