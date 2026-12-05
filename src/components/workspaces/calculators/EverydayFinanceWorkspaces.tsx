import React, { useState } from 'react';
import { useSiteLocale } from '../../../context/LocaleContext';
import { Plus, Trash2, Copy, Check } from 'lucide-react';
import { CalculatorShell, CalcRelatedLink } from './CalculatorShell';
import {
  BudgetExpenseItem,
  calculateCashOutCharge,
  calculateCompoundInterest,
  calculateDailyBusinessProfit,
  calculateMonthlyBudget,
  CashOutDirection,
} from '../../../utils/batch2CalculatorLogic';
import {
  formatLocalizedNumber,
  formatTaka,
  copyTextSafely,
  toBanglaDigits,
} from '../../../utils/numberFormat';

interface WorkspaceProps {
  onNavigate?: (path: string) => void;
}

const INPUT_CLASS =
  'w-full px-3 py-2.5 text-[16px] tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg text-[#182B29] focus:outline-2 focus:outline-[#12649A]';

const FINANCE_LINKS: CalcRelatedLink[] = [
  {
    path: '/calculators/cash-out-charge-calculator/',
    labelBn: 'বিকাশ ও নগদ ক্যাশ আউট চার্জ',
    labelEn: 'bKash & Nagad Cash-Out Charge',
    noteBn: 'অ্যাপ, প্রিয় এজেন্ট ও USSD চার্জ হিসাব',
    noteEn: 'Editable cash-out fee calculator',
  },
  {
    path: '/calculators/compound-interest-calculator/',
    labelBn: 'চক্রবৃদ্ধি মুনাফা ক্যালকুলেটর',
    labelEn: 'Compound Interest Calculator',
    noteBn: 'সরল বনাম চক্রবৃদ্ধি সুদের পার্থক্য',
    noteEn: 'Compounding growth & year table',
  },
  {
    path: '/calculators/budget-calculator/',
    labelBn: 'মাসিক বাজেট ও আয়-ব্যয় হিসাব',
    labelEn: 'Monthly Budget Calculator',
    noteBn: 'পরিবারের খরচ ও সঞ্চয়ের হার',
    noteEn: 'Track needs, wants & savings',
  },
  {
    path: '/calculators/daily-profit-calculator/',
    labelBn: 'দৈনিক ও মাসিক ব্যবসার লাভ–ক্ষতি',
    labelEn: 'Daily Business Profit Calculator',
    noteBn: 'মার্জিন, ব্রেক-ইভেন ও নিট লাভ',
    noteEn: 'Unit margin, net profit & break-even',
  },
  {
    path: '/calculators/loan-calculator/',
    labelBn: 'ব্যাংক লোন ও ইএমআই ক্যালকুলেটর',
    labelEn: 'Bank Loan & EMI Calculator',
    noteBn: 'মাসিক কিস্তি ও মোট সুদের হিসাব',
    noteEn: 'Monthly EMI & amortization',
  },
];

function relatedExcluding(path: string): CalcRelatedLink[] {
  return FINANCE_LINKS.filter((l) => l.path !== path).slice(0, 3);
}

// ============================================================================
// 1. BKASH / NAGAD CASH-OUT CHARGE CALCULATOR
// ============================================================================
const CASHOUT_PRESETS = [
  { id: 'bkash-app', labelBn: 'বিকাশ সাধারণ এজেন্ট (১.৮৫%)', labelEn: 'bKash Regular Agent (1.85%)', rate: '1.85' },
  { id: 'bkash-priyo', labelBn: 'বিকাশ প্রিয় এজেন্ট (১.৪৯%)', labelEn: 'bKash Priyo Agent (1.49%)', rate: '1.49' },
  { id: 'nagad-app', labelBn: 'নগদ অ্যাপ (১.২৫%)', labelEn: 'Nagad App (1.25%)', rate: '1.25' },
  { id: 'nagad-ussd', labelBn: 'নগদ *167# USSD (১.৫০%)', labelEn: 'Nagad USSD *167# (1.50%)', rate: '1.50' },
  { id: 'rocket', labelBn: 'রকেট এজেন্ট (১.৬৭%)', labelEn: 'Rocket Agent (1.67%)', rate: '1.67' },
];

export function CashOutChargeWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [direction, setDirection] = useState<CashOutDirection>('net-receive');
  const [amount, setAmount] = useState('10000');
  const [chargePercent, setChargePercent] = useState('1.85');
  const [copied, setCopied] = useState(false);

  const bn = lang === 'bn';
  const res = calculateCashOutCharge({
    amount: Number(amount) || 0,
    chargePercent: Number(chargePercent) || 0,
    direction,
  });

  const handleCopy = async () => {
    const text = bn
      ? `ক্যাশ আউট হিসাব (${formatLocalizedNumber(Number(chargePercent) || 0, 'bn', 2)}%): হাতে পাবেন ${formatTaka(res.withdrawableCash, 'bn')} | চার্জ ${formatTaka(res.chargeAmount, 'bn')} | অ্যাকাউন্ট থেকে কাটবে ${formatTaka(res.totalDeductedFromWallet, 'bn')}`
      : `Cash-Out (${chargePercent}%): Cash Received ${formatTaka(res.withdrawableCash, 'en')} | Charge ${formatTaka(res.chargeAmount, 'en')} | Wallet Deducted ${formatTaka(res.totalDeductedFromWallet, 'en')}`;
    await copyTextSafely(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="ক্যাশ আউট চার্জ"
      breadcrumbEn="Cash-Out Charge"
      titleBn="বিকাশ, নগদ ও রকেট ক্যাশ আউট চার্জ ক্যালকুলেটর"
      titleEn="bKash, Nagad & Rocket Cash-Out Charge Calculator"
      modes={[
        { id: 'net-receive', labelBn: 'কত টাকা হাতে পেতে চাই', labelEn: 'Cash I Want to Receive' },
        { id: 'balance-inside', labelBn: 'অ্যাকাউন্টের মোট ব্যালেন্স থেকে', labelEn: 'From Total Wallet Balance' },
      ]}
      activeMode={direction}
      onModeChange={(id) => setDirection(id as CashOutDirection)}
      sourceNoteBn="মোবাইল ব্যাংকিং প্রতিষ্ঠানগুলো সময়ে সময়ে ক্যাশ আউট চার্জ ও প্রিয় এজেন্ট লিমিট পরিবর্তন করতে পারে। লেনদেনের আগে আপনার অ্যাপের সর্বশেষ হার মিলিয়ে প্রয়োজনে উপরের শতকরা হার সম্পাদনা করুন।"
      sourceNoteEn="MFS operators occasionally update cash-out tariffs, VAT, and Priyo Agent limits. Verify the active rate in your app and adjust the percentage field if needed."
      relatedLinks={relatedExcluding('/calculators/cash-out-charge-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {CASHOUT_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setChargePercent(p.rate)}
              className={`px-3 py-1.5 text-[14px] rounded-lg border font-medium ${
                chargePercent === p.rate
                  ? 'bg-[#075F53] text-white border-[#075F53]'
                  : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0] hover:border-[#075F53]'
              }`}
            >
              {bn ? p.labelBn : p.labelEn}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {direction === 'net-receive'
                ? bn
                  ? 'যত টাকা ক্যাশ আউট করতে চান (টাকা)'
                  : 'Amount to Withdraw (BDT)'
                : bn
                ? 'অ্যাকাউন্টে থাকা মোট ব্যালেন্স (টাকা)'
                : 'Total Wallet Balance (BDT)'}
            </label>
            <input type="number" min="0" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'চার্জের হার (% — সম্পাদনাযোগ্য)' : 'Charge Rate (% — Editable)'}
            </label>
            <input type="number" min="0" step="0.01" value={chargePercent} onChange={(e) => setChargePercent(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[14px] text-[#435652]">
                {direction === 'net-receive'
                  ? bn
                    ? 'মোট ক্যাশ আউট চার্জ'
                    : 'Total Cash-Out Charge'
                  : bn
                  ? 'সর্বোচ্চ ক্যাশ আউট করতে পারবেন'
                  : 'Maximum Withdrawable Cash'}
              </div>
              <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
                {direction === 'net-receive'
                  ? formatTaka(res.chargeAmount, lang)
                  : formatTaka(res.withdrawableCash, lang)}
              </div>
              <div className="text-[14px] text-[#435652] mt-1 tabular-nums">
                {bn
                  ? `প্রতি ১,০০০ টাকায় চার্জ: ৳${formatLocalizedNumber(res.chargePerThousand, 'bn', 2)}`
                  : `Charge per 1,000 BDT: ৳${res.chargePerThousand}`}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[14px] font-semibold text-[#075F53] bg-[#FFFFFF] border border-[#C7D3D0] hover:border-[#075F53] rounded-lg min-h-[42px]"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? (bn ? 'কপি হয়েছে' : 'Copied') : bn ? 'কপি করুন' : 'Copy'}</span>
            </button>
          </div>

          <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8] text-[15px] tabular-nums">
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'এজেন্ট থেকে নগদ পাবেন' : 'Cash in Hand'}</span>
              <span className="font-semibold text-[#182B29]">{formatTaka(res.withdrawableCash, lang)}</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'চার্জ কর্তন' : 'Cash-Out Fee'}</span>
              <span className="font-semibold text-[#9D3028]">{formatTaka(res.chargeAmount, lang)}</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'অ্যাকাউন্টে মোট প্রয়োজন / কাটবে' : 'Total Required / Deducted'}</span>
              <span className="font-bold text-[#075F53]">{formatTaka(res.totalDeductedFromWallet, lang)}</span>
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 2. COMPOUND INTEREST CALCULATOR
// ============================================================================
export function CompoundInterestWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [principal, setPrincipal] = useState('100000');
  const [annualRate, setAnnualRate] = useState('10');
  const [years, setYears] = useState('5');
  const [compoundsPerYear, setCompoundsPerYear] = useState<1 | 2 | 4 | 12>(1);
  const [monthlyAdd, setMonthlyAdd] = useState('0');

  const bn = lang === 'bn';
  const res = calculateCompoundInterest({
    principal: Number(principal) || 0,
    annualRatePercent: Number(annualRate) || 0,
    years: Number(years) || 0,
    compoundsPerYear,
    monthlyContribution: Number(monthlyAdd) || 0,
  });

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="চক্রবৃদ্ধি মুনাফা"
      breadcrumbEn="Compound Interest"
      titleBn="চক্রবৃদ্ধি মুনাফা (Compound Interest) ক্যালকুলেটর"
      titleEn="Compound Interest & Growth Calculator"
      sourceNoteBn="চক্রবৃদ্ধি মুনাফার সূত্র: A = P(1 + r/n)^(nt)। ব্যাংক আমানত বা সঞ্চয়ে উৎসে কর (TDS) ও আবগারি শুল্ক প্রযোজ্য হতে পারে—প্রকৃত রিটার্নের জন্য ব্যাংক বিবরণী দেখুন।"
      sourceNoteEn="Formula: A = P(1 + r/n)^(nt). Bank deposits may be subject to source tax (TDS) and excise duty."
      relatedLinks={relatedExcluding('/calculators/compound-interest-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'মূলধন (টাকা)' : 'Initial Principal'}
            </label>
            <input type="number" min="0" value={principal} onChange={(e) => setPrincipal(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'বার্ষিক হার (%)' : 'Annual Rate (%)'}
            </label>
            <input type="number" min="0" step="0.1" value={annualRate} onChange={(e) => setAnnualRate(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'সময় (বছর)' : 'Time (Years)'}
            </label>
            <input type="number" min="1" max="60" value={years} onChange={(e) => setYears(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'চক্রবৃদ্ধির ধরন' : 'Compounding'}
            </label>
            <select
              value={compoundsPerYear}
              onChange={(e) => setCompoundsPerYear(Number(e.target.value) as 1 | 2 | 4 | 12)}
              className={INPUT_CLASS}
            >
              <option value={1}>{bn ? 'বার্ষিক (বছরে ১ বার)' : 'Yearly (1×)'}</option>
              <option value={2}>{bn ? 'ষান্মাসিক (বছরে ২ বার)' : 'Half-Yearly (2×)'}</option>
              <option value={4}>{bn ? 'ত্রৈমাসিক (বছরে ৪ বার)' : 'Quarterly (4×)'}</option>
              <option value={12}>{bn ? 'মাসিক (বছরে ১২ বার)' : 'Monthly (12×)'}</option>
            </select>
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'মাসিক জমা (ঐচ্ছিক)' : 'Monthly Add (Opt)'}
            </label>
            <input type="number" min="0" value={monthlyAdd} onChange={(e) => setMonthlyAdd(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div aria-live="polite" className="space-y-4 pt-2 border-t border-[#E3EAE8]">
          <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[14px] text-[#435652]">{bn ? 'মেয়াদ শেষে মোট পরিমাণ' : 'Final Maturity Amount'}</div>
              <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
                {formatTaka(res.finalBalance, lang)}
              </div>
            </div>
            <div className="flex gap-6 text-[14px] tabular-nums">
              <div>
                <div className="text-[#435652]">{bn ? 'মোট জমা' : 'Total Deposited'}</div>
                <div className="font-bold text-[#182B29]">{formatTaka(res.totalDeposited, lang)}</div>
              </div>
              <div>
                <div className="text-[#435652]">{bn ? 'চক্রবৃদ্ধি মুনাফা' : 'Compound Interest'}</div>
                <div className="font-bold text-[#075F53]">{formatTaka(res.totalCompoundInterest, lang)}</div>
              </div>
              <div>
                <div className="text-[#435652]">{bn ? 'সরলের চেয়ে বেশি' : 'Extra vs Simple'}</div>
                <div className="font-bold text-[#1E6B47]">+{formatTaka(res.extraEarnedByCompounding, lang)}</div>
              </div>
            </div>
          </div>

          {res.yearlySchedule.length > 0 && (
            <div className="overflow-x-auto border border-[#E3EAE8] rounded-lg">
              <table className="w-full text-left border-collapse text-[14px] tabular-nums">
                <thead className="bg-[#F5F7F6] border-b border-[#E3EAE8] text-[#435652]">
                  <tr>
                    <th className="py-2.5 px-4">{bn ? 'বছর' : 'Year'}</th>
                    <th className="py-2.5 px-4 text-right">{bn ? 'মোট জমা' : 'Deposited'}</th>
                    <th className="py-2.5 px-4 text-right">{bn ? 'চক্রবৃদ্ধি মুনাফা' : 'Interest'}</th>
                    <th className="py-2.5 px-4 text-right">{bn ? 'মোট স্থিতি' : 'Balance'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3EAE8]">
                  {res.yearlySchedule.slice(0, 15).map((row) => (
                    <tr key={row.year}>
                      <td className="py-2 px-4 font-semibold text-[#182B29]">
                        {bn ? `বছর ${toBanglaDigits(row.year)}` : `Year ${row.year}`}
                      </td>
                      <td className="py-2 px-4 text-right">{formatTaka(row.totalDeposited, lang)}</td>
                      <td className="py-2 px-4 text-right text-[#075F53]">{formatTaka(row.compoundInterestEarned, lang)}</td>
                      <td className="py-2 px-4 text-right font-semibold text-[#182B29]">{formatTaka(row.compoundBalance, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 3. PERSONAL & FAMILY BUDGET CALCULATOR
// ============================================================================
export function BudgetCalculatorWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [income, setIncome] = useState('50000');
  const [items, setItems] = useState<BudgetExpenseItem[]>([
    { id: 'b-1', label: 'বাড়ি ভাড়া ও সার্ভিস চার্জ', category: 'needs', amount: 15000 },
    { id: 'b-2', label: 'বাজার ও খাবার খরচ', category: 'needs', amount: 12000 },
    { id: 'b-3', label: 'বিদ্যুৎ, গ্যাস, পানি ও ইন্টারনেট', category: 'needs', amount: 3500 },
    { id: 'b-4', label: 'যাতায়াত ও শিক্ষা', category: 'needs', amount: 4500 },
    { id: 'b-5', label: 'বিনোদন, কেনাকাটা ও অন্যান্য', category: 'wants', amount: 5000 },
    { id: 'b-6', label: 'মাসিক সঞ্চয় / ডিপিএস', category: 'savings', amount: 7000 },
  ]);

  const bn = lang === 'bn';
  const summary = calculateMonthlyBudget(Number(income) || 0, items);

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="মাসিক বাজেট"
      breadcrumbEn="Monthly Budget"
      titleBn="ব্যক্তিগত ও পারিবারিক মাসিক বাজেট ক্যালকুলেটর"
      titleEn="Personal & Family Monthly Budget Calculator"
      sourceNoteBn="আপনার সব আয়-ব্যয়ের হিসাব কেবল আপনার ব্রাউজারেই থাকে—কোনো সার্ভারে পাঠানো বা সংরক্ষণ করা হয় না। ৫০/৩০/২০ নিয়ম অনুযায়ী আয়ের ৫০% জরুরি খরচ, ৩০% ব্যক্তিগত খরচ ও ২০% সঞ্চয়ে রাখা ভালো অভ্যাস।"
      sourceNoteEn="All budget numbers stay strictly in your browser. As a reference benchmark, the 50/30/20 rule allocates 50% to needs, 30% to wants, and 20% to savings."
      relatedLinks={relatedExcluding('/calculators/budget-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="max-w-sm">
          <label className="block text-[14px] font-medium text-[#182B29] mb-1">
            {bn ? 'মোট মাসিক আয় (টাকা)' : 'Total Monthly Income (BDT)'}
          </label>
          <input type="number" min="0" value={income} onChange={(e) => setIncome(e.target.value)} className={INPUT_CLASS} />
        </div>

        <div className="space-y-2.5">
          {items.map((item) => (
            <div key={item.id} className="grid grid-cols-12 gap-2 items-center p-2.5 rounded-lg bg-[#F5F7F6] border border-[#E3EAE8]">
              <div className="col-span-12 sm:col-span-5">
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) =>
                    setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, label: e.target.value } : x)))
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div className="col-span-6 sm:col-span-3">
                <select
                  value={item.category}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((x) =>
                        x.id === item.id ? { ...x, category: e.target.value as BudgetExpenseItem['category'] } : x
                      )
                    )
                  }
                  className={INPUT_CLASS}
                >
                  <option value="needs">{bn ? 'জরুরি খরচ' : 'Needs'}</option>
                  <option value="wants">{bn ? 'অতিরিক্ত/শখ' : 'Wants'}</option>
                  <option value="savings">{bn ? 'সঞ্চয়/বিনিয়োগ' : 'Savings'}</option>
                </select>
              </div>
              <div className="col-span-5 sm:col-span-3">
                <input
                  type="number"
                  min="0"
                  value={item.amount}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((x) => (x.id === item.id ? { ...x, amount: Number(e.target.value) } : x))
                    )
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div className="col-span-1 flex justify-end">
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                    aria-label="Remove expense"
                    className="p-1.5 text-[#9D3028] hover:bg-[#FDF2F1] rounded-md"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() =>
            setItems((prev) => [
              ...prev,
              { id: `b-${Date.now()}`, label: bn ? 'নতুন খাত' : 'New Item', category: 'needs', amount: 0 },
            ])
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 text-[14px] font-semibold text-[#075F53] bg-[#FFFFFF] border border-[#075F53] hover:bg-[#EDF5F3] rounded-lg min-h-[42px]"
        >
          <Plus className="w-4 h-4" />
          <span>{bn ? 'নতুন খরচের খাত যোগ করুন' : 'Add Expense Item'}</span>
        </button>

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          <div
            className={`p-5 rounded-lg border ${
              summary.remainingBalance < 0
                ? 'bg-[#FDF2F1] border-[#9D3028]'
                : 'bg-[#EDF5F3] border-[#075F53]'
            }`}
          >
            <div className="text-[14px] text-[#435652]">
              {summary.remainingBalance < 0
                ? bn
                  ? 'মাসিক ঘাটতি (আয়ের চেয়ে ব্যয় বেশি)'
                  : 'Monthly Deficit'
                : bn
                ? 'খরচ ও পরিকল্পিত সঞ্চয়ের পর উদ্বৃত্ত'
                : 'Remaining Unallocated Balance'}
            </div>
            <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
              {formatTaka(Math.abs(summary.remainingBalance), lang)}
            </div>
            <div className="text-[14px] text-[#435652] mt-1 tabular-nums">
              {bn
                ? `কার্যকর সঞ্চয়ের হার: ${formatLocalizedNumber(summary.effectiveSavingsRatePercent, 'bn', 1)}%`
                : `Effective Savings Rate: ${summary.effectiveSavingsRatePercent}%`}
            </div>
          </div>

          <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8] text-[15px] tabular-nums">
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'জরুরি খরচ (Needs)' : 'Needs'}</span>
              <span className="font-semibold text-[#182B29]">
                {formatTaka(summary.totalNeeds, lang)} ({formatLocalizedNumber(summary.needsPercent, lang, 1)}%)
              </span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'অতিরিক্ত / ব্যক্তিগত খরচ (Wants)' : 'Wants'}</span>
              <span className="font-semibold text-[#182B29]">
                {formatTaka(summary.totalWants, lang)} ({formatLocalizedNumber(summary.wantsPercent, lang, 1)}%)
              </span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'পরিকল্পিত সঞ্চয় (Savings)' : 'Planned Savings'}</span>
              <span className="font-semibold text-[#075F53]">
                {formatTaka(summary.totalPlannedSavings, lang)} ({formatLocalizedNumber(summary.savingsPercent, lang, 1)}%)
              </span>
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 4. DAILY & MONTHLY BUSINESS PROFIT CALCULATOR
// ============================================================================
export function DailyProfitWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [purchaseCost, setPurchaseCost] = useState('350');
  const [sellingPrice, setSellingPrice] = useState('480');
  const [dailyUnits, setDailyUnits] = useState('25');
  const [dailyExpense, setDailyExpense] = useState('1200');
  const [workingDays, setWorkingDays] = useState('26');

  const bn = lang === 'bn';
  const res = calculateDailyBusinessProfit({
    unitPurchaseCost: Number(purchaseCost) || 0,
    unitSellingPrice: Number(sellingPrice) || 0,
    dailyUnitsSold: Number(dailyUnits) || 0,
    dailyOperatingExpense: Number(dailyExpense) || 0,
    workingDaysPerMonth: Number(workingDays) || 26,
  });

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="ব্যবসার লাভ–ক্ষতি"
      breadcrumbEn="Daily Business Profit"
      titleBn="দৈনিক ও মাসিক ব্যবসার লাভ–ক্ষতি ক্যালকুলেটর"
      titleEn="Daily & Monthly Business Profit Calculator"
      sourceNoteBn="দোকান, ই-কমার্স বা খুচরা ব্যবসার প্রতি পিস লাভ, গ্রস মার্জিন (%), দৈনিক পরিচালনা খরচ বাদে নিট লাভ এবং দৈনিক ন্যূনতম বিক্রয় লক্ষ্য (Break-even) হিসাব করুন।"
      sourceNoteEn="Calculates unit profit, gross margin %, net daily/monthly profit after operating costs, and daily break-even units."
      relatedLinks={relatedExcluding('/calculators/daily-profit-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'কেনা দাম (প্রতি পিস)' : 'Purchase Cost / Unit'}
            </label>
            <input type="number" min="0" step="any" value={purchaseCost} onChange={(e) => setPurchaseCost(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'বিক্রয় মূল্য (প্রতি পিস)' : 'Selling Price / Unit'}
            </label>
            <input type="number" min="0" step="any" value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'দৈনিক বিক্রয় (পিস)' : 'Daily Units Sold'}
            </label>
            <input type="number" min="0" step="1" value={dailyUnits} onChange={(e) => setDailyUnits(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'দৈনিক দোকান/অন্যান্য খরচ' : 'Daily Operating Cost'}
            </label>
            <input type="number" min="0" step="any" value={dailyExpense} onChange={(e) => setDailyExpense(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'মাসে খোলা দিন' : 'Working Days / Month'}
            </label>
            <input type="number" min="1" max="31" value={workingDays} onChange={(e) => setWorkingDays(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          <div
            className={`p-5 rounded-lg border flex flex-wrap items-center justify-between gap-4 ${
              res.dailyNetProfit < 0
                ? 'bg-[#FDF2F1] border-[#9D3028]'
                : 'bg-[#EDF5F3] border-[#075F53]'
            }`}
          >
            <div>
              <div className="text-[14px] text-[#435652]">
                {res.dailyNetProfit < 0
                  ? bn
                    ? 'দৈনিক নিট লোকসান'
                    : 'Daily Net Loss'
                  : bn
                  ? 'দৈনিক নিট লাভ'
                  : 'Daily Net Profit'}
              </div>
              <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
                {formatTaka(Math.abs(res.dailyNetProfit), lang)}
              </div>
            </div>
            <div className="text-right tabular-nums">
              <div className="text-[14px] text-[#435652]">
                {bn ? `মাসিক নিট (${toBanglaDigits(Number(workingDays) || 26)} দিন)` : `Monthly Net (${workingDays} days)`}
              </div>
              <div className={`text-[22px] font-bold ${res.monthlyNetProfit < 0 ? 'text-[#9D3028]' : 'text-[#075F53]'}`}>
                {res.monthlyNetProfit < 0 ? '-' : ''}
                {formatTaka(Math.abs(res.monthlyNetProfit), lang)}
              </div>
            </div>
          </div>

          <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8] text-[15px] tabular-nums">
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'প্রতি পিসে লাভ (মার্জিন / মার্কআপ)' : 'Profit per Unit (Margin / Markup)'}</span>
              <span className="font-semibold text-[#182B29]">
                {formatTaka(res.unitProfit, lang)} ({formatLocalizedNumber(res.profitMarginPercent, lang, 1)}% / {formatLocalizedNumber(res.markupPercent, lang, 1)}%)
              </span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'দৈনিক মোট বিক্রি (Revenue)' : 'Daily Gross Sales'}</span>
              <span className="font-semibold text-[#182B29]">{formatTaka(res.dailyRevenue, lang)}</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'দৈনিক ব্রেক-ইভেন (খরচ তুলতে ন্যূনতম বিক্রি)' : 'Daily Break-Even Units'}</span>
              <span className="font-semibold text-[#075F53]">
                {res.breakEvenDailyUnits !== null
                  ? `${formatLocalizedNumber(res.breakEvenDailyUnits, lang)} ${bn ? 'পিস' : 'units'}`
                  : bn
                  ? 'বিক্রয়মূল্য ক্রয়মূল্যের চেয়ে কম'
                  : 'Selling price below cost'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}
