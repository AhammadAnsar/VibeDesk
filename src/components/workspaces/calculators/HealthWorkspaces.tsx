import React, { useState } from 'react';
import { useSiteLocale } from '../../../context/LocaleContext';
import { AlertCircle } from 'lucide-react';
import { CalculatorShell, CalcRelatedLink } from './CalculatorShell';
import {
  ActivityLevel,
  calculateAdultBmi,
  calculateChildBmiScreening,
  calculateDailyCalories,
  calculateEgfrCkdEpi2021,
  calculatePeriodAndOvulation,
  calculatePregnancyTimeline,
  PregnancyMethod,
} from '../../../utils/batch4CalculatorLogic';
import {
  formatIsoDateLocalized,
  formatLocalizedNumber,
  getLocalTodayIso,
  toBanglaDigits,
} from '../../../utils/numberFormat';

interface WorkspaceProps {
  onNavigate?: (path: string) => void;
}

const INPUT_CLASS =
  'w-full px-3 py-2.5 text-[16px] tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg text-[#182B29] focus:outline-2 focus:outline-[#12649A]';

const HEALTH_LINKS: CalcRelatedLink[] = [
  {
    path: '/calculators/pregnancy-calculator/',
    labelBn: 'প্রেগন্যান্সি ও ডেলিভারি ডেট ক্যালকুলেটর',
    labelEn: 'Pregnancy Due Date Calculator',
    noteBn: 'গর্ভকাল (সপ্তাহ/দিন) ও সম্ভাব্য প্রসবের তারিখ',
    noteEn: 'Gestational weeks, trimester & EDD',
  },
  {
    path: '/calculators/period-ovulation-calculator/',
    labelBn: 'পিরিয়ড ও ওভুলেশন ক্যালকুলেটর',
    labelEn: 'Period & Ovulation Estimator',
    noteBn: 'পরবর্তী মাসিক ও সম্ভাব্য ডিম্বস্ফোটন সময়',
    noteEn: 'Next period & fertile window estimate',
  },
  {
    path: '/calculators/bmi-calculator/',
    labelBn: 'বিএমআই (BMI) ও শিশুর বৃদ্ধি নির্দেশিকা',
    labelEn: 'Adult BMI & Child Growth Screening',
    noteBn: 'প্রাপ্তবয়স্ক ও শিশু–কিশোরদের পৃথক পদ্ধতি',
    noteEn: 'Adult WHO/Asian & Child WHO growth',
  },
  {
    path: '/calculators/calorie-calculator/',
    labelBn: 'দৈনিক ক্যালরি (BMR / TDEE) ক্যালকুলেটর',
    labelEn: 'Daily Calorie Calculator',
    noteBn: 'ওজন নিয়ন্ত্রণ ও দৈনিক পুষ্টি চাহিদা',
    noteEn: 'Mifflin-St Jeor BMR & TDEE',
  },
  {
    path: '/calculators/egfr-calculator/',
    labelBn: 'কিডনি ফাংশন (eGFR — CKD-EPI 2021)',
    labelEn: 'eGFR Kidney Function (CKD-EPI 2021)',
    noteBn: 'ক্রিয়েটিনিন থেকে প্রাপ্তবয়স্ক eGFR হিসাব',
    noteEn: 'Adult race-free CKD-EPI 2021',
  },
];

function relatedExcluding(path: string): CalcRelatedLink[] {
  return HEALTH_LINKS.filter((l) => l.path !== path).slice(0, 3);
}

// ============================================================================
// 1. PREGNANCY DUE DATE & WEEK CALCULATOR
// ============================================================================
export function PregnancyCalculatorWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [method, setMethod] = useState<PregnancyMethod>('lmp');
  const [refDate, setRefDate] = useState('2026-01-15');
  const [cycleLength, setCycleLength] = useState('28');
  const [usWeeks, setUsWeeks] = useState('12');
  const [usDays, setUsDays] = useState('0');

  const bn = lang === 'bn';
  const todayIso = getLocalTodayIso();
  const res = calculatePregnancyTimeline({
    method,
    referenceDateIso: refDate,
    todayIso,
    cycleLengthDays: Number(cycleLength) || 28,
    ultrasoundWeeks: Number(usWeeks) || 0,
    ultrasoundDays: Number(usDays) || 0,
  });

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="প্রেগন্যান্সি ক্যালকুলেটর"
      breadcrumbEn="Pregnancy Calculator"
      titleBn="প্রেগন্যান্সি ও সম্ভাব্য ডেলিভারি ডেট ক্যালকুলেটর"
      titleEn="Pregnancy Week & Due Date (EDD) Calculator"
      modes={[
        { id: 'lmp', labelBn: 'শেষ মাসিকের প্রথম দিন (LMP)', labelEn: 'Last Period (LMP)' },
        { id: 'ultrasound', labelBn: 'আল্ট্রাসাউন্ড রিপোর্ট', labelEn: 'Ultrasound Scan' },
        { id: 'conception', labelBn: 'গর্ভধারণের তারিখ', labelEn: 'Conception Date' },
      ]}
      activeMode={method}
      onModeChange={(id) => setMethod(id as PregnancyMethod)}
      sourceNoteBn="চিকিৎসা সতর্কতা: এটি নেইজেলির সূত্র (LMP + ২৮০ দিন, চক্র অনুযায়ী সমন্বিত) ভিত্তিক একটি আনুমানিক হিসাব। মাত্র ৪–৫% শিশুর জন্ম ঠিক সম্ভাব্য তারিখে হয়; সঠিক গর্ভকালীন বয়স ও প্রসবের পরিকল্পনা জানতে অবশ্যই গাইনি বিশেষজ্ঞ ও প্রথম ত্রৈমাসিকের আল্ট্রাসাউন্ড রিপোর্ট অনুসরণ করুন। আপনার দেওয়া তারিখ কখনোই URL-এ বা সার্ভারে পাঠানো হয় না।"
      sourceNoteEn="Medical notice: Estimated using Naegele's rule (280 days from adjusted LMP). Only ~4–5% of births occur on the exact EDD; rely on your OB/GYN and early ultrasound scan for clinical dating. Dates stay strictly on your device."
      relatedLinks={relatedExcluding('/calculators/pregnancy-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {method === 'lmp'
                ? bn
                  ? 'শেষ মাসিকের প্রথম তারিখ'
                  : 'First Day of Last Period'
                : method === 'ultrasound'
                ? bn
                  ? 'আল্ট্রাসাউন্ড করার তারিখ'
                  : 'Ultrasound Date'
                : bn
                ? 'সম্ভাব্য গর্ভধারণের তারিখ'
                : 'Conception Date'}
            </label>
            <input type="date" value={refDate} onChange={(e) => setRefDate(e.target.value)} className={INPUT_CLASS} />
          </div>

          {method === 'lmp' && (
            <div>
              <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                {bn ? 'সাধারণ মাসিক চক্র (দিন — সাধারণত ২৮)' : 'Average Cycle Length (Days)'}
              </label>
              <input type="number" min="21" max="40" value={cycleLength} onChange={(e) => setCycleLength(e.target.value)} className={INPUT_CLASS} />
            </div>
          )}

          {method === 'ultrasound' && (
            <>
              <div>
                <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                  {bn ? 'রিপোর্ট অনুযায়ী সপ্তাহ' : 'Scan Weeks'}
                </label>
                <input type="number" min="4" max="40" value={usWeeks} onChange={(e) => setUsWeeks(e.target.value)} className={INPUT_CLASS} />
              </div>
              <div>
                <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                  {bn ? 'অতিরিক্ত দিন (০–৬)' : 'Extra Days (0–6)'}
                </label>
                <input type="number" min="0" max="6" value={usDays} onChange={(e) => setUsDays(e.target.value)} className={INPUT_CLASS} />
              </div>
            </>
          )}
        </div>

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          {res.valid ? (
            <>
              <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-[14px] text-[#435652]">
                    {bn ? 'সম্ভাব্য প্রসবের তারিখ (EDD)' : 'Estimated Due Date (EDD)'}
                  </div>
                  <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] mt-0.5">
                    {formatIsoDateLocalized(res.eddIso, lang)}
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-[14px] text-[#435652]">
                    {bn ? 'বর্তমান গর্ভকাল (আজকের হিসাবে)' : 'Current Gestational Age'}
                  </div>
                  <div className="text-[22px] font-bold text-[#075F53] tabular-nums">
                    {bn
                      ? `${toBanglaDigits(res.weeks)} সপ্তাহ ${toBanglaDigits(res.days)} দিন`
                      : `${res.weeks} weeks ${res.days} days`}
                  </div>
                </div>
              </div>

              <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8] text-[15px]">
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-[#435652]">{bn ? 'ত্রৈমাসিক পর্যায় (Trimester)' : 'Trimester'}</span>
                  <span className="font-semibold text-[#182B29]">
                    {bn
                      ? res.trimester === 1
                        ? 'প্রথম ত্রৈমাসিক (১–১২ সপ্তাহ)'
                        : res.trimester === 2
                        ? 'দ্বিতীয় ত্রৈমাসিক (১৩–২৭ সপ্তাহ)'
                        : 'তৃতীয় ত্রৈমাসিক (২৮–৪০ সপ্তাহ)'
                      : `Trimester ${res.trimester}`}
                  </span>
                </div>
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-[#435652]">{bn ? 'সম্ভাব্য গর্ভধারণের সময়' : 'Estimated Conception'}</span>
                  <span className="font-semibold text-[#182B29]">{formatIsoDateLocalized(res.estimatedConceptionIso, lang)}</span>
                </div>
              </div>
            </>
          ) : (
            <div className="p-4 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 text-[15px] text-[#9D3028]">
              {bn ? 'সঠিক তারিখ নির্বাচন করুন।' : 'Please enter a valid date.'}
            </div>
          )}
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 2. PERIOD & OVULATION ESTIMATOR (WITH MANDATORY NON-CONTRACEPTION SAFETY NOTICE)
// ============================================================================
export function PeriodOvulationWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [lastPeriod, setLastPeriod] = useState(getLocalTodayIso());
  const [cycleLength, setCycleLength] = useState('28');

  const bn = lang === 'bn';
  const res = calculatePeriodAndOvulation({
    lastPeriodStartIso: lastPeriod,
    cycleLengthDays: Number(cycleLength) || 28,
  });

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="পিরিয়ড ও ওভুলেশন"
      breadcrumbEn="Period & Ovulation"
      titleBn="মাসিক (পিরিয়ড) ও ওভুলেশন আনুমানিক ক্যালকুলেটর"
      titleEn="Period & Ovulation Cycle Estimator"
      sourceNoteBn="গোপনীয়তা ও চিকিৎসা নির্দেশিকা: আপনার তারিখগুলো কেবল আপনার ডিভাইসেই প্রক্রিয়াকৃত হয়। মানসিক চাপ, হরমোন বা জীবনযাত্রার কারণে চক্রের দৈর্ঘ্য বদলাতে পারে—যেকোনো অনিয়মিত মাসিক বা স্বাস্থ্য সমস্যার জন্য চিকিৎসকের পরামর্শ নিন।"
      sourceNoteEn="Privacy & health note: Your cycle dates stay strictly on your device. Cycle timing naturally varies; consult a clinician for irregular cycles."
      relatedLinks={relatedExcluding('/calculators/period-ovulation-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        {/* Mandatory Safety Notice: Never promise safe contraceptive days */}
        <div className="p-4 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 flex gap-3">
          <AlertCircle className="w-5 h-5 text-[#9D3028] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-[14px] text-[#182B29] leading-relaxed">
            <span className="font-bold text-[#9D3028]">
              {bn ? 'জরুরি সতর্কতা: ' : 'Important Safety Notice: '}
            </span>
            {bn
              ? 'এই হিসাবটি কেবল সাধারণ চক্রের ধারণা দেয়—এটি কখনোই জন্মনিয়ন্ত্রণের নিরাপদ দিন (Safe Days) নির্ণয়ের নির্ভরযোগ্য পদ্ধতি নয়। ডিম্বস্ফোটনের তারিখ প্রতি মাসে আগে-পরে হতে পারে।'
              : 'This estimate is for general cycle awareness only and MUST NOT be relied upon as guaranteed safe days for contraception. Ovulation timing varies naturally.'}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'সর্বশেষ মাসিক শুরুর তারিখ' : 'First Day of Last Period'}
            </label>
            <input type="date" value={lastPeriod} onChange={(e) => setLastPeriod(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'গড় চক্রের দৈর্ঘ্য (২১–৪০ দিন)' : 'Average Cycle Length (21–40 Days)'}
            </label>
            <input type="number" min="21" max="40" value={cycleLength} onChange={(e) => setCycleLength(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        {res.valid && (
          <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35">
                <div className="text-[14px] text-[#435652]">
                  {bn ? 'পরবর্তী সম্ভাব্য মাসিকের তারিখ' : 'Estimated Next Period'}
                </div>
                <div className="text-[24px] sm:text-[26px] font-bold text-[#182B29] mt-0.5">
                  {formatIsoDateLocalized(res.nextPeriodIso, lang)}
                </div>
              </div>
              <div className="p-5 rounded-lg bg-[#F5F7F6] border border-[#C7D3D0]">
                <div className="text-[14px] text-[#435652]">
                  {bn ? 'সম্ভাব্য ওভুলেশন ও উর্বর সময়' : 'Estimated Ovulation & Fertile Window'}
                </div>
                <div className="text-[20px] font-bold text-[#075F53] mt-0.5">
                  {formatIsoDateLocalized(res.estimatedOvulationIso, lang)}
                </div>
                <div className="text-[13px] text-[#435652] mt-1">
                  {bn
                    ? `${formatIsoDateLocalized(res.fertileWindowStartIso, 'bn')} – ${formatIsoDateLocalized(res.fertileWindowEndIso, 'bn')}`
                    : `${formatIsoDateLocalized(res.fertileWindowStartIso, 'en')} – ${formatIsoDateLocalized(res.fertileWindowEndIso, 'en')}`}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 3. ADULT BMI & CHILD GROWTH REFERENCE (STRICTLY SEPARATED MODES)
// ============================================================================
export function BmiCalculatorWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [group, setGroup] = useState<'adult' | 'child'>('adult');
  const [weightKg, setWeightKg] = useState('68');
  const [heightUnit, setHeightUnit] = useState<'ft-in' | 'cm'>('ft-in');
  const [feet, setFeet] = useState('5');
  const [inches, setInches] = useState('6');
  const [cm, setCm] = useState('168');

  // Child fields
  const [childAge, setChildAge] = useState('10');
  const [childSex, setChildSex] = useState<'boy' | 'girl'>('boy');

  const bn = lang === 'bn';
  const heightCm =
    heightUnit === 'cm'
      ? Number(cm) || 0
      : ((Number(feet) || 0) * 12 + (Number(inches) || 0)) * 2.54;

  const adultRes = calculateAdultBmi(Number(weightKg) || 0, heightCm);
  const childRes = calculateChildBmiScreening(
    Number(childAge) || 0,
    childSex,
    Number(weightKg) || 0,
    heightCm
  );

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="বিএমআই (BMI) ও ওজন"
      breadcrumbEn="BMI & Child Growth"
      titleBn="বিএমআই (BMI) ও বয়সভিত্তিক ওজন ক্যালকুলেটর"
      titleEn="Adult BMI & Child Growth Screening Calculator"
      modes={[
        { id: 'adult', labelBn: 'প্রাপ্তবয়স্ক (১৯+ বছর)', labelEn: 'Adult (19+ Years)' },
        { id: 'child', labelBn: 'শিশু ও কিশোর (৫–১৮ বছর)', labelEn: 'Child & Teen (5–18 Years)' },
      ]}
      activeMode={group}
      onModeChange={(id) => setGroup(id as 'adult' | 'child')}
      sourceNoteBn="পদ্ধতি: প্রাপ্তবয়স্কদের জন্য WHO আন্তর্জাতিক ও দক্ষিণ এশীয় BMI নির্দেশিকা এবং ৫–১৮ বছর বয়সীদের জন্য WHO ২০০৭ বয়সভিত্তিক BMI-for-Age রেফারেন্স (শিশুদের ক্ষেত্রে কখনোই প্রাপ্তবয়স্কদের ১৮.৫–২৪.৯ সীমা প্রযোজ্য নয়)। এটি প্রাথমিক স্বাস্থ্য ধারণা দেয়, চিকিৎসা নির্ণয় নয়।"
      sourceNoteEn="Method: Adult tab displays WHO global & South Asian BMI cutoffs. Child/teen tab uses WHO 2007 BMI-for-age references and NEVER applies adult BMI thresholds to children under 19. Screening reference only."
      relatedLinks={relatedExcluding('/calculators/bmi-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        {group === 'child' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                {bn ? 'শিশু বা কিশোরের বয়স (৫–১৮ বছর)' : 'Child Age (5–18 Years)'}
              </label>
              <input type="number" min="2" max="18" value={childAge} onChange={(e) => setChildAge(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                {bn ? 'লিঙ্গ (WHO বয়সভিত্তিক চার্টের জন্য)' : 'Sex (For WHO Growth Reference)'}
              </label>
              <select value={childSex} onChange={(e) => setChildSex(e.target.value as 'boy' | 'girl')} className={INPUT_CLASS}>
                <option value="boy">{bn ? 'ছেলে (Boy)' : 'Boy'}</option>
                <option value="girl">{bn ? 'মেয়ে (Girl)' : 'Girl'}</option>
              </select>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'ওজন (কেজি)' : 'Weight (kg)'}
            </label>
            <input type="number" min="5" max="250" step="0.1" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'উচ্চতার একক' : 'Height Unit'}
            </label>
            <select value={heightUnit} onChange={(e) => setHeightUnit(e.target.value as 'ft-in' | 'cm')} className={INPUT_CLASS}>
              <option value="ft-in">{bn ? 'ফুট ও ইঞ্চি' : 'Feet & Inches'}</option>
              <option value="cm">{bn ? 'সেন্টিমিটার (cm)' : 'Centimeters (cm)'}</option>
            </select>
          </div>
          {heightUnit === 'cm' ? (
            <div>
              <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                {bn ? 'উচ্চতা (সেমি)' : 'Height (cm)'}
              </label>
              <input type="number" min="50" max="250" step="0.1" value={cm} onChange={(e) => setCm(e.target.value)} className={INPUT_CLASS} />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'ফুট' : 'Feet'}</label>
                <input type="number" min="2" max="8" value={feet} onChange={(e) => setFeet(e.target.value)} className={INPUT_CLASS} />
              </div>
              <div>
                <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'ইঞ্চি' : 'Inches'}</label>
                <input type="number" min="0" max="11.9" step="0.5" value={inches} onChange={(e) => setInches(e.target.value)} className={INPUT_CLASS} />
              </div>
            </div>
          )}
        </div>

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          {group === 'adult' ? (
            <>
              <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35">
                <div className="text-[14px] text-[#435652]">
                  {bn ? 'আপনার প্রাপ্তবয়স্ক বিএমআই (BMI)' : 'Your Adult BMI'}
                </div>
                <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
                  {formatLocalizedNumber(adultRes.bmi, lang, 1)}{' '}
                  <span className="text-[18px] font-semibold text-[#075F53]">
                    — {bn ? adultRes.whoCategoryBn : adultRes.whoCategoryEn}
                  </span>
                </div>
                <div className="text-[14px] text-[#435652] mt-1.5">
                  {bn ? adultRes.asianRiskNoteBn : adultRes.asianRiskNoteEn}
                </div>
              </div>

              <div className="border border-[#E3EAE8] rounded-lg px-4 py-3 flex justify-between text-[15px] tabular-nums">
                <span className="text-[#435652]">{bn ? 'এই উচ্চতায় WHO আদর্শ ওজন পরিসর' : 'WHO Healthy Weight Range'}</span>
                <span className="font-semibold text-[#182B29]">
                  {formatLocalizedNumber(adultRes.healthyMinKg, lang, 1)} – {formatLocalizedNumber(adultRes.healthyMaxKg, lang, 1)}{' '}
                  {bn ? 'কেজি' : 'kg'}
                </span>
              </div>
            </>
          ) : !childRes.supported ? (
            <div className="p-4 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 text-[15px] text-[#182B29]">
              {bn ? childRes.screeningBandBn : childRes.screeningBandEn}
            </div>
          ) : (
            <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35 space-y-1.5">
              <div className="text-[14px] text-[#435652]">
                {bn ? 'শিশু–কিশোর বয়সভিত্তিক BMI-for-Age স্ক্রিনিং' : 'Child/Teen WHO BMI-for-Age Screening'}
              </div>
              <div className="text-[28px] font-bold text-[#182B29] tabular-nums">
                BMI {formatLocalizedNumber(childRes.bmi, lang, 1)}
              </div>
              <div className="text-[15px] font-semibold text-[#075F53]">
                {bn ? childRes.screeningBandBn : childRes.screeningBandEn}
              </div>
              <div className="text-[13px] text-[#435652] tabular-nums">
                {bn
                  ? `এই বয়সে WHO মধ্যক (Median) BMI: ${formatLocalizedNumber(childRes.whoMedianBmi, 'bn', 1)}`
                  : `WHO Median BMI for this age & sex: ${childRes.whoMedianBmi}`}
              </div>
            </div>
          )}
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 4. DAILY CALORIE (BMR & TDEE) CALCULATOR
// ============================================================================
export function CalorieCalculatorWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [age, setAge] = useState('28');
  const [weightKg, setWeightKg] = useState('70');
  const [heightCm, setHeightCm] = useState('170');
  const [activity, setActivity] = useState<ActivityLevel>('moderate');

  const bn = lang === 'bn';
  const res = calculateDailyCalories({
    sex,
    ageYears: Number(age) || 28,
    weightKg: Number(weightKg) || 0,
    heightCm: Number(heightCm) || 0,
    activity,
  });

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="দৈনিক ক্যালরি (BMR/TDEE)"
      breadcrumbEn="Daily Calorie Calculator"
      titleBn="দৈনিক ক্যালরি চাহিদা (BMR ও TDEE) ক্যালকুলেটর"
      titleEn="Daily Calorie Needs (BMR & TDEE) Calculator"
      sourceNoteBn="মিফলিন-সেন্ট জিওর (Mifflin-St Jeor) ক্লিনিক্যাল সূত্র অনুযায়ী হিসাব। গর্ভবতী, স্তন্যদানকারী মা বা ডায়াবেটিস/কিডনি রোগীদের জন্য নিবন্ধিত পুষ্টিবিদ বা চিকিৎসকের ডায়েট চার্ট অনুসরণ করা জরুরি।"
      sourceNoteEn="Calculated with the Mifflin-St Jeor equation. Pregnant/lactating women and patients with medical conditions should follow a clinician's diet plan."
      relatedLinks={relatedExcluding('/calculators/calorie-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'লিঙ্গ' : 'Sex'}</label>
            <select value={sex} onChange={(e) => setSex(e.target.value as 'male' | 'female')} className={INPUT_CLASS}>
              <option value="male">{bn ? 'পুরুষ' : 'Male'}</option>
              <option value="female">{bn ? 'নারী' : 'Female'}</option>
            </select>
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'বয়স (বছর)' : 'Age'}</label>
            <input type="number" min="15" max="90" value={age} onChange={(e) => setAge(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'ওজন (কেজি)' : 'Weight (kg)'}</label>
            <input type="number" min="25" max="220" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'উচ্চতা (সেমি)' : 'Height (cm)'}</label>
            <input type="number" min="100" max="230" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'দৈনিক কর্মচাঞ্চল্য' : 'Activity'}</label>
            <select value={activity} onChange={(e) => setActivity(e.target.value as ActivityLevel)} className={INPUT_CLASS}>
              <option value="sedentary">{bn ? 'কম সক্রিয় (ডেস্ক কাজ)' : 'Sedentary'}</option>
              <option value="light">{bn ? 'হালকা হাঁটা/ব্যায়াম (১–৩ দিন)' : 'Light (1–3 days)'}</option>
              <option value="moderate">{bn ? 'মাঝারি সক্রিয় (৩–৫ দিন)' : 'Moderate (3–5 days)'}</option>
              <option value="active">{bn ? 'বেশি সক্রিয় (৬–৭ দিন)' : 'Active (6–7 days)'}</option>
              <option value="very-active">{bn ? 'কায়িক শ্রম / অ্যাথলেট' : 'Very Active'}</option>
            </select>
          </div>
        </div>

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35">
            <div className="text-[14px] text-[#435652]">
              {bn ? 'বর্তমান ওজন ধরে রাখতে দৈনিক ক্যালরি (TDEE)' : 'Daily Maintenance Calories (TDEE)'}
            </div>
            <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
              {formatLocalizedNumber(res.tdeeMaintenance, lang)} {bn ? 'কিলোক্যালরি / দিন' : 'kcal / day'}
            </div>
          </div>

          <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8] text-[15px] tabular-nums">
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'বিশ্রামকালীন শক্তি ব্যয় (BMR)' : 'Basal Metabolic Rate (BMR)'}</span>
              <span className="font-semibold text-[#182B29]">{formatLocalizedNumber(res.bmr, lang)} kcal</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'ধীরে ওজন কমানোর লক্ষ্য (সুষম ঘাটতি)' : 'Mild Weight Loss Target'}</span>
              <span className="font-semibold text-[#075F53]">{formatLocalizedNumber(res.mildWeightLossKcal, lang)} kcal</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'স্বাস্থ্যকর ওজন বাড়ানোর লক্ষ্য' : 'Mild Weight Gain Target'}</span>
              <span className="font-semibold text-[#182B29]">{formatLocalizedNumber(res.mildWeightGainKcal, lang)} kcal</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'আনুমানিক দৈনিক প্রোটিন নির্দেশনা' : 'Reference Daily Protein'}</span>
              <span className="font-semibold text-[#182B29]">{formatLocalizedNumber(res.proteinGramsPerDay, lang)} {bn ? 'গ্রাম' : 'g'}</span>
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 5. eGFR KIDNEY FUNCTION CALCULATOR (CKD-EPI 2021)
// ============================================================================
export function EgfrCalculatorWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [age, setAge] = useState('45');
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [creatinine, setCreatinine] = useState('1.0');
  const [unit, setUnit] = useState<'mg/dL' | 'umol/L'>('mg/dL');

  const bn = lang === 'bn';
  const res = calculateEgfrCkdEpi2021({
    ageYears: Number(age) || 0,
    sex,
    creatinineValue: Number(creatinine) || 0,
    creatinineUnit: unit,
  });

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="eGFR কিডনি ফাংশন"
      breadcrumbEn="eGFR (CKD-EPI 2021)"
      titleBn="কিডনি ফাংশন (eGFR) ক্যালকুলেটর — CKD-EPI 2021"
      titleEn="eGFR Kidney Function Calculator (CKD-EPI 2021)"
      sourceNoteBn="সূত্র: CKD-EPI 2021 (Race-Free Creatinine Equation, National Kidney Foundation ও KDIGO নির্দেশিকা)। কেবল ১৮+ বছর বয়সী প্রাপ্তবয়স্কদের জন্য প্রযোজ্য। এটি ল্যাব রিপোর্ট বোঝার সহায়ক হিসাব—চিকিৎসা বা ওষুধ পরিবর্তনের আগে অবশ্যই নেফ্রোলজিস্ট বা চিকিৎসকের পরামর্শ নিন।"
      sourceNoteEn="Formula: CKD-EPI 2021 Race-Free Creatinine Equation (NKF / KDIGO standard for adults aged 18+). Informational reference only—always review lab results with a physician."
      relatedLinks={relatedExcluding('/calculators/egfr-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'রোগীর বয়স (১৮+ বছর)' : 'Age (18+ Years)'}
            </label>
            <input type="number" min="1" max="110" value={age} onChange={(e) => setAge(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'লিঙ্গ' : 'Sex'}</label>
            <select value={sex} onChange={(e) => setSex(e.target.value as 'male' | 'female')} className={INPUT_CLASS}>
              <option value="male">{bn ? 'পুরুষ (Male)' : 'Male'}</option>
              <option value="female">{bn ? 'নারী (Female)' : 'Female'}</option>
            </select>
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'সিরাম ক্রিয়েটিনিন (Serum Creatinine)' : 'Serum Creatinine'}
            </label>
            <input type="number" min="0.1" step="0.01" value={creatinine} onChange={(e) => setCreatinine(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'ল্যাব একক' : 'Unit'}</label>
            <select value={unit} onChange={(e) => setUnit(e.target.value as 'mg/dL' | 'umol/L')} className={INPUT_CLASS}>
              <option value="mg/dL">mg/dL</option>
              <option value="umol/L">µmol/L</option>
            </select>
          </div>
        </div>

        <div aria-live="polite" className="pt-2 border-t border-[#E3EAE8]">
          {!res.supported ? (
            <div className="p-4 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 text-[15px] text-[#9D3028]">
              {bn ? res.unsupportedReasonBn : res.unsupportedReasonEn}
            </div>
          ) : (
            <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35 space-y-1.5">
              <div className="text-[14px] text-[#435652]">
                {bn ? 'হিসাবকৃত eGFR (CKD-EPI 2021)' : 'Estimated GFR (CKD-EPI 2021)'}
              </div>
              <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums">
                {formatLocalizedNumber(res.egfr, lang, 1)}{' '}
                <span className="text-[16px] font-medium text-[#435652]">mL/min/1.73m²</span>
              </div>
              <div className="text-[15px] font-semibold text-[#075F53]">
                KDIGO {res.kdigoStage}: {bn ? res.stageDescBn : res.stageDescEn}
              </div>
            </div>
          )}
        </div>
      </div>
    </CalculatorShell>
  );
}
