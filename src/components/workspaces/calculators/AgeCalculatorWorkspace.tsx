import React, { useState, useEffect } from 'react';
import { Copy, Check, AlertCircle, RotateCcw } from 'lucide-react';
import {
  calculateAgeOnDate,
  calculateJobCutoffEligibility,
  calculateBirthDateFromAge,
  calculateTwoPersonAgeDifference,
  AgeErrorCode,
  ExactAgeCalculationResult,
  JobCutoffResult,
  ReverseBirthDateResult,
  AgeDifferenceResult,
} from '../../../utils/ageCalculatorLogic';
import {
  CalcLang,
  BN_WEEKDAYS,
  EN_WEEKDAYS,
  formatIsoDateLocalized,
  formatLocalizedNumber,
  getLocalTodayIso,
  parseFlexibleNumber,
  toBanglaDigits,
  copyTextSafely,
} from '../../../utils/numberFormat';
import { CalculatorShell, CalcModeTab, CalcRelatedLink } from './CalculatorShell';
import { useSiteLocale } from '../../../context/LocaleContext';

type AgeMode = 'age' | 'cutoff' | 'reverse' | 'difference';

const VALID_MODES: AgeMode[] = ['age', 'cutoff', 'reverse', 'difference'];

const AGE_MODES: CalcModeTab[] = [
  { id: 'age', labelBn: 'বয়স হিসাব', labelEn: 'Exact Age' },
  { id: 'cutoff', labelBn: 'চাকরির কাট-অফ', labelEn: 'Job Cutoff' },
  { id: 'reverse', labelBn: 'বয়স থেকে জন্মতারিখ', labelEn: 'Age to Birth Date' },
  { id: 'difference', labelBn: 'বয়সের পার্থক্য', labelEn: 'Age Difference' },
];

const RELATED_LINKS: CalcRelatedLink[] = [
  {
    path: '/calculators/date-calculator/',
    labelBn: 'তারিখ ও সময় ক্যালকুলেটর',
    labelEn: 'Date & Time Calculator',
    noteBn: 'দুই তারিখ বা সময়ের ব্যবধান',
    noteEn: 'Date span & time intervals',
  },
  {
    path: '/calculators/salary-calculator/',
    labelBn: 'সরকারি বেতন ক্যালকুলেটর',
    labelEn: 'BD Govt Salary Calculator',
    noteBn: 'পে স্কেল ২০২৬ ও অবসর টাইমলাইন',
    noteEn: 'Pay Scale 2026 & PRL timeline',
  },
  {
    path: '/calculators/gpa-calculator/',
    labelBn: 'জিপিএ ও সিজিপিএ ক্যালকুলেটর',
    labelEn: 'GPA & CGPA Calculator',
    noteBn: 'এসএসসি, এইচএসসি ও বিশ্ববিদ্যালয়',
    noteEn: 'SSC, HSC & University CGPA',
  },
];

function readInitialMode(): AgeMode {
  if (typeof window === 'undefined') return 'age';
  const param = new URLSearchParams(window.location.search).get('mode');
  if (param && VALID_MODES.includes(param as AgeMode)) {
    return param as AgeMode;
  }
  return 'age';
}

function getErrorMessage(code: AgeErrorCode | undefined, lang: CalcLang): string {
  switch (code) {
    case 'missing_birth_date':
      return lang === 'bn'
        ? 'অনুগ্রহ করে জন্মতারিখ নির্বাচন করুন।'
        : 'Please enter a birth date.';
    case 'invalid_birth_date':
      return lang === 'bn'
        ? 'সঠিক জন্মতারিখ দিন (যেমন ১৯৯৬-০৬-১৫)।'
        : 'Please enter a valid calendar birth date.';
    case 'invalid_target_date':
      return lang === 'bn'
        ? 'হিসাবের তারিখটি সঠিক নয়। বৈধ তারিখ নির্বাচন করুন।'
        : 'Please enter a valid target date.';
    case 'birth_after_target':
      return lang === 'bn'
        ? 'জন্মতারিখ হিসাবের তারিখের চেয়ে পরের হতে পারে না।'
        : 'Date of birth cannot be later than the target date.';
    case 'invalid_age_input':
      return lang === 'bn'
        ? 'পূর্ণ বছর (০ থেকে ১৫০), মাস (০–১১) ও দিন (০–৩১) সঠিকভাবে লিখুন।'
        : 'Enter valid integer years (0–150), months (0–11), and days (0–31).';
    case 'missing_second_date':
      return lang === 'bn'
        ? 'দ্বিতীয় ব্যক্তির জন্মতারিখ নির্বাচন করুন।'
        : 'Please enter the second birth date.';
    case 'invalid_second_date':
      return lang === 'bn'
        ? 'দ্বিতীয় জন্মতারিখটি সঠিক নয়।'
        : 'Please enter a valid second birth date.';
    default:
      return lang === 'bn'
        ? 'তথ্যগুলো যাচাই করে আবার চেষ্টা করুন।'
        : 'Please verify your inputs and try again.';
  }
}

function formatYmd(years: number, months: number, days: number, lang: CalcLang): string {
  if (lang === 'bn') {
    return `${toBanglaDigits(years)} বছর ${toBanglaDigits(months)} মাস ${toBanglaDigits(days)} দিন`;
  }
  const yLabel = years === 1 ? 'year' : 'years';
  const mLabel = months === 1 ? 'month' : 'months';
  const dLabel = days === 1 ? 'day' : 'days';
  return `${years} ${yLabel} ${months} ${mLabel} ${days} ${dLabel}`;
}

interface AgeCalculatorWorkspaceProps {
  onNavigate?: (path: string) => void;
}

export function AgeCalculatorWorkspace({ onNavigate }: AgeCalculatorWorkspaceProps) {
  const { lang, setLang } = useSiteLocale();
  const [mode, setMode] = useState<AgeMode>(readInitialMode);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const todayIso = getLocalTodayIso();

  // Mode 1: Exact Age (starts clean — never prefills a fake person's DOB)
  const [dobIso, setDobIso] = useState<string>('');
  const [targetIso, setTargetIso] = useState<string>(todayIso);
  const [ageResult, setAgeResult] = useState<ExactAgeCalculationResult | null>(null);

  // Mode 2: Job Cutoff
  const [cutoffDobIso, setCutoffDobIso] = useState<string>('');
  const [cutoffDateIso, setCutoffDateIso] = useState<string>(todayIso);
  const [maxAgePreset, setMaxAgePreset] = useState<'32' | '30' | '35' | 'custom'>('32');
  const [customMaxAgeRaw, setCustomMaxAgeRaw] = useState<string>('32');
  const [minAgeRaw, setMinAgeRaw] = useState<string>('18');
  const [cutoffResult, setCutoffResult] = useState<JobCutoffResult | null>(null);
  const [cutoffCustomError, setCutoffCustomError] = useState<string | null>(null);

  // Mode 3: Reverse Lookup (Age -> Birth Date / Range)
  const [reverseRefIso, setReverseRefIso] = useState<string>(todayIso);
  const [reverseYearsRaw, setReverseYearsRaw] = useState<string>('');
  const [reverseMonthsRaw, setReverseMonthsRaw] = useState<string>('');
  const [reverseDaysRaw, setReverseDaysRaw] = useState<string>('');
  const [reverseResult, setReverseResult] = useState<ReverseBirthDateResult | null>(null);
  const [reverseFieldError, setReverseFieldError] = useState<string | null>(null);

  // Mode 4: Two-Person Age Difference
  const [firstDobIso, setFirstDobIso] = useState<string>('');
  const [secondDobIso, setSecondDobIso] = useState<string>('');
  const [diffResult, setDiffResult] = useState<AgeDifferenceResult | null>(null);

  // Keep URL ?mode= synced cleanly without storing any user DOB or entered age values
  const handleModeSwitch = (nextModeId: string) => {
    const next = nextModeId as AgeMode;
    setMode(next);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (next === 'age') {
        url.searchParams.delete('mode');
      } else {
        url.searchParams.set('mode', next);
      }
      window.history.replaceState({}, '', `${url.pathname}${url.search}`);
    }
  };

  // Listen for browser Back/Forward mode changes
  useEffect(() => {
    const onPop = () => setMode(readInitialMode());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const handleCopy = async (key: string, text: string) => {
    await copyTextSafely(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  // Submit handlers
  const handleAgeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveTarget = targetIso.trim() || getLocalTodayIso();
    if (!targetIso.trim()) setTargetIso(effectiveTarget);
    setAgeResult(calculateAgeOnDate(dobIso, effectiveTarget));
  };

  const handleCutoffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCutoffCustomError(null);
    const parsedMin = parseFlexibleNumber(minAgeRaw || '18', { integerOnly: true });
    if (parsedMin.error || parsedMin.value === null || parsedMin.value < 0 || parsedMin.value > 100) {
      setCutoffCustomError(
        lang === 'bn'
          ? 'সর্বনিম্ন বয়স ০ থেকে ১০০-এর মধ্যে পূর্ণ সংখ্যা লিখুন।'
          : 'Enter a valid minimum age between 0 and 100.'
      );
      setCutoffResult(null);
      return;
    }

    let maxAgeVal = Number(maxAgePreset);
    if (maxAgePreset === 'custom') {
      const parsedMax = parseFlexibleNumber(customMaxAgeRaw, { integerOnly: true });
      if (parsedMax.error || parsedMax.value === null || parsedMax.value < parsedMin.value || parsedMax.value > 120) {
        setCutoffCustomError(
          lang === 'bn'
            ? 'সর্বোচ্চ বয়সসীমা সর্বনিম্ন বয়সের সমান বা বড় পূর্ণ সংখ্যা লিখুন।'
            : 'Enter a valid maximum age greater than or equal to minimum age.'
        );
        setCutoffResult(null);
        return;
      }
      maxAgeVal = parsedMax.value;
    }

    const effectiveCutoff = cutoffDateIso.trim() || getLocalTodayIso();
    if (!cutoffDateIso.trim()) setCutoffDateIso(effectiveCutoff);
    setCutoffResult(
      calculateJobCutoffEligibility(cutoffDobIso, effectiveCutoff, maxAgeVal, parsedMin.value)
    );
  };

  const handleReverseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReverseFieldError(null);

    const parsedYears = parseFlexibleNumber(reverseYearsRaw, { integerOnly: true });
    if (parsedYears.empty) {
      setReverseFieldError(
        lang === 'bn' ? 'কমপক্ষে পূর্ণ বছর লিখুন (যেমন ২৫)।' : 'Please enter completed years (e.g., 25).'
      );
      setReverseResult(null);
      return;
    }
    if (parsedYears.error || parsedYears.value === null) {
      setReverseFieldError(
        lang === 'bn' ? 'পূর্ণ বছরের ঘরে কেবল পূর্ণ সংখ্যা লিখুন।' : 'Years must be a whole number.'
      );
      setReverseResult(null);
      return;
    }

    const parsedMonths = parseFlexibleNumber(reverseMonthsRaw, { integerOnly: true });
    if (!parsedMonths.empty && (parsedMonths.error || parsedMonths.value === null)) {
      setReverseFieldError(
        lang === 'bn' ? 'মাসের ঘরে ০ থেকে ১১-এর মধ্যে পূর্ণ সংখ্যা লিখুন।' : 'Months must be an integer between 0 and 11.'
      );
      setReverseResult(null);
      return;
    }

    const parsedDays = parseFlexibleNumber(reverseDaysRaw, { integerOnly: true });
    if (!parsedDays.empty && (parsedDays.error || parsedDays.value === null)) {
      setReverseFieldError(
        lang === 'bn' ? 'দিনের ঘরে ০ থেকে ৩১-এর মধ্যে পূর্ণ সংখ্যা লিখুন।' : 'Days must be an integer between 0 and 31.'
      );
      setReverseResult(null);
      return;
    }

    const effectiveRef = reverseRefIso.trim() || getLocalTodayIso();
    if (!reverseRefIso.trim()) setReverseRefIso(effectiveRef);

    setReverseResult(
      calculateBirthDateFromAge(
        effectiveRef,
        parsedYears.value,
        parsedMonths.empty ? null : parsedMonths.value,
        parsedDays.empty ? null : parsedDays.value
      )
    );
  };

  const handleDifferenceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDiffResult(calculateTwoPersonAgeDifference(firstDobIso, secondDobIso));
  };

  const weekdayName = (idx: number) => (lang === 'bn' ? BN_WEEKDAYS[idx] : EN_WEEKDAYS[idx]);

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      titleBn="বয়স ক্যালকুলেটর"
      titleEn="Age Calculator"
      breadcrumbBn="বয়স ক্যালকুলেটর"
      breadcrumbEn="Age Calculator"
      modes={AGE_MODES}
      activeMode={mode}
      onModeChange={handleModeSwitch}
      onNavigate={onNavigate}
      relatedLinks={RELATED_LINKS}
      sourceNoteBn="গণনা পদ্ধতি: গ্রেগরিয়ান ক্যালেন্ডারের প্রকৃত মাস (২৮/২৯/৩০/৩১ দিন) ও লিপ ইয়ার অনুযায়ী হিসাব করা হয়। ২৯ ফেব্রুয়ারি জন্মতারিখ হলে অধিবর্ষ নয় এমন বছরে ১ মার্চ পূর্ণ বছর ধরা হয়। সরকারি চাকরির ৩২ বছর সীমা: সরকারি, স্বায়ত্তশাসিত ও সংবিধিবদ্ধ চাকরিতে প্রবেশের সর্বোচ্চ বয়সসীমা অধ্যাদেশ (কার্যকর ১৮ নভেম্বর ২০২৪)।"
      sourceNoteEn="Method: Exact Gregorian civil calendar arithmetic across 28/29/30/31-day months and leap years. For Feb 29 births, non-leap year anniversaries complete on March 1. Bangladesh Govt 32-year limit per Public Service Entry Age Ordinance (effective 18 Nov 2024)."
    >
      {/* =========================================
          MODE 1: EXACT AGE (Reference Screen 1)
         ========================================= */}
      {mode === 'age' && (
        <div className="space-y-6">
          <form onSubmit={handleAgeSubmit} className="space-y-5" noValidate>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="age-dob"
                  className="block text-base font-semibold text-[#182B29] mb-1.5"
                >
                  {lang === 'bn' ? 'জন্মতারিখ' : 'Date of Birth'}
                </label>
                <input
                  id="age-dob"
                  type="date"
                  value={dobIso}
                  onChange={(e) => setDobIso(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[46px]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="age-target"
                    className="text-base font-semibold text-[#182B29]"
                  >
                    {lang === 'bn'
                      ? 'যে তারিখে বয়স জানতে চান'
                      : 'Target Date (Optional)'}
                  </label>
                  <button
                    type="button"
                    onClick={() => setTargetIso(getLocalTodayIso())}
                    className="text-sm font-semibold text-[#075F53] hover:underline"
                  >
                    {lang === 'bn' ? 'আজকের তারিখ' : 'Set Today'}
                  </button>
                </div>
                <input
                  id="age-target"
                  type="date"
                  value={targetIso}
                  onChange={(e) => setTargetIso(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[46px]"
                />
                <p className="text-sm text-[#435652] mt-1">
                  {lang === 'bn'
                    ? 'খালি রাখলে আজকের তারিখ অনুযায়ী বয়স হিসাব হবে।'
                    : 'Defaults to today if left blank.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="px-6 py-2.5 text-base font-semibold bg-[#075F53] hover:bg-[#054A41] text-[#FFFFFF] rounded-lg min-h-[46px] transition-colors"
              >
                {lang === 'bn' ? 'বয়স দেখুন' : 'Check Age'}
              </button>
              {(dobIso || ageResult) && (
                <button
                  type="button"
                  onClick={() => {
                    setDobIso('');
                    setTargetIso(getLocalTodayIso());
                    setAgeResult(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-base font-medium text-[#435652] hover:text-[#182B29] border border-[#C7D3D0] bg-[#FFFFFF] hover:bg-[#F5F7F6] rounded-lg min-h-[46px]"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>{lang === 'bn' ? 'রিসেট' : 'Reset'}</span>
                </button>
              )}
            </div>
          </form>

          <div aria-live="polite" className="space-y-4">
            {ageResult && !ageResult.valid && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-4 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 text-[#9D3028] text-base font-medium"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{getErrorMessage(ageResult.errorCode, lang)}</span>
              </div>
            )}

            {ageResult && ageResult.valid && (
              <div className="space-y-4 pt-2 border-t border-[#E3EAE8]">
                <div className="p-5 rounded-xl bg-[#EDF5F3] border border-[#075F53]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium text-[#435652]">
                      {lang === 'bn'
                        ? `${formatIsoDateLocalized(ageResult.targetDateIso, 'bn')} তারিখে আপনার পূর্ণ বয়স`
                        : `Exact completed age on ${formatIsoDateLocalized(ageResult.targetDateIso, 'en')}`}
                    </div>
                    <div className="text-2xl sm:text-3xl font-bold tabular-nums text-[#182B29] mt-1">
                      {formatYmd(ageResult.years, ageResult.months, ageResult.days, lang)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        'exact-age',
                        formatYmd(ageResult.years, ageResult.months, ageResult.days, lang)
                      )
                    }
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#075F53] bg-[#FFFFFF] border border-[#C7D3D0] hover:border-[#075F53] rounded-lg min-h-[42px] shrink-0"
                  >
                    {copiedKey === 'exact-age' ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>{lang === 'bn' ? 'কপি হয়েছে' : 'Copied'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>{lang === 'bn' ? 'ফলাফল কপি করুন' : 'Copy Result'}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Structured tabular ledger */}
                <div className="overflow-x-auto border border-[#E3EAE8] rounded-xl">
                  <table className="w-full text-left border-collapse">
                    <tbody className="divide-y divide-[#E3EAE8] text-base">
                      <tr className="bg-[#FFFFFF]">
                        <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                          {lang === 'bn' ? 'মোট মাস' : 'Total Completed Months'}
                        </th>
                        <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#182B29]">
                          {formatLocalizedNumber(ageResult.totalMonths, lang)}{' '}
                          {lang === 'bn' ? 'মাস' : 'months'}{' '}
                          {ageResult.days > 0
                            ? lang === 'bn'
                              ? `${toBanglaDigits(ageResult.days)} দিন`
                              : `${ageResult.days} days`
                            : ''}
                        </td>
                      </tr>
                      <tr className="bg-[#F5F7F6]">
                        <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                          {lang === 'bn' ? 'মোট সপ্তাহ' : 'Total Weeks'}
                        </th>
                        <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#182B29]">
                          {formatLocalizedNumber(ageResult.totalWeeks, lang)}{' '}
                          {lang === 'bn' ? 'সপ্তাহ' : 'weeks'}{' '}
                          {ageResult.remainingDaysAfterWeeks > 0
                            ? lang === 'bn'
                              ? `${toBanglaDigits(ageResult.remainingDaysAfterWeeks)} দিন`
                              : `${ageResult.remainingDaysAfterWeeks} days`
                            : ''}
                        </td>
                      </tr>
                      <tr className="bg-[#FFFFFF]">
                        <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                          {lang === 'bn' ? 'মোট দিন' : 'Total Days'}
                        </th>
                        <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#182B29]">
                          {formatLocalizedNumber(ageResult.totalDays, lang)}{' '}
                          {lang === 'bn' ? 'দিন' : 'days'}
                        </td>
                      </tr>
                      <tr className="bg-[#F5F7F6]">
                        <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                          {lang === 'bn' ? 'মোট ঘণ্টা (আনুমানিক)' : 'Total Hours (approx.)'}
                        </th>
                        <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#182B29]">
                          {formatLocalizedNumber(ageResult.totalHours, lang)}{' '}
                          {lang === 'bn' ? 'ঘণ্টা' : 'hours'}
                        </td>
                      </tr>
                      <tr className="bg-[#FFFFFF]">
                        <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                          {lang === 'bn' ? 'জন্মবার' : 'Day of Week Born'}
                        </th>
                        <td className="py-3 px-4 text-right font-semibold text-[#182B29]">
                          {weekdayName(ageResult.weekdayBornIndex)}
                        </td>
                      </tr>
                      <tr className="bg-[#F5F7F6]">
                        <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                          {lang === 'bn' ? 'পরবর্তী জন্মদিন' : 'Next Birthday'}
                        </th>
                        <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#182B29]">
                          {ageResult.isBirthdayToday
                            ? lang === 'bn'
                              ? 'আজই জন্মদিন'
                              : 'Today'
                            : lang === 'bn'
                            ? `${formatLocalizedNumber(ageResult.nextBirthdayDays, 'bn')} দিন বাকি (${formatIsoDateLocalized(ageResult.nextBirthdayDateIso, 'bn')})`
                            : `${ageResult.nextBirthdayDays} days (${formatIsoDateLocalized(ageResult.nextBirthdayDateIso, 'en')})`}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {ageResult.bornOnLeapDay && (
                  <p className="text-sm text-[#435652] bg-[#F5F7F6] border border-[#E3EAE8] rounded-lg px-4 py-2.5">
                    {lang === 'bn'
                      ? 'লিপ ইয়ার নোট: ২৯ ফেব্রুয়ারি জন্মতারিখ হওয়ায় অধিবর্ষ নয় এমন বছরে ১ মার্চ পূর্ণ বছর সম্পন্ন ধরা হয়েছে।'
                      : 'Leap-day convention: For Feb 29 births, completed age advances on March 1 in non-leap years.'}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================
          MODE 2: JOB APPLICATION CUTOFF CHECK
         ========================================= */}
      {mode === 'cutoff' && (
        <div className="space-y-6">
          <h2 className="text-lg sm:text-xl font-bold text-[#182B29]">
            {lang === 'bn'
              ? 'চাকরির আবেদনের শেষ দিনে আপনার বয়স'
              : 'Job Circular Age Cutoff Check'}
          </h2>

          <form onSubmit={handleCutoffSubmit} className="space-y-5" noValidate>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="cutoff-dob"
                  className="block text-base font-semibold text-[#182B29] mb-1.5"
                >
                  {lang === 'bn' ? 'জন্মতারিখ (এসএসসি/এনআইডি অনুযায়ী)' : 'Date of Birth (SSC / NID)'}
                </label>
                <input
                  id="cutoff-dob"
                  type="date"
                  value={cutoffDobIso}
                  onChange={(e) => setCutoffDobIso(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[46px]"
                />
              </div>

              <div>
                <label
                  htmlFor="cutoff-date"
                  className="block text-base font-semibold text-[#182B29] mb-1.5"
                >
                  {lang === 'bn'
                    ? 'সার্কুলারে উল্লিখিত বয়স হিসাবের তারিখ'
                    : 'Circular Cutoff Date'}
                </label>
                <input
                  id="cutoff-date"
                  type="date"
                  value={cutoffDateIso}
                  onChange={(e) => setCutoffDateIso(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[46px]"
                />
              </div>

              <div>
                <label
                  htmlFor="cutoff-max-preset"
                  className="block text-base font-semibold text-[#182B29] mb-1.5"
                >
                  {lang === 'bn' ? 'সর্বোচ্চ বয়সসীমা' : 'Maximum Age Limit'}
                </label>
                <select
                  id="cutoff-max-preset"
                  value={maxAgePreset}
                  onChange={(e) =>
                    setMaxAgePreset(e.target.value as '32' | '30' | '35' | 'custom')
                  }
                  className="w-full px-3.5 py-2.5 text-base bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[46px]"
                >
                  <option value="32">
                    {lang === 'bn'
                      ? '৩২ বছর — সরকারি চাকরি (নভেম্বর ২০২৪ অধ্যাদেশ)'
                      : '32 Years — BD Govt Standard (Nov 2024 Ordinance)'}
                  </option>
                  <option value="30">
                    {lang === 'bn'
                      ? '৩০ বছর — ব্যাংক / পূর্বের সাধারণ সীমা'
                      : '30 Years — Bank / Legacy General Limit'}
                  </option>
                  <option value="35">
                    {lang === 'bn'
                      ? '৩৫ বছর — বিভাগীয় / বিশেষ ক্ষেত্র'
                      : '35 Years — Departmental / Special Quota'}
                  </option>
                  <option value="custom">
                    {lang === 'bn' ? 'নিজে বয়সসীমা লিখুন' : 'Custom Maximum Age'}
                  </option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="cutoff-min-age"
                    className="block text-base font-semibold text-[#182B29] mb-1.5"
                  >
                    {lang === 'bn' ? 'সর্বনিম্ন বয়স (বছর)' : 'Minimum Age (yrs)'}
                  </label>
                  <input
                    id="cutoff-min-age"
                    type="text"
                    inputMode="numeric"
                    value={minAgeRaw}
                    onChange={(e) => setMinAgeRaw(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[46px]"
                  />
                </div>
                {maxAgePreset === 'custom' && (
                  <div>
                    <label
                      htmlFor="cutoff-custom-max"
                      className="block text-base font-semibold text-[#182B29] mb-1.5"
                    >
                      {lang === 'bn' ? 'সর্বোচ্চ বয়স (বছর)' : 'Max Age (yrs)'}
                    </label>
                    <input
                      id="cutoff-custom-max"
                      type="text"
                      inputMode="numeric"
                      value={customMaxAgeRaw}
                      onChange={(e) => setCustomMaxAgeRaw(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[46px]"
                    />
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 text-base font-semibold bg-[#075F53] hover:bg-[#054A41] text-[#FFFFFF] rounded-lg min-h-[46px] transition-colors"
            >
              {lang === 'bn' ? 'যোগ্যতা দেখুন' : 'Check Eligibility'}
            </button>
          </form>

          <div aria-live="polite" className="space-y-4">
            {cutoffCustomError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-4 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 text-[#9D3028] text-base font-medium"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{cutoffCustomError}</span>
              </div>
            )}

            {cutoffResult && !cutoffResult.valid && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-4 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 text-[#9D3028] text-base font-medium"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{getErrorMessage(cutoffResult.errorCode, lang)}</span>
              </div>
            )}

            {cutoffResult && cutoffResult.valid && (
              <div className="space-y-4 pt-2 border-t border-[#E3EAE8]">
                <div
                  className={`p-5 rounded-xl border ${
                    cutoffResult.status === 'eligible'
                      ? 'bg-[#EDF5F3] border-[#075F53]/35'
                      : 'bg-[#FDF2F1] border-[#9D3028]/35'
                  }`}
                >
                  <div className="text-sm font-medium text-[#435652]">
                    {lang === 'bn'
                      ? `${formatIsoDateLocalized(cutoffResult.age.targetDateIso, 'bn')} তারিখে আপনার বয়স`
                      : `Age on ${formatIsoDateLocalized(cutoffResult.age.targetDateIso, 'en')}`}
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold tabular-nums text-[#182B29] mt-1">
                    {formatYmd(
                      cutoffResult.age.years,
                      cutoffResult.age.months,
                      cutoffResult.age.days,
                      lang
                    )}
                  </div>
                  <div
                    className={`text-base font-semibold mt-2 ${
                      cutoffResult.status === 'eligible' ? 'text-[#075F53]' : 'text-[#9D3028]'
                    }`}
                  >
                    {cutoffResult.status === 'eligible'
                      ? lang === 'bn'
                        ? `আবেদনের যোগ্য (${toBanglaDigits(cutoffResult.minAgeYears)}–${toBanglaDigits(cutoffResult.maxAgeYears)} বছর সীমার মধ্যে)`
                        : `Eligible (within ${cutoffResult.minAgeYears}–${cutoffResult.maxAgeYears} years limit)`
                      : cutoffResult.status === 'underage'
                      ? lang === 'bn'
                        ? `সর্বনিম্ন ${toBanglaDigits(cutoffResult.minAgeYears)} বছর পূর্ণ হতে আরও ${formatYmd(cutoffResult.marginYears, cutoffResult.marginMonths, cutoffResult.marginDays, 'bn')} বাকি।`
                        : `Under minimum age of ${cutoffResult.minAgeYears} by ${formatYmd(cutoffResult.marginYears, cutoffResult.marginMonths, cutoffResult.marginDays, 'en')}.`
                      : lang === 'bn'
                      ? `সর্বোচ্চ ${toBanglaDigits(cutoffResult.maxAgeYears)} বছর সীমা ${formatYmd(cutoffResult.marginYears, cutoffResult.marginMonths, cutoffResult.marginDays, 'bn')} অতিক্রম করেছে।`
                      : `Exceeds ${cutoffResult.maxAgeYears}-year limit by ${formatYmd(cutoffResult.marginYears, cutoffResult.marginMonths, cutoffResult.marginDays, 'en')}.`}
                  </div>
                </div>

                <div className="overflow-x-auto border border-[#E3EAE8] rounded-xl">
                  <table className="w-full text-left border-collapse text-base">
                    <tbody className="divide-y divide-[#E3EAE8]">
                      <tr className="bg-[#FFFFFF]">
                        <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                          {cutoffResult.status === 'eligible'
                            ? lang === 'bn'
                              ? 'সর্বোচ্চ বয়সসীমা পূর্ণ হতে বাকি'
                              : 'Time remaining before max limit'
                            : lang === 'bn'
                            ? 'সীমার সাথে পার্থক্য'
                            : 'Difference from limit'}
                        </th>
                        <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#182B29]">
                          {formatYmd(
                            cutoffResult.marginYears,
                            cutoffResult.marginMonths,
                            cutoffResult.marginDays,
                            lang
                          )}
                        </td>
                      </tr>
                      <tr className="bg-[#F5F7F6]">
                        <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                          {lang === 'bn'
                            ? `${toBanglaDigits(cutoffResult.maxAgeYears)} বছর পূর্ণ হওয়ার তারিখ`
                            : `Date turning ${cutoffResult.maxAgeYears} years`}
                        </th>
                        <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#182B29]">
                          {formatIsoDateLocalized(cutoffResult.turnsMaxAgeOnIso, lang)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================
          MODE 3: REVERSE LOOKUP (AGE -> BIRTH DATE / RANGE)
         ========================================= */}
      {mode === 'reverse' && (
        <div className="space-y-6">
          <h2 className="text-lg sm:text-xl font-bold text-[#182B29]">
            {lang === 'bn'
              ? 'বয়স থেকে সম্ভাব্য জন্মতারিখ খুঁজুন'
              : 'Find Birth Date from Age'}
          </h2>

          <form onSubmit={handleReverseSubmit} className="space-y-5" noValidate>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="rev-ref-date"
                    className="text-base font-semibold text-[#182B29]"
                  >
                    {lang === 'bn'
                      ? 'যে তারিখে বয়স জানা আছে'
                      : 'Reference Date'}
                  </label>
                  <button
                    type="button"
                    onClick={() => setReverseRefIso(getLocalTodayIso())}
                    className="text-sm font-semibold text-[#075F53] hover:underline"
                  >
                    {lang === 'bn' ? 'আজকের তারিখ' : 'Set Today'}
                  </button>
                </div>
                <input
                  id="rev-ref-date"
                  type="date"
                  value={reverseRefIso}
                  onChange={(e) => setReverseRefIso(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[46px]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="rev-years"
                    className="block text-base font-semibold text-[#182B29] mb-1.5"
                  >
                    {lang === 'bn' ? 'পূর্ণ বছর' : 'Years'}
                  </label>
                  <input
                    id="rev-years"
                    type="text"
                    inputMode="numeric"
                    value={reverseYearsRaw}
                    onChange={(e) => setReverseYearsRaw(e.target.value)}
                    placeholder={lang === 'bn' ? '২৫' : '25'}
                    className="w-full px-3 py-2.5 text-base tabular-nums bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[46px]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="rev-months"
                    className="block text-base font-semibold text-[#182B29] mb-1.5"
                  >
                    {lang === 'bn' ? 'মাস (ঐচ্ছিক)' : 'Months (opt.)'}
                  </label>
                  <input
                    id="rev-months"
                    type="text"
                    inputMode="numeric"
                    value={reverseMonthsRaw}
                    onChange={(e) => setReverseMonthsRaw(e.target.value)}
                    placeholder={lang === 'bn' ? '০–১১' : '0–11'}
                    className="w-full px-3 py-2.5 text-base tabular-nums bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[46px]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="rev-days"
                    className="block text-base font-semibold text-[#182B29] mb-1.5"
                  >
                    {lang === 'bn' ? 'দিন (ঐচ্ছিক)' : 'Days (opt.)'}
                  </label>
                  <input
                    id="rev-days"
                    type="text"
                    inputMode="numeric"
                    value={reverseDaysRaw}
                    onChange={(e) => setReverseDaysRaw(e.target.value)}
                    placeholder={lang === 'bn' ? '০–৩১' : '0–31'}
                    className="w-full px-3 py-2.5 text-base tabular-nums bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[46px]"
                  />
                </div>
              </div>
            </div>

            <p className="text-sm text-[#435652]">
              {lang === 'bn'
                ? 'কেবল পূর্ণ বছর লিখলে সম্ভাব্য জন্মতারিখের পূর্ণ পরিসর (তারিখ থেকে তারিখ) দেখানো হবে। মাস ও দিন দিলে নির্দিষ্ট জন্মতারিখ পাওয়া যাবে। বাংলা বা ইংরেজি দুই অঙ্কই লেখা যাবে।'
                : 'Entering completed years alone returns the exact inclusive birth-date range. Add months and days to calculate a specific date.'}
            </p>

            <button
              type="submit"
              className="px-6 py-2.5 text-base font-semibold bg-[#075F53] hover:bg-[#054A41] text-[#FFFFFF] rounded-lg min-h-[46px] transition-colors"
            >
              {lang === 'bn' ? 'জন্মতারিখ দেখুন' : 'Find Birth Date'}
            </button>
          </form>

          <div aria-live="polite" className="space-y-4">
            {reverseFieldError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-4 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 text-[#9D3028] text-base font-medium"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{reverseFieldError}</span>
              </div>
            )}

            {reverseResult && !reverseResult.valid && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-4 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 text-[#9D3028] text-base font-medium"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{getErrorMessage(reverseResult.errorCode, lang)}</span>
              </div>
            )}

            {reverseResult && reverseResult.valid && (
              <div className="space-y-4 pt-2 border-t border-[#E3EAE8]">
                {reverseResult.mode === 'range' ? (
                  <div className="p-5 rounded-xl bg-[#EDF5F3] border border-[#075F53]/35 space-y-2">
                    <div className="text-sm font-medium text-[#435652]">
                      {lang === 'bn'
                        ? `${formatIsoDateLocalized(reverseResult.referenceDateIso, 'bn')} তারিখে পূর্ণ ${toBanglaDigits(reverseResult.inputYears)} বছর বয়সীদের সম্ভাব্য জন্মতারিখের পরিসর`
                        : `Possible birth-date range for ${reverseResult.inputYears} completed years on ${formatIsoDateLocalized(reverseResult.referenceDateIso, 'en')}`}
                    </div>
                    <div className="text-xl sm:text-2xl font-bold tabular-nums text-[#182B29]">
                      {formatIsoDateLocalized(reverseResult.earliestBirthDateIso, lang)}
                      {lang === 'bn' ? ' থেকে ' : ' to '}
                      {formatIsoDateLocalized(reverseResult.latestBirthDateIso, lang)}
                    </div>
                    <p className="text-sm text-[#435652]">
                      {lang === 'bn'
                        ? `উভয় প্রান্তের তারিখ অন্তর্ভুক্ত (মোট ${formatLocalizedNumber(reverseResult.rangeDayCount, 'bn')} দিন)। এর একদিন আগে জন্মালে বয়স ${toBanglaDigits(reverseResult.inputYears + 1)} বছর হতো এবং একদিন পরে জন্মালে ${toBanglaDigits(Math.max(0, reverseResult.inputYears - 1))} বছর হতো।`
                        : `Both boundary dates are inclusive (${reverseResult.rangeDayCount} days total). One day earlier would yield ${reverseResult.inputYears + 1} completed years; one day later would yield ${Math.max(0, reverseResult.inputYears - 1)}.`}
                    </p>
                  </div>
                ) : (
                  <div className="p-5 rounded-xl bg-[#EDF5F3] border border-[#075F53]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium text-[#435652]">
                        {lang === 'bn' ? 'হিসাবকৃত জন্মতারিখ' : 'Calculated Birth Date'}
                      </div>
                      <div className="text-2xl sm:text-3xl font-bold tabular-nums text-[#182B29] mt-1">
                        {formatIsoDateLocalized(reverseResult.exactBirthDateIso!, lang)}
                      </div>
                      <div className="text-sm text-[#435652] mt-1 tabular-nums">
                        {reverseResult.exactBirthDateIso}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          'rev-exact',
                          formatIsoDateLocalized(reverseResult.exactBirthDateIso!, lang)
                        )
                      }
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#075F53] bg-[#FFFFFF] border border-[#C7D3D0] hover:border-[#075F53] rounded-lg min-h-[42px] shrink-0"
                    >
                      {copiedKey === 'rev-exact' ? (
                        <>
                          <Check className="w-4 h-4" aria-hidden="true" />
                          <span>{lang === 'bn' ? 'কপি হয়েছে' : 'Copied'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" aria-hidden="true" />
                          <span>{lang === 'bn' ? 'কপি করুন' : 'Copy'}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================
          MODE 4: TWO-PERSON AGE DIFFERENCE
         ========================================= */}
      {mode === 'difference' && (
        <div className="space-y-6">
          <h2 className="text-lg sm:text-xl font-bold text-[#182B29]">
            {lang === 'bn'
              ? 'দুজনের বয়সের পার্থক্য'
              : 'Age Difference Between Two People'}
          </h2>

          <form onSubmit={handleDifferenceSubmit} className="space-y-5" noValidate>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="diff-first-dob"
                  className="block text-base font-semibold text-[#182B29] mb-1.5"
                >
                  {lang === 'bn' ? 'প্রথম ব্যক্তির জন্মতারিখ' : 'First Person’s Date of Birth'}
                </label>
                <input
                  id="diff-first-dob"
                  type="date"
                  value={firstDobIso}
                  onChange={(e) => setFirstDobIso(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[46px]"
                />
              </div>
              <div>
                <label
                  htmlFor="diff-second-dob"
                  className="block text-base font-semibold text-[#182B29] mb-1.5"
                >
                  {lang === 'bn' ? 'দ্বিতীয় ব্যক্তির জন্মতারিখ' : 'Second Person’s Date of Birth'}
                </label>
                <input
                  id="diff-second-dob"
                  type="date"
                  value={secondDobIso}
                  onChange={(e) => setSecondDobIso(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[46px]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 text-base font-semibold bg-[#075F53] hover:bg-[#054A41] text-[#FFFFFF] rounded-lg min-h-[46px] transition-colors"
            >
              {lang === 'bn' ? 'পার্থক্য দেখুন' : 'Calculate Difference'}
            </button>
          </form>

          <div aria-live="polite" className="space-y-4">
            {diffResult && !diffResult.valid && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-4 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 text-[#9D3028] text-base font-medium"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{getErrorMessage(diffResult.errorCode, lang)}</span>
              </div>
            )}

            {diffResult && diffResult.valid && (
              <div className="space-y-4 pt-2 border-t border-[#E3EAE8]">
                <div className="p-5 rounded-xl bg-[#EDF5F3] border border-[#075F53]/35">
                  <div className="text-sm font-medium text-[#435652]">
                    {diffResult.olderPerson === 'same'
                      ? lang === 'bn'
                        ? 'দুজনই একই তারিখে জন্মেছেন'
                        : 'Both dates are identical'
                      : diffResult.olderPerson === 'first'
                      ? lang === 'bn'
                        ? 'প্রথম ব্যক্তি দ্বিতীয় ব্যক্তির চেয়ে বড়'
                        : 'First person is older by'
                      : lang === 'bn'
                      ? 'দ্বিতীয় ব্যক্তি প্রথম ব্যক্তির চেয়ে বড়'
                      : 'Second person is older by'}
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold tabular-nums text-[#182B29] mt-1">
                    {formatYmd(diffResult.years, diffResult.months, diffResult.days, lang)}
                  </div>
                </div>

                <div className="overflow-x-auto border border-[#E3EAE8] rounded-xl">
                  <table className="w-full text-left border-collapse text-base">
                    <tbody className="divide-y divide-[#E3EAE8]">
                      <tr className="bg-[#FFFFFF]">
                        <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                          {lang === 'bn' ? 'মোট দিনের ব্যবধান' : 'Total Difference in Days'}
                        </th>
                        <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#182B29]">
                          {formatLocalizedNumber(diffResult.totalDays, lang)}{' '}
                          {lang === 'bn' ? 'দিন' : 'days'}
                        </td>
                      </tr>
                      <tr className="bg-[#F5F7F6]">
                        <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                          {lang === 'bn' ? 'সপ্তাহ হিসেবে' : 'In Weeks'}
                        </th>
                        <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#182B29]">
                          {formatLocalizedNumber(diffResult.totalWeeks, lang)}{' '}
                          {lang === 'bn' ? 'সপ্তাহ' : 'weeks'}{' '}
                          {diffResult.remainingDaysAfterWeeks > 0
                            ? lang === 'bn'
                              ? `${toBanglaDigits(diffResult.remainingDaysAfterWeeks)} দিন`
                              : `${diffResult.remainingDaysAfterWeeks} days`
                            : ''}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </CalculatorShell>
  );
}
