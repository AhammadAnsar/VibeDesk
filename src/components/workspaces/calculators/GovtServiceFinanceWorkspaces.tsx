import React, { useState } from 'react';
import { useSiteLocale } from '../../../context/LocaleContext';
import { CalculatorShell, CalcRelatedLink } from './CalculatorShell';
import {
  calculateGovtPensionGratuity,
  calculateGpfBalance,
  calculateIbasTaDa,
  calculatePrlAndRetirement,
  getSuggestedDaByGrade,
} from '../../../utils/batch3CalculatorLogic';
import {
  formatIsoDateLocalized,
  formatLocalizedNumber,
  formatTaka,
  toBanglaDigits,
} from '../../../utils/numberFormat';

interface WorkspaceProps {
  onNavigate?: (path: string) => void;
}

const INPUT_CLASS =
  'w-full px-3 py-2.5 text-[16px] tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg text-[#182B29] focus:outline-2 focus:outline-[#12649A]';

const GOVT_SERVICE_LINKS: CalcRelatedLink[] = [
  {
    path: '/calculators/salary-calculator/',
    labelBn: 'সরকারি বেতন স্কেল ২০২৬ ক্যালকুলেটর',
    labelEn: 'BD Govt Salary Scale 2026',
    noteBn: 'পে ফিক্সেশন, বাড়িভাড়া ও বকেয়া বেতন',
    noteEn: 'Pay fixation, allowances & arrears',
  },
  {
    path: '/calculators/pension-gratuity-calculator/',
    labelBn: 'সরকারি পেনশন ও আনুতোষিক',
    labelEn: 'Govt Pension & Gratuity',
    noteBn: '৯০% পেনশন হার ও ২৩০ গুণ গ্র্যাচুইটি',
    noteEn: '90% pension table & 230x gratuity',
  },
  {
    path: '/calculators/prl-retirement-calculator/',
    labelBn: 'অবসর, PRL ও অর্জিত ছুটি',
    labelEn: 'PRL, Retirement & Earned Leave',
    noteBn: '৫৯/৬০ বছর পিআরএল ও ১৮ মাস ল্যাম্পগ্র্যান্ট',
    noteEn: 'PRL dates & 18-month lump grant',
  },
  {
    path: '/calculators/gpf-calculator/',
    labelBn: 'জিপিএফ (GPF) মুনাফা ক্যালকুলেটর',
    labelEn: 'GPF Fund Calculator',
    noteBn: '১৩%/১২%/১১% স্ল্যাবভিত্তিক স্থিতি',
    noteEn: 'Tiered GPF yearly closing balance',
  },
  {
    path: '/calculators/ibas-tada-calculator/',
    labelBn: 'সরকারি ভ্রমণ ভাতা (TA/DA)',
    labelEn: 'Govt TA/DA Allowance',
    noteBn: 'গ্রেডভিত্তিক দৈনিক ও দূরত্ব ভাতা',
    noteEn: 'Grade-based DA & mileage claim',
  },
];

function relatedExcluding(path: string): CalcRelatedLink[] {
  return GOVT_SERVICE_LINKS.filter((l) => l.path !== path).slice(0, 3);
}

// ============================================================================
// 1. GOVT PENSION & GRATUITY CALCULATOR
// ============================================================================
export function PensionGratuityWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [lastBasic, setLastBasic] = useState('53060');
  const [serviceYears, setServiceYears] = useState('25');
  const [surrenderPct, setSurrenderPct] = useState('50');
  const [medicalAllowance, setMedicalAllowance] = useState('1500');

  const bn = lang === 'bn';
  const res = calculateGovtPensionGratuity({
    lastBasicPay: Number(lastBasic) || 0,
    qualifyingYears: Number(serviceYears) || 0,
    surrenderPercent: Number(surrenderPct) || 50,
    medicalAllowance: Number(medicalAllowance) || 0,
  });

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="সরকারি পেনশন ও আনুতোষিক"
      breadcrumbEn="Govt Pension & Gratuity"
      titleBn="সরকারি পেনশন ও আনুতোষিক (গ্র্যাচুইটি) ক্যালকুলেটর"
      titleEn="Bangladesh Govt Pension & Gratuity Calculator"
      sourceNoteBn="সূত্র: অর্থ বিভাগের পেনশন সহজীকরণ আদেশ (২৫ বছর চাকরিতে ৯০% গ্রস পেনশন, ৫০% বাধ্যতামূলক সমর্পণ এবং ২০+ বছর চাকরিতে প্রতি ১ টাকায় ২৩০ টাকা আনুতোষিক; ১৫–১৯ বছরে ২৪৫, ১০–১৪ বছরে ২৬০ এবং ৫–৯ বছরে ২৬৫ টাকা)। চিকিৎসা ভাতা ও নতুন পে স্কেল অনুযায়ী প্রয়োজনমতো মান সম্পাদনা করুন।"
      sourceNoteEn="Reference: Finance Division Pension Rules (25+ yrs = 90% gross pension, mandatory 50% surrender, gratuity rate 230/taka for 20+ yrs, 245 for 15–19 yrs, 260 for 10–14 yrs, 265 for 5–9 yrs)."
      relatedLinks={relatedExcluding('/calculators/pension-gratuity-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'সর্বশেষ মূল বেতন (Basic Pay)' : 'Last Basic Pay (BDT)'}
            </label>
            <input type="number" min="0" value={lastBasic} onChange={(e) => setLastBasic(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'পেনশনযোগ্য চাকরিকাল (বছর)' : 'Qualifying Service (Years)'}
            </label>
            <input type="number" min="1" max="45" value={serviceYears} onChange={(e) => setServiceYears(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'সমর্পণ হার (% — সাধারণত ৫০%)' : 'Surrender % (Standard 50%)'}
            </label>
            <input type="number" min="0" max="100" value={surrenderPct} onChange={(e) => setSurrenderPct(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'চিকিৎসা ভাতা (টাকা)' : 'Medical Allowance (BDT)'}
            </label>
            <select value={medicalAllowance} onChange={(e) => setMedicalAllowance(e.target.value)} className={INPUT_CLASS}>
              <option value="1500">{bn ? '৳১,৫০০ (বয়স ৬৫-এর নিচে)' : 'BDT 1,500 (Age < 65)'}</option>
              <option value="2500">{bn ? '৳২,৫০০ (বয়স ৬৫ বা বেশি)' : 'BDT 2,500 (Age ≥ 65)'}</option>
              <option value="3000">{bn ? '৳৩,০০০ (নতুন স্কেল রেফারেন্স)' : 'BDT 3,000 (Reference)'}</option>
              <option value="4000">{bn ? '৳৪,০০০ (নতুন স্কেল রেফারেন্স)' : 'BDT 4,000 (Reference)'}</option>
            </select>
          </div>
        </div>

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          {!res.eligible ? (
            <div className="p-4 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 text-[15px] text-[#9D3028] font-medium">
              {bn
                ? 'সরকারি নিয়ম অনুযায়ী পেনশন প্রাপ্যতার জন্য ন্যূনতম ৫ বছর পেনশনযোগ্য চাকরিকাল প্রয়োজন।'
                : 'Minimum 5 years of qualifying service is required for Bangladesh government pension.'}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35">
                  <div className="text-[14px] text-[#435652]">
                    {bn ? 'এককালীন আনুতোষিক (গ্র্যাচুইটি)' : 'Lump-Sum Gratuity'}
                  </div>
                  <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
                    {formatTaka(res.lumpSumGratuity, lang)}
                  </div>
                  <div className="text-[13px] text-[#075F53] mt-1 tabular-nums">
                    {bn
                      ? `সমর্পিত ${formatTaka(res.surrenderedPension, 'bn')} × ${toBanglaDigits(res.gratuityMultiplier)} গুণ`
                      : `Surrendered ${formatTaka(res.surrenderedPension, 'en')} × ${res.gratuityMultiplier}`}
                  </div>
                </div>

                <div className="p-5 rounded-lg bg-[#F5F7F6] border border-[#C7D3D0]">
                  <div className="text-[14px] text-[#435652]">
                    {bn ? 'মাসিক নিট পেনশন (চিকিৎসা ভাতাসহ)' : 'Monthly Net Pension (Incl. Medical)'}
                  </div>
                  <div className="text-[28px] sm:text-[32px] font-bold text-[#075F53] tabular-nums mt-0.5">
                    {formatTaka(res.totalMonthlyPensionWithMedical, lang)}
                  </div>
                  <div className="text-[13px] text-[#435652] mt-1 tabular-nums">
                    {bn
                      ? `নিট পেনশন ${formatTaka(res.netMonthlyPensionBeforeMedical, 'bn')} + চিকিৎসা ${formatTaka(Number(medicalAllowance) || 0, 'bn')}`
                      : `Net ${formatTaka(res.netMonthlyPensionBeforeMedical, 'en')} + Medical ${formatTaka(Number(medicalAllowance) || 0, 'en')}`}
                  </div>
                </div>
              </div>

              <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8] text-[15px] tabular-nums">
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-[#435652]">{bn ? 'প্রযোজ্য পেনশন হার ও গ্রস পেনশন' : 'Pension Rate & Gross Pension'}</span>
                  <span className="font-semibold text-[#182B29]">
                    {formatLocalizedNumber(res.pensionRatePercent, lang)}% → {formatTaka(res.grossPension, lang)}
                  </span>
                </div>
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-[#435652]">{bn ? 'বার্ষিক ২টি উৎসব ভাতা (মোট)' : 'Annual 2 Festival Bonuses'}</span>
                  <span className="font-semibold text-[#182B29]">{formatTaka(res.annualFestivalBonusTotal, lang)}</span>
                </div>
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-[#435652]">{bn ? 'বাংলা নববর্ষ ভাতা (২০%)' : 'Baishakhi Allowance (20%)'}</span>
                  <span className="font-semibold text-[#182B29]">{formatTaka(res.annualBaishakhiBonus, lang)}</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 2. EARNED LEAVE, PRL & RETIREMENT DATE CALCULATOR
// ============================================================================
export function PrlRetirementWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [dob, setDob] = useState('1970-06-15');
  const [retireAge, setRetireAge] = useState('59');
  const [leaveDays, setLeaveDays] = useState('560');
  const [lastBasic, setLastBasic] = useState('45000');

  const bn = lang === 'bn';
  const res = calculatePrlAndRetirement({
    dobIso: dob,
    retirementAgeYears: Number(retireAge) || 59,
    accumulatedFullPayLeaveDays: Number(leaveDays) || 0,
    lastBasicPay: Number(lastBasic) || 0,
  });

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="অবসর, PRL ও অর্জিত ছুটি"
      breadcrumbEn="PRL & Retirement Date"
      titleBn="অবসর, পিআরএল (PRL) ও অর্জিত ছুটি (ল্যাম্পগ্র্যান্ট) ক্যালকুলেটর"
      titleEn="Bangladesh Govt PRL, Retirement Date & Lump-Grant Calculator"
      sourceNoteBn="সূত্র: গণকর্মচারী অবসর আইন, ১৯৭৪ (সংশোধিত)। সাধারণ কর্মচারী ৫৯ বছর, বীর মুক্তিযোদ্ধা ৬০ বছর এবং পাবলিক বিশ্ববিদ্যালয় শিক্ষক/বিচারক ৬৫ বছর পূর্ণ হওয়ার পূর্বের দিন শেষ কর্মদিবস। জমাকৃত পূর্ণ গড় বেতনে অর্জিত ছুটি সাপেক্ষে সর্বোচ্চ ১২ মাস PRL ও সর্বোচ্চ ১৮ মাসের মূল বেতন সমপরিমাণ ল্যাম্পগ্র্যান্ট প্রাপ্য। আপনার জন্মতারিখ কখনোই URL-এ বা সার্ভারে পাঠানো হয় না।"
      sourceNoteEn="Reference: Public Servants (Retirement) Act, 1974 (amended). General staff retire at 59, Freedom Fighters at 60, Public University/Judiciary at 65. Up to 12 months PRL and up to 18 months basic pay Lump Grant subject to accumulated full-pay earned leave. Your DOB never leaves your browser."
      relatedLinks={relatedExcluding('/calculators/prl-retirement-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'জন্মতারিখ (সার্ভিস বুক অনুযায়ী)' : 'Date of Birth (Service Book)'}
            </label>
            <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'অবসরের বয়সসীমা' : 'Retirement Age Rule'}
            </label>
            <select value={retireAge} onChange={(e) => setRetireAge(e.target.value)} className={INPUT_CLASS}>
              <option value="59">{bn ? '৫৯ বছর (সাধারণ সরকারি)' : '59 Years (General Govt)'}</option>
              <option value="60">{bn ? '৬০ বছর (বীর মুক্তিযোদ্ধা)' : '60 Years (Freedom Fighter)'}</option>
              <option value="65">{bn ? '৬৫ বছর (বিশ্ববিদ্যালয় / বিচারক)' : '65 Years (University / Judiciary)'}</option>
            </select>
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'পূর্ণ গড় বেতনে জমা অর্জিত ছুটি (দিন)' : 'Full-Pay Earned Leave (Days)'}
            </label>
            <input type="number" min="0" value={leaveDays} onChange={(e) => setLeaveDays(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'সর্বশেষ মূল বেতন (টাকা)' : 'Last Basic Pay (BDT)'}
            </label>
            <input type="number" min="0" value={lastBasic} onChange={(e) => setLastBasic(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          {res.valid ? (
            <>
              <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-[14px] text-[#435652]">
                    {bn ? 'পিআরএল (PRL) শুরুর তারিখ' : 'PRL Start Date'}
                  </div>
                  <div className="text-[26px] sm:text-[30px] font-bold text-[#182B29] mt-0.5">
                    {formatIsoDateLocalized(res.prlStartIso, lang)}
                  </div>
                </div>
                <div className="text-left sm:text-right tabular-nums">
                  <div className="text-[14px] text-[#435652]">
                    {bn ? `আনুমানিক ল্যাম্পগ্র্যান্ট (${toBanglaDigits(res.encashmentMonthsGranted)} মাস)` : `Est. Lump Grant (${res.encashmentMonthsGranted} mo)`}
                  </div>
                  <div className="text-[24px] font-bold text-[#075F53]">
                    {formatTaka(res.estimatedLumpGrant, lang)}
                  </div>
                </div>
              </div>

              <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8] text-[15px]">
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-[#435652]">{bn ? 'শেষ কর্মদিবস (Last Working Day)' : 'Last Working Day'}</span>
                  <span className="font-semibold text-[#182B29]">{formatIsoDateLocalized(res.lastWorkingDayIso, lang)}</span>
                </div>
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-[#435652]">{bn ? 'চূড়ান্ত অবসর (PRL শেষ হওয়ার তারিখ)' : 'Final Retirement Date (End of PRL)'}</span>
                  <span className="font-semibold text-[#182B29]">{formatIsoDateLocalized(res.finalRetirementIso, lang)}</span>
                </div>
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-[#435652]">{bn ? 'প্রাপ্য PRL ও ছুটি নগদায়ন' : 'Eligible PRL & Leave Encashment'}</span>
                  <span className="font-semibold text-[#075F53] tabular-nums">
                    {bn
                      ? `${toBanglaDigits(res.prlMonthsGranted)} মাস PRL · ${toBanglaDigits(res.encashmentMonthsGranted)} মাস ল্যাম্পগ্র্যান্ট`
                      : `${res.prlMonthsGranted} mo PRL · ${res.encashmentMonthsGranted} mo Lump Grant`}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="p-4 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 text-[15px] text-[#9D3028]">
              {bn ? 'সঠিক জন্মতারিখ নির্বাচন করুন।' : 'Please enter a valid date of birth.'}
            </div>
          )}
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 3. GPF (GENERAL PROVIDENT FUND) CALCULATOR
// ============================================================================
export function GpfCalculatorWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [openingBalance, setOpeningBalance] = useState('500000');
  const [monthlySub, setMonthlySub] = useState('5000');
  const [years, setYears] = useState('10');
  const [rateMode, setRateMode] = useState<'bd-tiered-13-12-11' | 'custom'>('bd-tiered-13-12-11');
  const [customRate, setCustomRate] = useState('13');

  const bn = lang === 'bn';
  const res = calculateGpfBalance({
    openingBalance: Number(openingBalance) || 0,
    monthlySubscription: Number(monthlySub) || 0,
    years: Number(years) || 1,
    rateMode,
    customAnnualRatePercent: Number(customRate) || 13,
  });

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="জিপিএফ (GPF) হিসাব"
      breadcrumbEn="GPF Calculator"
      titleBn="সরকারি জিপিএফ (GPF) মুনাফা ও স্থিতি ক্যালকুলেটর"
      titleEn="Bangladesh Govt GPF (General Provident Fund) Calculator"
      sourceNoteBn="অর্থ বিভাগের প্রজ্ঞাপন অনুযায়ী প্রচলিত স্ল্যাবভিত্তিক জিপিএফ মুনাফার হার: ১৫ লাখ টাকা পর্যন্ত ১৩%, ১৫–৩০ লাখ টাকা অংশে ১২% এবং ৩০ লাখ টাকার বেশি অংশে ১১%। যেকোনো অর্থবছরের পরিবর্তিত হার দেখতে কাস্টম হার ব্যবহার করুন।"
      sourceNoteEn="Uses Finance Division tiered GPF profit slabs: 13% up to BDT 15 lakh, 12% on 15–30 lakh, and 11% above 30 lakh. Switch to Custom Rate for any specific fiscal year circular."
      relatedLinks={relatedExcluding('/calculators/gpf-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'বর্তমান স্থিতি (টাকা)' : 'Opening Balance (BDT)'}
            </label>
            <input type="number" min="0" value={openingBalance} onChange={(e) => setOpeningBalance(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'মাসিক জিপিএফ চাঁদা (টাকা)' : 'Monthly Subscription (BDT)'}
            </label>
            <input type="number" min="0" value={monthlySub} onChange={(e) => setMonthlySub(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'সময়কাল (বছর)' : 'Projection Years'}
            </label>
            <input type="number" min="1" max="35" value={years} onChange={(e) => setYears(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'মুনাফার হারের ধরন' : 'Profit Rate Mode'}
            </label>
            <select
              value={rateMode}
              onChange={(e) => setRateMode(e.target.value as 'bd-tiered-13-12-11' | 'custom')}
              className={INPUT_CLASS}
            >
              <option value="bd-tiered-13-12-11">{bn ? 'সরকারি স্ল্যাব (১৩%/১২%/১১%)' : 'BD Tiered (13%/12%/11%)'}</option>
              <option value="custom">{bn ? 'নিজের হার বসান (%)' : 'Custom Flat Rate (%)'}</option>
            </select>
          </div>
        </div>

        {rateMode === 'custom' && (
          <div className="max-w-xs">
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'বার্ষিক মুনাফার হার (%)' : 'Annual Profit Rate (%)'}
            </label>
            <input type="number" min="0" max="25" step="0.1" value={customRate} onChange={(e) => setCustomRate(e.target.value)} className={INPUT_CLASS} />
          </div>
        )}

        <div aria-live="polite" className="space-y-4 pt-2 border-t border-[#E3EAE8]">
          <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[14px] text-[#435652]">
                {bn ? `${toBanglaDigits(Number(years) || 1)} বছর শেষে সম্ভাব্য মোট জিপিএফ তহবিল` : `Projected GPF Balance After ${years} Years`}
              </div>
              <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
                {formatTaka(res.finalClosingBalance, lang)}
              </div>
            </div>
            <div className="flex gap-6 text-[14px] tabular-nums">
              <div>
                <div className="text-[#435652]">{bn ? 'মোট নিজস্ব জমা' : 'Total Principal'}</div>
                <div className="font-bold text-[#182B29]">{formatTaka(res.totalContributed, lang)}</div>
              </div>
              <div>
                <div className="text-[#435652]">{bn ? 'মোট অর্জিত মুনাফা' : 'Total Profit'}</div>
                <div className="font-bold text-[#075F53]">{formatTaka(res.totalProfitEarned, lang)}</div>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto border border-[#E3EAE8] rounded-lg">
            <table className="w-full text-left border-collapse text-[14px] tabular-nums">
              <thead className="bg-[#F5F7F6] border-b border-[#E3EAE8] text-[#435652]">
                <tr>
                  <th className="py-2.5 px-4">{bn ? 'বছর' : 'Year'}</th>
                  <th className="py-2.5 px-4 text-right">{bn ? 'বার্ষিক জমা' : 'Deposit'}</th>
                  <th className="py-2.5 px-4 text-right">{bn ? 'কার্যকর হার' : 'Rate'}</th>
                  <th className="py-2.5 px-4 text-right">{bn ? 'বার্ষিক মুনাফা' : 'Profit'}</th>
                  <th className="py-2.5 px-4 text-right">{bn ? 'সমাপনী স্থিতি' : 'Closing'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3EAE8]">
                {res.rows.slice(0, 15).map((r) => (
                  <tr key={r.year}>
                    <td className="py-2 px-4 font-semibold text-[#182B29]">
                      {bn ? `বছর ${toBanglaDigits(r.year)}` : `Year ${r.year}`}
                    </td>
                    <td className="py-2 px-4 text-right">{formatTaka(r.annualSubscription, lang)}</td>
                    <td className="py-2 px-4 text-right text-[#435652]">{formatLocalizedNumber(r.appliedRatePercent, lang, 2)}%</td>
                    <td className="py-2 px-4 text-right text-[#075F53]">{formatTaka(r.annualProfit, lang)}</td>
                    <td className="py-2 px-4 text-right font-semibold text-[#182B29]">{formatTaka(r.closingBalance, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 4. iBAS++ TA/DA & DISTANCE ALLOWANCE CALCULATOR
// ============================================================================
export function IbasTaDaWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [grade, setGrade] = useState('9');
  const [distanceKm, setDistanceKm] = useState('140');
  const [roundTrip, setRoundTrip] = useState(true);
  const [mileageRate, setMileageRate] = useState('10');
  const [stayDays, setStayDays] = useState('2');
  const [daRate, setDaRate] = useState('800');
  const [expensiveCity, setExpensiveCity] = useState(false);
  const [ticketFare, setTicketFare] = useState('0');

  const bn = lang === 'bn';
  const res = calculateIbasTaDa({
    payGrade: Number(grade) || 9,
    oneWayDistanceKm: Number(distanceKm) || 0,
    roundTrip,
    mileageRatePerKm: Number(mileageRate) || 0,
    stayDays: Number(stayDays) || 0,
    dailyAllowanceRate: Number(daRate) || 0,
    expensiveCityBonus33Percent: expensiveCity,
    actualTicketFare: Number(ticketFare) || 0,
  });

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="সরকারি ভ্রমণ ভাতা (TA/DA)"
      breadcrumbEn="iBAS++ TA/DA Calculator"
      titleBn="সরকারি ভ্রমণ ভাতা (TA/DA) ও দূরত্ব ভাতা ক্যালকুলেটর"
      titleEn="Bangladesh Govt iBAS++ TA/DA & Distance Allowance Calculator"
      sourceNoteBn="সতর্কতা: সরকারি বিলে দুই স্থানের অনুমোদিত দূরত্ব (কিমি) অবশ্যই সড়ক ও জনপথ (RHD) অথবা iBAS++ পোর্টালের অনুমোদিত দূরত্ব তালিকা থেকে বসাতে হবে। গ্রেড অনুযায়ী দৈনিক ভাতা (DA) ও প্রতি কিমি হার অর্থ বিভাগের সর্বশেষ পরিপত্র অনুযায়ী সম্পাদনা করে নিন।"
      sourceNoteEn="Notice: Always enter the official road distance (km) from the RHD / iBAS++ authorized distance chart. Edit per-km TA and Daily Allowance (DA) rates to match your applicable Finance Division circular."
      relatedLinks={relatedExcluding('/calculators/ibas-tada-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'বেতন গ্রেড (১–২০)' : 'Pay Grade (1–20)'}
            </label>
            <select
              value={grade}
              onChange={(e) => {
                const g = Number(e.target.value);
                setGrade(e.target.value);
                setDaRate(String(getSuggestedDaByGrade(g)));
              }}
              className={INPUT_CLASS}
            >
              {Array.from({ length: 20 }, (_, i) => i + 1).map((g) => (
                <option key={g} value={g}>
                  {bn ? `গ্রেড ${toBanglaDigits(g)}` : `Grade ${g}`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'একমুখী দূরত্ব (কিমি — RHD/iBAS)' : 'One-Way Distance (km)'}
            </label>
            <input type="number" min="0" step="any" value={distanceKm} onChange={(e) => setDistanceKm(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'প্রতি কিমি হার (টাকা — সম্পাদনাযোগ্য)' : 'Mileage Rate / km (BDT)'}
            </label>
            <input type="number" min="0" step="any" value={mileageRate} onChange={(e) => setMileageRate(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'অবস্থানকাল (দিন)' : 'Stay Duration (Days)'}
            </label>
            <input type="number" min="0" step="0.5" value={stayDays} onChange={(e) => setStayDays(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'দৈনিক ভাতার হার (DA — টাকা)' : 'Daily Allowance Rate (BDT)'}
            </label>
            <input type="number" min="0" value={daRate} onChange={(e) => setDaRate(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'প্রকৃত টিকিট ভাড়া (বাস/ট্রেন/বিমান — ঐচ্ছিক)' : 'Actual Ticket Fare (Optional)'}
            </label>
            <input type="number" min="0" value={ticketFare} onChange={(e) => setTicketFare(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div className="flex flex-wrap gap-5 text-[14px] text-[#435652]">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={roundTrip} onChange={(e) => setRoundTrip(e.target.checked)} className="w-4 h-4 accent-[#075F53]" />
            <span>{bn ? 'যাওয়া-আসা উভয় পথ (Round Trip)' : 'Round Trip (Both Ways)'}</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={expensiveCity} onChange={(e) => setExpensiveCity(e.target.checked)} className="w-4 h-4 accent-[#075F53]" />
            <span>{bn ? 'ব্যয়বহুল শহর (+৩৩.৩৩% অতিরিক্ত DA)' : 'Expensive City (+33.33% DA)'}</span>
          </label>
        </div>

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35">
            <div className="text-[14px] text-[#435652]">{bn ? 'মোট সম্ভাব্য টিএ/ডিএ বিল' : 'Total Estimated TA/DA Claim'}</div>
            <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
              {formatTaka(res.grandTotalClaim, lang)}
            </div>
          </div>

          <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8] text-[15px] tabular-nums">
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">
                {bn ? `দূরত্ব ভাতা (${formatLocalizedNumber(res.totalDistanceKm, 'bn')} কিমি)` : `Mileage Allowance (${res.totalDistanceKm} km)`}
              </span>
              <span className="font-semibold text-[#182B29]">{formatTaka(res.mileageAllowance, lang)}</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">
                {bn ? `দৈনিক ভাতা (${formatTaka(res.effectiveDailyAllowanceRate, 'bn')}/দিন)` : `Daily Allowance (${formatTaka(res.effectiveDailyAllowanceRate, 'en')}/day)`}
              </span>
              <span className="font-semibold text-[#182B29]">{formatTaka(res.totalDailyAllowance, lang)}</span>
            </div>
            {res.actualTicketFare > 0 && (
              <div className="px-4 py-3 flex justify-between">
                <span className="text-[#435652]">{bn ? 'প্রকৃত টিকিট ভাড়া' : 'Actual Ticket Fare'}</span>
                <span className="font-semibold text-[#182B29]">{formatTaka(res.actualTicketFare, lang)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}
