import React, { useState } from 'react';
import { Plus, Trash2, Copy, Check } from 'lucide-react';
import {
  calculateSalaryArrears,
  SalaryArrearPeriodRow,
} from '../../../utils/batch1CalculatorLogic';
import {
  CalcLang,
  formatTaka,
  formatLocalizedNumber,
  copyTextSafely,
  toBanglaDigits,
} from '../../../utils/numberFormat';

interface SalaryArrearsPanelProps {
  lang: CalcLang;
}

export function SalaryArrearsPanel({ lang }: SalaryArrearsPanelProps) {
  const [rows, setRows] = useState<SalaryArrearPeriodRow[]>([
    {
      id: 'arr-1',
      periodLabel: lang === 'bn' ? 'জুলাই ২০২৬ – ডিসেম্বর ২০২৬' : 'Jul 2026 – Dec 2026',
      monthsCount: 6,
      eligibleMonthlyGross: 50000,
      actualPaidMonthlyGross: 42000,
      eligibleMonthlyDeduction: 4000,
      actualPaidMonthlyDeduction: 3500,
    },
  ]);
  const [copied, setCopied] = useState(false);

  const summary = calculateSalaryArrears(rows);

  const handleCopy = async () => {
    const text =
      lang === 'bn'
        ? `বকেয়া বেতন হিসাব (${toBanglaDigits(summary.totalMonths)} মাস): মোট গ্রস বকেয়া ${formatTaka(summary.totalGrossArrear, 'bn')}, কর্তন পার্থক্য ${formatTaka(summary.totalDeductionDiff, 'bn')}, প্রাপ্য নিট বকেয়া ${formatTaka(summary.totalNetArrear, 'bn')}`
        : `Salary Arrears (${summary.totalMonths} months): Gross Arrear ${formatTaka(summary.totalGrossArrear, 'en')}, Deduction Diff ${formatTaka(summary.totalDeductionDiff, 'en')}, Net Arrear Payable ${formatTaka(summary.totalNetArrear, 'en')}`;
    await copyTextSafely(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="vd-calc-root bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl p-5 sm:p-7 space-y-6">
      <div className="space-y-3">
        {rows.map((row, idx) => (
          <div
            key={row.id}
            className="p-4 rounded-xl bg-[#F5F7F6] border border-[#E3EAE8] space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                type="text"
                value={row.periodLabel}
                aria-label={`Period ${idx + 1} label`}
                onChange={(e) =>
                  setRows((prev) =>
                    prev.map((r) => (r.id === row.id ? { ...r, periodLabel: e.target.value } : r))
                  )
                }
                className="px-3 py-1.5 text-base font-semibold bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-w-[220px] flex-1"
              />
              {rows.length > 1 && (
                <button
                  type="button"
                  onClick={() => setRows((prev) => prev.filter((r) => r.id !== row.id))}
                  aria-label="Remove period"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-[#9D3028] hover:bg-[#FDF2F1] rounded-lg"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>{lang === 'bn' ? 'বাদ দিন' : 'Remove'}</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-end">
              <div>
                <label className="block text-sm font-medium text-[#435652] mb-1">
                  {lang === 'bn' ? 'মাস সংখ্যা' : 'Months'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={row.monthsCount}
                  onChange={(e) =>
                    setRows((prev) =>
                      prev.map((r) =>
                        r.id === row.id ? { ...r, monthsCount: Number(e.target.value) } : r
                      )
                    )
                  }
                  className="w-full px-3 py-2 text-base tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#435652] mb-1">
                  {lang === 'bn' ? 'প্রাপ্য মাসিক গ্রস (৳)' : 'Eligible Gross'}
                </label>
                <input
                  type="number"
                  min="0"
                  value={row.eligibleMonthlyGross}
                  onChange={(e) =>
                    setRows((prev) =>
                      prev.map((r) =>
                        r.id === row.id
                          ? { ...r, eligibleMonthlyGross: Number(e.target.value) }
                          : r
                      )
                    )
                  }
                  className="w-full px-3 py-2 text-base tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#435652] mb-1">
                  {lang === 'bn' ? 'উত্তোলিত মাসিক গ্রস (৳)' : 'Actual Paid Gross'}
                </label>
                <input
                  type="number"
                  min="0"
                  value={row.actualPaidMonthlyGross}
                  onChange={(e) =>
                    setRows((prev) =>
                      prev.map((r) =>
                        r.id === row.id
                          ? { ...r, actualPaidMonthlyGross: Number(e.target.value) }
                          : r
                      )
                    )
                  }
                  className="w-full px-3 py-2 text-base tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#435652] mb-1">
                  {lang === 'bn' ? 'প্রাপ্য কর্তন (৳)' : 'Eligible Deduction'}
                </label>
                <input
                  type="number"
                  min="0"
                  value={row.eligibleMonthlyDeduction ?? 0}
                  onChange={(e) =>
                    setRows((prev) =>
                      prev.map((r) =>
                        r.id === row.id
                          ? { ...r, eligibleMonthlyDeduction: Number(e.target.value) }
                          : r
                      )
                    )
                  }
                  className="w-full px-3 py-2 text-base tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#435652] mb-1">
                  {lang === 'bn' ? 'উত্তোলিত কর্তন (৳)' : 'Paid Deduction'}
                </label>
                <input
                  type="number"
                  min="0"
                  value={row.actualPaidMonthlyDeduction ?? 0}
                  onChange={(e) =>
                    setRows((prev) =>
                      prev.map((r) =>
                        r.id === row.id
                          ? { ...r, actualPaidMonthlyDeduction: Number(e.target.value) }
                          : r
                      )
                    )
                  }
                  className="w-full px-3 py-2 text-base tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() =>
          setRows((prev) => [
            ...prev,
            {
              id: `arr-${Date.now()}`,
              periodLabel:
                lang === 'bn'
                  ? `মেয়াদ ${toBanglaDigits(prev.length + 1)}`
                  : `Period ${prev.length + 1}`,
              monthsCount: 3,
              eligibleMonthlyGross: 52000,
              actualPaidMonthlyGross: 42000,
              eligibleMonthlyDeduction: 4000,
              actualPaidMonthlyDeduction: 3500,
            },
          ])
        }
        className="inline-flex items-center gap-1.5 px-4 py-2.5 text-base font-semibold text-[#075F53] bg-[#FFFFFF] border border-[#075F53] hover:bg-[#EDF5F3] rounded-lg min-h-[44px]"
      >
        <Plus className="w-4 h-4" aria-hidden="true" />
        <span>{lang === 'bn' ? 'আরেকটি মেয়াদ যোগ করুন' : 'Add Period'}</span>
      </button>

      {/* Summary & Ledger */}
      <div aria-live="polite" className="space-y-4 pt-2 border-t border-[#E3EAE8]">
        <div className="p-5 rounded-xl bg-[#EDF5F3] border border-[#075F53]/35 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-[#435652]">
              {lang === 'bn'
                ? `মোট প্রাপ্য নিট বকেয়া (${formatLocalizedNumber(summary.totalMonths, 'bn')} মাস)`
                : `Total Net Arrear Payable (${summary.totalMonths} months)`}
            </div>
            <div className="text-3xl font-bold tabular-nums text-[#182B29] mt-0.5">
              {formatTaka(summary.totalNetArrear, lang)}
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#075F53] bg-[#FFFFFF] border border-[#C7D3D0] hover:border-[#075F53] rounded-lg min-h-[42px]"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? (lang === 'bn' ? 'কপি হয়েছে' : 'Copied') : (lang === 'bn' ? 'সারাংশ কপি করুন' : 'Copy Summary')}</span>
          </button>
        </div>

        <div className="overflow-x-auto border border-[#E3EAE8] rounded-xl">
          <table className="w-full text-left border-collapse text-sm sm:text-base tabular-nums">
            <thead className="bg-[#F5F7F6] border-b border-[#E3EAE8] text-[#435652]">
              <tr>
                <th className="py-2.5 px-4">{lang === 'bn' ? 'মেয়াদ' : 'Period'}</th>
                <th className="py-2.5 px-3 text-right">{lang === 'bn' ? 'মাস' : 'Months'}</th>
                <th className="py-2.5 px-4 text-right">{lang === 'bn' ? 'মাসিক পার্থক্য' : 'Monthly Diff'}</th>
                <th className="py-2.5 px-4 text-right">{lang === 'bn' ? 'গ্রস বকেয়া' : 'Gross Arrear'}</th>
                <th className="py-2.5 px-4 text-right">{lang === 'bn' ? 'নিট বকেয়া' : 'Net Arrear'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3EAE8]">
              {summary.rows.map((r) => (
                <tr key={r.id} className="bg-[#FFFFFF]">
                  <td className="py-2.5 px-4 font-medium text-[#182B29]">{r.periodLabel}</td>
                  <td className="py-2.5 px-3 text-right">{formatLocalizedNumber(r.monthsCount, lang)}</td>
                  <td className="py-2.5 px-4 text-right">{formatTaka(r.monthlyNetDiff, lang)}</td>
                  <td className="py-2.5 px-4 text-right">{formatTaka(r.periodGrossArrear, lang)}</td>
                  <td className="py-2.5 px-4 text-right font-bold text-[#075F53]">{formatTaka(r.periodNetArrear, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
