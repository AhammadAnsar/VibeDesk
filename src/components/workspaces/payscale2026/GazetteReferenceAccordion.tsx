import React, { useMemo, useState } from 'react';
import { ChevronDown, BookOpen } from 'lucide-react';
import { toBanglaDigits } from '../../../utils/banglaAndPolicyLogic';
import {
  NATIONAL_PAY_SCALE_2026_TABLE,
  calculatePensionIncrease2026,
  formatShortGradeName,
  type PayCalcLocale,
} from '../../../utils/nationalPayScale2026Logic';

interface GazetteReferenceAccordionProps {
  locale: PayCalcLocale;
  mode: 'govt' | 'mpo';
}

function fmtMoney(amount: number, locale: PayCalcLocale): string {
  const formatted = Math.round(amount).toLocaleString('en-IN');
  return locale === 'bn' ? `৳${toBanglaDigits(formatted)}` : `৳${formatted}`;
}

export function GazetteReferenceAccordion({ locale, mode }: GazetteReferenceAccordionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [existingNetPension, setExistingNetPension] = useState<number>(15000);
  const bn = locale === 'bn';

  const pensionResult = useMemo(
    () => calculatePensionIncrease2026(existingNetPension),
    [existingNetPension]
  );

  const faqs =
    mode === 'mpo'
      ? bn
        ? [
            {
              q: 'এমপিও শিক্ষক ও কর্মচারীদের বাড়ি ভাড়া ভাতা কত?',
              a: 'অর্থ মন্ত্রণালয় ও শিক্ষা মন্ত্রণালয়ের প্রজ্ঞাপন অনুযায়ী ১ জুলাই ২০২৬ থেকে মূল বেতনের ১৫% হারে (সর্বনিম্ন ২,০০০ টাকা) বাড়ি ভাড়া ভাতা প্রদেয়। ১ নভেম্বর ২০২৫ থেকে ১ম ধাপে ৭.৫% (সর্বনিম্ন ২,০০০ টাকা) কার্যকর ছিল।',
            },
            {
              q: 'এমপিও উৎসব ভাতা ও চিকিৎসা ভাতার বর্তমান হার কত?',
              a: 'শিক্ষক ও কর্মচারী উভয়ের ক্ষেত্রেই বছরে ২টি উৎসব ভাতা মূল বেতনের ৫০% হারে এবং চিকিৎসা ভাতা মাসিক ৫০০ টাকা ও বৈশাখী ভাতা মূল বেতনের ২০% হারে প্রদেয়।',
            },
            {
              q: 'এমপিও বেতন থেকে বাধ্যতামূলক কর্তন কত শতাংশ?',
              a: 'মূল বেতনের ৬% অবসর সুবিধা বোর্ড এবং ৪% কল্যাণ ট্রাস্ট বাবদ মোট ১০% কর্তন করে অবশিষ্ট নিট টাকা ব্যাংকে জমা হয়।',
            },
            {
              q: 'এমপিও শিক্ষক-কর্মচারীগণ কি মাসিক সরকারি পেনশন পান?',
              a: 'না, এমপিওভুক্ত শিক্ষক ও কর্মচারীদের অবসরের বয়স ৬০ বছর এবং অবসরে তাঁরা সরকারি মাসিক পেনশনের পরিবর্তে অবসর সুবিধা বোর্ড ও কল্যাণ ট্রাস্ট থেকে এককালীন অনুদান প্রাপ্য হন।',
            },
          ]
        : [
            {
              q: 'What is the current MPO House Rent Allowance rate?',
              a: 'Under the latest Ministry of Finance and Education circular, MPO House Rent is 15% of basic pay (minimum ৳2,000) effective 1 July 2026 (following Phase 1 at 7.5% min ৳2,000 from 1 Nov 2025).',
            },
            {
              q: 'What are the current MPO Festival and Medical Allowance rates?',
              a: 'Both MPO teachers and staff receive 50% of basic pay per festival (twice yearly), ৳500/month Medical Allowance, and 20% Baishakhi Allowance.',
            },
            {
              q: 'What are the mandatory monthly deductions for MPO staff?',
              a: 'A total of 10% of basic pay is deducted monthly: 6% for the Retirement Benefit Board (TERBB) and 4% for the Welfare Trust before bank disbursement.',
            },
            {
              q: 'Do MPO teachers receive a monthly government pension?',
              a: 'No. Standard MPO retirement age is 60 years, and retirees receive lump-sum benefits from the Retirement Benefit Board and Welfare Trust rather than a monthly government pension.',
            },
          ]
      : bn
      ? [
          {
            q: 'জাতীয় বেতনস্কেল ২০২৬ কবে থেকে কার্যকর হবে?',
            a: 'গেজেটের অনুচ্ছেদ ১(৩) অনুযায়ী ১ জুলাই ২০২৬ থেকে তিন ধাপে বর্ধিত মূল বেতন কার্যকর হবে। ১ম–৯ম গ্রেডে ৪০%, ৭০% ও ১০০% এবং ১০ম–২০তম গ্রেডে ৫০%, ৭৫% ও ১০০% হারে বর্ধিত মূল বেতন প্রদেয়।',
          },
          {
            q: '২০১৫ স্কেল থেকে ২০২৬ স্কেলে মূল বেতন কীভাবে নির্ধারণ হয়?',
            a: 'অনুচ্ছেদ ৫ অনুযায়ী ৩০ জুন ২০২৬ তারিখে আহরিত মূল বেতন ও ২০১৫ স্কেলের প্রারম্ভিক ধাপের পার্থক্য ২০২৬ স্কেলের প্রারম্ভিক ধাপের সাথে যোগ করে সমপরিমাণ বা পরবর্তী উচ্চতর ধাপে নির্ধারণ করা হয়।',
          },
          {
            q: 'চিকিৎসা ভাতা কখন ৩,০০০ থেকে ৪,০০০ টাকা হয়?',
            a: 'অনুচ্ছেদ ১৩ অনুযায়ী ৫০ বছর বয়স পর্যন্ত মাসিক ৩,০০০ টাকা এবং ৫০ বছর ১ দিন বয়স পূর্ণ হলে পিআরএল পর্যন্ত মাসিক ৪,০০০ টাকা চিকিৎসা ভাতা প্রদেয়।',
          },
          {
            q: 'বৈশাখী ও উৎসব ভাতার হার কত?',
            a: 'অনুচ্ছেদ ১৪ ও ১৬ অনুযায়ী বছরে ২টি উৎসব ভাতা মূল বেতনের ১০০% হারে এবং বাংলা নববর্ষ (বৈশাখী) ভাতা আহরিত মূল বেতনের ১৫% হারে প্রদেয়।',
          },
        ]
      : [
          {
            q: 'When does the National Pay Scale 2026 take effect?',
            a: 'Under Clause 1(3) of the Gazette, increased basic pay rolls out in three phases from 1 July 2026: 40%, 70%, and 100% for Grades 1–9, and 50%, 75%, and 100% for Grades 10–20.',
          },
          {
            q: 'How is basic pay fixed from the 2015 scale to the 2026 scale?',
            a: 'Under Clause 5, the difference between your 30 June 2026 basic pay and your grade’s 2015 initial step is added to the 2026 initial step, then matched to the equal or next higher step.',
          },
          {
            q: 'When does Medical Allowance increase from ৳3,000 to ৳4,000?',
            a: 'Under Clause 13, Medical Allowance is ৳3,000/month up to age 50 and increases to ৳4,000/month from age 50 years 1 day until PRL.',
          },
          {
            q: 'What are the Festival and Baishakhi allowance rates?',
            a: 'Under Clauses 14 and 16, Festival Bonus is 100% of basic pay twice yearly and Baishakhi Allowance is 15% of drawn basic pay.',
          },
        ];

  const houseRentMatrix = bn
    ? [
        { group: 'গ্রেড ২০ – ১৬', dhaka: '৬০%', otherCity: '৫০%', otherArea: '৪৫%' },
        { group: 'গ্রেড ১৫ – ১০', dhaka: '৫০%', otherCity: '৪০%', otherArea: '৩৫%' },
        { group: 'গ্রেড ৯ – ৫', dhaka: '৪৫%', otherCity: '৩৫%', otherArea: '৩০%' },
        { group: 'গ্রেড ৪ – ১ ও তদূর্ধ্ব', dhaka: '৪০%', otherCity: '৩০%', otherArea: '২৫%' },
      ]
    : [
        { group: 'Grades 20 – 16', dhaka: '60%', otherCity: '50%', otherArea: '45%' },
        { group: 'Grades 15 – 10', dhaka: '50%', otherCity: '40%', otherArea: '35%' },
        { group: 'Grades 9 – 5', dhaka: '45%', otherCity: '35%', otherArea: '30%' },
        { group: 'Grades 4 – 1 & Above', dhaka: '40%', otherCity: '30%', otherArea: '25%' },
      ];

  return (
    <section
      aria-label={bn ? 'গেজেট ও প্রজ্ঞাপন তথ্য' : 'Gazette & Circular Reference'}
      className="mt-5 border border-slate-300 rounded-2xl bg-white overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        data-testid="gazette-reference-accordion-toggle"
        className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <BookOpen className="w-4 h-4 text-slate-700 shrink-0" />
          <span className="text-sm font-semibold text-slate-900">
            {mode === 'mpo'
              ? bn
                ? 'এমপিও প্রজ্ঞাপন, ভাতার হার ও ২০ গ্রেডের তালিকা'
                : 'MPO Circular, Allowance Rates & 20-Grade Schedule'
              : bn
              ? 'গেজেট ২০২৬ নীতিমালা, পেনশন ও ২০ গ্রেডের তালিকা'
              : 'Gazette 2026 Rules, Pension & 20-Grade Schedule'}
          </span>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-slate-200 space-y-6">
          {/* 1. Core Policy Summary */}
          {mode === 'mpo' ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <h3 className="text-sm font-bold text-slate-900">
                {bn
                  ? 'এমপিও শিক্ষক ও কর্মচারীদের সর্বশেষ বেতন-ভাতা বিধি (২০২৫–২০২৬)'
                  : 'Verified MPO Teacher & Staff Allowance Rules (2025–2026)'}
              </h3>
              <ul className="space-y-1.5 list-disc pl-4">
                <li>
                  {bn
                    ? 'বাড়ি ভাড়া ভাতা: মূল বেতনের ১৫% (সর্বনিম্ন ২,০০০ টাকা), ১ জুলাই ২০২৬ হতে কার্যকর (১ম ধাপে ১ নভেম্বর ২০২৫ হতে ৭.৫% সর্বনিম্ন ২,০০০ টাকা)।'
                    : 'House Rent Allowance: 15% of basic pay (min ৳2,000) effective 1 July 2026 (Phase 1 was 7.5% min ৳2,000 from 1 Nov 2025).'}
                </li>
                <li>
                  {bn
                    ? 'চিকিৎসা ভাতা: মাসিক নির্ধারিত ৫০০ টাকা; উৎসব ভাতা: শিক্ষক ও কর্মচারী উভয়ের জন্যই মূল বেতনের ৫০% (বছরে ২ বার); বৈশাখী ভাতা: ২০%।'
                    : 'Medical Allowance: ৳500/month; Festival Bonus: 50% of basic pay for both teachers and staff (twice/year); Baishakhi: 20%.'}
                </li>
                <li>
                  {bn
                    ? 'বাধ্যতামূলক কর্তন: অবসর সুবিধা বোর্ড ৬% + কল্যাণ ট্রাস্ট ৪% = মোট ১০% মূল বেতন থেকে কর্তন। অবসরের বয়স ৬০ বছর।'
                    : 'Mandatory Deduction: 6% Retirement Benefit Board + 4% Welfare Trust = 10% of basic pay. Standard retirement age: 60 years.'}
                </li>
              </ul>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-slate-900">
                  {bn ? 'তিন ধাপে বাস্তবায়ন সূচি (অনুচ্ছেদ ১(৩))' : 'Three-Phase Rollout (Clause 1(3))'}
                </h3>
                <ul className="space-y-1.5 list-disc pl-4">
                  <li>
                    {bn
                      ? 'জুলাই–ডিসেম্বর ২০২৬: ১ম–৯ম গ্রেডে ৪০% এবং ১০ম–২০তম গ্রেডে ৫০% বর্ধিত মূল বেতন।'
                      : 'Jul–Dec 2026: 40% increase for Grades 1–9 and 50% for Grades 10–20.'}
                  </li>
                  <li>
                    {bn
                      ? 'জানুয়ারি–জুন ২০২৭: ১ম–৯ম গ্রেডে ৭০% এবং ১০ম–২০তম গ্রেডে ৭৫% বর্ধিত মূল বেতন।'
                      : 'Jan–Jun 2027: 70% increase for Grades 1–9 and 75% for Grades 10–20.'}
                  </li>
                  <li>
                    {bn
                      ? '১ জুলাই ২০২৭ হতে: ১০০% পূর্ণ মূল বেতন ও বার্ষিক ইনক্রিমেন্ট।'
                      : 'From 1 Jul 2027: 100% full basic pay with annual increment.'}
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-bold text-slate-900">
                  {bn ? 'বেতন নির্ধারণ সূত্র (অনুচ্ছেদ ৫)' : 'Pay Fixation Rule (Clause 5)'}
                </h3>
                <p>
                  {bn
                    ? '৩০ জুন ২০২৬ তারিখের মূল বেতন থেকে ২০১৫ স্কেলের প্রারম্ভিক ধাপ বিয়োগ করে প্রাপ্ত পার্থক্য ২০২৬ স্কেলের প্রারম্ভিক ধাপের সাথে যোগ করে সমপরিমাণ বা পরবর্তী উচ্চতর ধাপে নির্ধারণ করা হয়।'
                    : 'Subtract the 2015 initial step from your 30 June 2026 basic pay, add that difference to the 2026 initial step, and match the equal or next higher step.'}
                </p>
              </div>
            </div>
          )}

          {/* 2. Govt House Rent Matrix (shown for Govt and for MPO comparison reference) */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900">
              {bn
                ? 'সরকারি বাড়ি ভাড়া ভাতার হার (অনুচ্ছেদ ১৫(৬))'
                : 'Government House Rent Matrix (Clause 15(6))'}
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="bg-slate-50 text-slate-900 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3.5 font-semibold">{bn ? 'গ্রেড' : 'Grades'}</th>
                    <th className="py-2.5 px-3.5 font-semibold">{bn ? 'ঢাকা সিটি' : 'Dhaka City'}</th>
                    <th className="py-2.5 px-3.5 font-semibold">
                      {bn ? 'অন্যান্য সিটি, সাভার ও কক্সবাজার' : 'Other City Corps, Savar & Cox’s Bazar'}
                    </th>
                    <th className="py-2.5 px-3.5 font-semibold">
                      {bn ? 'জেলা ও উপজেলা' : 'District & Upazila'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {houseRentMatrix.map((row) => (
                    <tr key={row.group}>
                      <td className="py-2 px-3.5 font-medium text-slate-900">{row.group}</td>
                      <td className="py-2 px-3.5 text-slate-700 tabular-nums">{row.dhaka}</td>
                      <td className="py-2 px-3.5 text-slate-700 tabular-nums">{row.otherCity}</td>
                      <td className="py-2 px-3.5 text-slate-700 tabular-nums">{row.otherArea}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 3. Clause 8 Pensioner Net Pension Increase Mini-Calculator (Government Mode Only) */}
          {mode === 'govt' && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {bn
                      ? 'অবসরভোগীদের নিট পেনশন বৃদ্ধি (অনুচ্ছেদ ৮)'
                      : 'Pensioner Net Pension Increase (Clause 8)'}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {bn
                      ? '৩০ জুন ২০২৬ তারিখের বিদ্যমান নিট পেনশন লিখুন'
                      : 'Enter existing net monthly pension as of 30 June 2026'}
                  </p>
                </div>
                <div className="w-full sm:w-52">
                  <label
                    htmlFor="gazette-pension-input"
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    {bn ? 'বিদ্যমান নিট পেনশন (টাকা)' : 'Current Net Pension (BDT)'}
                  </label>
                  <input
                    id="gazette-pension-input"
                    type="number"
                    min={1000}
                    max={150000}
                    step={500}
                    value={existingNetPension}
                    onChange={(e) =>
                      setExistingNetPension(Math.max(1000, Number(e.target.value) || 0))
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg tabular-nums text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="bg-white border border-slate-200 rounded-lg px-3 py-2.5">
                  <div className="text-slate-500">{bn ? 'বৃদ্ধির হার' : 'Increase Rate'}</div>
                  <div className="font-bold text-slate-900 tabular-nums mt-0.5 text-sm">
                    {bn
                      ? `${toBanglaDigits(pensionResult.increaseRatePercent)}%`
                      : `${pensionResult.increaseRatePercent}%`}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg px-3 py-2.5">
                  <div className="text-slate-500">{bn ? 'জুলাই–ডিসে ২০২৬' : 'Jul–Dec 2026'}</div>
                  <div className="font-bold text-slate-900 tabular-nums mt-0.5 text-sm">
                    {fmtMoney(pensionResult.phase1JulDec2026NetPension, locale)}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg px-3 py-2.5">
                  <div className="text-slate-500">{bn ? 'জানু–জুন ২০২৭' : 'Jan–Jun 2027'}</div>
                  <div className="font-bold text-slate-900 tabular-nums mt-0.5 text-sm">
                    {fmtMoney(pensionResult.phase2JanJun2027NetPension, locale)}
                  </div>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2.5">
                  <div className="text-emerald-800">{bn ? 'পূর্ণাঙ্গ নিট পেনশন' : 'Full 2026 Pension'}</div>
                  <div className="font-bold text-emerald-800 tabular-nums mt-0.5 text-sm">
                    {fmtMoney(pensionResult.determinedNetPension2026, locale)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. 20-Grade Comparison Table */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900">
              {bn
                ? '২০১৫ ও ২০২৬ স্কেলের ২০ গ্রেডের তুলনামূলক তালিকা'
                : '2015 vs 2026 National Pay Scale Comparison (All Grades)'}
            </h3>
            <div className="overflow-x-auto max-h-72 border border-slate-200 rounded-xl">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="sticky top-0 bg-slate-50 text-slate-900 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">{bn ? 'গ্রেড' : 'Grade'}</th>
                    <th className="py-2.5 px-3 font-semibold text-right">
                      {bn ? '২০১৫ স্কেল' : '2015 Scale'}
                    </th>
                    <th className="py-2.5 px-3 font-semibold text-right">
                      {bn ? '২০২৬ স্কেল' : '2026 Scale'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {NATIONAL_PAY_SCALE_2026_TABLE.map((row) => {
                    const min15 = row.steps2015[0];
                    const max15 = row.steps2015[row.steps2015.length - 1];
                    const min26 = row.steps2026[0];
                    const max26 = row.steps2026[row.steps2026.length - 1];
                    return (
                      <tr key={row.gradeId}>
                        <td className="py-2 px-3 font-medium text-slate-900 whitespace-nowrap">
                          {formatShortGradeName(row, locale)}
                        </td>
                        <td className="py-2 px-3 text-right text-slate-500 tabular-nums whitespace-nowrap">
                          {min15 === max15
                            ? fmtMoney(min15, locale)
                            : `${fmtMoney(min15, locale)} – ${fmtMoney(max15, locale)}`}
                        </td>
                        <td className="py-2 px-3 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                          {min26 === max26
                            ? fmtMoney(min26, locale)
                            : `${fmtMoney(min26, locale)} – ${fmtMoney(max26, locale)}`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 5. Concise FAQs */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              {bn ? 'সাধারণ জিজ্ঞাসা' : 'Frequently Asked Questions'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {faqs.map((item) => (
                <div key={item.q} className="space-y-1">
                  <h4 className="text-xs sm:text-sm font-semibold text-slate-900">{item.q}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
