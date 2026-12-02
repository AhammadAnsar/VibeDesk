/**
 * Pure, deterministic engines for:
 * 1. Strict numeric token parsing (preventing silent invalid token drops)
 * 2. Bidirectional Bijoy (ANSI) ⇄ Unicode Bengali script converter
 * 3. Bangla & English Number-to-Words (Taka / Lakh / Crore)
 * 4. Calendar-accurate Age & Bangladesh Govt Job Age Eligibility Calculator
 * 5. Bangladesh Education Board SSC/HSC GPA (5.00 scale + 4th subject bonus) & University CGPA (4.00 scale)
 * 6. Bangladesh Land Area Converter (Shotok/Decimal, Katha, Bigha, Acre, Kani, Chotak, Sq Ft, Sq Meter)
 * 7. Bangladesh National Pay Scale 2015 (Grades 1–20) Salary & Allowance Calculator
 */

// ==========================================
// 1. STRICT NUMBER LIST PARSER
// ==========================================

export interface ParsedNumberListResult {
  validNumbers: number[];
  invalidTokens: string[];
  totalTokens: number;
}

export function parseNumberListStrict(raw: string): ParsedNumberListResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { validNumbers: [], invalidTokens: [], totalTokens: 0 };
  }

  // Split by comma, semicolon, or whitespace/newlines
  const tokens = trimmed
    .split(/[,;\s]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  const validNumbers: number[] = [];
  const invalidTokens: string[] = [];

  for (const token of tokens) {
    // Convert Bengali digits ০-৯ to ASCII 0-9 if user typed Bangla numbers
    const normalized = token.replace(/[০-৯]/g, (d) =>
      String('০১২৩৪৫৬৭৮৯'.indexOf(d))
    );
    if (/^[+-]?(\d+(\.\d+)?|\.\d+)([eE][+-]?\d+)?$/.test(normalized)) {
      const num = Number(normalized);
      if (Number.isFinite(num)) {
        validNumbers.push(num);
      } else {
        invalidTokens.push(token);
      }
    } else {
      invalidTokens.push(token);
    }
  }

  return {
    validNumbers,
    invalidTokens,
    totalTokens: tokens.length,
  };
}

// ==========================================
// 2. BIJOY (ANSI) ⇄ UNICODE BENGALI CONVERTER
// ==========================================

const UNICODE_TO_BIJOY_CONJUNCTS: Array<[string, string]> = [
  ['ক্ষ্ম', '¶¥'],
  ['ক্ষ', '¶'],
  ['জ্ঞ', 'Á'],
  ['ঞ্চ', 'Â'],
  ['ঞ্ছ', 'Ã'],
  ['ঞ্জ', 'Ä'],
  ['ঞ্ঝ', 'Å'],
  ['ত্ত', 'Ë'],
  ['ত্র', 'Î'],
  ['দ্ধ', '×'],
  ['দ্ব', 'Ø'],
  ['দ্ম', 'Ù'],
  ['ধ্র', 'à'],
  ['ন্তু', 'š‘'],
  ['ন্ত', 'š—'],
  ['ন্দ', '›`'],
  ['ন্ধ', 'Ü'],
  ['ন্ন', 'bœ'],
  ['ন্ব', 'š^'],
  ['ন্ম', 'b¥'],
  ['প্ল', 'cø'],
  ['প্ত', 'ß'],
  ['প্প', 'à'],
  ['প্র', 'cÖ'],
  ['ফ্র', 'dÖ'],
  ['ব্জ', 'â'],
  ['ব্দ', 'ã'],
  ['ব্ধ', 'ä'],
  ['ব্র', 'eÖ'],
  ['ভ্র', 'å'],
  ['ম্ন', 'gœ'],
  ['ম্প', '¤ú'],
  ['ম্ফ', '¤¢'],
  ['ম্ব', '¤^'],
  ['ম্ভব', '¤¢e'],
  ['ম্ভ', '¤¢'],
  ['ম্ম', '¤§'],
  ['ম্র', 'gÖ'],
  ['ল্ক', 'é'],
  ['ল্গ', 'ê'],
  ['ল্ট', 'ë'],
  ['ল্ড', 'ì'],
  ['ল্প', 'í'],
  ['ল্ম', 'î'],
  ['ল্ল', 'jø'],
  ['শ্চ', 'ð'],
  ['চ্ছ', '”Q'],
  ['চ্চ', '”P'],
  ['ছ্ব', 'Q^'],
  ['জ্জ্ব', '¾^'],
  ['জ্জ', '¾'],
  ['জ্ব', 'R^'],
  ['ঞ্চ', 'Â'],
  ['ট্ট', 'Æ'],
  ['ড্ড', 'È'],
  ['ণ্ট', '›U'],
  ['ণ্ঠ', 'Ú'],
  ['ণ্ড', 'Û'],
  ['ষ্ণ', 'ò'],
  ['ষ্ট', 'ó'],
  ['ষ্ঠ', 'ô'],
  ['স্ক', '¯‹'],
  ['স্ট', '÷'],
  ['স্ত', '¯—'],
  ['স্থ', '¯’'],
  ['স্ন', '¯œ'],
  ['স্প', '¯ú'],
  ['স্ফ', '¯¢'],
  ['স্ব', '¯^'],
  ['স্ম', '¯§'],
  ['স্র', '¯Ö'],
  ['হু', 'û'],
  ['হৃ', 'ü'],
  ['হ্র', 'nÖ'],
  ['হ্ম', 'ý'],
  ['হ্ল', 'þ'],
  ['ক্ট', '±'],
  ['ক্ত', '³'],
  ['ক্র', 'µ'],
  ['ক্ল', 'Kø'],
  ['ক্ষ', '¶'],
  ['ক্স', '·'],
  ['গু', '¸'],
  ['গ্ধ', '»'],
  ['গ্ন', 'Mœ'],
  ['গ্ম', 'M¥'],
  ['গ্র', 'MÖ'],
  ['গ্ল', 'Mø'],
  ['ঙ্ক', '¼'],
  ['ঙ্গ', '½'],
  ['রু', 'iæ'],
  ['রূ', 'iƒ'],
  ['শু', 'ï'],
  ['শ্রী', 'kÖx'],
  ['শ্র', 'kÖ'],
  ['শ্ল', 'kø'],
  ['শু', 'ï'],
];

const UNICODE_TO_BIJOY_CHARS: Record<string, string> = {
  'অ': 'A',
  'আ': 'Av',
  'ই': 'B',
  'ঈ': 'C',
  'উ': 'D',
  'ঊ': 'E',
  'ঋ': 'F',
  'এ': 'G',
  'ঐ': 'H',
  'ও': 'I',
  'ঔ': 'J',
  'ক': 'K',
  'খ': 'L',
  'গ': 'M',
  'ঘ': 'N',
  'ঙ': 'O',
  'চ': 'P',
  'ছ': 'Q',
  'জ': 'R',
  'ঝ': 'S',
  'ঞ': 'T',
  'ট': 'U',
  'ঠ': 'V',
  'ড': 'W',
  'ঢ': 'X',
  'ণ': 'Y',
  'ত': 'Z',
  'থ': '_',
  'দ': '`',
  'ধ': 'a',
  'ন': 'b',
  'প': 'c',
  'ফ': 'd',
  'ব': 'e',
  'ভ': 'f',
  'ম': 'g',
  'য': 'h',
  'র': 'i',
  'ল': 'j',
  'শ': 'k',
  'ষ': 'l',
  'স': 'm',
  'হ': 'n',
  'ড়': 'o',
  'ঢ়': 'p',
  'য়': 'q',
  'ৎ': 'r',
  'ং': 's',
  'ঃ': 't',
  'ঁ': 'u',
  'া': 'v',
  'ি': 'w',
  'ী': 'x',
  'ু': 'y',
  'ূ': '~',
  'ৃ': '…',
  'ে': '†',
  'ৈ': '‡',
  'ৗ': 'Š',
  '্': '&',
  '।': '|',
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

const isBengaliConsonant = (ch: string): boolean => {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  return (code >= 0x0995 && code <= 0x09b9) || code === 0x09dc || code === 0x09dd || code === 0x09df;
};

/**
 * Converts Unicode Bengali text into Bijoy ANSI encoding.
 */
export function convertUnicodeToBijoy(unicodeText: string): string {
  if (!unicodeText) return '';

  // Normalize NFC decomposed characters (ড়, ঢ়, য়)
  let s = unicodeText
    .replace(/\u09A1\u09BC/g, 'ড়')
    .replace(/\u09A2\u09BC/g, 'ঢ়')
    .replace(/\u09AF\u09BC/g, 'য়')
    // Split composite vowels ো (ে + া) and ৌ (ে + ৗ)
    .replace(/ো/g, 'ো')
    .replace(/ৌ/g, 'ৌ');

  // 1. Handle pre-base vowel signs (ি, ে, ৈ): move before consonant cluster
  const chars = Array.from(s);
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch === 'ি' || ch === 'ে' || ch === 'ৈ') {
      let j = i - 1;
      while (j >= 0) {
        if (isBengaliConsonant(chars[j])) {
          if (j >= 2 && chars[j - 1] === '্' && isBengaliConsonant(chars[j - 2])) {
            j -= 2;
          } else {
            break;
          }
        } else {
          break;
        }
      }
      if (j >= 0 && j < i) {
        const [kar] = chars.splice(i, 1);
        chars.splice(j, 0, kar);
      }
    }
  }
  s = chars.join('');

  // 2. Handle Reph (র্): move after consonant cluster + trailing kar
  s = s.replace(/র্([ক-হড়ঢ়য়](?:্[ক-হড়ঢ়য়])*[াীুূৃ]?)/g, '$1©');

  // 3. Handle ফলা (্য, ্র, ্ব)
  s = s.replace(/্য/g, '¨').replace(/্র/g, 'Ö').replace(/্ব/g, '^');

  // 4. Replace multi-character conjuncts
  for (const [uni, bijoy] of UNICODE_TO_BIJOY_CONJUNCTS) {
    s = s.split(uni).join(bijoy);
  }

  // 5. Replace individual characters
  let out = '';
  for (const ch of s) {
    out += UNICODE_TO_BIJOY_CHARS[ch] ?? ch;
  }

  return out;
}

/**
 * Converts Bijoy ANSI Bengali text into standard Unicode Bengali.
 */
export function convertBijoyToUnicode(bijoyText: string): string {
  if (!bijoyText) return '';

  let s = bijoyText;

  // Normalize common alternate Bijoy keystrokes
  s = s
    .replace(/Av/g, 'আ')
    .replace(/kÖx/g, 'শ্রী')
    .replace(/iæ/g, 'রু')
    .replace(/iƒ/g, 'রূ');

  // Reverse conjunct mappings (longest Bijoy sequence first)
  const sortedConjuncts = [...UNICODE_TO_BIJOY_CONJUNCTS].sort(
    (a, b) => b[1].length - a[1].length
  );
  for (const [uni, bijoy] of sortedConjuncts) {
    s = s.split(bijoy).join(uni);
  }

  // Reverse фala markers
  s = s.replace(/¨/g, '্য').replace(/Ö/g, '্র').replace(/\^/g, '্ব');

  // Reverse single character mappings
  const reverseCharMap: Record<string, string> = {};
  for (const [uni, bijoy] of Object.entries(UNICODE_TO_BIJOY_CHARS)) {
    if (bijoy.length === 1) {
      reverseCharMap[bijoy] = uni;
    }
  }

  let mapped = '';
  for (const ch of s) {
    mapped += reverseCharMap[ch] ?? ch;
  }

  // Restore Reph (©) before the preceding consonant cluster (and any pre-base kar)
  mapped = mapped.replace(/([িেৈ]?[ক-হড়ঢ়য়](?:্[ক-হড়ঢ়য়])*[াীুূৃ]?)©/g, 'র্$1');

  // Reorder pre-base vowel signs (ি, ে, ৈ) from before consonant cluster to after consonant cluster
  const arr = Array.from(mapped);
  for (let i = 0; i < arr.length; i++) {
    const ch = arr[i];
    if (ch === 'ি' || ch === 'ে' || ch === 'ৈ') {
      let j = i + 1;
      if (j < arr.length && isBengaliConsonant(arr[j])) {
        while (
          j + 2 < arr.length &&
          arr[j + 1] === '্' &&
          isBengaliConsonant(arr[j + 2])
        ) {
          j += 2;
        }
        // Also skip trailing ্য or ্র
        if (
          j + 2 < arr.length &&
          arr[j + 1] === '্' &&
          (arr[j + 2] === 'য' || arr[j + 2] === 'র' || arr[j + 2] === 'ব')
        ) {
          j += 2;
        }
        const [kar] = arr.splice(i, 1);
        arr.splice(j, 0, kar);
      }
    }
  }

  let result = arr.join('');
  // Combine ে + া = ো, ে + ৗ = ৌ, অ + া = আ
  result = result
    .replace(/ো/g, 'ো')
    .replace(/ৌ/g, 'ৌ')
    .replace(/অা/g, 'আ');

  return result;
}

// ==========================================
// 3. BANGLA & ENGLISH NUMBER TO WORDS (TAKA / LAKH-CRORE)
// ==========================================

const EN_ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const EN_TENS = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];

const BN_NUM_WORDS: string[] = [
  'শূন্য',
  'এক',
  'দুই',
  'তিন',
  'চার',
  'পাঁচ',
  'ছয়',
  'সাত',
  'আট',
  'নয়',
  'দশ',
  'এগারো',
  'বারো',
  'তেরো',
  'চৌদ্দ',
  'পনেরো',
  'ষোলো',
  'সতেরো',
  'আঠারো',
  'উনিশ',
  'বিশ',
  'একুশ',
  'বাইশ',
  'তেইশ',
  'চব্বিশ',
  'পঁচিশ',
  'ছাব্বিশ',
  'সাতাশ',
  'আটাশ',
  'ঊনত্রিশ',
  'ত্রিশ',
  'একত্রিশ',
  'বত্রিশ',
  'তেত্রিশ',
  'চৌত্রিশ',
  'পঁয়ত্রিশ',
  'ছত্রিশ',
  'সাঁইত্রিশ',
  'আটত্রিশ',
  'ঊনচল্লিশ',
  'চল্লিশ',
  'একচল্লিশ',
  'বিয়াল্লিশ',
  'তেতাল্লিশ',
  'চুয়াল্লিশ',
  'পঁয়তাল্লিশ',
  'ছেচল্লিশ',
  'সাতচল্লিশ',
  'আটচল্লিশ',
  'ঊনপঞ্চাশ',
  'পঞ্চাশ',
  'একান্ন',
  'বায়ান্ন',
  'তিপ্পান্ন',
  'চুয়ান্ন',
  'পঞ্চান্ন',
  'ছাপ্পান্ন',
  'সাতান্ন',
  'আটান্ন',
  'ঊনষাট',
  'ষাট',
  'একষট্টি',
  'বাষট্টি',
  'তেষট্টি',
  'চৌষট্টি',
  'পঁয়ষট্টি',
  'ছেষট্টি',
  'সাতষট্টি',
  'আটষট্টি',
  'ঊনসত্তর',
  'সত্তর',
  'একাত্তর',
  'বাহাত্তর',
  'তিয়াত্তর',
  'চুয়াত্তর',
  'পঁচাত্তর',
  'ছিয়াত্তর',
  'সাতাত্তর',
  'আটাত্তর',
  'ঊনআশি',
  'আশি',
  'একাশি',
  'বিরাশি',
  'তিরাশি',
  'চুরাশি',
  'পঁচাশি',
  'ছিয়াশি',
  'সাতাশি',
  'আটাশি',
  'ঊননব্বই',
  'নব্বই',
  'একানব্বই',
  'বিরানব্বই',
  'তিরানব্বই',
  'চুরানব্বই',
  'পঁচানব্বই',
  'ছিয়ানব্বই',
  'সাতানব্বই',
  'আটানব্বই',
  'নিরানব্বই',
];

function twoDigitsEn(n: number): string {
  if (n < 20) return EN_ONES[n];
  const ten = Math.floor(n / 10);
  const rem = n % 10;
  return `${EN_TENS[ten]}${rem ? `-${EN_ONES[rem]}` : ''}`;
}

function intToSouthAsianEn(n: number): string {
  if (n === 0) return 'Zero';
  const parts: string[] = [];
  let rem = Math.floor(Math.abs(n));

  const crore = Math.floor(rem / 10000000);
  rem %= 10000000;
  const lakh = Math.floor(rem / 100000);
  rem %= 100000;
  const thousand = Math.floor(rem / 1000);
  rem %= 1000;
  const hundred = Math.floor(rem / 100);
  const lastTwo = rem % 100;

  if (crore > 0) parts.push(`${intToSouthAsianEn(crore)} Crore`);
  if (lakh > 0) parts.push(`${twoDigitsEn(lakh)} Lakh`);
  if (thousand > 0) parts.push(`${twoDigitsEn(thousand)} Thousand`);
  if (hundred > 0) parts.push(`${EN_ONES[hundred]} Hundred`);
  if (lastTwo > 0) parts.push(twoDigitsEn(lastTwo));

  return parts.join(' ');
}

function intToBanglaWords(n: number): string {
  if (n === 0) return BN_NUM_WORDS[0];
  const parts: string[] = [];
  let rem = Math.floor(Math.abs(n));

  const crore = Math.floor(rem / 10000000);
  rem %= 10000000;
  const lakh = Math.floor(rem / 100000);
  rem %= 100000;
  const thousand = Math.floor(rem / 1000);
  rem %= 1000;
  const hundred = Math.floor(rem / 100);
  const lastTwo = rem % 100;

  if (crore > 0) parts.push(`${intToBanglaWords(crore)} কোটি`);
  if (lakh > 0) parts.push(`${BN_NUM_WORDS[lakh]} লক্ষ`);
  if (thousand > 0) parts.push(`${BN_NUM_WORDS[thousand]} হাজার`);
  if (hundred > 0) parts.push(`${BN_NUM_WORDS[hundred]} শত`);
  if (lastTwo > 0) parts.push(BN_NUM_WORDS[lastTwo]);

  return parts.join(' ');
}

export function numberToWordsEn(amount: number, asCurrencyTaka = true): string {
  if (!Number.isFinite(amount)) return '';
  const sign = amount < 0 ? 'Minus ' : '';
  const abs = Math.abs(amount);
  const whole = Math.floor(abs);
  const paisa = Math.round((abs - whole) * 100);

  const wholeWords = intToSouthAsianEn(whole);
  if (!asCurrencyTaka) {
    return `${sign}${wholeWords}${paisa > 0 ? ` Point ${twoDigitsEn(paisa)}` : ''}`;
  }
  return `${sign}${wholeWords} Taka${paisa > 0 ? ` and ${twoDigitsEn(paisa)} Paisa` : ''} Only`;
}

export function numberToWordsBn(amount: number, asCurrencyTaka = true): string {
  if (!Number.isFinite(amount)) return '';
  const sign = amount < 0 ? 'ঋণাত্মক ' : '';
  const abs = Math.abs(amount);
  const whole = Math.floor(abs);
  const paisa = Math.round((abs - whole) * 100);

  const wholeWords = intToBanglaWords(whole);
  if (!asCurrencyTaka) {
    return `${sign}${wholeWords}${paisa > 0 ? ` দশমিক ${BN_NUM_WORDS[paisa]}` : ''}`;
  }
  return `${sign}${wholeWords} টাকা${paisa > 0 ? ` ${BN_NUM_WORDS[paisa]} পয়সা` : ''} মাত্র`;
}

export function toBanglaDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

// ==========================================
// 4. CALENDAR AGE & BD GOVT JOB AGE ELIGIBILITY CALCULATOR
// ==========================================

export interface CalendarAgeResult {
  valid: boolean;
  error?: string;
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  totalWeeks: number;
  totalDays: number;
  dayOfWeekBorn: string;
  nextBirthdayDays: number;
  nextBirthdayDateIso: string;
  jobEligibility: {
    maxAgeLimitYears: number;
    isEligible: boolean;
    remainingText: string;
    remainingYears: number;
    remainingMonths: number;
    remainingDays: number;
    policyNote: string;
  };
}

function getDaysInUtcMonth(year: number, monthZeroIndexed: number): number {
  return new Date(Date.UTC(year, monthZeroIndexed + 1, 0)).getUTCDate();
}

function parseIsoToUtcComponents(iso: string): { y: number; m: number; d: number; utcMs: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = Number(match[3]);
  if (m < 0 || m > 11 || d < 1 || d > getDaysInUtcMonth(y, m)) return null;
  return { y, m, d, utcMs: Date.UTC(y, m, d) };
}

function calculateCompletedYMD(
  from: { y: number; m: number; d: number },
  to: { y: number; m: number; d: number }
): { years: number; months: number; days: number } {
  let years = to.y - from.y;
  let months = to.m - from.m;
  let days = to.d - from.d;

  if (days < 0) {
    months -= 1;
    // Borrow days from the month immediately preceding `to`
    const prevMonth = to.m === 0 ? 11 : to.m - 1;
    const prevMonthYear = to.m === 0 ? to.y - 1 : to.y;
    const daysInPrevMonth = getDaysInUtcMonth(prevMonthYear, prevMonth);
    // Clamp birth day to the max days of that previous month if birth day was e.g. 31st or Feb 29
    const effectiveFromDay = Math.min(from.d, daysInPrevMonth);
    days = to.d + (daysInPrevMonth - effectiveFromDay);
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return { years, months, days };
}

export function calculateExactCalendarAge(
  birthDateIso: string,
  referenceDateIso: string,
  maxAgeLimitYears = 32
): CalendarAgeResult {
  const dob = parseIsoToUtcComponents(birthDateIso);
  const ref = parseIsoToUtcComponents(referenceDateIso);

  const emptyEligibility = {
    maxAgeLimitYears,
    isEligible: false,
    remainingText: '',
    remainingYears: 0,
    remainingMonths: 0,
    remainingDays: 0,
    policyNote:
      'Bangladesh Government Job Entry Age Limit Ordinance (Nov 2024): Standard maximum age is 32 years (effective 18 Nov 2024).',
  };

  if (!dob || !ref) {
    return {
      valid: false,
      error: 'Please enter valid calendar dates in YYYY-MM-DD format.',
      years: 0,
      months: 0,
      days: 0,
      totalMonths: 0,
      totalWeeks: 0,
      totalDays: 0,
      dayOfWeekBorn: '',
      nextBirthdayDays: 0,
      nextBirthdayDateIso: '',
      jobEligibility: emptyEligibility,
    };
  }

  if (dob.utcMs > ref.utcMs) {
    return {
      valid: false,
      error: 'Date of Birth cannot be later than the Target / Circular Cutoff Date.',
      years: 0,
      months: 0,
      days: 0,
      totalMonths: 0,
      totalWeeks: 0,
      totalDays: 0,
      dayOfWeekBorn: '',
      nextBirthdayDays: 0,
      nextBirthdayDateIso: '',
      jobEligibility: emptyEligibility,
    };
  }

  const { years, months, days } = calculateCompletedYMD(dob, ref);
  const msPerDay = 1000 * 60 * 60 * 24;
  const totalDays = Math.round((ref.utcMs - dob.utcMs) / msPerDay);
  const totalWeeks = Number((totalDays / 7).toFixed(1));
  const totalMonths = years * 12 + months;

  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayOfWeekBorn = weekdays[new Date(dob.utcMs).getUTCDay()];

  // Next birthday relative to referenceDateIso
  let nextBdayYear = ref.y;
  let nextBdayDay = Math.min(dob.d, getDaysInUtcMonth(nextBdayYear, dob.m));
  let nextBdayMs = Date.UTC(nextBdayYear, dob.m, nextBdayDay);
  if (nextBdayMs <= ref.utcMs) {
    nextBdayYear += 1;
    nextBdayDay = Math.min(dob.d, getDaysInUtcMonth(nextBdayYear, dob.m));
    nextBdayMs = Date.UTC(nextBdayYear, dob.m, nextBdayDay);
  }
  const nextBirthdayDays = Math.round((nextBdayMs - ref.utcMs) / msPerDay);
  const nextBirthdayDateIso = `${nextBdayYear}-${String(dob.m + 1).padStart(2, '0')}-${String(
    nextBdayDay
  ).padStart(2, '0')}`;

  // Eligibility against maxAgeLimitYears (minimum 18 years, maximum maxAgeLimitYears.0.0)
  // An applicant is within maxAgeLimitYears if years < maxAgeLimitYears OR (years === maxAgeLimitYears && months === 0 && days === 0)
  const isAtLeast18 = years >= 18;
  const isWithinMax =
    years < maxAgeLimitYears || (years === maxAgeLimitYears && months === 0 && days === 0);
  const isEligible = isAtLeast18 && isWithinMax;

  // Compute exact cutoff date when applicant reaches maxAgeLimitYears
  const cutoffYear = dob.y + maxAgeLimitYears;
  const cutoffDay = Math.min(dob.d, getDaysInUtcMonth(cutoffYear, dob.m));
  const cutoffComp = { y: cutoffYear, m: dob.m, d: cutoffDay };

  let remainingYears = 0;
  let remainingMonths = 0;
  let remainingDays = 0;
  let remainingText = '';

  if (!isAtLeast18) {
    remainingText = `Applicant is under 18 years old (${years}y ${months}m ${days}d).`;
  } else if (isWithinMax) {
    const rem = calculateCompletedYMD(ref, cutoffComp);
    remainingYears = rem.years;
    remainingMonths = rem.months;
    remainingDays = rem.days;
    remainingText = `Eligible — ${rem.years}y ${rem.months}m ${rem.days}d remaining before ${maxAgeLimitYears}-year limit.`;
  } else {
    const over = calculateCompletedYMD(cutoffComp, ref);
    remainingYears = over.years;
    remainingMonths = over.months;
    remainingDays = over.days;
    remainingText = `Exceeds ${maxAgeLimitYears}-year limit by ${over.years}y ${over.months}m ${over.days}d.`;
  }

  return {
    valid: true,
    years,
    months,
    days,
    totalMonths,
    totalWeeks,
    totalDays,
    dayOfWeekBorn,
    nextBirthdayDays,
    nextBirthdayDateIso,
    jobEligibility: {
      maxAgeLimitYears,
      isEligible,
      remainingText,
      remainingYears,
      remainingMonths,
      remainingDays,
      policyNote:
        'Bangladesh Government Public Service Entry Age Ordinance (18 Nov 2024): Maximum entry age is 32 years across BCS & all govt jobs.',
    },
  };
}

// ==========================================
// 5. BANGLADESH SSC / HSC GPA (5.00) & UNIVERSITY CGPA (4.00)
// ==========================================

export type BdBoardLetterGrade = 'A+' | 'A' | 'A-' | 'B' | 'C' | 'D' | 'F';

export const BD_BOARD_GRADE_POINTS: Record<BdBoardLetterGrade, number> = {
  'A+': 5.0,
  A: 4.0,
  'A-': 3.5,
  B: 3.0,
  C: 2.0,
  D: 1.0,
  F: 0.0,
};

export function scoreToBdBoardGrade(marksOutOf100: number): {
  letter: BdBoardLetterGrade;
  point: number;
} {
  const m = Math.round(marksOutOf100);
  if (m >= 80) return { letter: 'A+', point: 5.0 };
  if (m >= 70) return { letter: 'A', point: 4.0 };
  if (m >= 60) return { letter: 'A-', point: 3.5 };
  if (m >= 50) return { letter: 'B', point: 3.0 };
  if (m >= 40) return { letter: 'C', point: 2.0 };
  if (m >= 33) return { letter: 'D', point: 1.0 };
  return { letter: 'F', point: 0.0 };
}

export function gpaToBdBoardLetter(gpa: number, hasFailedCompulsory: boolean): BdBoardLetterGrade {
  if (hasFailedCompulsory || gpa < 1.0) return 'F';
  if (gpa >= 5.0) return 'A+';
  if (gpa >= 4.0) return 'A';
  if (gpa >= 3.5) return 'A-';
  if (gpa >= 3.0) return 'B';
  if (gpa >= 2.0) return 'C';
  return 'D';
}

export interface BdBoardSubjectInput {
  id: string;
  name: string;
  grade: BdBoardLetterGrade;
  isOptional4th?: boolean;
}

export interface BdBoardGpaResult {
  compulsoryCount: number;
  hasFailedCompulsory: boolean;
  failedSubjects: string[];
  compulsoryPointsTotal: number;
  optionalRawPoint: number;
  optionalBonusAdded: number;
  gpaWithoutOptional: number;
  gpaWithOptional: number;
  overallGrade: BdBoardLetterGrade;
  policySummary: string;
}

export function calculateBdBoardGpa(subjects: BdBoardSubjectInput[]): BdBoardGpaResult {
  const compulsory = subjects.filter((s) => !s.isOptional4th);
  const optional = subjects.find((s) => s.isOptional4th);

  if (compulsory.length === 0) {
    return {
      compulsoryCount: 0,
      hasFailedCompulsory: false,
      failedSubjects: [],
      compulsoryPointsTotal: 0,
      optionalRawPoint: 0,
      optionalBonusAdded: 0,
      gpaWithoutOptional: 0,
      gpaWithOptional: 0,
      overallGrade: 'F',
      policySummary: 'Add at least one compulsory subject.',
    };
  }

  const failedSubjects = compulsory
    .filter((s) => s.grade === 'F' || BD_BOARD_GRADE_POINTS[s.grade] === 0)
    .map((s) => s.name || 'Compulsory Subject');

  const hasFailedCompulsory = failedSubjects.length > 0;
  const compulsoryPointsTotal = compulsory.reduce(
    (acc, s) => acc + BD_BOARD_GRADE_POINTS[s.grade],
    0
  );

  const optionalRawPoint = optional ? BD_BOARD_GRADE_POINTS[optional.grade] : 0;
  // Official Bangladesh Education Board 4th Subject Bonus rule:
  // Points above 2.00 are added as bonus (e.g. A+ 5.00 -> +3.00 bonus; A 4.00 -> +2.00; C 2.00 or lower -> 0)
  const optionalBonusAdded = Math.max(0, Number((optionalRawPoint - 2.0).toFixed(2)));

  if (hasFailedCompulsory) {
    return {
      compulsoryCount: compulsory.length,
      hasFailedCompulsory: true,
      failedSubjects,
      compulsoryPointsTotal: Number(compulsoryPointsTotal.toFixed(2)),
      optionalRawPoint,
      optionalBonusAdded,
      gpaWithoutOptional: 0,
      gpaWithOptional: 0,
      overallGrade: 'F',
      policySummary: `Result is F (0.00) because ${failedSubjects.join(', ')} received an F grade.`,
    };
  }

  const rawWithout = compulsoryPointsTotal / compulsory.length;
  const rawWith = Math.min(5.0, (compulsoryPointsTotal + optionalBonusAdded) / compulsory.length);

  const gpaWithoutOptional = Number(rawWithout.toFixed(2));
  const gpaWithOptional = Number(rawWith.toFixed(2));
  const overallGrade = gpaToBdBoardLetter(gpaWithOptional, false);

  return {
    compulsoryCount: compulsory.length,
    hasFailedCompulsory: false,
    failedSubjects: [],
    compulsoryPointsTotal: Number(compulsoryPointsTotal.toFixed(2)),
    optionalRawPoint,
    optionalBonusAdded,
    gpaWithoutOptional,
    gpaWithOptional,
    overallGrade,
    policySummary: `Official Bangladesh Education Board 5.00 scale: 4th subject contributes points above 2.00 (+${optionalBonusAdded.toFixed(
      2
    )}) divided across ${compulsory.length} compulsory subjects (capped at 5.00).`,
  };
}

export interface UniversityCourseInput {
  id: string;
  name: string;
  credits: number;
  gradePoint: number; // 0.00 to 4.00
}

export interface UniversityCgpaResult {
  semesterCredits: number;
  semesterQualityPoints: number;
  semesterGpa: number;
  totalCumulativeCredits: number;
  cumulativeCgpa: number;
}

export const UNIVERSITY_4_SCALE_GRADES: Array<{ label: string; point: number; marksRange: string }> = [
  { label: 'A+ (80% and above)', point: 4.0, marksRange: '80–100%' },
  { label: 'A (75% to <80%)', point: 3.75, marksRange: '75–79%' },
  { label: 'A- (70% to <75%)', point: 3.5, marksRange: '70–74%' },
  { label: 'B+ (65% to <70%)', point: 3.25, marksRange: '65–69%' },
  { label: 'B (60% to <65%)', point: 3.0, marksRange: '60–64%' },
  { label: 'B- (55% to <60%)', point: 2.75, marksRange: '55–59%' },
  { label: 'C+ (50% to <55%)', point: 2.5, marksRange: '50–54%' },
  { label: 'C (45% to <50%)', point: 2.25, marksRange: '45–49%' },
  { label: 'D (40% to <45%)', point: 2.0, marksRange: '40–44%' },
  { label: 'F (Below 40%)', point: 0.0, marksRange: '<40%' },
];

export function calculateUniversityCgpa(
  courses: UniversityCourseInput[],
  previousCompletedCredits = 0,
  previousCgpa = 0
): UniversityCgpaResult {
  let semesterCredits = 0;
  let semesterQualityPoints = 0;

  for (const c of courses) {
    const cr = Math.max(0, Number(c.credits) || 0);
    const gp = Math.min(4.0, Math.max(0, Number(c.gradePoint) || 0));
    semesterCredits += cr;
    semesterQualityPoints += cr * gp;
  }

  const semesterGpa =
    semesterCredits > 0 ? Number((semesterQualityPoints / semesterCredits).toFixed(2)) : 0;

  const prevCr = Math.max(0, Number(previousCompletedCredits) || 0);
  const prevGp = Math.min(4.0, Math.max(0, Number(previousCgpa) || 0));
  const totalCumulativeCredits = Number((prevCr + semesterCredits).toFixed(2));
  const totalQualityPoints = prevCr * prevGp + semesterQualityPoints;

  const cumulativeCgpa =
    totalCumulativeCredits > 0
      ? Number((totalQualityPoints / totalCumulativeCredits).toFixed(2))
      : 0;

  return {
    semesterCredits: Number(semesterCredits.toFixed(2)),
    semesterQualityPoints: Number(semesterQualityPoints.toFixed(2)),
    semesterGpa,
    totalCumulativeCredits,
    cumulativeCgpa,
  };
}

// ==========================================
// 6. BANGLADESH LAND AREA CONVERTER & PLOT CALCULATOR
// ==========================================

export type BdLandUnitId =
  | 'decimal' // শতক / শতাংশ (435.6 sq ft)
  | 'katha' // কাঠা (720 sq ft standard)
  | 'bigha' // বিঘা (14,400 sq ft = 20 Katha)
  | 'acre' // একর (43,560 sq ft = 100 Decimal)
  | 'kani' // কানি (52,272 sq ft = 120 Decimal standard)
  | 'chotak' // ছটাক (45 sq ft = 1/16 Katha)
  | 'sqft' // বর্গফুট
  | 'sqm'; // বর্গমিটার

export interface BdLandConversionResult {
  totalSqFt: number;
  totalSqMeters: number;
  decimal: number; // শতক / শতাংশ
  katha: number; // কাঠা
  bigha: number; // বিঘা
  acre: number; // একর
  kani: number; // কানি
  chotak: number; // ছটাক
  kathaSqFtAssumption: number;
}

export function convertBdLandArea(
  value: number,
  fromUnit: BdLandUnitId,
  kathaSqFtStandard = 720
): BdLandConversionResult {
  const val = Math.max(0, Number(value) || 0);
  const kathaSqFt = kathaSqFtStandard > 0 ? kathaSqFtStandard : 720;
  const bighaSqFt = kathaSqFt * 20;

  const unitToSqFt: Record<BdLandUnitId, number> = {
    decimal: 435.6,
    katha: kathaSqFt,
    bigha: bighaSqFt,
    acre: 43560,
    kani: 120 * 435.6, // 52,272 sq ft standard 120-decimal kani
    chotak: kathaSqFt / 16,
    sqft: 1,
    sqm: 10.7639104,
  };

  const totalSqFt = val * (unitToSqFt[fromUnit] ?? 1);
  const round4 = (n: number) => Number(n.toFixed(4));

  return {
    totalSqFt: round4(totalSqFt),
    totalSqMeters: round4(totalSqFt / 10.7639104),
    decimal: round4(totalSqFt / 435.6),
    katha: round4(totalSqFt / kathaSqFt),
    bigha: round4(totalSqFt / bighaSqFt),
    acre: round4(totalSqFt / 43560),
    kani: round4(totalSqFt / (120 * 435.6)),
    chotak: round4(totalSqFt / (kathaSqFt / 16)),
    kathaSqFtAssumption: kathaSqFt,
  };
}

export function calculatePlotLandArea(
  northFeet: number,
  southFeet: number,
  eastFeet: number,
  westFeet: number,
  kathaSqFtStandard = 720
): BdLandConversionResult & { avgLengthFeet: number; avgWidthFeet: number } {
  const avgLengthFeet = (Math.max(0, northFeet) + Math.max(0, southFeet)) / 2;
  const avgWidthFeet = (Math.max(0, eastFeet) + Math.max(0, westFeet)) / 2;
  const areaSqFt = avgLengthFeet * avgWidthFeet;
  const converted = convertBdLandArea(areaSqFt, 'sqft', kathaSqFtStandard);
  return {
    ...converted,
    avgLengthFeet: Number(avgLengthFeet.toFixed(2)),
    avgWidthFeet: Number(avgWidthFeet.toFixed(2)),
  };
}

// ==========================================
// 7. BANGLADESH NATIONAL PAY SCALE 2015 SALARY CALCULATOR
// ==========================================

export type BdLocationTier = 'dhaka_metro' | 'city_corp' | 'district_upazila';

export interface BdPayGradeDefinition {
  grade: number;
  title: string;
  initialBasic: number;
  maxBasic: number;
  maxSteps: number;
}

export const BD_PAY_SCALE_2015_GRADES: BdPayGradeDefinition[] = [
  { grade: 1, title: 'Grade 1 (Secretary / Senior Directing Official)', initialBasic: 78000, maxBasic: 78000, maxSteps: 1 },
  { grade: 2, title: 'Grade 2 (Additional Secretary / Equivalent)', initialBasic: 66000, maxBasic: 76490, maxSteps: 5 },
  { grade: 3, title: 'Grade 3 (Joint Secretary / Professor)', initialBasic: 56500, maxBasic: 74400, maxSteps: 7 },
  { grade: 4, title: 'Grade 4 (Deputy Secretary / Equivalent)', initialBasic: 50000, maxBasic: 71200, maxSteps: 9 },
  { grade: 5, title: 'Grade 5 (Senior Scale / Associate Professor)', initialBasic: 43000, maxBasic: 69850, maxSteps: 11 },
  { grade: 6, title: 'Grade 6 (Senior Assistant Secretary / Assistant Prof)', initialBasic: 35500, maxBasic: 67010, maxSteps: 14 },
  { grade: 7, title: 'Grade 7 (Mid-Level Technical / Administrative)', initialBasic: 29000, maxBasic: 63410, maxSteps: 17 },
  { grade: 8, title: 'Grade 8 (Class-I Senior Non-Cadre)', initialBasic: 23000, maxBasic: 55470, maxSteps: 19 },
  { grade: 9, title: 'Grade 9 (BCS Cadre / First Class Entry Officer)', initialBasic: 22000, maxBasic: 53060, maxSteps: 19 },
  { grade: 10, title: 'Grade 10 (Second Class / Sub-Assistant Engineer)', initialBasic: 16000, maxBasic: 38640, maxSteps: 19 },
  { grade: 11, title: 'Grade 11 (Junior Officer / Head Teacher)', initialBasic: 12500, maxBasic: 30230, maxSteps: 19 },
  { grade: 12, title: 'Grade 12 (Senior Supervisory / Technical)', initialBasic: 11300, maxBasic: 27300, maxSteps: 19 },
  { grade: 13, title: 'Grade 13 (Primary Assistant Teacher / Computer Operator)', initialBasic: 11000, maxBasic: 26590, maxSteps: 19 },
  { grade: 14, title: 'Grade 14 (Upper Division Assistant / Draftsman)', initialBasic: 10200, maxBasic: 24680, maxSteps: 19 },
  { grade: 15, title: 'Grade 15 (Technician / Field Supervisor)', initialBasic: 9700, maxBasic: 23490, maxSteps: 19 },
  { grade: 16, title: 'Grade 16 (Office Assistant cum Computer Typist)', initialBasic: 9300, maxBasic: 22490, maxSteps: 19 },
  { grade: 17, title: 'Grade 17 (Record Keeper / Junior Technician)', initialBasic: 9000, maxBasic: 21800, maxSteps: 19 },
  { grade: 18, title: 'Grade 18 (Despatch Rider / Skilled Support)', initialBasic: 8800, maxBasic: 21310, maxSteps: 19 },
  { grade: 19, title: 'Grade 19 (Laboratory Bearer / Security Support)', initialBasic: 8500, maxBasic: 20570, maxSteps: 19 },
  { grade: 20, title: 'Grade 20 (Office Sahayak / Support Staff Entry)', initialBasic: 8250, maxBasic: 20010, maxSteps: 19 },
];

/**
 * Computes official 2015 National Pay Scale step basic pay.
 * Per Finance Division circular: annual increment is 5% of current basic rounded up to nearest 10 BDT.
 */
export function getBdPayScaleBasicAtStep(gradeNumber: number, stepIndexZeroBased: number): number {
  const def =
    BD_PAY_SCALE_2015_GRADES.find((g) => g.grade === gradeNumber) ??
    BD_PAY_SCALE_2015_GRADES[8]; // Default Grade 9

  if (def.grade === 1 || stepIndexZeroBased <= 0) {
    return def.initialBasic;
  }

  let current = def.initialBasic;
  const steps = Math.min(stepIndexZeroBased, def.maxSteps - 1);
  for (let i = 0; i < steps; i++) {
    const rawNext = current * 1.05;
    // Official pay scale rounds increment steps to the next 10 Taka boundary
    current = Math.ceil(rawNext / 10) * 10;
    if (current > def.maxBasic) {
      current = def.maxBasic;
      break;
    }
  }
  return current;
}

/**
 * Computes House Rent Allowance per National Pay Scale 2015 Gazette Table.
 */
export function calculateBdHouseRent(basicPay: number, location: BdLocationTier): {
  amount: number;
  ratePercent: number;
  minimumFloor: number;
} {
  if (location === 'dhaka_metro') {
    if (basicPay <= 9700) {
      return { ratePercent: 65, minimumFloor: 5600, amount: Math.max(5600, Math.round(basicPay * 0.65)) };
    }
    if (basicPay <= 16000) {
      return { ratePercent: 60, minimumFloor: 6400, amount: Math.max(6400, Math.round(basicPay * 0.6)) };
    }
    if (basicPay <= 35500) {
      return { ratePercent: 55, minimumFloor: 9600, amount: Math.max(9600, Math.round(basicPay * 0.55)) };
    }
    return { ratePercent: 50, minimumFloor: 19500, amount: Math.max(19500, Math.round(basicPay * 0.5)) };
  }

  if (location === 'city_corp') {
    if (basicPay <= 9700) {
      return { ratePercent: 55, minimumFloor: 5000, amount: Math.max(5000, Math.round(basicPay * 0.55)) };
    }
    if (basicPay <= 16000) {
      return { ratePercent: 50, minimumFloor: 5400, amount: Math.max(5400, Math.round(basicPay * 0.5)) };
    }
    if (basicPay <= 35500) {
      return { ratePercent: 45, minimumFloor: 8000, amount: Math.max(8000, Math.round(basicPay * 0.45)) };
    }
    return { ratePercent: 40, minimumFloor: 16000, amount: Math.max(16000, Math.round(basicPay * 0.4)) };
  }

  // District & Upazila
  if (basicPay <= 9700) {
    return { ratePercent: 50, minimumFloor: 4500, amount: Math.max(4500, Math.round(basicPay * 0.5)) };
  }
  if (basicPay <= 16000) {
    return { ratePercent: 45, minimumFloor: 4800, amount: Math.max(4800, Math.round(basicPay * 0.45)) };
  }
  if (basicPay <= 35500) {
    return { ratePercent: 40, minimumFloor: 7000, amount: Math.max(7000, Math.round(basicPay * 0.4)) };
  }
  return { ratePercent: 35, minimumFloor: 13800, amount: Math.max(13800, Math.round(basicPay * 0.35)) };
}

export interface BdSalaryCalculationResult {
  grade: number;
  gradeTitle: string;
  stepNumber: number;
  basicPay: number;
  nextStepBasicPay: number;
  houseRentAllowance: number;
  houseRentRatePercent: number;
  medicalAllowance: number;
  educationAllowance: number;
  tiffinAllowance: number;
  specialIncentive2023: number;
  grossMonthlySalary: number;
  festivalBonusEach: number;
  baishakhiAllowance: number;
}

export function calculateBdGovtSalary(options: {
  grade: number;
  stepNumber: number; // 1-indexed (1 = initial basic)
  location: BdLocationTier;
  childrenCount: 0 | 1 | 2;
  include2023SpecialIncentive?: boolean;
}): BdSalaryCalculationResult {
  const def =
    BD_PAY_SCALE_2015_GRADES.find((g) => g.grade === options.grade) ??
    BD_PAY_SCALE_2015_GRADES[8];

  const stepIdx = Math.max(0, (options.stepNumber || 1) - 1);
  const basicPay = getBdPayScaleBasicAtStep(def.grade, stepIdx);
  const nextStepBasicPay = getBdPayScaleBasicAtStep(def.grade, stepIdx + 1);

  const hr = calculateBdHouseRent(basicPay, options.location);
  const medicalAllowance = 1500;
  const educationAllowance = options.childrenCount === 1 ? 500 : options.childrenCount >= 2 ? 1000 : 0;
  // Tiffin allowance applies to Grades 11–20 (BDT 200/month)
  const tiffinAllowance = def.grade >= 11 ? 200 : 0;
  // July 2023 Finance Division 5% Special Incentive (minimum BDT 1,000)
  const specialIncentive2023 =
    options.include2023SpecialIncentive !== false
      ? Math.max(1000, Math.round(basicPay * 0.05))
      : 0;

  const grossMonthlySalary =
    basicPay +
    hr.amount +
    medicalAllowance +
    educationAllowance +
    tiffinAllowance +
    specialIncentive2023;

  return {
    grade: def.grade,
    gradeTitle: def.title,
    stepNumber: stepIdx + 1,
    basicPay,
    nextStepBasicPay,
    houseRentAllowance: hr.amount,
    houseRentRatePercent: hr.ratePercent,
    medicalAllowance,
    educationAllowance,
    tiffinAllowance,
    specialIncentive2023,
    grossMonthlySalary,
    festivalBonusEach: basicPay, // 100% of Basic Pay twice a year
    baishakhiAllowance: Math.round(basicPay * 0.2), // 20% of Basic Pay
  };
}
