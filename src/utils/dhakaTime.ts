/**
 * Asia/Dhaka Time, Academic Year & Calendar Date Utilities
 *
 * All creation dates and default academic years are anchored to Asia/Dhaka (UTC+6)
 * so midnight boundaries match Bangladesh school office hours regardless of device timezone.
 * Values selected by the user are persisted in form state — crossing midnight, toggling
 * locale, or opening preview never resets an active draft's chosen date/year.
 */

import type { DateParts } from '../data/admissionFormSchema';

export const DHAKA_TIME_ZONE = 'Asia/Dhaka';

export interface DhakaCalendarDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
  isoDate: string; // YYYY-MM-DD
  parts: DateParts; // zero-padded ASCII strings { day: '04', month: '12', year: '2026' }
}

/**
 * Returns today's calendar date in Asia/Dhaka using Intl.DateTimeFormat.
 * Accepts an optional `now` Date for deterministic midnight testing.
 */
export function getDhakaToday(now: Date = new Date()): DhakaCalendarDate {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: DHAKA_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = formatter.formatToParts(now);
  const yearStr = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const monthStr = parts.find((p) => p.type === 'month')?.value ?? '01';
  const dayStr = parts.find((p) => p.type === 'day')?.value ?? '01';

  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  return {
    year,
    month,
    day,
    isoDate: `${yearStr}-${monthStr}-${dayStr}`,
    parts: {
      day: dayStr,
      month: monthStr,
      year: yearStr,
    },
  };
}

/**
 * Computes the dynamic 11-option academic year list:
 * current Dhaka year first plus the ten previous years (e.g., 2026..2016).
 */
export function getDhakaAcademicYearOptions(now: Date = new Date()): string[] {
  const currentYear = getDhakaToday(now).year;
  return Array.from({ length: 11 }, (_, idx) => String(currentYear - idx));
}

export function isLeapYear(year: number): boolean {
  if (!Number.isInteger(year)) return false;
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInCalendarMonth(year: number, month: number): number {
  if (!Number.isInteger(month) || month < 1 || month > 12) return 31;
  if (month === 2) {
    // If year is not yet chosen, allow 29 so users can pick day first, then clamp on year change
    if (!Number.isInteger(year) || year <= 0) return 29;
    return isLeapYear(year) ? 29 : 28;
  }
  if ([4, 6, 9, 11].includes(month)) return 30;
  return 31;
}

export function isValidCalendarDate(parts: DateParts): boolean {
  const d = Number(parts.day);
  const m = Number(parts.month);
  const y = Number(parts.year);
  if (!parts.day || !parts.month || !parts.year || parts.year.length !== 4) return false;
  if (!Number.isInteger(d) || !Number.isInteger(m) || !Number.isInteger(y)) return false;
  if (m < 1 || m > 12 || y < 1900 || y > 2100) return false;
  const maxDay = daysInCalendarMonth(y, m);
  return d >= 1 && d <= maxDay;
}

export function compareDateParts(a: DateParts, b: DateParts): number {
  const ay = Number(a.year || 0);
  const by = Number(b.year || 0);
  if (ay !== by) return ay - by;
  const am = Number(a.month || 0);
  const bm = Number(b.month || 0);
  if (am !== bm) return am - bm;
  return Number(a.day || 0) - Number(b.day || 0);
}

/**
 * Checks whether a complete DateParts value is strictly after today's Asia/Dhaka date.
 */
export function isFutureDhakaDate(parts: DateParts, now: Date = new Date()): boolean {
  if (!isValidCalendarDate(parts)) return false;
  const today = getDhakaToday(now).parts;
  return compareDateParts(parts, today) > 0;
}

export function formatDateOnlyIso(parts: DateParts): string {
  if (!isValidCalendarDate(parts)) return '';
  return `${parts.year.padStart(4, '0')}-${parts.month.padStart(2, '0')}-${parts.day.padStart(2, '0')}`;
}

export function validateAcademicYearInput(raw: string): boolean {
  const trimmed = (raw || '').trim();
  if (!/^\d{4}$/.test(trimmed)) return false;
  const y = Number(trimmed);
  return y >= 1990 && y <= 2099;
}
