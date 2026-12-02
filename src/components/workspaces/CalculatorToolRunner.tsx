import React, { useState } from 'react';
import {
  Copy,
  Check,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  Plus,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { ToolDefinition } from '../../data/toolRegistry';
import {
  calculatePercentages,
  calculateLoanEMI,
  calculateDateDifference,
  calculateDiscount,
  calculateVatTax,
  calculateAverageStats,
  evaluateBasicExpression,
} from '../../utils/toolLogic';
import {
  parseNumberListStrict,
  calculateExactCalendarAge,
  calculateBdBoardGpa,
  calculateUniversityCgpa,
  BdBoardLetterGrade,
  BdBoardSubjectInput,
  UniversityCourseInput,
  UNIVERSITY_4_SCALE_GRADES,
  convertBdLandArea,
  calculatePlotLandArea,
  BdLandUnitId,
  BD_PAY_SCALE_2015_GRADES,
  calculateBdGovtSalary,
  BdLocationTier,
  numberToWordsBn,
  numberToWordsEn,
} from '../../utils/banglaAndPolicyLogic';
import { GovernmentServiceWorkspaces } from './GovernmentServiceWorkspaces';
import { NationalPayScale2026Workspace } from './NationalPayScale2026Workspace';

interface CalculatorToolRunnerProps {
  tool: ToolDefinition;
  onNavigate?: (path: string) => void;
}

export function CalculatorToolRunner({ tool, onNavigate }: CalculatorToolRunnerProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // 1. Percentage Calculator state
  const [pctX, setPctX] = useState<number>(25);
  const [pctY, setPctY] = useState<number>(240);

  // 2. Basic Calculator state
  const [exprInput, setExprInput] = useState<string>('1250 * 1.15 - 180');
  const [calcTape, setCalcTape] = useState<Array<{ expr: string; result: number }>>([
    { expr: '450 + 320', result: 770 },
    { expr: '1250 * 1.15 - 180', result: 1257.5 },
  ]);

  // 3. Loan EMI Calculator state
  const [loanPrincipal, setLoanPrincipal] = useState<number>(250000);
  const [loanRate, setLoanRate] = useState<number>(5.75);
  const [loanMonths, setLoanMonths] = useState<number>(240);

  // 4. Date Difference state
  const [startDate, setStartDate] = useState<string>('2026-01-01');
  const [endDate, setEndDate] = useState<string>('2026-10-18');
  const [includeEnd, setIncludeEnd] = useState<boolean>(false);

  // 5. Discount & VAT state
  const [pricingTab, setPricingTab] = useState<'discount' | 'vat'>('discount');
  const [origPrice, setOrigPrice] = useState<number>(180);
  const [discPct1, setDiscPct1] = useState<number>(20);
  const [discPct2, setDiscPct2] = useState<number>(10);
  const [salesTaxPct, setSalesTaxPct] = useState<number>(8);
  const [vatAmountInput, setVatAmountInput] = useState<number>(500);
  const [vatRateInput, setVatRateInput] = useState<number>(20);
  const [vatMode, setVatMode] = useState<'exclusive' | 'inclusive'>('exclusive');

  // 6. Average & Statistics state (starts empty per spec — never prefill personal data as if user-entered)
  const [statsInput, setStatsInput] = useState<string>('');

  // 7. Age & BD Govt Job Age Eligibility state
  const [birthDateIso, setBirthDateIso] = useState<string>('1996-06-15');
  const [ageAsOfIso, setAgeAsOfIso] = useState<string>(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [jobMaxAgeYears, setJobMaxAgeYears] = useState<number>(32);

  // 8. Bangladesh SSC/HSC GPA (5.00) & University CGPA (4.00) state
  const [gpaScaleMode, setGpaScaleMode] = useState<'board-5' | 'uni-4'>('board-5');
  const [boardSubjects, setBoardSubjects] = useState<BdBoardSubjectInput[]>([
    { id: 'sub-1', name: 'Bangla (বাংলা)', grade: 'A+' },
    { id: 'sub-2', name: 'English (ইংরেজি)', grade: 'A' },
    { id: 'sub-3', name: 'Mathematics (গণিত)', grade: 'A+' },
    { id: 'sub-4', name: 'Physics / General Science', grade: 'A+' },
    { id: 'sub-5', name: 'Chemistry / Social Science', grade: 'A' },
    { id: 'sub-6', name: 'ICT (তথ্য ও যোগাযোগ প্রযুক্তি)', grade: 'A+' },
    { id: 'sub-7', name: 'Biology / Religion', grade: 'A' },
    {
      id: 'sub-opt',
      name: 'Higher Math / Agriculture (4th Subject)',
      grade: 'A+',
      isOptional4th: true,
    },
  ]);
  const [uniCourses, setUniCourses] = useState<UniversityCourseInput[]>([
    { id: 'c-1', name: 'Course 1 (Major Core)', credits: 3, gradePoint: 4.0 },
    { id: 'c-2', name: 'Course 2 (Theory)', credits: 3, gradePoint: 3.75 },
    { id: 'c-3', name: 'Course 3 (Quantitative)', credits: 3, gradePoint: 3.5 },
    { id: 'c-4', name: 'Course 4 (Lab / Sessional)', credits: 1.5, gradePoint: 4.0 },
  ]);
  const [prevUniCredits, setPrevUniCredits] = useState<number>(0);
  const [prevUniCgpa, setPrevUniCgpa] = useState<number>(0);

  // 9. Bangladesh Land Area Calculator state
  const [landMode, setLandMode] = useState<'unit' | 'plot'>('unit');
  const [landValue, setLandValue] = useState<number>(10);
  const [landUnit, setLandUnit] = useState<BdLandUnitId>('decimal');
  const [kathaStandardSqFt, setKathaStandardSqFt] = useState<number>(720);
  const [plotNorthFt, setPlotNorthFt] = useState<number>(60);
  const [plotSouthFt, setPlotSouthFt] = useState<number>(60);
  const [plotEastFt, setPlotEastFt] = useState<number>(36);
  const [plotWestFt, setPlotWestFt] = useState<number>(36);

  // 10. Bangladesh National Pay Scale 2015 Salary Calculator state
  const [payGrade, setPayGrade] = useState<number>(9);
  const [payStep, setPayStep] = useState<number>(1);
  const [payLocation, setPayLocation] = useState<BdLocationTier>('dhaka_metro');
  const [payChildren, setPayChildren] = useState<0 | 1 | 2>(1);
  const [include2023Incentive, setInclude2023Incentive] = useState<boolean>(true);

  const handleCopy = (id: string, value: string | number) => {
    navigator.clipboard.writeText(String(value));
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  // Delegate Bangladesh Government Service Calculators & Planners
  if (
    tool.id === 'epassport-fee-calculator' ||
    tool.id === 'mutation-khatian-fee-calculator' ||
    tool.id === 'electricity-bill-calculator' ||
    tool.id === 'brta-rjsc-fee-calculator' ||
    tool.id === 'govt-service-readiness-checker'
  ) {
    return <GovernmentServiceWorkspaces tool={tool} />;
  }

  // ==========================================
  // 1. PERCENTAGE CALCULATOR
  // ==========================================
  if (tool.id === 'percentage-calculator') {
    const res = calculatePercentages(pctX, pctY);
    const cards = [
      {
        id: 'pct-of',
        title: `What is ${pctX}% of ${pctY}?`,
        formula: `(${pctX} ÷ 100) × ${pctY}`,
        value: res.percentOfValue,
        suffix: '',
      },
      {
        id: 'is-what-pct',
        title: `${pctX} is what percent of ${pctY}?`,
        formula: `(${pctX} ÷ ${pctY}) × 100`,
        value: res.isWhatPercent,
        suffix: '%',
      },
      {
        id: 'pct-change',
        title: `Percentage change from ${pctX} to ${pctY}`,
        formula: `((${pctY} - ${pctX}) ÷ |${pctX}|) × 100`,
        value: res.percentChange,
        suffix: '%',
      },
      {
        id: 'pct-diff',
        title: `Percentage difference between ${pctX} & ${pctY}`,
        formula: `|${pctX} - ${pctY}| ÷ ((${pctX} + ${pctY}) / 2) × 100`,
        value: res.percentDifference,
        suffix: '%',
      },
    ];

    return (
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
          <div>
            <label htmlFor="pct-x-input" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Value X (Percentage or Starting Value)
            </label>
            <input
              id="pct-x-input"
              type="number"
              step="any"
              value={pctX}
              onChange={(e) => setPctX(Number(e.target.value))}
              className="w-full px-4 py-2.5 text-base font-mono tabular-nums bg-white border border-[#E2E8F0] rounded-lg focus:outline-2 focus:outline-[#4F46E5]"
            />
          </div>
          <div>
            <label htmlFor="pct-y-input" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Value Y (Base or Ending Value)
            </label>
            <input
              id="pct-y-input"
              type="number"
              step="any"
              value={pctY}
              onChange={(e) => setPctY(Number(e.target.value))}
              className="w-full px-4 py-2.5 text-base font-mono tabular-nums bg-white border border-[#E2E8F0] rounded-lg focus:outline-2 focus:outline-[#4F46E5]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {cards.map((card) => (
            <div
              key={card.id}
              className="p-5 rounded-xl border border-[#E2E8F0] bg-white flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-medium text-[#64748B]">{card.title}</p>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <span className="text-2xl font-bold font-mono tabular-nums text-[#0F172A]">
                    {card.value}
                    {card.suffix}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(card.id, `${card.value}${card.suffix}`)}
                    aria-label={`Copy result for ${card.title}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#4F46E5] hover:bg-[#4F46E5]/10 rounded-md transition-colors"
                  >
                    {copiedId === card.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#059669]" />
                        <span className="text-[#059669]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#E2E8F0]/60 text-[11px] font-mono text-[#64748B]">
                Formula: {card.formula}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ==========================================
  // 2. BASIC & EXPRESSION CALCULATOR
  // ==========================================
  if (tool.id === 'basic-calculator') {
    const evalRes = evaluateBasicExpression(exprInput);
    const keypad = [
      ['(', ')', '%', '÷'],
      ['7', '8', '9', '×'],
      ['4', '5', '6', '-'],
      ['1', '2', '3', '+'],
      ['0', '.', 'C', '='],
    ];

    const handleKeyClick = (key: string) => {
      if (key === 'C') {
        setExprInput('');
      } else if (key === '=') {
        if (evalRes.result !== null) {
          setCalcTape((prev) => [{ expr: exprInput, result: evalRes.result! }, ...prev.slice(0, 9)]);
          setExprInput(String(evalRes.result));
        }
      } else {
        setExprInput((prev) => prev + key);
      }
    };

    return (
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <label htmlFor="calc-expr-input" className="block text-xs font-medium text-[#64748B] mb-1">
              Expression Input
            </label>
            <input
              id="calc-expr-input"
              type="text"
              value={exprInput}
              onChange={(e) => setExprInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && evalRes.result !== null) {
                  e.preventDefault();
                  setCalcTape((prev) => [
                    { expr: exprInput, result: evalRes.result! },
                    ...prev.slice(0, 9),
                  ]);
                }
              }}
              placeholder="e.g. (250 + 75) * 1.2"
              className="w-full text-xl font-mono tabular-nums text-[#0F172A] bg-transparent focus:outline-none"
            />
            <div className="mt-2 pt-2 border-t border-[#E2E8F0] flex items-center justify-between">
              <span className="text-xs text-[#64748B]">Live Result</span>
              <span className="text-2xl font-bold font-mono tabular-nums text-[#4F46E5]">
                {evalRes.result !== null ? `= ${evalRes.result}` : evalRes.error}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {keypad.flat().map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => handleKeyClick(key)}
                className={`py-3 text-base font-semibold font-mono rounded-xl border transition-colors ${
                  key === '='
                    ? 'bg-[#4F46E5] text-white border-[#4F46E5] hover:bg-[#4338CA]'
                    : key === 'C'
                    ? 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/20 hover:bg-[#DC2626]/15'
                    : ['÷', '×', '-', '+', '(', ')', '%'].includes(key)
                    ? 'bg-[#F8FAFC] text-[#4F46E5] border-[#E2E8F0] hover:bg-[#E2E8F0]/50'
                    : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:bg-[#F8FAFC]'
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-[#0F172A]">Session Calculation Tape</h3>
              <button
                type="button"
                onClick={() => setCalcTape([])}
                className="text-xs text-[#64748B] hover:text-[#0F172A] inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </div>
            {calcTape.length === 0 ? (
              <p className="text-xs text-[#64748B] py-6 text-center">
                Press "=" or Enter to save calculations to the tape.
              </p>
            ) : (
              <ul className="space-y-2">
                {calcTape.map((item, idx) => (
                  <li
                    key={idx}
                    className="p-2.5 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-between gap-2 text-xs font-mono tabular-nums"
                  >
                    <button
                      type="button"
                      onClick={() => setExprInput(item.expr)}
                      className="text-left truncate text-[#64748B] hover:text-[#0F172A]"
                    >
                      {item.expr} = <strong className="text-[#0F172A]">{item.result}</strong>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(`tape-${idx}`, item.result)}
                      aria-label={`Copy ${item.result}`}
                      className="text-[#4F46E5] shrink-0"
                    >
                      {copiedId === `tape-${idx}` ? (
                        <Check className="w-3.5 h-3.5 text-[#059669]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // 3. LOAN & MORTGAGE EMI CALCULATOR
  // ==========================================
  if (tool.id === 'loan-emi-calculator') {
    const loan = calculateLoanEMI(loanPrincipal, loanRate, loanMonths);

    return (
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
          <div>
            <label htmlFor="loan-principal" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Loan Principal Amount
            </label>
            <input
              id="loan-principal"
              type="number"
              min={100}
              step={1000}
              value={loanPrincipal}
              onChange={(e) => setLoanPrincipal(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-white border border-[#E2E8F0] rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="loan-rate" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Annual Interest Rate (%)
            </label>
            <input
              id="loan-rate"
              type="number"
              min={0}
              max={50}
              step={0.1}
              value={loanRate}
              onChange={(e) => setLoanRate(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-white border border-[#E2E8F0] rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="loan-months" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Loan Term (Months · {(loanMonths / 12).toFixed(1)} yrs)
            </label>
            <input
              id="loan-months"
              type="number"
              min={1}
              max={480}
              value={loanMonths}
              onChange={(e) => setLoanMonths(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-white border border-[#E2E8F0] rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-xl border border-[#4F46E5]/30 bg-[#4F46E5]/5">
            <span className="text-xs font-medium text-[#64748B]">Monthly Payment (EMI)</span>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#4F46E5] mt-1">
              {loan.monthlyPayment.toLocaleString()}
            </div>
          </div>
          <div className="p-5 rounded-xl border border-[#E2E8F0] bg-white">
            <span className="text-xs font-medium text-[#64748B]">Total Interest Payable</span>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
              {loan.totalInterest.toLocaleString()} ({loan.interestRatio}%)
            </div>
          </div>
          <div className="p-5 rounded-xl border border-[#E2E8F0] bg-white">
            <span className="text-xs font-medium text-[#64748B]">Total Payment (Principal + Interest)</span>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
              {loan.totalPayment.toLocaleString()}
            </div>
          </div>
        </div>

        {loan.schedulePreview.length > 0 && (
          <div className="border border-[#E2E8F0] rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#0F172A]">
              First 12 Months Amortization Schedule
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left font-mono tabular-nums">
                <thead className="bg-white border-b border-[#E2E8F0] text-[#64748B]">
                  <tr>
                    <th className="py-2.5 px-4">Month</th>
                    <th className="py-2.5 px-4 text-right">Payment</th>
                    <th className="py-2.5 px-4 text-right">Principal</th>
                    <th className="py-2.5 px-4 text-right">Interest</th>
                    <th className="py-2.5 px-4 text-right">Remaining Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {loan.schedulePreview.map((row) => (
                    <tr key={row.month} className="hover:bg-[#F8FAFC]">
                      <td className="py-2 px-4 font-semibold text-[#0F172A]">#{row.month}</td>
                      <td className="py-2 px-4 text-right">{row.payment.toLocaleString()}</td>
                      <td className="py-2 px-4 text-right text-[#059669]">
                        {row.principal.toLocaleString()}
                      </td>
                      <td className="py-2 px-4 text-right text-[#64748B]">
                        {row.interest.toLocaleString()}
                      </td>
                      <td className="py-2 px-4 text-right font-medium text-[#0F172A]">
                        {row.balance.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // 4. DATE DIFFERENCE & WORKING DAYS
  // ==========================================
  if (tool.id === 'date-difference-calculator') {
    const diff = calculateDateDifference(startDate, endDate, includeEnd);

    return (
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] items-end">
          <div>
            <label htmlFor="start-date" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Start Date
            </label>
            <input
              id="start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3.5 py-2 text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="end-date" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              End Date
            </label>
            <input
              id="end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3.5 py-2 text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg"
            />
          </div>
          <div className="pb-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0F172A] cursor-pointer">
              <input
                type="checkbox"
                checked={includeEnd}
                onChange={(e) => setIncludeEnd(e.target.checked)}
                className="w-4 h-4 accent-[#4F46E5] rounded"
              />
              <span>Include end date (+1 day)</span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-[#4F46E5]/30 bg-[#4F46E5]/5">
            <span className="text-xs text-[#64748B]">Calendar Span</span>
            <div className="text-lg font-bold font-mono tabular-nums text-[#4F46E5] mt-1">
              {diff.years}y {diff.months}m {diff.days}d
            </div>
          </div>
          <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
            <span className="text-xs text-[#64748B]">Total Calendar Days</span>
            <div className="text-lg font-bold font-mono tabular-nums text-[#0F172A] mt-1">
              {diff.totalDays.toLocaleString()} days
            </div>
          </div>
          <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
            <span className="text-xs text-[#64748B]">Working Days (Mon–Fri)</span>
            <div className="text-lg font-bold font-mono tabular-nums text-[#059669] mt-1">
              {diff.workingDays.toLocaleString()} days
            </div>
          </div>
          <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
            <span className="text-xs text-[#64748B]">Weeks + Remainder</span>
            <div className="text-lg font-bold font-mono tabular-nums text-[#0F172A] mt-1">
              {diff.totalWeeks}w {diff.remainingDaysAfterWeeks}d
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // 5. DISCOUNT & VAT CALCULATOR
  // ==========================================
  if (tool.id === 'discount-vat-calculator') {
    const discRes = calculateDiscount(origPrice, discPct1, discPct2, salesTaxPct);
    const vatRes = calculateVatTax(vatAmountInput, vatRateInput, vatMode);

    return (
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="inline-flex p-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
          <button
            type="button"
            onClick={() => setPricingTab('discount')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
              pricingTab === 'discount' ? 'bg-white text-[#0F172A] shadow-2xs' : 'text-[#64748B]'
            }`}
          >
            Sale Discount Calculator
          </button>
          <button
            type="button"
            onClick={() => setPricingTab('vat')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
              pricingTab === 'vat' ? 'bg-white text-[#0F172A] shadow-2xs' : 'text-[#64748B]'
            }`}
          >
            VAT / Sales Tax Calculator
          </button>
        </div>

        {pricingTab === 'discount' ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 p-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Original Price
                </label>
                <input
                  type="number"
                  value={origPrice}
                  onChange={(e) => setOrigPrice(Number(e.target.value))}
                  aria-label="Original Price"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Primary Discount (%)
                </label>
                <input
                  type="number"
                  value={discPct1}
                  onChange={(e) => setDiscPct1(Number(e.target.value))}
                  aria-label="Primary Discount Percent"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Extra Stacked Discount (%)
                </label>
                <input
                  type="number"
                  value={discPct2}
                  onChange={(e) => setDiscPct2(Number(e.target.value))}
                  aria-label="Extra Stacked Discount Percent"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Sales Tax (%)
                </label>
                <input
                  type="number"
                  value={salesTaxPct}
                  onChange={(e) => setSalesTaxPct(Number(e.target.value))}
                  aria-label="Sales Tax Percent"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl border border-[#059669]/30 bg-[#059669]/5">
                <span className="text-xs text-[#64748B]">Final Payable Price</span>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#059669] mt-1">
                  {discRes.finalPrice.toFixed(2)}
                </div>
              </div>
              <div className="p-5 rounded-xl border border-[#E2E8F0] bg-white">
                <span className="text-xs text-[#64748B]">Total Amount Saved</span>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
                  {discRes.amountSaved.toFixed(2)} ({discRes.effectiveDiscountPercent}% off)
                </div>
              </div>
              <div className="p-5 rounded-xl border border-[#E2E8F0] bg-white">
                <span className="text-xs text-[#64748B]">Included Tax Amount</span>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
                  {discRes.taxAmount.toFixed(2)}
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Amount</label>
                <input
                  type="number"
                  value={vatAmountInput}
                  onChange={(e) => setVatAmountInput(Number(e.target.value))}
                  aria-label="VAT Input Amount"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  VAT / Tax Rate (%)
                </label>
                <input
                  type="number"
                  value={vatRateInput}
                  onChange={(e) => setVatRateInput(Number(e.target.value))}
                  aria-label="VAT Rate Percent"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Calculation Mode
                </label>
                <select
                  value={vatMode}
                  onChange={(e) => setVatMode(e.target.value as 'exclusive' | 'inclusive')}
                  aria-label="VAT Calculation Mode"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg"
                >
                  <option value="exclusive">Add Tax (Net → Gross)</option>
                  <option value="inclusive">Extract Tax (Gross → Net)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl border border-[#E2E8F0] bg-white">
                <span className="text-xs text-[#64748B]">Net Amount (Excl. Tax)</span>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
                  {vatRes.netAmount.toFixed(2)}
                </div>
              </div>
              <div className="p-5 rounded-xl border border-[#E2E8F0] bg-white">
                <span className="text-xs text-[#64748B]">VAT / Tax Portion</span>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#4F46E5] mt-1">
                  {vatRes.vatAmount.toFixed(2)}
                </div>
              </div>
              <div className="p-5 rounded-xl border border-[#E2E8F0] bg-white">
                <span className="text-xs text-[#64748B]">Gross Total (Incl. Tax)</span>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#059669] mt-1">
                  {vatRes.grossAmount.toFixed(2)}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  // ==========================================
  // 7. AGE & BD GOVT JOB AGE ELIGIBILITY CALCULATOR
  // ==========================================
  if (tool.id === 'age-calculator') {
    const ageRes = calculateExactCalendarAge(birthDateIso, ageAsOfIso, jobMaxAgeYears);

    return (
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
          <div>
            <label htmlFor="age-dob-input" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Date of Birth (জন্ম তারিখ)
            </label>
            <input
              id="age-dob-input"
              type="date"
              value={birthDateIso}
              onChange={(e) => setBirthDateIso(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg font-mono"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="age-ref-input" className="text-xs font-semibold text-[#0F172A]">
                Age As Of / Circular Cutoff Date
              </label>
              <button
                type="button"
                onClick={() => setAgeAsOfIso(new Date().toISOString().slice(0, 10))}
                className="text-[11px] font-semibold text-[#4F46E5] hover:underline"
              >
                Set Today
              </button>
            </div>
            <input
              id="age-ref-input"
              type="date"
              value={ageAsOfIso}
              onChange={(e) => setAgeAsOfIso(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg font-mono"
            />
          </div>

          <div>
            <label htmlFor="age-limit-select" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Govt Job Maximum Age Limit
            </label>
            <select
              id="age-limit-select"
              value={jobMaxAgeYears}
              onChange={(e) => setJobMaxAgeYears(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg"
            >
              <option value={32}>32 Years (BD Govt Standard – Nov 2024)</option>
              <option value={30}>30 Years (Legacy General Limit)</option>
              <option value={35}>35 Years (Special Quota / Departmental)</option>
            </select>
          </div>
        </div>

        {!ageRes.valid ? (
          <div
            role="alert"
            className="flex items-center gap-2.5 p-4 rounded-xl bg-[#DC2626]/5 border border-[#DC2626]/20 text-xs font-medium text-[#DC2626]"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{ageRes.error}</span>
          </div>
        ) : (
          <>
            {/* Primary Completed Age Banner */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7 p-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] flex flex-col justify-between">
                <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">
                  Exact Completed Calendar Age
                </span>
                <div className="mt-2 flex flex-wrap items-baseline gap-3">
                  <span className="text-3xl sm:text-4xl font-bold font-mono tabular-nums text-[#0F172A]">
                    {ageRes.years} <span className="text-base font-sans font-semibold text-[#475569]">Years</span>
                  </span>
                  <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#4F46E5]">
                    {ageRes.months} <span className="text-base font-sans font-semibold text-[#475569]">Months</span>
                  </span>
                  <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#059669]">
                    {ageRes.days} <span className="text-base font-sans font-semibold text-[#475569]">Days</span>
                  </span>
                </div>
                <div className="mt-3 pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                  <span>Born on a <strong className="text-[#0F172A]">{ageRes.dayOfWeekBorn}</strong></span>
                  <span>Next birthday in <strong className="text-[#0F172A] font-mono">{ageRes.nextBirthdayDays} days</strong> ({ageRes.nextBirthdayDateIso})</span>
                </div>
              </div>

              {/* BD Govt Job Eligibility Card */}
              <div
                className={`lg:col-span-5 p-5 rounded-xl border flex flex-col justify-between ${
                  ageRes.jobEligibility.isEligible
                    ? 'bg-[#059669]/5 border-[#059669]/25'
                    : 'bg-[#DC2626]/5 border-[#DC2626]/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0F172A]">
                    BD Govt Job Eligibility ({jobMaxAgeYears}-Year Rule)
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold ${
                      ageRes.jobEligibility.isEligible
                        ? 'bg-[#059669] text-white'
                        : 'bg-[#DC2626] text-white'
                    }`}
                  >
                    {ageRes.jobEligibility.isEligible ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>ELIGIBLE</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>NOT ELIGIBLE</span>
                      </>
                    )}
                  </span>
                </div>
                <p
                  className={`text-sm font-semibold mt-2 ${
                    ageRes.jobEligibility.isEligible ? 'text-[#059669]' : 'text-[#DC2626]'
                  }`}
                >
                  {ageRes.jobEligibility.remainingText}
                </p>
                <p className="text-[11px] text-[#64748B] mt-2 leading-relaxed">
                  {ageRes.jobEligibility.policyNote}
                </p>
              </div>
            </div>

            {/* Secondary Time Units */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
                <span className="text-xs text-[#64748B]">Total Completed Months</span>
                <div className="text-lg font-bold font-mono tabular-nums text-[#0F172A] mt-1">
                  {ageRes.totalMonths.toLocaleString()} months
                </div>
              </div>
              <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
                <span className="text-xs text-[#64748B]">Total Weeks</span>
                <div className="text-lg font-bold font-mono tabular-nums text-[#0F172A] mt-1">
                  {ageRes.totalWeeks.toLocaleString()} weeks
                </div>
              </div>
              <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white col-span-2 sm:col-span-1">
                <span className="text-xs text-[#64748B]">Total Days Lived</span>
                <div className="text-lg font-bold font-mono tabular-nums text-[#4F46E5] mt-1">
                  {ageRes.totalDays.toLocaleString()} days
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  // ==========================================
  // 8. SSC, HSC & UNIVERSITY GPA / CGPA CALCULATOR
  // ==========================================
  if (tool.id === 'gpa-cgpa-calculator') {
    const boardRes = calculateBdBoardGpa(boardSubjects);
    const uniRes = calculateUniversityCgpa(uniCourses, prevUniCredits, prevUniCgpa);
    const gradeOptions: BdBoardLetterGrade[] = ['A+', 'A', 'A-', 'B', 'C', 'D', 'F'];

    return (
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        {/* Scale Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setGpaScaleMode('board-5')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
                gpaScaleMode === 'board-5'
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0]'
              }`}
            >
              SSC / HSC Board GPA (5.00 Scale)
            </button>
            <button
              type="button"
              onClick={() => setGpaScaleMode('uni-4')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
                gpaScaleMode === 'uni-4'
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0]'
              }`}
            >
              University / NU CGPA (4.00 Scale)
            </button>
          </div>
          <span className="text-xs text-[#64748B]">
            {gpaScaleMode === 'board-5'
              ? 'Official Bangladesh Education Board 4th-Subject Bonus Rule'
              : 'Credit-Weighted 4.00 University Scale'}
          </span>
        </div>

        {gpaScaleMode === 'board-5' ? (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-xl border border-[#4F46E5]/30 bg-[#4F46E5]/5">
                <span className="text-xs font-medium text-[#475569]">GPA (With 4th Subject)</span>
                <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#4F46E5] mt-1">
                  {boardRes.gpaWithOptional.toFixed(2)}
                </div>
              </div>
              <div className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
                <span className="text-xs font-medium text-[#64748B]">Letter Grade</span>
                <div
                  className={`text-2xl sm:text-3xl font-bold font-mono mt-1 ${
                    boardRes.overallGrade === 'F' ? 'text-[#DC2626]' : 'text-[#059669]'
                  }`}
                >
                  {boardRes.overallGrade}
                </div>
              </div>
              <div className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
                <span className="text-xs font-medium text-[#64748B]">GPA (Without 4th)</span>
                <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
                  {boardRes.gpaWithoutOptional.toFixed(2)}
                </div>
              </div>
              <div className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
                <span className="text-xs font-medium text-[#64748B]">4th Subject Bonus</span>
                <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#059669] mt-1">
                  +{boardRes.optionalBonusAdded.toFixed(2)}
                </div>
              </div>
            </div>

            {boardRes.hasFailedCompulsory && (
              <div
                role="alert"
                className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#DC2626]/5 border border-[#DC2626]/20 text-xs font-semibold text-[#DC2626]"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{boardRes.policySummary}</span>
              </div>
            )}

            {/* Subjects Table */}
            <div className="space-y-2.5">
              {boardSubjects.map((sub, idx) => (
                <div
                  key={sub.id}
                  className={`grid grid-cols-12 items-center gap-2 sm:gap-3 p-3 rounded-xl border ${
                    sub.isOptional4th
                      ? 'bg-[#4F46E5]/5 border-[#4F46E5]/25'
                      : 'bg-[#F8FAFC] border-[#E2E8F0]'
                  }`}
                >
                  <div className="col-span-6 sm:col-span-7 flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-[#64748B] w-5">
                      {sub.isOptional4th ? '4th' : `${idx + 1}.`}
                    </span>
                    <input
                      type="text"
                      value={sub.name}
                      aria-label={`Subject ${idx + 1} name`}
                      onChange={(e) =>
                        setBoardSubjects((prev) =>
                          prev.map((item) =>
                            item.id === sub.id ? { ...item, name: e.target.value } : item
                          )
                        )
                      }
                      className="w-full px-2.5 py-1.5 text-xs sm:text-sm bg-white border border-[#E2E8F0] rounded-lg"
                    />
                  </div>

                  <div className="col-span-4 sm:col-span-4">
                    <select
                      value={sub.grade}
                      aria-label={`Grade for ${sub.name}`}
                      onChange={(e) =>
                        setBoardSubjects((prev) =>
                          prev.map((item) =>
                            item.id === sub.id
                              ? { ...item, grade: e.target.value as BdBoardLetterGrade }
                              : item
                          )
                        )
                      }
                      className="w-full px-2.5 py-1.5 text-xs sm:text-sm font-semibold bg-white border border-[#E2E8F0] rounded-lg"
                    >
                      {gradeOptions.map((g) => (
                        <option key={g} value={g}>
                          {g} ({g === 'A+' ? '5.00' : g === 'A' ? '4.00' : g === 'A-' ? '3.50' : g === 'B' ? '3.00' : g === 'C' ? '2.00' : g === 'D' ? '1.00' : '0.00'})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-span-2 sm:col-span-1 flex justify-end">
                    {!sub.isOptional4th && boardSubjects.filter((s) => !s.isOptional4th).length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setBoardSubjects((prev) => prev.filter((item) => item.id !== sub.id))
                        }
                        aria-label={`Remove ${sub.name}`}
                        className="p-1.5 text-[#64748B] hover:text-[#DC2626] rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  setBoardSubjects((prev) => {
                    const nonOpt = prev.filter((s) => !s.isOptional4th);
                    const opt = prev.filter((s) => s.isOptional4th);
                    return [
                      ...nonOpt,
                      {
                        id: `sub-${Date.now()}`,
                        name: `Compulsory Subject ${nonOpt.length + 1}`,
                        grade: 'A',
                      },
                      ...opt,
                    ];
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#4F46E5] bg-[#4F46E5]/10 hover:bg-[#4F46E5]/15 rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Compulsory Subject</span>
              </button>
              <span className="text-xs text-[#64748B]">{boardRes.policySummary}</span>
            </div>
          </>
        ) : (
          <>
            {/* University 4.00 Scale Mode */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl border border-[#4F46E5]/30 bg-[#4F46E5]/5">
                <span className="text-xs font-medium text-[#475569]">Current Semester GPA</span>
                <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#4F46E5] mt-1">
                  {uniRes.semesterGpa.toFixed(2)} <span className="text-xs font-sans text-[#64748B]">/ 4.00</span>
                </div>
              </div>
              <div className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
                <span className="text-xs font-medium text-[#64748B]">Cumulative CGPA</span>
                <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#059669] mt-1">
                  {uniRes.cumulativeCgpa.toFixed(2)}
                </div>
              </div>
              <div className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
                <span className="text-xs font-medium text-[#64748B]">Total Completed Credits</span>
                <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
                  {uniRes.totalCumulativeCredits}
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              {uniCourses.map((course, idx) => (
                <div
                  key={course.id}
                  className="grid grid-cols-12 items-center gap-2 sm:gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                >
                  <div className="col-span-5 sm:col-span-5">
                    <input
                      type="text"
                      value={course.name}
                      aria-label={`Course ${idx + 1} title`}
                      onChange={(e) =>
                        setUniCourses((prev) =>
                          prev.map((c) => (c.id === course.id ? { ...c, name: e.target.value } : c))
                        )
                      }
                      className="w-full px-2.5 py-1.5 text-xs sm:text-sm bg-white border border-[#E2E8F0] rounded-lg"
                    />
                  </div>
                  <div className="col-span-3 sm:col-span-3">
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      max="12"
                      value={course.credits}
                      aria-label={`Credits for ${course.name}`}
                      onChange={(e) =>
                        setUniCourses((prev) =>
                          prev.map((c) =>
                            c.id === course.id ? { ...c, credits: Number(e.target.value) } : c
                          )
                        )
                      }
                      className="w-full px-2.5 py-1.5 text-xs sm:text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg"
                    />
                  </div>
                  <div className="col-span-3 sm:col-span-3">
                    <select
                      value={course.gradePoint}
                      aria-label={`Grade for ${course.name}`}
                      onChange={(e) =>
                        setUniCourses((prev) =>
                          prev.map((c) =>
                            c.id === course.id ? { ...c, gradePoint: Number(e.target.value) } : c
                          )
                        )
                      }
                      className="w-full px-2 py-1.5 text-xs sm:text-sm font-semibold bg-white border border-[#E2E8F0] rounded-lg"
                    >
                      {UNIVERSITY_4_SCALE_GRADES.map((g) => (
                        <option key={g.label} value={g.point}>
                          {g.point.toFixed(2)} — {g.label.split(' ')[0]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-1 flex justify-end">
                    {uniCourses.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setUniCourses((prev) => prev.filter((c) => c.id !== course.id))
                        }
                        aria-label={`Remove ${course.name}`}
                        className="p-1.5 text-[#64748B] hover:text-[#DC2626]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                type="button"
                onClick={() =>
                  setUniCourses((prev) => [
                    ...prev,
                    {
                      id: `c-${Date.now()}`,
                      name: `Course ${prev.length + 1}`,
                      credits: 3,
                      gradePoint: 3.75,
                    },
                  ])
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#4F46E5] bg-[#4F46E5]/10 hover:bg-[#4F46E5]/15 rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Course</span>
              </button>

              <div className="flex flex-wrap items-center gap-3 text-xs">
                <label className="flex items-center gap-1.5 text-[#475569]">
                  <span>Prev Credits:</span>
                  <input
                    type="number"
                    min="0"
                    value={prevUniCredits}
                    onChange={(e) => setPrevUniCredits(Number(e.target.value))}
                    className="w-20 px-2 py-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded font-mono"
                  />
                </label>
                <label className="flex items-center gap-1.5 text-[#475569]">
                  <span>Prev CGPA:</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="4"
                    value={prevUniCgpa}
                    onChange={(e) => setPrevUniCgpa(Number(e.target.value))}
                    className="w-20 px-2 py-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded font-mono"
                  />
                </label>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  // ==========================================
  // 9. BANGLADESH LAND AREA CALCULATOR
  // ==========================================
  if (tool.id === 'bd-land-calculator') {
    const res =
      landMode === 'unit'
        ? convertBdLandArea(landValue, landUnit, kathaStandardSqFt)
        : calculatePlotLandArea(
            plotNorthFt,
            plotSouthFt,
            plotEastFt,
            plotWestFt,
            kathaStandardSqFt
          );

    const unitCards: Array<{ id: BdLandUnitId; label: string; bnLabel: string; val: number }> = [
      { id: 'decimal', label: 'Shotok / Decimal', bnLabel: 'শতক / শতাংশ', val: res.decimal },
      { id: 'katha', label: 'Katha', bnLabel: 'কাঠা', val: res.katha },
      { id: 'bigha', label: 'Bigha (20 Katha)', bnLabel: 'বিঘা', val: res.bigha },
      { id: 'acre', label: 'Acre (100 Shotok)', bnLabel: 'একর', val: res.acre },
      { id: 'sqft', label: 'Square Feet', bnLabel: 'বর্গফুট', val: res.totalSqFt },
      { id: 'sqm', label: 'Square Meters', bnLabel: 'বর্গমিটার', val: res.totalSqMeters },
      { id: 'kani', label: 'Kani (120 Shotok)', bnLabel: 'কানি', val: res.kani },
      { id: 'chotak', label: 'Chotak (1/16 Katha)', bnLabel: 'ছটাক', val: res.chotak },
    ];

    return (
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLandMode('unit')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
                landMode === 'unit'
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0]'
              }`}
            >
              Unit Converter (শতক ⇄ কাঠা ⇄ বিঘা)
            </button>
            <button
              type="button"
              onClick={() => setLandMode('plot')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
                landMode === 'plot'
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0]'
              }`}
            >
              4-Sided Plot Measurement (ফুট দিয়ে জমি মাপ)
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="katha-std-select" className="font-semibold text-[#64748B]">
              Katha Standard:
            </label>
            <select
              id="katha-std-select"
              value={kathaStandardSqFt}
              onChange={(e) => setKathaStandardSqFt(Number(e.target.value))}
              className="px-2.5 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg font-medium text-[#0F172A]"
            >
              <option value={720}>720 sq ft (Official Govt / RAJUK Standard)</option>
              <option value={1620}>1,620 sq ft (Regional Medium Katha)</option>
              <option value={3240}>3,240 sq ft (Regional Large Katha)</option>
            </select>
          </div>
        </div>

        {landMode === 'unit' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div>
              <label htmlFor="land-val-input" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Land Area Value (জমির পরিমাণ)
              </label>
              <input
                id="land-val-input"
                type="number"
                step="any"
                min="0"
                value={landValue}
                onChange={(e) => setLandValue(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg font-mono"
              />
            </div>
            <div>
              <label htmlFor="land-unit-select" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Input Unit (একক)
              </label>
              <select
                id="land-unit-select"
                value={landUnit}
                onChange={(e) => setLandUnit(e.target.value as BdLandUnitId)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg font-medium"
              >
                <option value="decimal">Shotok / Decimal (শতক / শতাংশ = 435.6 sq ft)</option>
                <option value="katha">Katha (কাঠা = {kathaStandardSqFt} sq ft)</option>
                <option value="bigha">Bigha (বিঘা = 20 Katha)</option>
                <option value="acre">Acre (একর = 100 Shotok)</option>
                <option value="sqft">Square Feet (বর্গফুট)</option>
                <option value="sqm">Square Meters (বর্গমিটার)</option>
                <option value="kani">Kani (কানি = 120 Shotok)</option>
                <option value="chotak">Chotak (ছটাক = 1/16 Katha)</option>
              </select>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div>
              <label htmlFor="plot-north" className="block text-xs font-semibold text-[#0F172A] mb-1">
                North Side (উত্তর বাহু - ft)
              </label>
              <input
                id="plot-north"
                type="number"
                min="0"
                step="any"
                value={plotNorthFt}
                onChange={(e) => setPlotNorthFt(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg font-mono"
              />
            </div>
            <div>
              <label htmlFor="plot-south" className="block text-xs font-semibold text-[#0F172A] mb-1">
                South Side (দক্ষিণ বাহু - ft)
              </label>
              <input
                id="plot-south"
                type="number"
                min="0"
                step="any"
                value={plotSouthFt}
                onChange={(e) => setPlotSouthFt(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg font-mono"
              />
            </div>
            <div>
              <label htmlFor="plot-east" className="block text-xs font-semibold text-[#0F172A] mb-1">
                East Side (পূর্ব বাহু - ft)
              </label>
              <input
                id="plot-east"
                type="number"
                min="0"
                step="any"
                value={plotEastFt}
                onChange={(e) => setPlotEastFt(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg font-mono"
              />
            </div>
            <div>
              <label htmlFor="plot-west" className="block text-xs font-semibold text-[#0F172A] mb-1">
                West Side (পশ্চিম বাহু - ft)
              </label>
              <input
                id="plot-west"
                type="number"
                min="0"
                step="any"
                value={plotWestFt}
                onChange={(e) => setPlotWestFt(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg font-mono"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {unitCards.map((u) => (
            <div
              key={u.id}
              className={`p-4 rounded-xl border ${
                u.id === 'decimal' || u.id === 'katha'
                  ? 'border-[#4F46E5]/30 bg-[#4F46E5]/5'
                  : 'border-[#E2E8F0] bg-[#F8FAFC]'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0F172A]">{u.label}</span>
                <span className="text-[#64748B]">{u.bnLabel}</span>
              </div>
              <div className="text-xl font-bold font-mono tabular-nums text-[#0F172A] mt-1.5">
                {u.val.toLocaleString(undefined, { maximumFractionDigits: 4 })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ==========================================
  // 10. BANGLADESH NATIONAL PAY SCALE 2026 & MPO TEACHER-EMPLOYEE SALARY CALCULATOR
  // ==========================================
  if (tool.id === 'bd-salary-calculator' || tool.id === 'mpo-salary-calculator') {
    return (
      <NationalPayScale2026Workspace
        initialMode={tool.id === 'mpo-salary-calculator' ? 'mpo' : 'govt'}
        onNavigate={onNavigate}
      />
    );
  }

  // ==========================================
  // 6. AVERAGE, MEDIAN & RANGE CALCULATOR
  // ==========================================
  const parsedStrict = parseNumberListStrict(statsInput);
  const stats = calculateAverageStats(parsedStrict.validNumbers);

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <label htmlFor="stats-numbers-input" className="text-xs font-semibold text-[#0F172A]">
            Enter Numbers (separated by commas, spaces, or line breaks)
          </label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setStatsInput('14, 28, 35, 42, 56, 70, 98')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:underline"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Load Sample Data</span>
            </button>
            {statsInput && (
              <button
                type="button"
                onClick={() => setStatsInput('')}
                className="text-xs font-medium text-[#64748B] hover:text-[#DC2626]"
              >
                Clear
              </button>
            )}
          </div>
        </div>
        <textarea
          id="stats-numbers-input"
          rows={4}
          value={statsInput}
          onChange={(e) => setStatsInput(e.target.value)}
          placeholder="e.g. 14, 28, 35, 42, 56, 70, 98"
          className="w-full p-3.5 text-sm font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:outline-2 focus:outline-[#4F46E5]"
        />
      </div>

      {/* Explicit Invalid Token Warning (Never silently ignore non-numeric entries) */}
      {parsedStrict.invalidTokens.length > 0 && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#D97706]/10 border border-[#D97706]/30 text-xs text-[#B45309]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">
              Ignored {parsedStrict.invalidTokens.length} invalid non-numeric{' '}
              {parsedStrict.invalidTokens.length === 1 ? 'token' : 'tokens'}:
            </span>{' '}
            <span className="font-mono">
              {parsedStrict.invalidTokens.map((t) => `"${t}"`).join(', ')}
            </span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {[
          { label: 'Mean Average', value: stats.mean },
          { label: 'Median', value: stats.median },
          { label: 'Range (Max − Min)', value: stats.range },
          { label: 'Sum Total', value: stats.sum },
          { label: 'Count', value: stats.count },
          { label: 'Minimum', value: stats.min },
          { label: 'Maximum', value: stats.max },
          { label: 'Std Deviation', value: stats.standardDeviation },
        ].map((item) => (
          <div key={item.label} className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
            <span className="text-[11px] text-[#64748B] block">{item.label}</span>
            <div className="text-lg font-bold font-mono tabular-nums text-[#0F172A] mt-1">
              {item.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
