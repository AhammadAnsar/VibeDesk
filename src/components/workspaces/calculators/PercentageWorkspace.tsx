import React, { useState } from 'react';
import { useSiteLocale } from '../../../context/LocaleContext';
import { Copy, Check, AlertCircle } from 'lucide-react';
import { calculatePercentages } from '../../../utils/toolLogic';
import {
  formatLocalizedNumber,
  parseFlexibleNumber,
  copyTextSafely,
} from '../../../utils/numberFormat';
import { CalculatorShell, CalcRelatedLink } from './CalculatorShell';

const RELATED_LINKS: CalcRelatedLink[] = [
  {
    path: '/calculators/discount-tax-calculator/',
    labelBn: 'ডিসকাউন্ট ও ভ্যাট ক্যালকুলেটর',
    labelEn: 'Discount & VAT Calculator',
    noteBn: 'ছাড় ও ১৫% ভ্যাট যোগ বা বিয়োগ',
    noteEn: 'Stacked discounts & VAT extraction',
  },
  {
    path: '/calculators/basic-calculator/',
    labelBn: 'সাধারণ ও বৈজ্ঞানিক ক্যালকুলেটর',
    labelEn: 'Basic & Scientific Calculator',
    noteBn: 'দৈনন্দিন ও সায়েন্টিফিক হিসাব',
    noteEn: 'Everyday & scientific math',
  },
  {
    path: '/calculators/loan-calculator/',
    labelBn: 'লোন ও কিস্তি ক্যালকুলেটর',
    labelEn: 'Loan EMI Calculator',
    noteBn: 'ব্যাংক ঋণের সুদ ও কিস্তি',
    noteEn: 'EMI & flat vs reducing comparison',
  },
];

interface PercentageWorkspaceProps {
  onNavigate?: (path: string) => void;
}

export function PercentageWorkspace({ onNavigate }: PercentageWorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [xRaw, setXRaw] = useState<string>('15');
  const [yRaw, setYRaw] = useState<string>('2400');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const px = parseFlexibleNumber(xRaw, { allowNegative: true });
  const py = parseFlexibleNumber(yRaw, { allowNegative: true });
  const valid = !px.empty && !py.empty && !px.error && !py.error && px.value !== null && py.value !== null;

  const x = valid ? px.value! : 0;
  const y = valid ? py.value! : 0;
  const res = calculatePercentages(x, y);

  const handleCopy = async (id: string, val: string) => {
    await copyTextSafely(val);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1400);
  };

  const rows = [
    {
      id: 'pct-of',
      labelBn: `${formatLocalizedNumber(y, 'bn')}-এর ${formatLocalizedNumber(x, 'bn')}% কত?`,
      labelEn: `What is ${x}% of ${y}?`,
      value: formatLocalizedNumber(res.percentOfValue, lang, { maximumFractionDigits: 4 }),
      raw: String(res.percentOfValue),
      formulaBn: `(${formatLocalizedNumber(x, 'bn')} ÷ ১০০) × ${formatLocalizedNumber(y, 'bn')}`,
      formulaEn: `(${x} ÷ 100) × ${y}`,
    },
    {
      id: 'is-what',
      labelBn: `${formatLocalizedNumber(x, 'bn')}, সংখ্যা ${formatLocalizedNumber(y, 'bn')}-এর কত শতাংশ?`,
      labelEn: `${x} is what percent of ${y}?`,
      value: `${formatLocalizedNumber(res.isWhatPercent, lang, { maximumFractionDigits: 4 })}%`,
      raw: `${res.isWhatPercent}%`,
      formulaBn: `(${formatLocalizedNumber(x, 'bn')} ÷ ${formatLocalizedNumber(y, 'bn')}) × ১০০`,
      formulaEn: `(${x} ÷ ${y}) × 100`,
    },
    {
      id: 'pct-change',
      labelBn: `${formatLocalizedNumber(x, 'bn')} থেকে ${formatLocalizedNumber(y, 'bn')}-এ শতকরা পরিবর্তন`,
      labelEn: `Percentage change from ${x} to ${y}`,
      value: `${formatLocalizedNumber(res.percentChange, lang, { maximumFractionDigits: 4 })}%`,
      raw: `${res.percentChange}%`,
      formulaBn: `((${formatLocalizedNumber(y, 'bn')} − ${formatLocalizedNumber(x, 'bn')}) ÷ |${formatLocalizedNumber(x, 'bn')}|) × ১০০`,
      formulaEn: `((${y} − ${x}) ÷ |${x}|) × 100`,
    },
    {
      id: 'pct-diff',
      labelBn: `${formatLocalizedNumber(x, 'bn')} ও ${formatLocalizedNumber(y, 'bn')}-এর শতকরা পার্থক্য`,
      labelEn: `Percentage difference between ${x} and ${y}`,
      value: `${formatLocalizedNumber(res.percentDifference, lang, { maximumFractionDigits: 4 })}%`,
      raw: `${res.percentDifference}%`,
      formulaBn: `|X − Y| ÷ ((|X| + |Y|) ÷ ২) × ১০০`,
      formulaEn: `|X − Y| ÷ ((|X| + |Y|) ÷ 2) × 100`,
    },
  ];

  const tenPercentOfY = Number((y / 10).toFixed(4));
  const onePercentOfY = Number((y / 100).toFixed(4));

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      titleBn="শতকরা (পার্সেন্টেজ) ক্যালকুলেটর"
      titleEn="Percentage Calculator"
      breadcrumbBn="শতকরা ক্যালকুলেটর"
      breadcrumbEn="Percentage Calculator"
      onNavigate={onNavigate}
      relatedLinks={RELATED_LINKS}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="pct-x" className="block text-base font-semibold text-[#182B29] mb-1.5">
            {lang === 'bn' ? 'মান X (শতকরা হার বা প্রথম সংখ্যা)' : 'Value X (Percent or Starting Value)'}
          </label>
          <input
            id="pct-x"
            type="text"
            inputMode="decimal"
            value={xRaw}
            onChange={(e) => setXRaw(e.target.value)}
            className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[46px]"
          />
        </div>
        <div>
          <label htmlFor="pct-y" className="block text-base font-semibold text-[#182B29] mb-1.5">
            {lang === 'bn' ? 'মান Y (মূল সংখ্যা বা শেষ সংখ্যা)' : 'Value Y (Base or Ending Value)'}
          </label>
          <input
            id="pct-y"
            type="text"
            inputMode="decimal"
            value={yRaw}
            onChange={(e) => setYRaw(e.target.value)}
            className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[46px]"
          />
        </div>
      </div>

      {!valid ? (
        <div role="alert" className="flex items-center gap-2 p-4 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 text-[#9D3028] text-base">
          <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{lang === 'bn' ? 'উভয় ঘরে সঠিক সংখ্যা লিখুন (বাংলা বা ইংরেজি অঙ্কে)।' : 'Please enter valid numbers in both fields.'}</span>
        </div>
      ) : (
        <div aria-live="polite" className="space-y-6">
          <div className="overflow-x-auto border border-[#E3EAE8] rounded-xl">
            <table className="w-full text-left border-collapse text-base">
              <thead className="bg-[#F5F7F6] border-b border-[#E3EAE8] text-sm text-[#435652]">
                <tr>
                  <th className="py-3 px-4 font-semibold">{lang === 'bn' ? 'হিসাব ও সূত্র' : 'Question & Formula'}</th>
                  <th className="py-3 px-4 text-right font-semibold">{lang === 'bn' ? 'ফলাফল' : 'Result'}</th>
                  <th className="py-3 px-3 text-right font-semibold w-20">{lang === 'bn' ? 'কপি' : 'Copy'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3EAE8]">
                {rows.map((r, idx) => (
                  <tr key={r.id} className={idx === 0 ? 'bg-[#EDF5F3]' : 'bg-[#FFFFFF]'}>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#182B29]">{lang === 'bn' ? r.labelBn : r.labelEn}</div>
                      <div className="text-sm text-[#435652] tabular-nums mt-0.5">
                        {lang === 'bn' ? `সূত্র: ${r.formulaBn}` : `Formula: ${r.formulaEn}`}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right text-xl font-bold tabular-nums text-[#075F53]">
                      {r.value}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleCopy(r.id, r.raw)}
                        aria-label={`Copy ${r.raw}`}
                        className="p-2 text-[#075F53] hover:bg-[#F5F7F6] rounded-md"
                      >
                        {copiedId === r.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Reusable hand calculation guide dynamically worked from entered numbers */}
          <section className="p-5 rounded-xl bg-[#F5F7F6] border border-[#E3EAE8] space-y-2.5">
            <h2 className="text-lg font-bold text-[#182B29]">
              {lang === 'bn'
                ? 'ক্যালকুলেটর ছাড়া হাতে পার্সেন্টেজ বের করার নিয়ম'
                : 'How to Calculate Percentages by Hand'}
            </h2>
            {lang === 'bn' ? (
              <ol className="list-decimal pl-5 space-y-1.5 text-base text-[#182B29]">
                <li>
                  যেকোনো সংখ্যার <strong>১০%</strong> বের করতে ডান দিক থেকে এক ঘর আগে দশমিক বসান: {formatLocalizedNumber(y, 'bn')}-এর ১০% = <strong className="tabular-nums">{formatLocalizedNumber(tenPercentOfY, 'bn')}</strong>।
                </li>
                <li>
                  <strong>১%</strong> বের করতে দুই ঘর আগে দশমিক বসান: {formatLocalizedNumber(y, 'bn')}-এর ১% = <strong className="tabular-nums">{formatLocalizedNumber(onePercentOfY, 'bn')}</strong>।
                </li>
                <li>
                  এবার ১%-এর মানকে কাঙ্ক্ষিত শতকরা হার ({formatLocalizedNumber(x, 'bn')}) দিয়ে গুণ করুন: {formatLocalizedNumber(onePercentOfY, 'bn')} × {formatLocalizedNumber(x, 'bn')} = <strong className="tabular-nums text-[#075F53]">{formatLocalizedNumber(res.percentOfValue, 'bn')}</strong>।
                </li>
              </ol>
            ) : (
              <ol className="list-decimal pl-5 space-y-1.5 text-base text-[#182B29]">
                <li>Move the decimal point one place left for <strong>10%</strong>: 10% of {y} = <strong className="tabular-nums">{tenPercentOfY}</strong>.</li>
                <li>Move two places left for <strong>1%</strong>: 1% of {y} = <strong className="tabular-nums">{onePercentOfY}</strong>.</li>
                <li>Multiply 1% by {x}: {onePercentOfY} × {x} = <strong className="tabular-nums text-[#075F53]">{res.percentOfValue}</strong>.</li>
              </ol>
            )}
          </section>
        </div>
      )}
    </CalculatorShell>
  );
}
