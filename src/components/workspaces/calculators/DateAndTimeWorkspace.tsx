import React, { useState, useEffect } from 'react';
import { useSiteLocale } from '../../../context/LocaleContext';
import { AlertCircle } from 'lucide-react';
import { calculateDateDifference } from '../../../utils/toolLogic';
import {
  calculateTimeInterval,
  countWeekendWorkingDays,
} from '../../../utils/batch1CalculatorLogic';
import {
  formatLocalizedNumber,
  getLocalTodayIso,
  toBanglaDigits,
} from '../../../utils/numberFormat';
import { CalculatorShell, CalcModeTab, CalcRelatedLink } from './CalculatorShell';

type DateTimeMode = 'date' | 'time';

const MODES: CalcModeTab[] = [
  { id: 'date', labelBn: 'দুই তারিখের ব্যবধান', labelEn: 'Date Difference' },
  { id: 'time', labelBn: 'সময় ক্যালকুলেটর (ঘণ্টা ও মিনিট)', labelEn: 'Time Interval' },
];

const RELATED_LINKS: CalcRelatedLink[] = [
  {
    path: '/calculators/age-calculator/',
    labelBn: 'বয়স ক্যালকুলেটর',
    labelEn: 'Age Calculator',
    noteBn: 'জন্মতারিখ, চাকরির কাট-অফ ও পার্থক্য',
    noteEn: 'DOB, job cutoff & age difference',
  },
  {
    path: '/calculators/basic-calculator/',
    labelBn: 'সাধারণ ও বৈজ্ঞানিক ক্যালকুলেটর',
    labelEn: 'Basic, Scientific & Binary',
    noteBn: 'দৈনন্দিন, সায়েন্টিফিক ও বাইনারি হিসাব',
    noteEn: 'Standard, scientific & binary math',
  },
];

function readInitialMode(): DateTimeMode {
  if (typeof window === 'undefined') return 'date';
  return new URLSearchParams(window.location.search).get('mode') === 'time' ? 'time' : 'date';
}

interface DateAndTimeWorkspaceProps {
  onNavigate?: (path: string) => void;
}

export function DateAndTimeWorkspace({ onNavigate }: DateAndTimeWorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [mode, setMode] = useState<DateTimeMode>(readInitialMode);

  // Date mode
  const today = getLocalTodayIso();
  const [startDate, setStartDate] = useState<string>('2026-01-01');
  const [endDate, setEndDate] = useState<string>(today);
  const [includeEnd, setIncludeEnd] = useState<boolean>(false);
  const [weekendScheme, setWeekendScheme] = useState<'bd_fri_sat' | 'intl_sat_sun'>('bd_fri_sat');

  // Time mode
  const [startTime, setStartTime] = useState<string>('09:00');
  const [endTime, setEndTime] = useState<string>('17:30');
  const [allowOvernight, setAllowOvernight] = useState<boolean>(true);

  const handleModeSwitch = (nextId: string) => {
    const next = nextId as DateTimeMode;
    setMode(next);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (next === 'date') url.searchParams.delete('mode');
      else url.searchParams.set('mode', next);
      window.history.replaceState({}, '', `${url.pathname}${url.search}`);
    }
  };

  useEffect(() => {
    const onPop = () => setMode(readInitialMode());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const dateDiff = calculateDateDifference(startDate, endDate, includeEnd);
  const workCounts = countWeekendWorkingDays(startDate, endDate, weekendScheme, includeEnd);
  const timeRes = calculateTimeInterval(startTime, endTime, allowOvernight);

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      titleBn="তারিখ ও সময় ক্যালকুলেটর"
      titleEn="Date & Time Interval Calculator"
      breadcrumbBn="তারিখ ও সময়"
      breadcrumbEn="Date & Time"
      modes={MODES}
      activeMode={mode}
      onModeChange={handleModeSwitch}
      onNavigate={onNavigate}
      relatedLinks={RELATED_LINKS}
      sourceNoteBn="বাংলাদেশের সরকারি ও অফিসিয়াল কর্মদিবসের ক্ষেত্রে শুক্র ও শনিবার সাপ্তাহিক ছুটি ধরা হয়েছে। সরকারি গেজেটেড সাধারণ ছুটি এই তালিকায় স্বয়ংক্রিয়ভাবে বাদ পড়ে না।"
      sourceNoteEn="Bangladesh workweek excludes Friday and Saturday; gazetted public holidays are not automatically subtracted."
    >
      {mode === 'date' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="dt-start" className="block text-base font-semibold text-[#182B29] mb-1.5">
                {lang === 'bn' ? 'শুরুর তারিখ' : 'Start Date'}
              </label>
              <input
                id="dt-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[46px]"
              />
            </div>
            <div>
              <label htmlFor="dt-end" className="block text-base font-semibold text-[#182B29] mb-1.5">
                {lang === 'bn' ? 'শেষের তারিখ' : 'End Date'}
              </label>
              <input
                id="dt-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[46px]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2.5 text-base text-[#182B29] cursor-pointer">
              <input
                type="checkbox"
                checked={includeEnd}
                onChange={(e) => setIncludeEnd(e.target.checked)}
                className="w-4 h-4 accent-[#075F53]"
              />
              <span>{lang === 'bn' ? 'শেষের তারিখ অন্তর্ভুক্ত করুন (+১ দিন)' : 'Include end date (+1 day)'}</span>
            </label>

            <div className="flex items-center gap-2">
              <label htmlFor="dt-weekend" className="text-sm font-semibold text-[#435652]">
                {lang === 'bn' ? 'সাপ্তাহিক ছুটি:' : 'Weekend:'}
              </label>
              <select
                id="dt-weekend"
                value={weekendScheme}
                onChange={(e) => setWeekendScheme(e.target.value as 'bd_fri_sat' | 'intl_sat_sun')}
                className="px-3 py-1.5 text-sm bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[40px]"
              >
                <option value="bd_fri_sat">{lang === 'bn' ? 'শুক্র–শনি (বাংলাদেশ)' : 'Fri–Sat (Bangladesh)'}</option>
                <option value="intl_sat_sun">{lang === 'bn' ? 'শনি–রবি (আন্তর্জাতিক)' : 'Sat–Sun (International)'}</option>
              </select>
            </div>
          </div>

          <div aria-live="polite" className="space-y-4">
            <div className="p-5 rounded-xl bg-[#EDF5F3] border border-[#075F53]/35">
              <div className="text-sm font-medium text-[#435652]">
                {lang === 'bn' ? 'মোট সময়ের ব্যবধান' : 'Calendar Duration'}
              </div>
              <div className="text-2xl sm:text-3xl font-bold tabular-nums text-[#182B29] mt-1">
                {lang === 'bn'
                  ? `${toBanglaDigits(dateDiff.years)} বছর ${toBanglaDigits(dateDiff.months)} মাস ${toBanglaDigits(dateDiff.days)} দিন`
                  : `${dateDiff.years} years ${dateDiff.months} months ${dateDiff.days} days`}
              </div>
            </div>

            <div className="overflow-x-auto border border-[#E3EAE8] rounded-xl">
              <table className="w-full text-left border-collapse text-base">
                <tbody className="divide-y divide-[#E3EAE8]">
                  <tr className="bg-[#FFFFFF]">
                    <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                      {lang === 'bn' ? 'মোট দিন' : 'Total Calendar Days'}
                    </th>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#182B29]">
                      {formatLocalizedNumber(workCounts.totalDays, lang)} {lang === 'bn' ? 'দিন' : 'days'}
                    </td>
                  </tr>
                  <tr className="bg-[#F5F7F6]">
                    <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                      {lang === 'bn' ? 'সপ্তাহ হিসেবে' : 'In Weeks'}
                    </th>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#182B29]">
                      {formatLocalizedNumber(dateDiff.totalWeeks, lang)} {lang === 'bn' ? 'সপ্তাহ' : 'weeks'}{' '}
                      {formatLocalizedNumber(dateDiff.remainingDaysAfterWeeks, lang)} {lang === 'bn' ? 'দিন' : 'days'}
                    </td>
                  </tr>
                  <tr className="bg-[#FFFFFF]">
                    <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                      {lang === 'bn' ? 'কর্মদিবস' : 'Working Days'}
                    </th>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#075F53]">
                      {formatLocalizedNumber(workCounts.workingDays, lang)} {lang === 'bn' ? 'দিন' : 'days'}
                    </td>
                  </tr>
                  <tr className="bg-[#F5F7F6]">
                    <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                      {lang === 'bn' ? 'সাপ্তাহিক ছুটির দিন' : 'Weekend Days'}
                    </th>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#182B29]">
                      {formatLocalizedNumber(workCounts.weekendDays, lang)} {lang === 'bn' ? 'দিন' : 'days'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="tm-start" className="block text-base font-semibold text-[#182B29] mb-1.5">
                {lang === 'bn' ? 'শুরুর সময়' : 'Start Time'}
              </label>
              <input
                id="tm-start"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[46px]"
              />
            </div>
            <div>
              <label htmlFor="tm-end" className="block text-base font-semibold text-[#182B29] mb-1.5">
                {lang === 'bn' ? 'শেষের সময়' : 'End Time'}
              </label>
              <input
                id="tm-end"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[46px]"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 text-base text-[#182B29] cursor-pointer">
            <input
              type="checkbox"
              checked={allowOvernight}
              onChange={(e) => setAllowOvernight(e.target.checked)}
              className="w-4 h-4 accent-[#075F53]"
            />
            <span>
              {lang === 'bn'
                ? 'শেষের সময় ছোট হলে পরের দিন (রাতের শিফট) ধরুন'
                : 'Treat earlier end time as next day (overnight shift)'}
            </span>
          </label>

          <div aria-live="polite">
            {!timeRes.valid ? (
              <div role="alert" className="flex items-center gap-2 p-4 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 text-[#9D3028] text-base">
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>
                  {lang === 'bn'
                    ? 'শেষের সময় শুরুর সময়ের পরের হতে হবে অথবা রাতের শিফট চালু করুন।'
                    : 'End time must be after start time, or enable overnight shift.'}
                </span>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-5 rounded-xl bg-[#EDF5F3] border border-[#075F53]/35">
                  <div className="text-sm font-medium text-[#435652]">
                    {lang === 'bn' ? 'মোট সময়ের ব্যাপ্তি' : 'Elapsed Duration'}
                    {timeRes.crossedMidnight
                      ? lang === 'bn'
                        ? ' (পরের দিন পর্যন্ত)'
                        : ' (overnight)'
                      : ''}
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold tabular-nums text-[#182B29] mt-1">
                    {lang === 'bn'
                      ? `${toBanglaDigits(timeRes.hours)} ঘণ্টা ${toBanglaDigits(timeRes.minutes)} মিনিট`
                      : `${timeRes.hours} hours ${timeRes.minutes} minutes`}
                  </div>
                </div>

                <div className="overflow-x-auto border border-[#E3EAE8] rounded-xl">
                  <table className="w-full text-left border-collapse text-base">
                    <tbody className="divide-y divide-[#E3EAE8]">
                      <tr className="bg-[#FFFFFF]">
                        <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                          {lang === 'bn' ? 'দশমিক ঘণ্টা' : 'Decimal Hours'}
                        </th>
                        <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#182B29]">
                          {formatLocalizedNumber(timeRes.decimalHours, lang, { maximumFractionDigits: 2 })}{' '}
                          {lang === 'bn' ? 'ঘণ্টা' : 'hrs'}
                        </td>
                      </tr>
                      <tr className="bg-[#F5F7F6]">
                        <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                          {lang === 'bn' ? 'মোট মিনিট' : 'Total Minutes'}
                        </th>
                        <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#182B29]">
                          {formatLocalizedNumber(timeRes.totalMinutes, lang)}{' '}
                          {lang === 'bn' ? 'মিনিট' : 'mins'}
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
