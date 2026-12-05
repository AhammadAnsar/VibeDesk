import React, { useState, useEffect } from 'react';
import { useSiteLocale } from '../../../context/LocaleContext';
import { Copy, Check, RotateCcw, AlertCircle } from 'lucide-react';
import { evaluateBasicExpression } from '../../../utils/toolLogic';
import {
  evaluateScientificExpression,
  calculateBinaryOperation,
  AngleUnit,
  BinaryOp,
} from '../../../utils/batch1CalculatorLogic';
import {
  formatLocalizedNumber,
  copyTextSafely,
} from '../../../utils/numberFormat';
import { CalculatorShell, CalcModeTab, CalcRelatedLink } from './CalculatorShell';

type CalcMode = 'basic' | 'scientific' | 'binary';
const VALID_MODES: CalcMode[] = ['basic', 'scientific', 'binary'];

const MODES: CalcModeTab[] = [
  { id: 'basic', labelBn: 'সাধারণ ক্যালকুলেটর', labelEn: 'Basic' },
  { id: 'scientific', labelBn: 'বৈজ্ঞানিক (Scientific)', labelEn: 'Scientific' },
  { id: 'binary', labelBn: 'বাইনারি যোগ ও রূপান্তর', labelEn: 'Binary & Base' },
];

const RELATED_LINKS: CalcRelatedLink[] = [
  {
    path: '/calculators/percentage/',
    labelBn: 'শতকরা (পার্সেন্টেজ) ক্যালকুলেটর',
    labelEn: 'Percentage Calculator',
    noteBn: 'শতকরা হিসাব ও হাতে করার নিয়ম',
    noteEn: 'Percent & hand-calculation guide',
  },
  {
    path: '/calculators/average-calculator/',
    labelBn: 'গড় ও মধ্যক ক্যালকুলেটর',
    labelEn: 'Average & Statistics',
    noteBn: 'তালিকার গড়, মধ্যক ও পরিসর',
    noteEn: 'Mean, median & standard deviation',
  },
  {
    path: '/converters/unit-converter/',
    labelBn: 'একক রূপান্তরকারী',
    labelEn: 'Unit Converter',
    noteBn: 'দৈর্ঘ্য, ওজন, তাপমাত্রা ও ডেটা',
    noteEn: 'Length, weight, temp & storage',
  },
];

function readInitialMode(): CalcMode {
  if (typeof window === 'undefined') return 'basic';
  const param = new URLSearchParams(window.location.search).get('mode');
  if (param && VALID_MODES.includes(param as CalcMode)) return param as CalcMode;
  return 'basic';
}

interface ScientificAndBinaryWorkspaceProps {
  onNavigate?: (path: string) => void;
}

export function ScientificAndBinaryWorkspace({ onNavigate }: ScientificAndBinaryWorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [mode, setMode] = useState<CalcMode>(readInitialMode);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Basic & Scientific expression state
  const [expr, setExpr] = useState<string>('');
  const [angleUnit, setAngleUnit] = useState<AngleUnit>('deg');
  const [tape, setTape] = useState<Array<{ expr: string; result: number }>>([]);

  // Binary mode state
  const [binA, setBinA] = useState<string>('1011');
  const [binB, setBinB] = useState<string>('1101');
  const [binOp, setBinOp] = useState<BinaryOp>('add');

  const handleModeSwitch = (nextId: string) => {
    const next = nextId as CalcMode;
    setMode(next);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (next === 'basic') url.searchParams.delete('mode');
      else url.searchParams.set('mode', next);
      window.history.replaceState({}, '', `${url.pathname}${url.search}`);
    }
  };

  useEffect(() => {
    const onPop = () => setMode(readInitialMode());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const handleCopy = async (id: string, val: string) => {
    await copyTextSafely(val);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1400);
  };

  const evalRes =
    mode === 'scientific'
      ? evaluateScientificExpression(expr, angleUnit)
      : evaluateBasicExpression(expr);

  const commitExpression = () => {
    if (expr.trim() && evalRes.result !== null) {
      setTape((prev) => [{ expr: expr.trim(), result: evalRes.result! }, ...prev.slice(0, 11)]);
      setExpr(String(evalRes.result));
    }
  };

  const basicKeys = [
    ['(', ')', '%', '÷'],
    ['7', '8', '9', '×'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['0', '.', 'C', '='],
  ];

  const sciKeys = [
    'sin(', 'cos(', 'tan(', 'log(', 'ln(',
    'sqrt(', '^', '!', 'π', 'e',
  ];

  const binRes = calculateBinaryOperation(binA, binB, binOp);

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      titleBn={
        mode === 'scientific'
          ? 'বৈজ্ঞানিক (Scientific) ক্যালকুলেটর'
          : mode === 'binary'
          ? 'বাইনারি যোগ ও সংখ্যা রূপান্তর ক্যালকুলেটর'
          : 'সাধারণ ক্যালকুলেটর'
      }
      titleEn={
        mode === 'scientific'
          ? 'Scientific Calculator'
          : mode === 'binary'
          ? 'Binary Arithmetic & Base Converter'
          : 'Basic Calculator'
      }
      breadcrumbBn="ক্যালকুলেটর"
      breadcrumbEn="Calculator"
      modes={MODES}
      activeMode={mode}
      onModeChange={handleModeSwitch}
      onNavigate={onNavigate}
      relatedLinks={RELATED_LINKS}
    >
      {(mode === 'basic' || mode === 'scientific') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            <div className="p-4 rounded-xl bg-[#F5F7F6] border border-[#C7D3D0] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="calc-expr" className="text-sm font-semibold text-[#435652]">
                  {lang === 'bn' ? 'হিসাব লিখুন বা কি-প্যাড চাপুন' : 'Expression'}
                </label>
                {mode === 'scientific' && (
                  <div className="inline-flex border border-[#C7D3D0] rounded-md overflow-hidden bg-[#FFFFFF]">
                    {(['deg', 'rad'] as const).map((unit) => (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => setAngleUnit(unit)}
                        className={`px-2.5 py-1 text-xs font-bold uppercase ${
                          angleUnit === unit
                            ? 'bg-[#075F53] text-[#FFFFFF]'
                            : 'text-[#182B29] hover:bg-[#F5F7F6]'
                        }`}
                      >
                        {unit}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <input
                id="calc-expr"
                type="text"
                value={expr}
                onChange={(e) => setExpr(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    commitExpression();
                  }
                }}
                placeholder={
                  mode === 'scientific'
                    ? 'sin(30) + sqrt(16) * 2^3'
                    : lang === 'bn'
                    ? 'যেমন 1250 * 1.15 - 180'
                    : 'e.g. (250 + 75) * 1.2'
                }
                className="w-full text-xl font-mono tabular-nums text-[#182B29] bg-transparent focus:outline-none min-h-[40px]"
              />

              <div className="pt-2 border-t border-[#E3EAE8] flex items-center justify-between gap-3">
                <span className="text-sm text-[#435652]">{lang === 'bn' ? 'ফলাফল' : 'Result'}</span>
                <div className="flex items-center gap-2">
                  <span aria-live="polite" className="text-2xl font-bold font-mono tabular-nums text-[#075F53]">
                    {!expr.trim()
                      ? '0'
                      : evalRes.result !== null
                      ? `= ${evalRes.result}`
                      : lang === 'bn'
                      ? 'সঠিক সমীকরণ লিখুন'
                      : 'Check expression'}
                  </span>
                  {expr.trim() && evalRes.result !== null && (
                    <button
                      type="button"
                      onClick={() => handleCopy('calc-main', String(evalRes.result))}
                      aria-label={lang === 'bn' ? 'ফলাফল কপি করুন' : 'Copy result'}
                      className="p-1.5 text-[#075F53] hover:bg-[#FFFFFF] rounded-md"
                    >
                      {copiedId === 'calc-main' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {mode === 'scientific' && (
              <div className="grid grid-cols-5 gap-2">
                {sciKeys.map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setExpr((prev) => prev + k)}
                    className="py-2.5 text-sm sm:text-base font-mono font-semibold bg-[#F5F7F6] hover:bg-[#EDF5F3] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[44px]"
                  >
                    {k}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-4 gap-2.5">
              {basicKeys.flat().map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    if (key === 'C') setExpr('');
                    else if (key === '=') commitExpression();
                    else setExpr((prev) => prev + key);
                  }}
                  className={`py-3 text-lg font-mono font-semibold rounded-lg border min-h-[48px] transition-colors ${
                    key === '='
                      ? 'bg-[#075F53] hover:bg-[#054A41] text-[#FFFFFF] border-[#075F53]'
                      : key === 'C'
                      ? 'bg-[#FDF2F1] text-[#9D3028] border-[#9D3028]/35 hover:bg-[#9D3028]/10'
                      : ['÷', '×', '-', '+', '(', ')', '%'].includes(key)
                      ? 'bg-[#F5F7F6] text-[#075F53] border-[#C7D3D0] hover:bg-[#EDF5F3]'
                      : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0] hover:bg-[#F5F7F6]'
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>

          {/* Calculation Tape */}
          <div className="lg:col-span-4 p-4 rounded-xl bg-[#F5F7F6] border border-[#E3EAE8] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#182B29]">
                {lang === 'bn' ? 'হিসাবের তালিকা' : 'Calculation Tape'}
              </h2>
              {tape.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTape([])}
                  className="inline-flex items-center gap-1 text-sm text-[#435652] hover:text-[#182B29]"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{lang === 'bn' ? 'মুছুন' : 'Clear'}</span>
                </button>
              )}
            </div>
            {tape.length === 0 ? (
              <p className="text-sm text-[#435652] py-4">
                {lang === 'bn'
                  ? 'হিসাব সংরক্ষণ করতে "=" বা Enter চাপুন।'
                  : 'Press "=" or Enter to save results to the tape.'}
              </p>
            ) : (
              <ul className="space-y-2">
                {tape.map((item, idx) => (
                  <li
                    key={idx}
                    className="p-2.5 rounded-lg bg-[#FFFFFF] border border-[#E3EAE8] flex items-center justify-between gap-2 text-sm font-mono tabular-nums"
                  >
                    <button
                      type="button"
                      onClick={() => setExpr(item.expr)}
                      className="text-left truncate text-[#435652] hover:text-[#182B29]"
                    >
                      {item.expr} = <strong className="text-[#182B29]">{item.result}</strong>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* BINARY ARITHMETIC & BASE CONVERTER */}
      {mode === 'binary' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="bin-a" className="block text-base font-semibold text-[#182B29] mb-1.5">
                {lang === 'bn' ? 'প্রথম বাইনারি সংখ্যা (০ ও ১)' : 'First Binary Number'}
              </label>
              <input
                id="bin-a"
                type="text"
                inputMode="numeric"
                value={binA}
                onChange={(e) => setBinA(e.target.value)}
                placeholder="1011"
                className="w-full px-3.5 py-2.5 text-base font-mono tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[46px]"
              />
            </div>

            <div>
              <label htmlFor="bin-op" className="block text-base font-semibold text-[#182B29] mb-1.5">
                {lang === 'bn' ? 'প্রক্রিয়া' : 'Operation'}
              </label>
              <select
                id="bin-op"
                value={binOp}
                onChange={(e) => setBinOp(e.target.value as BinaryOp)}
                className="w-full px-3.5 py-2.5 text-base bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[46px]"
              >
                <option value="add">{lang === 'bn' ? 'যোগ (+)' : 'Addition (+)'}</option>
                <option value="sub">{lang === 'bn' ? 'বিয়োগ (−)' : 'Subtraction (−)'}</option>
                <option value="mul">{lang === 'bn' ? 'গুণ (×)' : 'Multiplication (×)'}</option>
                <option value="div">{lang === 'bn' ? 'ভাগ (÷)' : 'Division (÷)'}</option>
              </select>
            </div>

            <div>
              <label htmlFor="bin-b" className="block text-base font-semibold text-[#182B29] mb-1.5">
                {lang === 'bn' ? 'দ্বিতীয় বাইনারি সংখ্যা (০ ও ১)' : 'Second Binary Number'}
              </label>
              <input
                id="bin-b"
                type="text"
                inputMode="numeric"
                value={binB}
                onChange={(e) => setBinB(e.target.value)}
                placeholder="1101"
                className="w-full px-3.5 py-2.5 text-base font-mono tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[46px]"
              />
            </div>
          </div>

          <div aria-live="polite">
            {!binRes.valid ? (
              <div role="alert" className="flex items-center gap-2 p-4 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 text-[#9D3028] text-base">
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>
                  {binRes.error === 'divide_by_zero'
                    ? lang === 'bn'
                      ? 'শূন্য (0) দিয়ে ভাগ করা যাবে না।'
                      : 'Cannot divide by zero.'
                    : lang === 'bn'
                    ? 'বাইনারি সংখ্যায় কেবল ০ ও ১ ব্যবহার করুন।'
                    : 'Binary numbers may only contain digits 0 and 1.'}
                </span>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-5 rounded-xl bg-[#EDF5F3] border border-[#075F53]/35">
                  <div className="text-sm font-medium text-[#435652]">
                    {lang === 'bn' ? 'বাইনারি ফলাফল (Base 2)' : 'Binary Result (Base 2)'}
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#182B29] mt-1">
                    {binRes.resultBin}
                    {binRes.remainderBin !== undefined && (
                      <span className="text-base font-normal text-[#435652] ml-3">
                        ({lang === 'bn' ? 'ভাগশেষ:' : 'Rem:'} {binRes.remainderBin})
                      </span>
                    )}
                  </div>
                </div>

                <div className="overflow-x-auto border border-[#E3EAE8] rounded-xl">
                  <table className="w-full text-left border-collapse text-base">
                    <tbody className="divide-y divide-[#E3EAE8]">
                      <tr className="bg-[#FFFFFF]">
                        <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                          {lang === 'bn' ? 'দশমিক (Decimal — Base 10)' : 'Decimal (Base 10)'}
                        </th>
                        <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums text-[#182B29]">
                          {formatLocalizedNumber(binRes.resultDec, 'en')}
                        </td>
                      </tr>
                      <tr className="bg-[#F5F7F6]">
                        <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                          {lang === 'bn' ? 'অক্টাল (Octal — Base 8)' : 'Octal (Base 8)'}
                        </th>
                        <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums text-[#182B29]">
                          {binRes.resultOct}
                        </td>
                      </tr>
                      <tr className="bg-[#FFFFFF]">
                        <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                          {lang === 'bn' ? 'হেক্সাডেসিমাল (Hex — Base 16)' : 'Hexadecimal (Base 16)'}
                        </th>
                        <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums text-[#182B29]">
                          {binRes.resultHex}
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
