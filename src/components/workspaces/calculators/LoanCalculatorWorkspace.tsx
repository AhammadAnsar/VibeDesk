import React, { useState } from 'react';
import { useSiteLocale } from '../../../context/LocaleContext';
import { AlertCircle } from 'lucide-react';
import { calculateLoanEMI } from '../../../utils/toolLogic';
import { calculateFlatRateLoan } from '../../../utils/batch1CalculatorLogic';
import {
  formatLocalizedNumber,
  formatTaka,
  parseFlexibleNumber,
  toBanglaDigits,
} from '../../../utils/numberFormat';
import { CalculatorShell, CalcRelatedLink } from './CalculatorShell';

interface BankPreset {
  id: string;
  nameBn: string;
  nameEn: string;
  productBn: string;
  productEn: string;
  defaultRate: number;
  defaultMonths: number;
}

/**
 * Editable starting presets for major Bangladesh banks.
 * Actual bank lending rates vary by Bangladesh Bank SMART/market circulars and customer profile;
 * users are always prompted to enter the exact rate quoted by their branch.
 */
const BD_BANK_PRESETS: BankPreset[] = [
  { id: 'custom', nameBn: 'নিজের হার (সাধারণ লোন)', nameEn: 'Custom Rate', productBn: 'ব্যক্তিগত / হোম / ব্যবসা লোন', productEn: 'Personal / Home / SME', defaultRate: 12.5, defaultMonths: 60 },
  { id: 'brac', nameBn: 'ব্র্যাক ব্যাংক (BRAC Bank)', nameEn: 'BRAC Bank', productBn: 'পার্সোনাল / এসএমই লোন', productEn: 'Personal / SME Loan', defaultRate: 13.5, defaultMonths: 60 },
  { id: 'city', nameBn: 'সিটি ব্যাংক (City Bank)', nameEn: 'City Bank', productBn: 'পার্সোনাল / হোম লোন', productEn: 'Personal / Home Loan', defaultRate: 13.0, defaultMonths: 60 },
  { id: 'dbbl', nameBn: 'ডাচ-বাংলা ব্যাংক (DBBL)', nameEn: 'Dutch-Bangla Bank (DBBL)', productBn: 'পার্সোনাল / হোম লোন', productEn: 'Personal / Home Loan', defaultRate: 12.5, defaultMonths: 60 },
  { id: 'sonali', nameBn: 'সোনালী ব্যাংক (Sonali Bank)', nameEn: 'Sonali Bank', productBn: 'সরকারি কর্মচারী গৃহনির্মাণ / সাধারণ', productEn: 'Govt House Building / General', defaultRate: 9.0, defaultMonths: 180 },
  { id: 'agrani', nameBn: 'অগ্রণী ব্যাংক (Agrani Bank)', nameEn: 'Agrani Bank', productBn: 'পার্সোনাল / গৃহঋণ', productEn: 'Personal / Home Loan', defaultRate: 11.5, defaultMonths: 120 },
  { id: 'islami', nameBn: 'ইসলামী ব্যাংক (IBBL)', nameEn: 'Islami Bank (IBBL)', productBn: 'বাই-মুয়াজ্জাল / বিনিয়োগ কিস্তি', productEn: 'Investment Instalment', defaultRate: 12.0, defaultMonths: 60 },
  { id: 'community', nameBn: 'কমিউনিটি ব্যাংক', nameEn: 'Community Bank', productBn: 'পার্সোনাল / স্যালারি লোন', productEn: 'Personal / Salary Loan', defaultRate: 12.5, defaultMonths: 60 },
  { id: 'rupali', nameBn: 'রূপালী ব্যাংক', nameEn: 'Rupali Bank', productBn: 'সাধারণ / গৃহঋণ', productEn: 'General / Home Loan', defaultRate: 11.5, defaultMonths: 120 },
  { id: 'janata', nameBn: 'জনতা ব্যাংক', nameEn: 'Janata Bank', productBn: 'সাধারণ / কর্মচারী লোন', productEn: 'General / Staff Loan', defaultRate: 11.5, defaultMonths: 120 },
];

const RELATED_LINKS: CalcRelatedLink[] = [
  {
    path: '/calculators/percentage/',
    labelBn: 'শতকরা (পার্সেন্টেজ) ক্যালকুলেটর',
    labelEn: 'Percentage Calculator',
    noteBn: 'সুদ ও শতকরা পরিবর্তন হিসাব',
    noteEn: 'Percent & change calculations',
  },
  {
    path: '/calculators/salary-calculator/',
    labelBn: 'সরকারি বেতন ক্যালকুলেটর',
    labelEn: 'BD Govt Salary Calculator',
    noteBn: 'মাসিক বেতন বনাম কিস্তি যাচাই',
    noteEn: 'Monthly salary vs EMI planning',
  },
];

interface LoanCalculatorWorkspaceProps {
  onNavigate?: (path: string) => void;
}

export function LoanCalculatorWorkspace({ onNavigate }: LoanCalculatorWorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [bankId, setBankId] = useState<string>('custom');
  const [method, setMethod] = useState<'reducing' | 'flat'>('reducing');
  const [principalRaw, setPrincipalRaw] = useState<string>('500000');
  const [rateRaw, setRateRaw] = useState<string>('12.5');
  const [monthsRaw, setMonthsRaw] = useState<string>('60');

  const handleBankChange = (nextId: string) => {
    setBankId(nextId);
    const preset = BD_BANK_PRESETS.find((b) => b.id === nextId);
    if (preset && nextId !== 'custom') {
      setRateRaw(String(preset.defaultRate));
      setMonthsRaw(String(preset.defaultMonths));
    }
  };

  const pPrincipal = parseFlexibleNumber(principalRaw);
  const pRate = parseFlexibleNumber(rateRaw);
  const pMonths = parseFlexibleNumber(monthsRaw, { integerOnly: true });

  const valid =
    !pPrincipal.error && !pRate.error && !pMonths.error &&
    pPrincipal.value !== null && pPrincipal.value > 0 &&
    pRate.value !== null && pRate.value >= 0 && pRate.value <= 60 &&
    pMonths.value !== null && pMonths.value >= 1 && pMonths.value <= 480;

  const principal = valid ? pPrincipal.value! : 0;
  const rate = valid ? pRate.value! : 0;
  const months = valid ? pMonths.value! : 0;

  const reducing = calculateLoanEMI(principal, rate, months);
  const flat = calculateFlatRateLoan(principal, rate, months);

  const activeMonthly = method === 'reducing' ? reducing.monthlyPayment : flat.monthlyPayment;
  const activeInterest = method === 'reducing' ? reducing.totalInterest : flat.totalInterest;
  const activeTotal = method === 'reducing' ? reducing.totalPayment : flat.totalPayment;

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      titleBn="লোন ও মাসিক কিস্তি (EMI) ক্যালকুলেটর"
      titleEn="Loan & Bank EMI Calculator (Bangladesh)"
      breadcrumbBn="লোন ক্যালকুলেটর"
      breadcrumbEn="Loan Calculator"
      onNavigate={onNavigate}
      relatedLinks={RELATED_LINKS}
      sourceNoteBn="গুরুত্বপূর্ণ তথ্য: ব্যাংক বা এনবিএফআই-এর সুদের হার বাংলাদেশ ব্যাংকের নীতিমালা ও ব্যাংকের নিজস্ব সার্কুলার অনুযায়ী পরিবর্তিত হয়। এখানে প্রদর্শিত হার কেবল উদাহরণ হিসেবে সম্পাদনাযোগ্য—সঠিক কিস্তির জন্য আপনার ব্যাংকের অফারকৃত বার্ষিক সুদের হার (reducing বা flat) লিখুন।"
      sourceNoteEn="Note: Bank lending rates vary by Bangladesh Bank directives and branch product schedules. Prefilled rates are editable starting examples only—enter the exact rate quoted by your bank."
    >
      {/* Bank preset + Method toggle */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-[#E3EAE8]">
        <div>
          <label htmlFor="loan-bank" className="block text-base font-semibold text-[#182B29] mb-1.5">
            {lang === 'bn' ? 'ব্যাংক / পণ্যের ধরন (হার সম্পাদনাযোগ্য)' : 'Bank / Product Preset (Editable Rate)'}
          </label>
          <select
            id="loan-bank"
            value={bankId}
            onChange={(e) => handleBankChange(e.target.value)}
            className="w-full px-3.5 py-2.5 text-base bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[46px]"
          >
            {BD_BANK_PRESETS.map((b) => (
              <option key={b.id} value={b.id}>
                {lang === 'bn' ? `${b.nameBn} — ${b.productBn}` : `${b.nameEn} — ${b.productEn}`}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="block text-base font-semibold text-[#182B29] mb-1.5">
            {lang === 'bn' ? 'সুদ গণনার পদ্ধতি' : 'Interest Calculation Method'}
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMethod('reducing')}
              className={`px-3 py-2.5 text-sm sm:text-base font-semibold rounded-lg border min-h-[46px] ${
                method === 'reducing'
                  ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                  : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0]'
              }`}
            >
              {lang === 'bn' ? 'ক্রমহ্রাসমান (Reducing EMI)' : 'Reducing Balance'}
            </button>
            <button
              type="button"
              onClick={() => setMethod('flat')}
              className={`px-3 py-2.5 text-sm sm:text-base font-semibold rounded-lg border min-h-[46px] ${
                method === 'flat'
                  ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                  : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0]'
              }`}
            >
              {lang === 'bn' ? 'ফ্ল্যাট রেট (Flat Rate)' : 'Flat Rate'}
            </button>
          </div>
        </div>
      </div>

      {/* Numeric Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="loan-amt" className="block text-base font-semibold text-[#182B29] mb-1.5">
            {lang === 'bn' ? 'ঋণের পরিমাণ (টাকা)' : 'Loan Principal (BDT)'}
          </label>
          <input
            id="loan-amt"
            type="text"
            inputMode="decimal"
            value={principalRaw}
            onChange={(e) => setPrincipalRaw(e.target.value)}
            className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[46px]"
          />
        </div>
        <div>
          <label htmlFor="loan-int" className="block text-base font-semibold text-[#182B29] mb-1.5">
            {lang === 'bn' ? 'বার্ষিক সুদ/মুনাফার হার (%)' : 'Annual Rate (%)'}
          </label>
          <input
            id="loan-int"
            type="text"
            inputMode="decimal"
            value={rateRaw}
            onChange={(e) => setRateRaw(e.target.value)}
            className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[46px]"
          />
        </div>
        <div>
          <label htmlFor="loan-term" className="block text-base font-semibold text-[#182B29] mb-1.5">
            {lang === 'bn'
              ? `মেয়াদ (মাস${valid ? ` · ${formatLocalizedNumber(months / 12, 'bn', { maximumFractionDigits: 1 })} বছর` : ''})`
              : `Tenure (Months${valid ? ` · ${(months / 12).toFixed(1)} yrs` : ''})`}
          </label>
          <input
            id="loan-term"
            type="text"
            inputMode="numeric"
            value={monthsRaw}
            onChange={(e) => setMonthsRaw(e.target.value)}
            className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[46px]"
          />
        </div>
      </div>

      {!valid ? (
        <div role="alert" className="flex items-center gap-2 p-4 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 text-[#9D3028] text-base">
          <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>
            {lang === 'bn'
              ? 'ঋণের পরিমাণ (০-এর বড়), সুদের হার (০–৬০%) এবং মেয়াদ (১–৪৮০ মাস) সঠিকভাবে লিখুন।'
              : 'Enter valid loan principal (>0), rate (0–60%), and term (1–480 months).'}
          </span>
        </div>
      ) : (
        <div aria-live="polite" className="space-y-6">
          <div className="p-5 rounded-xl bg-[#EDF5F3] border border-[#075F53]/35 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-[#435652]">
                {lang === 'bn'
                  ? `মাসিক কিস্তি (${method === 'reducing' ? 'ক্রমহ্রাসমান EMI' : 'ফ্ল্যাট রেট'})`
                  : `Monthly Instalment (${method === 'reducing' ? 'Reducing EMI' : 'Flat Rate'})`}
              </div>
              <div className="text-3xl font-bold tabular-nums text-[#182B29] mt-0.5">
                {formatTaka(activeMonthly, lang, 2)}
              </div>
            </div>
            <div className="flex flex-wrap gap-6 text-sm">
              <div>
                <div className="text-[#435652]">{lang === 'bn' ? 'মোট সুদ/মুনাফা' : 'Total Interest'}</div>
                <div className="text-lg font-bold tabular-nums text-[#182B29]">{formatTaka(activeInterest, lang, 0)}</div>
              </div>
              <div>
                <div className="text-[#435652]">{lang === 'bn' ? 'সর্বমোট পরিশোধ' : 'Total Payable'}</div>
                <div className="text-lg font-bold tabular-nums text-[#075F53]">{formatTaka(activeTotal, lang, 0)}</div>
              </div>
            </div>
          </div>

          {method === 'flat' && (
            <div className="p-4 rounded-lg bg-[#F5F7F6] border border-[#E3EAE8] text-sm text-[#435652]">
              {lang === 'bn'
                ? `তুলনা: ${formatLocalizedNumber(rate, 'bn')}% ফ্ল্যাট রেট প্রকৃতপক্ষে প্রায় ${formatLocalizedNumber(flat.effectiveAnnualRateApprox, 'bn', { maximumFractionDigits: 2 })}% ক্রমহ্রাসমান (Reducing) বার্ষিক সুদের সমতুল্য। একই হারে Reducing EMI-তে মোট সুদ হতো ${formatTaka(reducing.totalInterest, 'bn', 0)}।`
                : `Comparison: ${rate}% flat rate equals roughly ${flat.effectiveAnnualRateApprox}% reducing APR. Under reducing balance at ${rate}%, total interest would be ${formatTaka(reducing.totalInterest, 'en', 0)}.`}
            </div>
          )}

          {method === 'reducing' && reducing.schedulePreview.length > 0 && (
            <div className="overflow-x-auto border border-[#E3EAE8] rounded-xl">
              <div className="px-4 py-3 bg-[#F5F7F6] border-b border-[#E3EAE8] text-sm font-bold text-[#182B29]">
                {lang === 'bn' ? 'প্রথম ১২ মাসের কিস্তি বিভাজন' : 'First 12 Months Repayment Ledger'}
              </div>
              <table className="w-full text-left border-collapse text-sm sm:text-base tabular-nums">
                <thead className="bg-[#FFFFFF] border-b border-[#E3EAE8] text-[#435652]">
                  <tr>
                    <th className="py-2.5 px-4">{lang === 'bn' ? 'মাস' : 'Month'}</th>
                    <th className="py-2.5 px-4 text-right">{lang === 'bn' ? 'কিস্তি' : 'EMI'}</th>
                    <th className="py-2.5 px-4 text-right">{lang === 'bn' ? 'আসল' : 'Principal'}</th>
                    <th className="py-2.5 px-4 text-right">{lang === 'bn' ? 'সুদ' : 'Interest'}</th>
                    <th className="py-2.5 px-4 text-right">{lang === 'bn' ? 'অবশিষ্ট ঋণ' : 'Balance'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3EAE8]">
                  {reducing.schedulePreview.map((row) => (
                    <tr key={row.month} className="bg-[#FFFFFF]">
                      <td className="py-2 px-4 font-semibold text-[#182B29]">
                        {lang === 'bn' ? `${toBanglaDigits(row.month)}ম` : `#${row.month}`}
                      </td>
                      <td className="py-2 px-4 text-right">{formatLocalizedNumber(row.payment, lang, { maximumFractionDigits: 0 })}</td>
                      <td className="py-2 px-4 text-right text-[#075F53]">{formatLocalizedNumber(row.principal, lang, { maximumFractionDigits: 0 })}</td>
                      <td className="py-2 px-4 text-right text-[#435652]">{formatLocalizedNumber(row.interest, lang, { maximumFractionDigits: 0 })}</td>
                      <td className="py-2 px-4 text-right font-medium text-[#182B29]">{formatLocalizedNumber(row.balance, lang, { maximumFractionDigits: 0 })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </CalculatorShell>
  );
}
