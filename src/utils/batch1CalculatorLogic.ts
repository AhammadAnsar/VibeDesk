/**
 * Pure deterministic calculation engines for Batch 1 Calculator Extensions:
 * 1. Bangladesh Khatian Fractional Shares (আনা-গন্ডা-কড়া-ক্রান্তি-তিল & অযুতাংশ <-> শতাংশ)
 * 2. National University (NU) Year-Wise CGPA (Honours / Degree Pass / Masters)
 * 3. Salary Arrears (বকেয়া বেতন — month-by-month eligible vs actual paid)
 * 4. Time Interval & Duration Calculator (সময় ক্যালকুলেটর) + BD Fri-Sat Working Days
 * 5. Scientific Expression Evaluator (DEG/RAD, trig, log, ln, sqrt, power, factorial)
 * 6. Binary Arithmetic & Base Converter (বাইনারি যোগ/বিয়োগ/গুণ/ভাগ + Dec/Bin/Oct/Hex)
 * 7. Flat vs Reducing-Balance Loan Comparison
 */

import { normalizeDigits } from './numberFormat';

// ==========================================
// 1. KHATIAN FRACTIONAL SHARES (আনা-গন্ডা-কড়া-ক্রান্তি-তিল & অযুতাংশ)
// ==========================================

export const TIL_PER_FULL_SHARE = 76800; // 16 ana * 20 gonda * 4 kora * 3 kranti * 20 til
export const OJUTANGSHO_PER_FULL_SHARE = 10000;

export interface AnaGondaInput {
  ana: number;
  gonda: number;
  kora: number;
  kranti: number;
  til: number;
}

export interface KhatianShareResult {
  valid: boolean;
  error?: string;
  totalTil: number;
  shareFraction: number; // 0..1 (or >1 if exceeded)
  sharePercent: number;
  ojutangsho: number; // out of 10,000
  normalizedAnaGonda: AnaGondaInput;
  exceedsFullShare: boolean;
  allocatedDecimal: number; // শতাংশ / শতক
  allocatedKatha: number;
  allocatedSqFt: number;
}

export function decomposeFractionToAnaGonda(shareFraction: number): AnaGondaInput {
  const safe = Math.max(0, shareFraction);
  let remainingTil = Math.round(safe * TIL_PER_FULL_SHARE);

  const ana = Math.floor(remainingTil / 4800);
  remainingTil %= 4800;

  const gonda = Math.floor(remainingTil / 240);
  remainingTil %= 240;

  const kora = Math.floor(remainingTil / 60);
  remainingTil %= 60;

  const kranti = Math.floor(remainingTil / 20);
  const til = remainingTil % 20;

  return { ana, gonda, kora, kranti, til };
}

export function calculateKhatianShareFromAnaGonda(
  input: AnaGondaInput,
  totalPlotDecimal: number,
  kathaSqFtStandard = 720
): KhatianShareResult {
  const values = [input.ana, input.gonda, input.kora, input.kranti, input.til];
  if (values.some((v) => !Number.isFinite(v) || v < 0) || !Number.isFinite(totalPlotDecimal) || totalPlotDecimal < 0) {
    return {
      valid: false,
      error: 'negative_or_invalid',
      totalTil: 0,
      shareFraction: 0,
      sharePercent: 0,
      ojutangsho: 0,
      normalizedAnaGonda: { ana: 0, gonda: 0, kora: 0, kranti: 0, til: 0 },
      exceedsFullShare: false,
      allocatedDecimal: 0,
      allocatedKatha: 0,
      allocatedSqFt: 0,
    };
  }

  const totalTil =
    input.ana * 4800 +
    input.gonda * 240 +
    input.kora * 60 +
    input.kranti * 20 +
    input.til;

  const shareFraction = totalTil / TIL_PER_FULL_SHARE;
  const ojutangsho = Number((shareFraction * OJUTANGSHO_PER_FULL_SHARE).toFixed(2));
  const sharePercent = Number((shareFraction * 100).toFixed(4));
  const allocatedDecimal = Number((totalPlotDecimal * shareFraction).toFixed(4));
  const allocatedSqFt = Number((allocatedDecimal * 435.6).toFixed(2));
  const allocatedKatha = Number((allocatedSqFt / (kathaSqFtStandard > 0 ? kathaSqFtStandard : 720)).toFixed(4));

  return {
    valid: true,
    totalTil,
    shareFraction: Number(shareFraction.toFixed(6)),
    sharePercent,
    ojutangsho,
    normalizedAnaGonda: decomposeFractionToAnaGonda(shareFraction),
    exceedsFullShare: totalTil > TIL_PER_FULL_SHARE,
    allocatedDecimal,
    allocatedKatha,
    allocatedSqFt,
  };
}

export function calculateKhatianShareFromOjutangsho(
  ojutangshoInput: number,
  totalPlotDecimal: number,
  kathaSqFtStandard = 720
): KhatianShareResult {
  if (!Number.isFinite(ojutangshoInput) || ojutangshoInput < 0 || !Number.isFinite(totalPlotDecimal) || totalPlotDecimal < 0) {
    return {
      valid: false,
      error: 'negative_or_invalid',
      totalTil: 0,
      shareFraction: 0,
      sharePercent: 0,
      ojutangsho: 0,
      normalizedAnaGonda: { ana: 0, gonda: 0, kora: 0, kranti: 0, til: 0 },
      exceedsFullShare: false,
      allocatedDecimal: 0,
      allocatedKatha: 0,
      allocatedSqFt: 0,
    };
  }

  // If user enters decimal share like 0.25 (<=1 with decimals) vs integer ojutangsho like 2500:
  // Caller explicitly passes ojutangsho out of 10,000 (e.g., 2500 = 0.2500).
  const shareFraction = ojutangshoInput / OJUTANGSHO_PER_FULL_SHARE;
  const totalTil = Math.round(shareFraction * TIL_PER_FULL_SHARE);
  const allocatedDecimal = Number((totalPlotDecimal * shareFraction).toFixed(4));
  const allocatedSqFt = Number((allocatedDecimal * 435.6).toFixed(2));
  const allocatedKatha = Number((allocatedSqFt / (kathaSqFtStandard > 0 ? kathaSqFtStandard : 720)).toFixed(4));

  return {
    valid: true,
    totalTil,
    shareFraction: Number(shareFraction.toFixed(6)),
    sharePercent: Number((shareFraction * 100).toFixed(4)),
    ojutangsho: Number(ojutangshoInput.toFixed(2)),
    normalizedAnaGonda: decomposeFractionToAnaGonda(shareFraction),
    exceedsFullShare: ojutangshoInput > OJUTANGSHO_PER_FULL_SHARE,
    allocatedDecimal,
    allocatedKatha,
    allocatedSqFt,
  };
}

// ==========================================
// 2. NATIONAL UNIVERSITY (NU) YEAR-WISE CGPA
// ==========================================

export type NuProgramType = 'honours' | 'degree' | 'masters';

export interface NuYearEntry {
  id: string;
  labelBn: string;
  labelEn: string;
  credits: number;
  gpa: number;
}

export interface NuCgpaResult {
  totalCredits: number;
  totalQualityPoints: number;
  cgpa: number;
  letterGrade: string;
  divisionBn: string;
  divisionEn: string;
  valid: boolean;
}

export function getNuPresetYears(program: NuProgramType): NuYearEntry[] {
  if (program === 'honours') {
    return [
      { id: 'nu-y1', labelBn: '১ম বর্ষ (অনার্স)', labelEn: '1st Year (Honours)', credits: 24, gpa: 3.25 },
      { id: 'nu-y2', labelBn: '২য় বর্ষ (অনার্স)', labelEn: '2nd Year (Honours)', credits: 28, gpa: 3.5 },
      { id: 'nu-y3', labelBn: '৩য় বর্ষ (অনার্স)', labelEn: '3rd Year (Honours)', credits: 32, gpa: 3.5 },
      { id: 'nu-y4', labelBn: '৪র্থ বর্ষ (অনার্স)', labelEn: '4th Year (Honours)', credits: 36, gpa: 3.75 },
    ];
  }
  if (program === 'degree') {
    return [
      { id: 'nu-d1', labelBn: '১ম বর্ষ (ডিগ্রি পাস)', labelEn: '1st Year (Degree Pass)', credits: 28, gpa: 3.0 },
      { id: 'nu-d2', labelBn: '২য় বর্ষ (ডিগ্রি পাস)', labelEn: '2nd Year (Degree Pass)', credits: 28, gpa: 3.25 },
      { id: 'nu-d3', labelBn: '৩য় বর্ষ (ডিগ্রি পাস)', labelEn: '3rd Year (Degree Pass)', credits: 28, gpa: 3.25 },
    ];
  }
  return [
    { id: 'nu-m1', labelBn: 'প্রিলিমিনারি (যদি থাকে)', labelEn: 'Preliminary (if applicable)', credits: 0, gpa: 0 },
    { id: 'nu-m2', labelBn: 'মাস্টার্স শেষ পর্ব', labelEn: 'Masters Final', credits: 32, gpa: 3.5 },
  ];
}

export function getNuLetterAndClass(cgpa: number): {
  letterGrade: string;
  divisionBn: string;
  divisionEn: string;
} {
  if (cgpa >= 4.0) return { letterGrade: 'A+', divisionBn: 'প্রথম শ্রেণি (সমতুল্য)', divisionEn: '1st Class Equivalent' };
  if (cgpa >= 3.75) return { letterGrade: 'A', divisionBn: 'প্রথম শ্রেণি (সমতুল্য)', divisionEn: '1st Class Equivalent' };
  if (cgpa >= 3.5) return { letterGrade: 'A-', divisionBn: 'প্রথম শ্রেণি (সমতুল্য)', divisionEn: '1st Class Equivalent' };
  if (cgpa >= 3.25) return { letterGrade: 'B+', divisionBn: 'প্রথম শ্রেণি (সমতুল্য)', divisionEn: '1st Class Equivalent' };
  if (cgpa >= 3.0) return { letterGrade: 'B', divisionBn: 'প্রথম শ্রেণি (সমতুল্য)', divisionEn: '1st Class Equivalent' };
  if (cgpa >= 2.75) return { letterGrade: 'B-', divisionBn: 'দ্বিতীয় শ্রেণি (সমতুল্য)', divisionEn: '2nd Class Equivalent' };
  if (cgpa >= 2.5) return { letterGrade: 'C+', divisionBn: 'দ্বিতীয় শ্রেণি (সমতুল্য)', divisionEn: '2nd Class Equivalent' };
  if (cgpa >= 2.25) return { letterGrade: 'C', divisionBn: 'দ্বিতীয় শ্রেণি (সমতুল্য)', divisionEn: '2nd Class Equivalent' };
  if (cgpa >= 2.0) return { letterGrade: 'D', divisionBn: 'তৃতীয় শ্রেণি (সমতুল্য)', divisionEn: '3rd Class Equivalent' };
  return { letterGrade: 'F', divisionBn: 'অকৃতকার্য', divisionEn: 'Fail' };
}

export function calculateNuYearWiseCgpa(years: NuYearEntry[]): NuCgpaResult {
  let totalCredits = 0;
  let totalQualityPoints = 0;

  for (const y of years) {
    const cr = Math.max(0, Number(y.credits) || 0);
    const gp = Math.min(4.0, Math.max(0, Number(y.gpa) || 0));
    if (cr > 0) {
      totalCredits += cr;
      totalQualityPoints += cr * gp;
    }
  }

  if (totalCredits <= 0) {
    return {
      totalCredits: 0,
      totalQualityPoints: 0,
      cgpa: 0,
      letterGrade: 'F',
      divisionBn: 'ক্রেডিট লিখুন',
      divisionEn: 'Enter credits',
      valid: false,
    };
  }

  const cgpa = Math.round((totalQualityPoints / totalCredits + Number.EPSILON) * 100) / 100;
  const gradeInfo = getNuLetterAndClass(cgpa);

  return {
    totalCredits: Number(totalCredits.toFixed(2)),
    totalQualityPoints: Number(totalQualityPoints.toFixed(2)),
    cgpa,
    ...gradeInfo,
    valid: true,
  };
}

// ==========================================
// 3. SALARY ARREARS (বকেয়া বেতন — MONTH-BY-MONTH)
// ==========================================

export interface SalaryArrearPeriodRow {
  id: string;
  periodLabel: string;
  monthsCount: number; // supports fractional months (e.g., 1, 6, 0.5)
  eligibleMonthlyGross: number;
  actualPaidMonthlyGross: number;
  eligibleMonthlyDeduction?: number;
  actualPaidMonthlyDeduction?: number;
}

export interface SalaryArrearLineResult {
  id: string;
  periodLabel: string;
  monthsCount: number;
  monthlyGrossDiff: number;
  monthlyDeductionDiff: number;
  monthlyNetDiff: number;
  periodGrossArrear: number;
  periodDeductionDiff: number;
  periodNetArrear: number;
}

export interface SalaryArrearSummary {
  rows: SalaryArrearLineResult[];
  totalMonths: number;
  totalEligibleGross: number;
  totalActualPaidGross: number;
  totalGrossArrear: number;
  totalDeductionDiff: number;
  totalNetArrear: number;
}

export function calculateSalaryArrears(rows: SalaryArrearPeriodRow[]): SalaryArrearSummary {
  let totalMonths = 0;
  let totalEligibleGross = 0;
  let totalActualPaidGross = 0;
  let totalGrossArrear = 0;
  let totalDeductionDiff = 0;
  let totalNetArrear = 0;

  const computedRows: SalaryArrearLineResult[] = rows.map((row) => {
    const months = Math.max(0, Number(row.monthsCount) || 0);
    const eligGross = Math.max(0, Number(row.eligibleMonthlyGross) || 0);
    const paidGross = Math.max(0, Number(row.actualPaidMonthlyGross) || 0);
    const eligDed = Math.max(0, Number(row.eligibleMonthlyDeduction) || 0);
    const paidDed = Math.max(0, Number(row.actualPaidMonthlyDeduction) || 0);

    const monthlyGrossDiff = eligGross - paidGross;
    const monthlyDeductionDiff = eligDed - paidDed;
    const monthlyNetDiff = monthlyGrossDiff - monthlyDeductionDiff;

    const periodGrossArrear = monthlyGrossDiff * months;
    const periodDeductionDiff = monthlyDeductionDiff * months;
    const periodNetArrear = monthlyNetDiff * months;

    totalMonths += months;
    totalEligibleGross += eligGross * months;
    totalActualPaidGross += paidGross * months;
    totalGrossArrear += periodGrossArrear;
    totalDeductionDiff += periodDeductionDiff;
    totalNetArrear += periodNetArrear;

    return {
      id: row.id,
      periodLabel: row.periodLabel,
      monthsCount: Number(months.toFixed(2)),
      monthlyGrossDiff: Math.round(monthlyGrossDiff),
      monthlyDeductionDiff: Math.round(monthlyDeductionDiff),
      monthlyNetDiff: Math.round(monthlyNetDiff),
      periodGrossArrear: Math.round(periodGrossArrear),
      periodDeductionDiff: Math.round(periodDeductionDiff),
      periodNetArrear: Math.round(periodNetArrear),
    };
  });

  return {
    rows: computedRows,
    totalMonths: Number(totalMonths.toFixed(2)),
    totalEligibleGross: Math.round(totalEligibleGross),
    totalActualPaidGross: Math.round(totalActualPaidGross),
    totalGrossArrear: Math.round(totalGrossArrear),
    totalDeductionDiff: Math.round(totalDeductionDiff),
    totalNetArrear: Math.round(totalNetArrear),
  };
}

// ==========================================
// 4. TIME INTERVAL CALCULATOR (সময় ক্যালকুলেটর) & BD WORKING DAYS
// ==========================================

export interface TimeIntervalResult {
  valid: boolean;
  error?: string;
  totalSeconds: number;
  hours: number;
  minutes: number;
  seconds: number;
  decimalHours: number;
  totalMinutes: number;
  crossedMidnight: boolean;
}

export function parseTimeToSeconds(timeStr: string): number | null {
  const cleaned = normalizeDigits(timeStr.trim());
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(cleaned);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  const s = match[3] ? Number(match[3]) : 0;
  if (h < 0 || h > 23 || m < 0 || m > 59 || s < 0 || s > 59) return null;
  return h * 3600 + m * 60 + s;
}

export function calculateTimeInterval(
  startTime: string,
  endTime: string,
  allowOvernight = true
): TimeIntervalResult {
  const s1 = parseTimeToSeconds(startTime);
  const s2 = parseTimeToSeconds(endTime);
  if (s1 === null || s2 === null) {
    return {
      valid: false,
      error: 'invalid_time',
      totalSeconds: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      decimalHours: 0,
      totalMinutes: 0,
      crossedMidnight: false,
    };
  }

  let diff = s2 - s1;
  let crossedMidnight = false;
  if (diff < 0) {
    if (!allowOvernight) {
      return {
        valid: false,
        error: 'end_before_start',
        totalSeconds: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        decimalHours: 0,
        totalMinutes: 0,
        crossedMidnight: false,
      };
    }
    diff += 86400;
    crossedMidnight = true;
  }

  const hours = Math.floor(diff / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;

  return {
    valid: true,
    totalSeconds: diff,
    hours,
    minutes,
    seconds,
    decimalHours: Number((diff / 3600).toFixed(2)),
    totalMinutes: Number((diff / 60).toFixed(2)),
    crossedMidnight,
  };
}

export function countWeekendWorkingDays(
  startIso: string,
  endIso: string,
  weekendScheme: 'bd_fri_sat' | 'intl_sat_sun',
  includeEndDate = false
): { workingDays: number; weekendDays: number; totalDays: number } {
  const d1 = new Date(`${startIso}T00:00:00Z`);
  const d2 = new Date(`${endIso}T00:00:00Z`);
  if (isNaN(d1.getTime()) || isNaN(d2.getTime())) {
    return { workingDays: 0, weekendDays: 0, totalDays: 0 };
  }
  const start = d1 <= d2 ? new Date(d1) : new Date(d2);
  const end = d1 <= d2 ? new Date(d2) : new Date(d1);
  if (includeEndDate) end.setUTCDate(end.getUTCDate() + 1);

  const totalDays = Math.round((end.getTime() - start.getTime()) / 86_400_000);
  let workingDays = 0;
  let weekendDays = 0;
  const cursor = new Date(start);
  for (let i = 0; i < totalDays; i++) {
    const dow = cursor.getUTCDay(); // 0 Sun .. 5 Fri, 6 Sat
    const isWeekend =
      weekendScheme === 'bd_fri_sat' ? dow === 5 || dow === 6 : dow === 0 || dow === 6;
    if (isWeekend) weekendDays++;
    else workingDays++;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return { workingDays, weekendDays, totalDays };
}

// ==========================================
// 5. SCIENTIFIC EXPRESSION EVALUATOR (NO EVAL)
// ==========================================

export type AngleUnit = 'deg' | 'rad';

export function evaluateScientificExpression(
  expr: string,
  angleUnit: AngleUnit = 'deg'
): { result: number | null; error?: string } {
  const cleaned = normalizeDigits(expr)
    .replace(/\s+/g, '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, 'pi')
    .replace(/√/g, 'sqrt');

  if (!cleaned) return { result: 0 };

  type Token =
    | { type: 'num'; val: number }
    | { type: 'op'; val: string }
    | { type: 'func'; val: string }
    | { type: 'lparen' }
    | { type: 'rparen' };

  const FUNCTIONS = new Set(['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'log', 'ln', 'sqrt', 'abs']);
  const tokens: Token[] = [];
  let i = 0;

  while (i < cleaned.length) {
    const ch = cleaned[i];
    if (/[0-9.]/.test(ch)) {
      let s = ch;
      i++;
      while (i < cleaned.length && /[0-9.]/.test(cleaned[i])) {
        s += cleaned[i++];
      }
      const num = Number(s);
      if (!Number.isFinite(num)) return { result: null, error: 'invalid_number' };
      tokens.push({ type: 'num', val: num });
    } else if (/[a-zA-Z]/.test(ch)) {
      let ident = ch;
      i++;
      while (i < cleaned.length && /[a-zA-Z]/.test(cleaned[i])) {
        ident += cleaned[i++];
      }
      const lower = ident.toLowerCase();
      if (lower === 'pi') {
        tokens.push({ type: 'num', val: Math.PI });
      } else if (lower === 'e') {
        tokens.push({ type: 'num', val: Math.E });
      } else if (FUNCTIONS.has(lower)) {
        tokens.push({ type: 'func', val: lower });
      } else {
        return { result: null, error: `unknown_token:${ident}` };
      }
    } else if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
    } else if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
    } else if (ch === '!') {
      tokens.push({ type: 'op', val: '!' });
      i++;
    } else if (ch === '%') {
      tokens.push({ type: 'op', val: '%' });
      i++;
    } else if (['+', '-', '*', '/', '^'].includes(ch)) {
      const prev = tokens[tokens.length - 1];
      if (ch === '-' && (!prev || prev.type === 'lparen' || (prev.type === 'op' && prev.val !== '!' && prev.val !== '%'))) {
        tokens.push({ type: 'op', val: 'u-' });
      } else {
        tokens.push({ type: 'op', val: ch });
      }
      i++;
    } else {
      return { result: null, error: 'invalid_character' };
    }
  }

  const prec: Record<string, number> = {
    '+': 1,
    '-': 1,
    '*': 2,
    '/': 2,
    'u-': 3,
    '^': 4,
    '!': 5,
    '%': 5,
  };
  const rightAssoc = new Set(['^', 'u-']);

  const output: Token[] = [];
  const stack: Token[] = [];

  for (const tok of tokens) {
    if (tok.type === 'num') {
      output.push(tok);
    } else if (tok.type === 'func') {
      stack.push(tok);
    } else if (tok.type === 'op') {
      while (stack.length > 0) {
        const top = stack[stack.length - 1];
        if (
          top.type === 'func' ||
          (top.type === 'op' &&
            ((!rightAssoc.has(tok.val) && prec[top.val] >= prec[tok.val]) ||
              (rightAssoc.has(tok.val) && prec[top.val] > prec[tok.val])))
        ) {
          output.push(stack.pop()!);
        } else {
          break;
        }
      }
      stack.push(tok);
    } else if (tok.type === 'lparen') {
      stack.push(tok);
    } else if (tok.type === 'rparen') {
      while (stack.length > 0 && stack[stack.length - 1].type !== 'lparen') {
        output.push(stack.pop()!);
      }
      if (stack.length === 0) return { result: null, error: 'mismatched_parens' };
      stack.pop();
      if (stack.length > 0 && stack[stack.length - 1].type === 'func') {
        output.push(stack.pop()!);
      }
    }
  }

  while (stack.length > 0) {
    const top = stack.pop()!;
    if (top.type === 'lparen') return { result: null, error: 'mismatched_parens' };
    output.push(top);
  }

  const evalStack: number[] = [];
  const toRad = (v: number) => (angleUnit === 'deg' ? (v * Math.PI) / 180 : v);
  const fromRad = (v: number) => (angleUnit === 'deg' ? (v * 180) / Math.PI : v);

  for (const tok of output) {
    if (tok.type === 'num') {
      evalStack.push(tok.val);
    } else if (tok.type === 'op') {
      if (tok.val === 'u-') {
        const a = evalStack.pop();
        if (a === undefined) return { result: null, error: 'incomplete' };
        evalStack.push(-a);
      } else if (tok.val === '%') {
        const a = evalStack.pop();
        if (a === undefined) return { result: null, error: 'incomplete' };
        evalStack.push(a / 100);
      } else if (tok.val === '!') {
        const a = evalStack.pop();
        if (a === undefined || !Number.isInteger(a) || a < 0 || a > 170) {
          return { result: null, error: 'invalid_factorial' };
        }
        let fact = 1;
        for (let k = 2; k <= a; k++) fact *= k;
        evalStack.push(fact);
      } else {
        const b = evalStack.pop();
        const a = evalStack.pop();
        if (a === undefined || b === undefined) return { result: null, error: 'incomplete' };
        if (tok.val === '+') evalStack.push(a + b);
        else if (tok.val === '-') evalStack.push(a - b);
        else if (tok.val === '*') evalStack.push(a * b);
        else if (tok.val === '/') {
          if (b === 0) return { result: null, error: 'divide_by_zero' };
          evalStack.push(a / b);
        } else if (tok.val === '^') {
          evalStack.push(Math.pow(a, b));
        }
      }
    } else if (tok.type === 'func') {
      const a = evalStack.pop();
      if (a === undefined) return { result: null, error: 'incomplete' };
      switch (tok.val) {
        case 'sin':
          evalStack.push(Math.sin(toRad(a)));
          break;
        case 'cos':
          evalStack.push(Math.cos(toRad(a)));
          break;
        case 'tan':
          evalStack.push(Math.tan(toRad(a)));
          break;
        case 'asin':
          if (a < -1 || a > 1) return { result: null, error: 'domain_error' };
          evalStack.push(fromRad(Math.asin(a)));
          break;
        case 'acos':
          if (a < -1 || a > 1) return { result: null, error: 'domain_error' };
          evalStack.push(fromRad(Math.acos(a)));
          break;
        case 'atan':
          evalStack.push(fromRad(Math.atan(a)));
          break;
        case 'log':
          if (a <= 0) return { result: null, error: 'domain_error' };
          evalStack.push(Math.log10(a));
          break;
        case 'ln':
          if (a <= 0) return { result: null, error: 'domain_error' };
          evalStack.push(Math.log(a));
          break;
        case 'sqrt':
          if (a < 0) return { result: null, error: 'domain_error' };
          evalStack.push(Math.sqrt(a));
          break;
        case 'abs':
          evalStack.push(Math.abs(a));
          break;
      }
    }
  }

  if (evalStack.length !== 1 || !Number.isFinite(evalStack[0])) {
    return { result: null, error: 'invalid_expression' };
  }

  // Clean near-zero trig floating artifacts like sin(180°) = 1.22e-16
  const val = Math.abs(evalStack[0]) < 1e-12 ? 0 : Number(evalStack[0].toFixed(10));
  return { result: val };
}

// ==========================================
// 6. BINARY ARITHMETIC & BASE CONVERTER
// ==========================================

export type BinaryOp = 'add' | 'sub' | 'mul' | 'div';

export interface BinaryCalcResult {
  valid: boolean;
  error?: string;
  operandADec: number;
  operandBDec: number;
  resultBin: string;
  resultDec: number;
  resultOct: string;
  resultHex: string;
  remainderBin?: string;
}

export function calculateBinaryOperation(
  binA: string,
  binB: string,
  op: BinaryOp
): BinaryCalcResult {
  const cleanA = normalizeDigits(binA.trim()).replace(/\s+/g, '');
  const cleanB = normalizeDigits(binB.trim()).replace(/\s+/g, '');

  const empty: BinaryCalcResult = {
    valid: false,
    operandADec: 0,
    operandBDec: 0,
    resultBin: '',
    resultDec: 0,
    resultOct: '',
    resultHex: '',
  };

  if (!/^[01]+$/.test(cleanA) || !/^[01]+$/.test(cleanB)) {
    return { ...empty, error: 'invalid_binary' };
  }

  const a = parseInt(cleanA, 2);
  const b = parseInt(cleanB, 2);
  if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b)) {
    return { ...empty, error: 'overflow' };
  }

  let res = 0;
  let remainderBin: string | undefined;

  if (op === 'add') res = a + b;
  else if (op === 'sub') res = a - b;
  else if (op === 'mul') res = a * b;
  else if (op === 'div') {
    if (b === 0) return { ...empty, error: 'divide_by_zero' };
    res = Math.trunc(a / b);
    remainderBin = (a % b).toString(2);
  }

  if (!Number.isSafeInteger(res)) {
    return { ...empty, error: 'overflow' };
  }

  const sign = res < 0 ? '-' : '';
  const abs = Math.abs(res);

  return {
    valid: true,
    operandADec: a,
    operandBDec: b,
    resultBin: `${sign}${abs.toString(2)}`,
    resultDec: res,
    resultOct: `${sign}${abs.toString(8)}`,
    resultHex: `${sign}${abs.toString(16).toUpperCase()}`,
    remainderBin,
  };
}

// ==========================================
// 7. FLAT VS REDUCING-BALANCE LOAN COMPARISON
// ==========================================

export interface FlatLoanResult {
  monthlyPayment: number;
  totalInterest: number;
  totalPayment: number;
  effectiveAnnualRateApprox: number;
}

export function calculateFlatRateLoan(
  principal: number,
  annualFlatRatePercent: number,
  tenureMonths: number
): FlatLoanResult {
  if (principal <= 0 || tenureMonths <= 0) {
    return { monthlyPayment: 0, totalInterest: 0, totalPayment: 0, effectiveAnnualRateApprox: 0 };
  }
  const years = tenureMonths / 12;
  const totalInterest = principal * (Math.max(0, annualFlatRatePercent) / 100) * years;
  const totalPayment = principal + totalInterest;
  const monthlyPayment = totalPayment / tenureMonths;
  // Standard approximation of equivalent reducing APR: 2 * n * flat / (n + 1)
  const effectiveAnnualRateApprox =
    tenureMonths > 0
      ? (2 * tenureMonths * Math.max(0, annualFlatRatePercent)) / (tenureMonths + 1)
      : 0;

  return {
    monthlyPayment: Number(monthlyPayment.toFixed(2)),
    totalInterest: Number(totalInterest.toFixed(2)),
    totalPayment: Number(totalPayment.toFixed(2)),
    effectiveAnnualRateApprox: Number(effectiveAnnualRateApprox.toFixed(2)),
  };
}
