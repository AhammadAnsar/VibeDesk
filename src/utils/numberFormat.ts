/**
 * Shared Bangla/Latin number parsing, formatting, and civil-date display utilities.
 * Keeps calculation contracts separate from locale formatting.
 */

export type CalcLang = 'bn' | 'en';

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

export function toBanglaDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function normalizeDigits(input: string): string {
  return input.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

export interface ParsedNumberInput {
  value: number | null;
  empty: boolean;
  error?: string;
}

/**
 * Parses Bangla or Latin numeric strings with optional commas/spaces/taka signs.
 * Explicitly distinguishes empty, zero, and invalid inputs.
 */
export function parseFlexibleNumber(
  raw: string,
  options?: { allowNegative?: boolean; integerOnly?: boolean }
): ParsedNumberInput {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { value: null, empty: true };
  }

  const normalized = normalizeDigits(trimmed).replace(/[,৳\s]/g, '');
  const pattern = options?.allowNegative
    ? /^[+-]?(\d+(\.\d+)?|\.\d+)$/
    : /^\+?(\d+(\.\d+)?|\.\d+)$/;

  if (!pattern.test(normalized)) {
    return { value: null, empty: false, error: 'invalid_number' };
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) {
    return { value: null, empty: false, error: 'invalid_number' };
  }

  if (options?.integerOnly && !Number.isInteger(parsed)) {
    return { value: null, empty: false, error: 'integer_required' };
  }

  return { value: parsed, empty: false };
}

export function formatLocalizedNumber(
  value: number,
  lang: CalcLang,
  options?: number | { minimumFractionDigits?: number; maximumFractionDigits?: number }
): string {
  if (!Number.isFinite(value)) return lang === 'bn' ? '০' : '0';
  const opts = typeof options === 'number' ? { maximumFractionDigits: options } : options;
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: opts?.minimumFractionDigits ?? 0,
    maximumFractionDigits: opts?.maximumFractionDigits ?? 2,
  }).format(value);
  return lang === 'bn' ? toBanglaDigits(formatted) : formatted;
}

export function formatTaka(
  amount: number,
  lang: CalcLang,
  decimals = 0
): string {
  const formatted = formatLocalizedNumber(amount, lang, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return lang === 'bn' ? `৳${formatted}` : `BDT ${formatted}`;
}

export const BN_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
] as const;

export const EN_MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const BN_WEEKDAYS = [
  'রবিবার',
  'সোমবার',
  'মঙ্গলবার',
  'বুধবার',
  'বৃহস্পতিবার',
  'শুক্রবার',
  'শনিবার',
] as const;

export const EN_WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

/**
 * Formats an ISO YYYY-MM-DD civil date in Bangla or English without timezone drift.
 */
export function formatIsoDateLocalized(iso: string, lang: CalcLang): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return iso;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (monthIdx < 0 || monthIdx > 11) return iso;

  if (lang === 'bn') {
    return `${toBanglaDigits(day)} ${BN_MONTHS[monthIdx]} ${toBanglaDigits(year)}`;
  }
  return `${day} ${EN_MONTHS_SHORT[monthIdx]} ${year}`;
}

/**
 * Returns today's local civil date as YYYY-MM-DD (avoids UTC shift near midnight).
 */
export function getLocalTodayIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Safely copies text to clipboard with a short timeout fallback so headless browsers never hang.
 */
export async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await Promise.race([
        navigator.clipboard.writeText(text),
        new Promise<void>((resolve) => setTimeout(resolve, 600)),
      ]);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}
