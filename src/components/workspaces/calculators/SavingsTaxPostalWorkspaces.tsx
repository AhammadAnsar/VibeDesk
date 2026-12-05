import React, { useState } from 'react';
import { useSiteLocale } from '../../../context/LocaleContext';
import { CalculatorShell, CalcRelatedLink } from './CalculatorShell';
import {
  calculateBangladeshPostRate,
  calculateBdIncomeTax,
  calculateDpsMaturity,
  calculateInsurancePremiumEstimate,
  calculateSanchaypatraProfit,
  getSanchaypatraDefaults,
  InsurancePlanType,
  PaymentFrequency,
  PostalServiceType,
  SanchaypatraScheme,
  TaxpayerArea,
  TaxpayerCategory,
} from '../../../utils/batch3CalculatorLogic';
import {
  formatLocalizedNumber,
  formatTaka,
  toBanglaDigits,
} from '../../../utils/numberFormat';

interface WorkspaceProps {
  onNavigate?: (path: string) => void;
}

const INPUT_CLASS =
  'w-full px-3 py-2.5 text-[16px] tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg text-[#182B29] focus:outline-2 focus:outline-[#12649A]';

const SAVINGS_TAX_LINKS: CalcRelatedLink[] = [
  {
    path: '/calculators/sanchaypatra-calculator/',
    labelBn: 'সঞ্চয়পত্র মুনাফা ক্যালকুলেটর',
    labelEn: 'Sanchaypatra Profit Calculator',
    noteBn: 'পরিবার, পেনশনার ও ৩-মাস অন্তর মুনাফা',
    noteEn: 'NSD profit & AIT breakdown',
  },
  {
    path: '/calculators/dps-calculator/',
    labelBn: 'ব্যাংক ডিপিএস (DPS) ক্যালকুলেটর',
    labelEn: 'Bank DPS Maturity Calculator',
    noteBn: 'মাসিক জমা, TDS ও নিট মেয়াদপূর্তি',
    noteEn: 'Monthly DPS & net maturity',
  },
  {
    path: '/calculators/income-tax-calculator/',
    labelBn: 'ব্যক্তি শ্রেণির আয়কর ক্যালকুলেটর',
    labelEn: 'Personal Income Tax (BD)',
    noteBn: 'NBR কর স্ল্যাব, বিনিয়োগ রেয়াত ও ন্যূনতম কর',
    noteEn: 'NBR slabs, rebate & minimum tax',
  },
  {
    path: '/calculators/compound-interest-calculator/',
    labelBn: 'চক্রবৃদ্ধি মুনাফা ক্যালকুলেটর',
    labelEn: 'Compound Interest Calculator',
    noteBn: 'FDR বা সঞ্চয়ের চক্রবৃদ্ধি প্রবৃদ্ধি',
    noteEn: 'Compounding return schedule',
  },
];

function relatedExcluding(path: string): CalcRelatedLink[] {
  return SAVINGS_TAX_LINKS.filter((l) => l.path !== path).slice(0, 3);
}

// ============================================================================
// 1. SANCHAYPATRA PROFIT & SOURCE TAX CALCULATOR
// ============================================================================
export function SanchaypatraWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [scheme, setScheme] = useState<SanchaypatraScheme>('paribar');
  const [amount, setAmount] = useState('500000');
  const [customRate, setCustomRate] = useState('');
  const [customAit, setCustomAit] = useState('');

  const bn = lang === 'bn';
  const defaults = getSanchaypatraDefaults(scheme, Number(amount) || 0);
  const res = calculateSanchaypatraProfit({
    scheme,
    investmentAmount: Number(amount) || 0,
    customAnnualRatePercent: customRate.trim() !== '' ? Number(customRate) : undefined,
    customAitPercent: customAit.trim() !== '' ? Number(customAit) : undefined,
  });

  const periodLabelBn =
    res.payoutFrequency === 'monthly'
      ? 'প্রতি মাসে নিট মুনাফা'
      : res.payoutFrequency === 'quarterly'
      ? 'প্রতি ৩ মাসে নিট মুনাফা'
      : 'প্রতি বছরে নিট মুনাফা';
  const periodLabelEn =
    res.payoutFrequency === 'monthly'
      ? 'Net Monthly Payout'
      : res.payoutFrequency === 'quarterly'
      ? 'Net Quarterly Payout'
      : 'Net Annual Payout';

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="সঞ্চয়পত্র মুনাফা"
      breadcrumbEn="Sanchaypatra Profit"
      titleBn="সঞ্চয়পত্র মুনাফা ও উৎসে কর (AIT) ক্যালকুলেটর"
      titleEn="Bangladesh Sanchaypatra Profit & Source Tax Calculator"
      sourceNoteBn="সূত্র: জাতীয় সঞ্চয় অধিদপ্তর (NSD — nationalsavings.gov.bd)। সঞ্চয়পত্রের মুনাফার হার প্রতি ৬ মাস পরপর পুনর্নির্ধারিত হয় এবং মোট ৫ লাখ টাকা পর্যন্ত বিনিয়োগে ৫% (পেনশনার সঞ্চয়পত্রে ০%) ও তার বেশি হলে ১০% উৎসে কর প্রযোজ্য। ক্রয়ের তারিখে কার্যকর প্রজ্ঞাপনের হার প্রয়োজনে উপরের ঘরে সম্পাদনা করুন।"
      sourceNoteEn="Reference: National Savings Directorate (nationalsavings.gov.bd). NSD revises rates semi-annually; source tax is 5% up to BDT 5 lakh (0% for Pensioner Sanchaypatra) and 10% above. Edit the rate field to match your purchase-date circular."
      relatedLinks={relatedExcluding('/calculators/sanchaypatra-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'সঞ্চয়পত্রের ধরন' : 'Sanchaypatra Scheme'}
            </label>
            <select
              value={scheme}
              onChange={(e) => {
                setScheme(e.target.value as SanchaypatraScheme);
                setCustomRate('');
                setCustomAit('');
              }}
              className={INPUT_CLASS}
            >
              <option value="paribar">{bn ? 'পরিবার সঞ্চয়পত্র (৫ বছর, মাসিক)' : 'Paribar Sanchaypatra (5 yr, Monthly)'}</option>
              <option value="pensioner">{bn ? 'পেনশনার সঞ্চয়পত্র (৫ বছর, মাসিক)' : 'Pensioner Sanchaypatra (5 yr, Monthly)'}</option>
              <option value="three-monthly">{bn ? '৩ মাস অন্তর মুনাফা (৩ বছর)' : '3-Monthly Profit Bearing (3 yr)'}</option>
              <option value="five-year-bd">{bn ? '৫ বছর মেয়াদি বাংলাদেশ সঞ্চয়পত্র' : '5-Year Bangladesh Sanchaypatra'}</option>
            </select>
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'বিনিয়োগের পরিমাণ (টাকা)' : 'Investment Amount (BDT)'}
            </label>
            <input type="number" min="0" step="10000" value={amount} onChange={(e) => setAmount(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? `বার্ষিক মুনাফা (% — রেফারেন্স ${toBanglaDigits(defaults.annualRatePercent)}%)` : `Annual Rate % (Ref ${defaults.annualRatePercent}%)`}
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={customRate}
              onChange={(e) => setCustomRate(e.target.value)}
              placeholder={String(defaults.annualRatePercent)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? `উৎসে কর (% — প্রযোজ্য ${toBanglaDigits(defaults.aitPercent)}%)` : `Source Tax AIT % (Ref ${defaults.aitPercent}%)`}
            </label>
            <input
              type="number"
              min="0"
              max="25"
              step="1"
              value={customAit}
              onChange={(e) => setCustomAit(e.target.value)}
              placeholder={String(defaults.aitPercent)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35">
            <div className="text-[14px] text-[#435652]">{bn ? periodLabelBn : periodLabelEn}</div>
            <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
              {formatTaka(res.netPerPayout, lang)}
            </div>
            <div className="text-[14px] text-[#075F53] mt-1 tabular-nums">
              {bn
                ? `মোট মুনাফা ${formatTaka(res.grossPerPayout, 'bn')} − উৎসে কর ${formatTaka(res.aitPerPayout, 'bn')} (${formatLocalizedNumber(res.aitPercent, 'bn')}%)`
                : `Gross ${formatTaka(res.grossPerPayout, 'en')} − AIT ${formatTaka(res.aitPerPayout, 'en')} (${res.aitPercent}%)`}
            </div>
          </div>

          <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8] text-[15px] tabular-nums">
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">
                {bn ? `পূর্ণ মেয়াদে (${toBanglaDigits(res.tenureYears)} বছর) মোট নিট মুনাফা` : `Total Net Profit (${res.tenureYears} Years)`}
              </span>
              <span className="font-semibold text-[#075F53]">{formatTaka(res.totalNetOverTenure, lang)}</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'পূর্ণ মেয়াদে মোট উৎসে কর কর্তন' : 'Total Source Tax (AIT)'}</span>
              <span className="font-semibold text-[#9D3028]">{formatTaka(res.totalAitOverTenure, lang)}</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'মেয়াদ শেষে মূলধন + নিট মুনাফা' : 'Principal + Total Net Profit'}</span>
              <span className="font-bold text-[#182B29]">{formatTaka((Number(amount) || 0) + res.totalNetOverTenure, lang)}</span>
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 2. BANK DPS MATURITY CALCULATOR
// ============================================================================
export function DpsCalculatorWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [monthlyDeposit, setMonthlyDeposit] = useState('5000');
  const [tenureYears, setTenureYears] = useState('5');
  const [rate, setRate] = useState('9.5');
  const [tdsPercent, setTdsPercent] = useState('10');
  const [exciseDuty, setExciseDuty] = useState('150');

  const bn = lang === 'bn';
  const res = calculateDpsMaturity({
    monthlyDeposit: Number(monthlyDeposit) || 0,
    tenureYears: Number(tenureYears) || 1,
    annualRatePercent: Number(rate) || 0,
    tdsPercent: Number(tdsPercent) || 0,
    estimatedExciseDuty: Number(exciseDuty) || 0,
  });

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="ব্যাংক ডিপিএস (DPS)"
      breadcrumbEn="DPS Calculator"
      titleBn="ব্যাংক ডিপিএস (DPS) মেয়াদপূর্তি ক্যালকুলেটর"
      titleEn="Bank DPS Maturity & Net Payout Calculator"
      sourceNoteBn="ব্যাংকভেদে মাসিক বা ষান্মাসিক চক্রবৃদ্ধি পদ্ধতি, উৎসে কর (TIN থাকলে ১০%, না থাকলে ১৫%) ও বার্ষিক আবগারি শুল্ক আলাদা হতে পারে। আপনার ব্যাংকের প্রস্তাবিত সুদের হার বসিয়ে হিসাব করুন।"
      sourceNoteEn="Compounding frequency, TDS (10% with TIN, 15% without TIN), and annual excise duty vary by bank and balance slab. Enter your bank's quoted rate."
      relatedLinks={relatedExcluding('/calculators/dps-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'মাসিক কিস্তি (টাকা)' : 'Monthly Deposit'}
            </label>
            <input type="number" min="0" value={monthlyDeposit} onChange={(e) => setMonthlyDeposit(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'মেয়াদ (বছর)' : 'Tenure (Years)'}
            </label>
            <input type="number" min="1" max="25" value={tenureYears} onChange={(e) => setTenureYears(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'বার্ষিক মুনাফা (%)' : 'Annual Rate (%)'}
            </label>
            <input type="number" min="0" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'উৎসে কর (TDS)' : 'Source Tax (TDS)'}
            </label>
            <select value={tdsPercent} onChange={(e) => setTdsPercent(e.target.value)} className={INPUT_CLASS}>
              <option value="10">{bn ? '১০% (ই-টিআইএন আছে)' : '10% (With TIN)'}</option>
              <option value="15">{bn ? '১৫% (ই-টিআইএন নেই)' : '15% (Without TIN)'}</option>
              <option value="0">{bn ? '০% (কর বাদে হিসাব)' : '0% (Pre-tax)'}</option>
            </select>
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'আবগারি শুল্ক (ঐচ্ছিক)' : 'Excise Duty (Opt)'}
            </label>
            <input type="number" min="0" value={exciseDuty} onChange={(e) => setExciseDuty(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35">
            <div className="text-[14px] text-[#435652]">
              {bn ? 'মেয়াদ শেষে আনুমানিক নিট প্রাপ্য (কর ও শুল্ক বাদে)' : 'Estimated Net Maturity Payout'}
            </div>
            <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
              {formatTaka(res.netMaturityPayable, lang)}
            </div>
          </div>

          <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8] text-[15px] tabular-nums">
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'মোট নিজস্ব জমা' : 'Total Deposited'}</span>
              <span className="font-semibold text-[#182B29]">{formatTaka(res.totalDeposited, lang)}</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'মোট অর্জিত মুনাফা (করপূর্ব)' : 'Gross Profit Earned'}</span>
              <span className="font-semibold text-[#075F53]">{formatTaka(res.grossProfit, lang)}</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'উৎসে কর (TDS) ও আবগারি শুল্ক' : 'TDS & Excise Duty'}</span>
              <span className="font-semibold text-[#9D3028]">-{formatTaka(res.tdsDeducted + res.exciseDuty, lang)}</span>
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 3. PERSONAL INCOME TAX CALCULATOR (BANGLADESH NBR)
// ============================================================================
export function IncomeTaxWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [category, setCategory] = useState<TaxpayerCategory>('general');
  const [area, setArea] = useState<TaxpayerArea>('dhaka-ctg-city');
  const [grossIncome, setGrossIncome] = useState('900000');
  const [isSalaried, setIsSalaried] = useState(true);
  const [investment, setInvestment] = useState('150000');
  const [sourceTaxPaid, setSourceTaxPaid] = useState('0');

  const bn = lang === 'bn';
  const res = calculateBdIncomeTax({
    category,
    area,
    grossAnnualIncome: Number(grossIncome) || 0,
    isSalariedIncome: isSalaried,
    allowableInvestment: Number(investment) || 0,
    taxPaidAtSource: Number(sourceTaxPaid) || 0,
  });

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="আয়কর ক্যালকুলেটর"
      breadcrumbEn="Income Tax (BD)"
      titleBn="ব্যক্তি শ্রেণির আয়কর (Income Tax) ক্যালকুলেটর — বাংলাদেশ"
      titleEn="Personal Income Tax Calculator — Bangladesh (NBR)"
      sourceNoteBn="সূত্র: আয়কর আইন ২০২৩ ও জাতীয় রাজস্ব বোর্ডের (NBR — nbr.gov.bd) প্রচলিত করমুক্ত সীমা, চাকরিজীবীর ১/৩ অংশ (সর্বোচ্চ ৳৪,৫০,০০০) করমুক্ত সুবিধা, বিনিয়োগ রেয়াত এবং এলাকাভিত্তিক ন্যূনতম কর। চূড়ান্ত রিটার্ন দাখিলের আগে সংশ্লিষ্ট কর বছরের অর্থ আইন মিলিয়ে নিন।"
      sourceNoteEn="Reference: Bangladesh Income Tax Act 2023 & NBR slabs (1/3rd salaried exemption capped at BDT 4,50,000, investment rebate, and location minimum tax). Verify against the applicable Finance Act before filing on etaxnbr.gov.bd."
      relatedLinks={relatedExcluding('/calculators/income-tax-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'করদাতার শ্রেণি' : 'Taxpayer Category'}
            </label>
            <select value={category} onChange={(e) => setCategory(e.target.value as TaxpayerCategory)} className={INPUT_CLASS}>
              <option value="general">{bn ? 'সাধারণ করদাতা (করমুক্ত সীমা ৳৩,৫০,০০০)' : 'General (Threshold 3,50,000)'}</option>
              <option value="female-senior">{bn ? 'নারী ও ৬৫+ বয়স্ক (করমুক্ত সীমা ৳৪,০০,০০০)' : 'Female & 65+ Senior (4,00,000)'}</option>
              <option value="disabled-third-gender">{bn ? 'প্রতিবন্ধী / তৃতীয় লিঙ্গ (৳৪,৭৫,০০০)' : 'Physically Challenged / 3rd Gender (4,75,000)'}</option>
              <option value="freedom-fighter">{bn ? 'গেজেটভুক্ত যুদ্ধাহত মুক্তিযোদ্ধা (৳৫,০০,০০০)' : 'Gazetted War-Wounded FF (5,00,000)'}</option>
            </select>
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'আবাসিক এলাকা (ন্যূনতম করের জন্য)' : 'Area (For Minimum Tax)'}
            </label>
            <select value={area} onChange={(e) => setArea(e.target.value as TaxpayerArea)} className={INPUT_CLASS}>
              <option value="dhaka-ctg-city">{bn ? 'ঢাকা ও চট্টগ্রাম সিটি কর্পোরেশন (ন্যূনতম ৳৫,০০০)' : 'Dhaka & Chattogram City (Min 5,000)'}</option>
              <option value="other-city">{bn ? 'অন্যান্য সিটি কর্পোরেশন (ন্যূনতম ৳৪,০০০)' : 'Other City Corporations (Min 4,000)'}</option>
              <option value="outside-city">{bn ? 'সিটি কর্পোরেশনের বাইরে (ন্যূনতম ৳৩,০০০)' : 'Outside City Corp (Min 3,000)'}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'বার্ষিক মোট আয় (টাকা)' : 'Gross Annual Income (BDT)'}
            </label>
            <input type="number" min="0" value={grossIncome} onChange={(e) => setGrossIncome(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'অনুমোদিত বিনিয়োগ (DPS/সঞ্চয়পত্র/GPF)' : 'Allowable Investment (BDT)'}
            </label>
            <input type="number" min="0" value={investment} onChange={(e) => setInvestment(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'উৎসে পরিশোধিত কর (AIT/TDS)' : 'Tax Already Paid at Source'}
            </label>
            <input type="number" min="0" value={sourceTaxPaid} onChange={(e) => setSourceTaxPaid(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <label className="flex items-center gap-2 text-[14px] text-[#435652] cursor-pointer">
          <input type="checkbox" checked={isSalaried} onChange={(e) => setIsSalaried(e.target.checked)} className="w-4 h-4 accent-[#075F53]" />
          <span>
            {bn
              ? 'বেতনভুক্ত আয় (মোট আয়ের ১/৩ অংশ বা সর্বোচ্চ ৳৪,৫০,০০০ করমুক্ত)'
              : 'Salaried income (1/3rd capped at BDT 4,50,000 tax-exempt)'}
          </span>
        </label>

        <div aria-live="polite" className="space-y-4 pt-2 border-t border-[#E3EAE8]">
          <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[14px] text-[#435652]">
                {bn ? 'মোট প্রদেয় নিট আয়কর (রেয়াত বাদে)' : 'Net Annual Tax Liability'}
              </div>
              <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
                {formatTaka(res.netTaxLiability, lang)}
              </div>
            </div>
            <div className="flex gap-6 text-[14px] tabular-nums">
              <div>
                <div className="text-[#435652]">{bn ? 'করযোগ্য আয়' : 'Taxable Income'}</div>
                <div className="font-bold text-[#182B29]">{formatTaka(res.totalTaxableIncome, lang)}</div>
              </div>
              <div>
                <div className="text-[#435652]">{bn ? 'বিনিয়োগ রেয়াত' : 'Rebate'}</div>
                <div className="font-bold text-[#075F53]">-{formatTaka(res.investmentRebate, lang)}</div>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto border border-[#E3EAE8] rounded-lg">
            <table className="w-full text-left border-collapse text-[14px] tabular-nums">
              <thead className="bg-[#F5F7F6] border-b border-[#E3EAE8] text-[#435652]">
                <tr>
                  <th className="py-2.5 px-4">{bn ? 'আয়ের স্ল্যাব' : 'Income Slab'}</th>
                  <th className="py-2.5 px-4 text-right">{bn ? 'হার' : 'Rate'}</th>
                  <th className="py-2.5 px-4 text-right">{bn ? 'স্ল্যাবের আয়' : 'Amount'}</th>
                  <th className="py-2.5 px-4 text-right">{bn ? 'কর' : 'Tax'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3EAE8]">
                {res.slabs.map((s, i) => (
                  <tr key={i}>
                    <td className="py-2 px-4 text-[#182B29]">{bn ? s.labelBn : s.labelEn}</td>
                    <td className="py-2 px-4 text-right text-[#435652]">{formatLocalizedNumber(s.ratePercent, lang)}%</td>
                    <td className="py-2 px-4 text-right">{formatTaka(s.taxableAmount, lang)}</td>
                    <td className="py-2 px-4 text-right font-semibold text-[#182B29]">{formatTaka(s.taxAmount, lang)}</td>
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
// 4. BANGLADESH POST DOMESTIC RATE CALCULATOR
// ============================================================================
export function PostalRateWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [service, setService] = useState<PostalServiceType>('registered-letter');
  const [weightGrams, setWeightGrams] = useState('100');
  const [withAd, setWithAd] = useState(false);

  const bn = lang === 'bn';
  const res = calculateBangladeshPostRate({
    service,
    weightGrams: Number(weightGrams) || 1,
    withAcknowledgmentDue: withAd,
  });

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="ডাকমাশুল ও পার্সেল"
      breadcrumbEn="Bangladesh Post Rate"
      titleBn="বাংলাদেশ ডাক বিভাগ (Post Office) ডাকমাশুল ও পার্সেল ক্যালকুলেটর"
      titleEn="Bangladesh Post Domestic Letter & Parcel Rate Calculator"
      sourceNoteBn="বাংলাদেশ ডাক বিভাগের (bdpost.gov.bd) অভ্যন্তরীণ ডাকমাশুল রেফারেন্স তালিকা অনুযায়ী আনুমানিক হিসাব। আন্তর্জাতিক পার্সেল, বিমা ও বিশেষ ডেলিভারির প্রকৃত ডাকটিকিট পোস্ট অফিস কাউন্টার থেকে নিশ্চিত করুন।"
      sourceNoteEn="Estimated using Bangladesh Post domestic postage reference tiers (bdpost.gov.bd). Confirm international EMS, insured articles, and updated counter surcharges at your local post office."
      relatedLinks={[
        {
          path: '/calculators/epassport-fee-calculator/',
          labelBn: 'ই-পাসপোর্ট ফি ক্যালকুলেটর',
          labelEn: 'e-Passport Fee Calculator',
          noteBn: 'সরকারি ই-পাসপোর্ট ও ভ্যাট হিসাব',
          noteEn: 'Official DIP passport fees',
        },
        {
          path: '/calculators/date-calculator/',
          labelBn: 'তারিখ ও কর্মদিবস ক্যালকুলেটর',
          labelEn: 'Date & Working Days',
          noteBn: 'ডেলিভারি সময় ও কর্মদিবস হিসাব',
          noteEn: 'Working-day delivery estimate',
        },
      ]}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'ডাক সেবার ধরন (অভ্যন্তরীণ)' : 'Domestic Postal Service'}
            </label>
            <select value={service} onChange={(e) => setService(e.target.value as PostalServiceType)} className={INPUT_CLASS}>
              <option value="ordinary-letter">{bn ? 'সাধারণ চিঠি (Ordinary Letter)' : 'Ordinary Letter'}</option>
              <option value="registered-letter">{bn ? 'রেজিস্ট্রি চিঠি (Registered Letter)' : 'Registered Letter'}</option>
              <option value="gep">{bn ? 'জিইপি (Guaranteed Express Post)' : 'GEP (Guaranteed Express)'}</option>
              <option value="parcel">{bn ? 'অভ্যন্তরীণ পার্সেল (Domestic Parcel)' : 'Domestic Parcel'}</option>
              <option value="ems-domestic">{bn ? 'অভ্যন্তরীণ স্পিড পোস্ট / ইএমএস' : 'Domestic Express / EMS'}</option>
            </select>
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'চিঠি বা পার্সেলের ওজন (গ্রাম)' : 'Item Weight (Grams)'}
            </label>
            <input type="number" min="1" value={weightGrams} onChange={(e) => setWeightGrams(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <label className="flex items-center gap-2 text-[14px] text-[#435652] cursor-pointer">
          <input type="checkbox" checked={withAd} onChange={(e) => setWithAd(e.target.checked)} className="w-4 h-4 accent-[#075F53]" />
          <span>{bn ? 'প্রাপ্তিস্বীকার রসিদ (AD Card — +৳১০) যোগ করুন' : 'Add Acknowledgment Due (AD Card — +BDT 10)'}</span>
        </label>

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35">
            <div className="text-[14px] text-[#435652]">{bn ? 'আনুমানিক মোট ডাকমাশুল' : 'Estimated Total Postage'}</div>
            <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
              {formatTaka(res.totalEstimatedCharge, lang)}
            </div>
          </div>

          <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8] text-[15px] tabular-nums">
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'মূল ওজনভিত্তিক মাশুল' : 'Base Weight Postage'}</span>
              <span className="font-semibold text-[#182B29]">{formatTaka(res.basePostage, lang)}</span>
            </div>
            {res.registrationOrExpressFee > 0 && (
              <div className="px-4 py-3 flex justify-between">
                <span className="text-[#435652]">{bn ? 'রেজিস্ট্রেশন / এক্সপ্রেস ফি' : 'Registration / Express Fee'}</span>
                <span className="font-semibold text-[#182B29]">{formatTaka(res.registrationOrExpressFee, lang)}</span>
              </div>
            )}
            {res.adFee > 0 && (
              <div className="px-4 py-3 flex justify-between">
                <span className="text-[#435652]">{bn ? 'প্রাপ্তিস্বীকার (AD) চার্জ' : 'Acknowledgment Due (AD)'}</span>
                <span className="font-semibold text-[#182B29]">{formatTaka(res.adFee, lang)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 5. ILLUSTRATIVE LIFE INSURANCE PREMIUM ESTIMATOR
// ============================================================================
export function InsurancePremiumWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [planType, setPlanType] = useState<InsurancePlanType>('endowment');
  const [age, setAge] = useState('30');
  const [sumAssured, setSumAssured] = useState('500000');
  const [term, setTerm] = useState('15');
  const [freq, setFreq] = useState<PaymentFrequency>('yearly');
  const [customRate, setCustomRate] = useState('');

  const bn = lang === 'bn';
  const res = calculateInsurancePremiumEstimate({
    planType,
    ageYears: Number(age) || 30,
    sumAssured: Number(sumAssured) || 0,
    termYears: Number(term) || 10,
    paymentFrequency: freq,
    customRatePerThousand: customRate.trim() !== '' ? Number(customRate) : undefined,
  });

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="বিমা প্রিমিয়াম হিসাব"
      breadcrumbEn="Insurance Premium"
      titleBn="জীবন বিমা প্রিমিয়াম আনুমানিক ক্যালকুলেটর"
      titleEn="Life Insurance Premium Illustrative Estimator"
      sourceNoteBn="সতর্কতা: এটি কেবল প্রাথমিক পরিকল্পনার জন্য একটি আনুমানিক (Illustrative) হিসাব, কোনো বিমা কোম্পানির চূড়ান্ত কোটেশন নয়। প্রকৃত প্রিমিয়াম বিমা কোম্পানির অ্যাকচুরিয়াল টেবিল, স্বাস্থ্য পরীক্ষা ও রাইডার শর্ত অনুযায়ী নির্ধারিত হয়। কোম্পানির প্রদত্ত প্রতি হাজার রেট থাকলে নিচের ঘরে বসিয়ে সঠিক প্রিমিয়াম দেখুন।"
      sourceNoteEn="Notice: This is a non-binding illustrative estimate, not an official insurer quote. Actual premiums depend on the insurer's actuarial table, medical underwriting, and riders. Enter your insurer's rate per 1,000 sum assured for an exact figure."
      relatedLinks={relatedExcluding('/calculators/insurance-premium-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'পলিসির ধরন' : 'Policy Type'}
            </label>
            <select value={planType} onChange={(e) => setPlanType(e.target.value as InsurancePlanType)} className={INPUT_CLASS}>
              <option value="endowment">{bn ? 'মেয়াদি সঞ্চয়ী বিমা (Endowment)' : 'Endowment Plan'}</option>
              <option value="term-life">{bn ? 'টার্ম লাইফ বিমা (Term Life)' : 'Term Life Plan'}</option>
              <option value="child-education">{bn ? 'শিশু শিক্ষা / সুরক্ষা বিমা' : 'Child Education Plan'}</option>
            </select>
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'বিমা অঙ্ক (Sum Assured — টাকা)' : 'Sum Assured (BDT)'}
            </label>
            <input type="number" min="0" step="50000" value={sumAssured} onChange={(e) => setSumAssured(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'প্রিমিয়াম পরিশোধের ধরন' : 'Payment Mode'}
            </label>
            <select value={freq} onChange={(e) => setFreq(e.target.value as PaymentFrequency)} className={INPUT_CLASS}>
              <option value="yearly">{bn ? 'বার্ষিক (Yearly)' : 'Yearly'}</option>
              <option value="half-yearly">{bn ? 'ষান্মাসিক (Half-Yearly)' : 'Half-Yearly'}</option>
              <option value="quarterly">{bn ? 'ত্রৈমাসিক (Quarterly)' : 'Quarterly'}</option>
              <option value="monthly">{bn ? 'মাসিক (Monthly)' : 'Monthly'}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'বিমাগ্রহীতার বয়স (বছর)' : 'Applicant Age (Years)'}
            </label>
            <input type="number" min="18" max="60" value={age} onChange={(e) => setAge(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'পলিসির মেয়াদ (বছর)' : 'Policy Term (Years)'}
            </label>
            <input type="number" min="5" max="35" value={term} onChange={(e) => setTerm(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? `প্রতি হাজার রেট (ঐচ্ছিক — আনুমানিক ${toBanglaDigits(res.illustrativeRatePerThousand)})` : `Rate per 1,000 (Opt — Est. ${res.illustrativeRatePerThousand})`}
            </label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={customRate}
              onChange={(e) => setCustomRate(e.target.value)}
              placeholder={String(res.illustrativeRatePerThousand)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35">
            <div className="text-[14px] text-[#435652]">
              {bn ? 'প্রতি কিস্তিতে আনুমানিক প্রিমিয়াম' : 'Estimated Installment Premium'}
            </div>
            <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
              {formatTaka(res.installmentPremium, lang)}
            </div>
            <div className="text-[14px] text-[#075F53] mt-1 tabular-nums">
              {bn
                ? `বার্ষিক প্রিমিয়াম ~${formatTaka(res.annualPremium, 'bn')} · পূর্ণ মেয়াদে মোট জমা ~${formatTaka(res.totalEstimatedPremiumPaid, 'bn')}`
                : `Annual ~${formatTaka(res.annualPremium, 'en')} · Total over term ~${formatTaka(res.totalEstimatedPremiumPaid, 'en')}`}
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}
