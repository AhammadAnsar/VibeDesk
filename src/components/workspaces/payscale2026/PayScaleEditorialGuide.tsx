import React from 'react';
import type { PayCalcLocale } from '../../../utils/nationalPayScale2026Logic';

interface PayScaleEditorialGuideProps {
  mode: 'govt' | 'mpo';
  locale: PayCalcLocale;
  onNavigate?: (path: string) => void;
}

function PayScaleRelatedLinks({
  mode,
  bn,
  onNavigate,
}: {
  mode: 'govt' | 'mpo';
  bn: boolean;
  onNavigate?: (path: string) => void;
}) {
  const links = bn
    ? [
        mode === 'mpo'
          ? { label: 'সরকারি বেতন স্কেল ২০২৬ ক্যালকুলেটর', path: '/calculators/salary-calculator/' }
          : { label: 'এমপিও শিক্ষক বেতন ক্যালকুলেটর', path: '/calculators/mpo-salary-calculator/' },
        { label: 'পে-ফিক্সেশন ও উচ্চতর স্কেল ফরম', path: '/forms/pay-fixation-higher-scale/' },
        { label: 'বার্ষিক গোপনীয় অনুবেদন ফরম', path: '/forms/govt-acr-form/' },
        { label: 'পেনশন ও পারিবারিক পেনশন ফরম', path: '/forms/pension-family-pension/' },
        { label: 'সরকারি চাকরিজীবী ফরমসমূহ', path: '/forms/?cat=govt-employee' },
        { label: 'সকল ক্যালকুলেটর', path: '/calculators/' },
      ]
    : [
        mode === 'mpo'
          ? { label: 'Govt Pay Scale 2026 Calculator', path: '/calculators/salary-calculator/' }
          : { label: 'MPO Teacher Salary Calculator', path: '/calculators/mpo-salary-calculator/' },
        { label: 'Pay Fixation & Higher Scale Form', path: '/forms/pay-fixation-higher-scale/' },
        { label: 'Annual Confidential Report Form', path: '/forms/govt-acr-form/' },
        { label: 'Pension & Family Pension Form', path: '/forms/pension-family-pension/' },
        { label: 'Government Employee Forms', path: '/forms/?cat=govt-employee' },
        { label: 'All Calculators', path: '/calculators/' },
      ];

  return (
    <div className="space-y-3 pt-4 border-t border-slate-200">
      <h3 className="text-sm font-bold text-slate-900">
        {bn ? 'সম্পর্কিত বেতন ক্যালকুলেটর ও অফিশিয়াল ফরম' : 'Related Salary Calculators & Official Forms'}
      </h3>
      <div className="flex flex-wrap gap-2">
        {links.map((item) => (
          <a
            key={item.path}
            href={item.path}
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate(item.path);
              }
            }}
            className="inline-flex items-center px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-[#0E2A47] text-xs font-semibold text-slate-800 hover:text-[#0E2A47] transition-colors"
          >
            {item.label}
          </a>
        ))}
      </div>
    </div>
  );
}

export function PayScaleEditorialGuide({ mode, locale, onNavigate }: PayScaleEditorialGuideProps) {
  const bn = locale === 'bn';

  if (mode === 'mpo') {
    const mpoFaqs = bn
      ? [
          {
            q: 'বর্তমানে এমপিওভুক্ত শিক্ষক ও কর্মচারীদের বাড়ি ভাড়া ও চিকিৎসা ভাতা কত?',
            a: 'সর্বশেষ প্রজ্ঞাপন অনুসারে ১ জুলাই ২০২৬ থেকে এমপিওভুক্ত শিক্ষক ও কর্মচারীরা মূল বেতনের ১৫% হারে (সর্বনিম্ন ৳২,০০০) বাড়ি ভাড়া ভাতা পান। এর পাশাপাশি মাসিক ৳৫০০ চিকিৎসা ভাতা এবং বৈশাখী ভাতা হিসেবে মূল বেতনের ২০% প্রদেয়।',
          },
          {
            q: 'এমপিও উৎসব ভাতা কত শতাংশ হারে দেওয়া হয়?',
            a: 'শিক্ষক ও কর্মচারী উভয়ের ক্ষেত্রেই বছরে দুটি উৎসব ভাতা (ঈদ বা সমপর্যায়ের ধর্মীয় উৎসব) নির্ধারিত মূল বেতনের ৫০% হারে দেওয়া হয়। ক্যালকুলেটরে তুলনার সুবিধার্থে ১০০% সরকারি সমতা হার দেখার অপশনও রয়েছে।',
          },
          {
            q: 'ব্যাংকে বেতন জমার আগে ১০% কর্তন কোন খাতে কাটা হয়?',
            a: 'এমপিও বেতনের মূল বেতন অংশ থেকে প্রতি মাসে বাধ্যতামূলকভাবে ৬% বেসরকারি শিক্ষা প্রতিষ্ঠান শিক্ষক ও কর্মচারী অবসর সুবিধা বোর্ড (TERBB) এবং ৪% কল্যাণ ট্রাস্ট তহবিলে—মোট ১০% কর্তন করা হয়।',
          },
          {
            q: 'এমপিও শিক্ষকদের অবসরের বয়সসীমা ও প্রারম্ভিক গ্রেড কত?',
            a: 'এমপিওভুক্ত শিক্ষক ও কর্মচারীদের সাধারণ অবসরের বয়স ৬০ বছর। প্রভাষক ৯ম গ্রেড, প্রধান শিক্ষক ৭ম গ্রেড, সহকারী শিক্ষক (বিএড প্রাপ্ত) ১০ম গ্রেড ও বিএড-বিহীন ১১তম গ্রেড এবং অফিস সহায়ক ২০তম গ্রেডে বেতন পান।',
          },
        ]
      : [
          {
            q: 'What are the current MPO House Rent and Medical Allowance rates?',
            a: 'Under the current circular effective 1 July 2026, MPO teachers and staff receive 15% of basic pay (minimum ৳2,000) as House Rent Allowance, along with ৳500/month Medical Allowance and a 20% Baishakhi Allowance.',
          },
          {
            q: 'How much Festival Bonus do MPO teachers and staff receive?',
            a: 'Both MPO teachers and employees receive 50% of their basic pay twice a year as Festival Bonus. The calculator also provides a 100% parity toggle to compare against full government scales.',
          },
          {
            q: 'Why is 10% deducted from MPO monthly basic pay before bank transfer?',
            a: 'Every month, 6% is deducted for the Non-Government Educational Institutions Teachers & Employees Retirement Benefit Board (TERBB) and 4% for the Welfare Trust, totaling a 10% statutory deduction from basic pay.',
          },
          {
            q: 'What is the retirement age and typical starting grade for MPO staff?',
            a: 'The standard retirement age for MPO teachers and staff is 60 years. College Lecturers start at Grade 9, Head Teachers at Grade 7, Assistant Teachers at Grade 10 (with B.Ed.) or Grade 11, and Office Assistants at Grade 20.',
          },
        ];

    return (
      <section
        aria-label={bn ? 'এমপিও বেতন হিসাবের নিয়ম ও নির্দেশিকা' : 'MPO Salary Calculation Guide'}
        className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6 text-slate-700"
      >
        <div className="space-y-2">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            {bn
              ? 'এমপিও শিক্ষক ও কর্মচারীদের ২০২৬ বেতন কাঠামো ও হিসাব পদ্ধতি'
              : 'MPO Teacher & Staff Salary Structure and Calculation Methodology'}
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            {bn
              ? 'বেসরকারি এমপিওভুক্ত স্কুল, কলেজ, মাদ্রাসা ও কারিগরি প্রতিষ্ঠানের শিক্ষক-কর্মচারীদের মূল বেতন জাতীয় বেতনস্কেলের ধাপ অনুসারে নির্ধারিত হয়, তবে বাড়ি ভাড়া, চিকিৎসা ভাতা ও অবসর কর্তন পৃথক শিক্ষা মন্ত্রণালয় ও অর্থ মন্ত্রণালয়ের প্রজ্ঞাপন দ্বারা পরিচালিত হয়। এই টুলটি ২০১৫ স্কেলের বর্তমান ধাপ থেকে ২০২৬ স্কেলে সম্ভাব্য মূল বেতন নির্ধারণ করে ব্যাংক প্রাপ্য নিট বেতন দেখায়।'
              : 'Monthly pay for MPO-listed school, college, madrasa, and technical teachers follows the National Pay Scale grade steps for basic salary, while allowances and statutory deductions follow specific Ministry of Education and Finance Division circulars. This calculator maps your current 2015 step into the 2026 pay scale and computes net bank-receivable salary.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-2">
            <h3 className="text-sm font-bold text-slate-900">
              {bn ? 'প্রচলিত এমপিও বনাম পূর্ণ সরকারি গেজেট তুলনা' : 'Current MPO Rates vs. Full Gazette Comparison'}
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
              {bn
                ? 'ডিফল্ট মোডে ১৫% বাড়ি ভাড়া (সর্বনিম্ন ৳২,০০০), ৳৫০০ চিকিৎসা ভাতা এবং ৫০% উৎসব ভাতা ধরে নিট বেতন হিসাব হয়। উপরের "ভাতার কাঠামো" থেকে সরকারি গেজেট ২০২৬ হার নির্বাচন করলে কর্মস্থল অনুযায়ী ২৫%–৬০% বাড়ি ভাড়া ও ৳৩,০০০/৳৪,০০০ চিকিৎসা ভাতার পূর্ণ তুলনামূলক হিসাব দেখা যায়।'
                : 'By default, net pay uses 15% House Rent (minimum ৳2,000), ৳500 Medical Allowance, and 50% Festival Bonus. Switching Allowance Structure to Govt Gazette 2026 Rates shows how location-based 25%–60% house rent and ৳3,000/৳4,000 medical allowances affect gross and net totals.'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-2">
            <h3 className="text-sm font-bold text-slate-900">
              {bn ? 'হিসাবের বাস্তব উদাহরণ (গ্রেড ৯, ধাপ ১)' : 'Worked Calculation Example (Grade 9, Step 1)'}
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
              {bn
                ? '২০১৫ স্কেলে ৯ম গ্রেডের প্রারম্ভিক মূল বেতন ৳২২,০০০। ২০২৬ স্কেলে প্রারম্ভিক মূল বেতন ৳৪৪,০০০ হলে ১ জুলাই ২০২৬-এ একটি ইনক্রিমেন্টসহ মূল বেতন দাঁড়ায় ৳৪৬,২০০। এর ১৫% বাড়ি ভাড়া ৳৬,৯৩০ এবং ৳৫০০ চিকিৎসা ভাতাসহ মোট প্রাপ্য ৳৫৩,৬৩০; যেখান থেকে ১০% বা ৳৪,৬২০ অবসর-কল্যাণ কর্তন বাদে ব্যাংকে নিট প্রাপ্য হয় ৳৪৯,০১০।'
                : 'A Grade 9 Lecturer starting at ৳22,000 (2015 scale) maps to ৳44,000 in the 2026 scale and receives one annual increment on 1 July 2026 to ৳46,200. Adding 15% house rent (৳6,930) and ৳500 medical yields ৳53,630 gross; subtracting the 10% TERBB/Welfare deduction (৳4,620) gives ৳49,010 net monthly bank pay.'}
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-200">
          <h3 className="text-base font-bold text-slate-900">
            {bn ? 'এমপিও বেতন-ভাতা সংক্রান্ত সাধারণ জিজ্ঞাসা' : 'Frequently Asked Questions on MPO Salary'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mpoFaqs.map((item) => (
              <div key={item.q} className="space-y-1">
                <h4 className="text-xs sm:text-sm font-bold text-slate-900">{item.q}</h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>

        <PayScaleRelatedLinks mode="mpo" bn={bn} onNavigate={onNavigate} />

        <p className="text-xs text-slate-500 border-t border-slate-200 pt-3 leading-relaxed">
          {bn
            ? 'বিশেষ দ্রষ্টব্য: এই হিসাবটি গেজেট ও প্রজ্ঞাপন ভিত্তিক একটি তথ্যমূলক প্রাক্কলন মাত্র। চূড়ান্ত বিল ও ইএফটি (EFT) পে-অর্ডার মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (মাউশি) ও সংশ্লিষ্ট মন্ত্রণালয়ের অনুমোদনের ওপর নির্ভরশীল।'
            : 'Note: Figures shown here are informational estimates derived from published circulars. Final monthly EFT disbursements depend on official approval from DSHE and the Ministry of Education.'}
        </p>
      </section>
    );
  }

  const govtFaqs = bn
    ? [
        {
          q: '২০১৫ বেতন স্কেল থেকে ২০২৬ স্কেলে মূল বেতন কীভাবে নির্ধারণ (পে-ফিক্সেশন) হয়?',
          a: '৩০ জুন ২০২৬ তারিখের মূল বেতন থেকে ২০১৫ স্কেলের নিজ গ্রেডের প্রারম্ভিক ধাপ বিয়োগ করে যে ব্যবধান পাওয়া যায়, তা ২০২৬ স্কেলের প্রারম্ভিক ধাপের সাথে যোগ করা হয়। যোগফল ২০২৬ স্কেলের কোনো ধাপের সমান না হলে পরবর্তী উচ্চতর ধাপে বেতন নির্ধারিত হয় এবং ৬ মাস চাকরি পূর্ণ হলে ১ জুলাই ২০২৬-এ একটি ইনক্রিমেন্ট যুক্ত হয়।',
        },
        {
          q: 'তিন ধাপে বর্ধিত মূল বেতন কার্যকর বলতে কী বোঝায়?',
          a: 'গেজেটের অনুচ্ছেদ ১(৩) অনুসারে বর্ধিত মূল বেতন ১ জুলাই ২০২৬ থেকে ধাপে ধাপে কার্যকর হয়: জুলাই–ডিসেম্বর ২০২৬-এ ১ম–৯ম গ্রেডে ৪০% ও ১০ম–২০তম গ্রেডে ৫০%, জানুয়ারি–জুন ২০২৭-এ ৭০% ও ৭৫% এবং ১ জুলাই ২০২৭ থেকে ১০০% মূল বেতন প্রদেয়।',
        },
        {
          q: 'চিকিৎসা ভাতা ৳৩,০০০ থেকে কখন ৳৪,০০০ টাকা হয়?',
          a: 'জন্ম তারিখের ভিত্তিতে কর্মচারীর বয়স ৫০ বছর ১ দিন পূর্ণ হলে চিকিৎসা ভাতা মাসিক ৳৩,০০০ থেকে বেড়ে ৳৪,০০০ টাকা হয় এবং অবসর-পূর্ব ছুটি (পিআরএল) পর্যন্ত বহাল থাকে।',
        },
        {
          q: 'অবসরের তারিখ ও পিআরএল হিসাব কীভাবে বের করা হয়?',
          a: 'জন্ম তারিখের সাথে ৫৯ বছর (সাধারণ কর্মচারী) বা ৬০ বছর (মুক্তিযোদ্ধা কোটা) যোগ করে ৫৯/৬০তম জন্মদিনের পূর্বের দিনটিকে অবসর বা পিআরএল গমনের তারিখ হিসেবে দেখানো হয়।',
        },
      ]
    : [
        {
          q: 'How does Pay Fixation work from the 2015 Pay Scale to the 2026 Pay Scale?',
          a: 'Subtract your grade’s 2015 initial basic pay from your basic pay on 30 June 2026, then add that difference to your grade’s 2026 initial basic pay. If the sum falls between steps, pay is fixed at the next higher step, followed by one annual increment on 1 July 2026 if eligible.',
        },
        {
          q: 'What does the three-phase rollout of increased basic pay mean?',
          a: 'Under Clause 1(3), increased basic pay phases in from 1 July 2026: 40% (Grades 1–9) and 50% (Grades 10–20) for Jul–Dec 2026; 70% and 75% for Jan–Jun 2027; and 100% full basic pay from 1 July 2027.',
        },
        {
          q: 'When does Medical Allowance increase from ৳3,000 to ৳4,000?',
          a: 'Once an employee crosses 50 years of age (50 years and 1 day) based on Date of Birth, monthly Medical Allowance increases from ৳3,000 to ৳4,000 until retirement/PRL.',
        },
        {
          q: 'How are retirement date and yearly increments projected?',
          a: 'Using your Date of Birth and selected retirement age (59 general, 60 freedom fighter), the calculator determines your exact retirement day and projects annual basic increments across each fiscal year.',
        },
      ];

  return (
    <section
      aria-label={bn ? 'জাতীয় বেতনস্কেল ২০২৬ হিসাব নির্দেশিকা' : 'National Pay Scale 2026 Guide'}
      className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6 text-slate-700"
    >
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900">
          {bn
            ? 'জাতীয় বেতনস্কেল ২০২৬: পে-ফিক্সেশন ও ভাতা হিসাবের নিয়মাবলি'
            : 'National Pay Scale 2026: Pay Fixation & Allowance Rules'}
        </h2>
        <p className="text-sm leading-relaxed text-slate-600">
          {bn
            ? 'অর্থ বিভাগের চাকরি (বেতন ও ভাতাদি) আদেশ, ২০২৬ (এস. আর. ও. নং ৩৪৭-আইন/২০২৬) অনুযায়ী সরকারি কর্মকর্তা ও কর্মচারীদের ২০১৫ স্কেলের বর্তমান ধাপ থেকে ২০২৬ স্কেলে মূল বেতন নির্ধারণ, কর্মস্থলভিত্তিক বাড়ি ভাড়া, চিকিৎসা ভাতা, শিক্ষা সহায়ক ভাতা এবং অবসর পর্যন্ত বার্ষিক ইনক্রিমেন্ট হিসাব করার জন্য এই ক্যালকুলেটরটি তৈরি করা হয়েছে।'
            : 'Built on the Finance Division Services (Pay and Allowances) Order, 2026 (S.R.O. No. 347-Law/2026), this workspace computes 2015-to-2026 basic pay fixation, posting-tier house rent, age-tiered medical allowance, GPF deductions, and year-by-year increment projections until retirement.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-2">
          <h3 className="text-sm font-bold text-slate-900">
            {bn ? 'বেতন নির্ধারণের ধাপভিত্তিক উদাহরণ (গ্রেড ১১, ধাপ ৩)' : 'Worked Fixation Example (Grade 11, Step 3)'}
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
            {bn
              ? '২০১৫ স্কেলে গ্রেড ১১-এর প্রারম্ভিক ধাপ ৳১২,৫০০ এবং ৩য় ধাপ ৳১৩,৭৯০ (ব্যবধান ৳১,২৯০)। ২০২৬ স্কেলের প্রারম্ভিক ধাপ ৳২৫,০০০-এর সাথে ৳১,২৯০ যোগ করলে হয় ৳২৬,২৯০—যা পরবর্তী উচ্চতর ধাপ ৳২৭,৫৬০-এ নির্ধারিত হয় এবং ১ জুলাই ২০২৬-এ ১টি ইনক্রিমেন্টসহ মূল বেতন দাঁড়ায় ৳২৮,৯৪০।'
              : 'In the 2015 scale, Grade 11 starts at ৳12,500 and Step 3 is ৳13,790 (difference ৳1,290). Adding ৳1,290 to the 2026 initial step (৳25,000) gives ৳26,290, which snaps to the next higher step (৳27,560) and receives one increment on 1 July 2026 to reach ৳28,940.'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-2">
          <h3 className="text-sm font-bold text-slate-900">
            {bn ? 'বাড়ি ভাড়া, ভাতা ও জিপিএফ কর্তনের হিসাব' : 'House Rent, Allowances & GPF Deductions'}
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
            {bn
              ? 'ঢাকা সিটি কর্পোরেশন, অন্যান্য সিটি কর্পোরেশন/সাভার/কক্সবাজার এবং জেলা-উপজেলা ভেদে বাড়ি ভাড়া ২৫% থেকে ৬০% পর্যন্ত নির্ধারিত। এর সাথে বয়সভেদে ৳৩,০০০ বা ৳৪,০০০ চিকিৎসা ভাতা, সন্তানপ্রতি ৳৫০০ শিক্ষা ভাতা (সর্বোচ্চ ২ জন), যাতায়াত ও টিফিন ভাতা যোগ হয়ে মোট বেতন গঠিত হয়।'
              : 'House Rent Allowance ranges from 25% to 60% depending on pay grade and posting location (Dhaka City, Other City Corporations/Savar/Cox’s Bazar, or District/Upazila). Gross salary also accounts for age-based medical allowance (৳3,000 or ৳4,000), education allowance, conveyance, and optional GPF deductions.'}
          </p>
        </div>
      </div>

      <div className="space-y-3 pt-2 border-t border-slate-200">
        <h3 className="text-base font-bold text-slate-900">
          {bn ? 'সরকারি বেতন ও পেনশন সংক্রান্ত সাধারণ জিজ্ঞাসা' : 'Frequently Asked Questions'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {govtFaqs.map((item) => (
            <div key={item.q} className="space-y-1">
              <h4 className="text-xs sm:text-sm font-bold text-slate-900">{item.q}</h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>

      <PayScaleRelatedLinks mode="govt" bn={bn} onNavigate={onNavigate} />

      <p className="text-xs text-slate-500 border-t border-slate-200 pt-3 leading-relaxed">
        {bn
          ? 'বিশেষ দ্রষ্টব্য: এই ক্যালকুলেটরে প্রদর্শিত সকল হিসাব গেজেট অনুযায়ী সম্ভাব্য প্রাক্কলন মাত্র; চূড়ান্ত বেতন নির্ধারণ আইবাস++ (iBAS++) ও হিসাবরক্ষণ অফিসের অনুমোদন সাপেক্ষ।'
          : 'Note: Calculations shown are estimates based on published Gazette rules. Official pay fixation is subject to verification by iBAS++ and your Accounts Office.'}
      </p>
    </section>
  );
}
