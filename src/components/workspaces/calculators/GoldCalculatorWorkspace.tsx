import React, { useState } from 'react';
import { useSiteLocale } from '../../../context/LocaleContext';
import { Copy, Check } from 'lucide-react';
import { CalculatorShell, CalcRelatedLink } from './CalculatorShell';
import {
  calculateJewelleryBill,
  convertGramsToVoriParts,
  convertVoriPartsToGrams,
  GRAMS_PER_VORI,
  MakingChargeMode,
} from '../../../utils/batch2CalculatorLogic';
import {
  formatLocalizedNumber,
  formatTaka,
  copyTextSafely,
} from '../../../utils/numberFormat';

interface GoldCalculatorWorkspaceProps {
  onNavigate?: (path: string) => void;
}

type GoldTab = 'bill' | 'weight';

const KARAT_OPTIONS = [
  { id: '22k', labelBn: '২২ ক্যারেট (হলমার্ক)', labelEn: '22 Karat (Hallmark)', ratio: 22 / 24 },
  { id: '21k', labelBn: '২১ ক্যারেট', labelEn: '21 Karat', ratio: 21 / 24 },
  { id: '18k', labelBn: '১৮ ক্যারেট', labelEn: '18 Karat', ratio: 18 / 24 },
  { id: '24k', labelBn: '২৪ ক্যারেট (খাঁটি)', labelEn: '24 Karat (Pure)', ratio: 1 },
  { id: 'traditional', labelBn: 'সনাতনী (Traditional)', labelEn: 'Traditional', ratio: 0.72 },
];

export function GoldCalculatorWorkspace({ onNavigate }: GoldCalculatorWorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [tab, setTab] = useState<GoldTab>(() => {
    if (typeof window === 'undefined') return 'bill';
    return new URLSearchParams(window.location.search).get('mode') === 'weight' ? 'weight' : 'bill';
  });

  // Weight inputs
  const [weightInputMode, setWeightInputMode] = useState<'vori-parts' | 'grams'>('vori-parts');
  const [vori, setVori] = useState<string>('1');
  const [ana, setAna] = useState<string>('0');
  const [roti, setRoti] = useState<string>('0');
  const [point, setPoint] = useState<string>('0');
  const [gramsInput, setGramsInput] = useState<string>('11.664');

  // Jewellery bill inputs (explicitly editable market rate)
  const [karatId, setKaratId] = useState<string>('22k');
  const [rateUnit, setRateUnit] = useState<'per-vori' | 'per-gram'>('per-vori');
  const [rateAmount, setRateAmount] = useState<string>('150000');
  const [rateAlreadyKaratSpecific, setRateAlreadyKaratSpecific] = useState<boolean>(true);
  const [makingMode, setMakingMode] = useState<MakingChargeMode>('percent');
  const [makingValue, setMakingValue] = useState<string>('6');
  const [vatPercent, setVatPercent] = useState<string>('5');
  const [copied, setCopied] = useState(false);

  const bn = lang === 'bn';

  const weightBreakdown =
    weightInputMode === 'vori-parts'
      ? convertVoriPartsToGrams(
          Number(vori) || 0,
          Number(ana) || 0,
          Number(roti) || 0,
          Number(point) || 0
        )
      : convertGramsToVoriParts(Number(gramsInput) || 0);

  const selectedKarat = KARAT_OPTIONS.find((k) => k.id === karatId) ?? KARAT_OPTIONS[0];

  const bill = calculateJewelleryBill({
    totalGrams: weightBreakdown.totalGrams,
    rateAmount: Number(rateAmount) || 0,
    rateUnit,
    rateAlreadyKaratSpecific,
    karatPurityRatio: selectedKarat.ratio,
    makingMode,
    makingValue: Number(makingValue) || 0,
    vatPercent: Number(vatPercent) || 0,
  });

  const handleCopy = async () => {
    const text =
      tab === 'weight'
        ? bn
          ? `ওজন: ${formatLocalizedNumber(weightBreakdown.vori, 'bn')} ভরি ${formatLocalizedNumber(weightBreakdown.ana, 'bn')} আনা ${formatLocalizedNumber(weightBreakdown.roti, 'bn')} রতি ${formatLocalizedNumber(weightBreakdown.point, 'bn')} পয়েন্ট = ${formatLocalizedNumber(weightBreakdown.totalGrams, 'bn', 3)} গ্রাম`
          : `Weight: ${weightBreakdown.vori} Vori ${weightBreakdown.ana} Ana ${weightBreakdown.roti} Roti ${weightBreakdown.point} Point = ${weightBreakdown.totalGrams} g`
        : bn
        ? `গহনার হিসাব (${selectedKarat.labelBn}, ${formatLocalizedNumber(weightBreakdown.totalGrams, 'bn', 3)} গ্রাম): ধাতুর দাম ${formatTaka(bill.metalValue, 'bn')} + মজুরি ${formatTaka(bill.makingCharge, 'bn')} + ভ্যাট ${formatTaka(bill.vatAmount, 'bn')} = সর্বমোট ${formatTaka(bill.grandTotal, 'bn')}`
        : `Jewellery Bill (${selectedKarat.labelEn}, ${weightBreakdown.totalGrams}g): Metal ${formatTaka(bill.metalValue, 'en')} + Making ${formatTaka(bill.makingCharge, 'en')} + VAT ${formatTaka(bill.vatAmount, 'en')} = Total ${formatTaka(bill.grandTotal, 'en')}`;
    await copyTextSafely(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const relatedLinks: CalcRelatedLink[] = [
    {
      path: '/calculators/percentage/',
      labelBn: 'শতকরা (পার্সেন্টেজ) ক্যালকুলেটর',
      labelEn: 'Percentage Calculator',
      noteBn: 'ভ্যাট, মজুরি বা ছাড়ের শতকরা হিসাব',
      noteEn: 'Percentage & VAT formulas',
    },
    {
      path: '/calculators/discount-tax-calculator/',
      labelBn: 'ছাড় ও ভ্যাট ক্যালকুলেটর',
      labelEn: 'Discount & VAT Calculator',
      noteBn: 'দোকানের ডিসকাউন্ট ও ভ্যাট আলাদা করুন',
      noteEn: 'Add or extract VAT from prices',
    },
    {
      path: '/calculators/cash-out-charge-calculator/',
      labelBn: 'বিকাশ/নগদ ক্যাশ আউট চার্জ',
      labelEn: 'bKash / Nagad Cash-Out Charge',
      noteBn: 'টাকা তোলার চার্জ ও নিট প্রাপ্য',
      noteEn: 'Mobile banking cash-out fees',
    },
  ];

  const inputClass =
    'w-full px-3 py-2.5 text-[16px] tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg text-[#182B29] focus:outline-2 focus:outline-[#12649A]';

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="স্বর্ণ ও রুপার হিসাব"
      breadcrumbEn="Gold & Silver"
      titleBn="স্বর্ণ ও রুপার ওজন এবং দাম ক্যালকুলেটর"
      titleEn="Gold & Silver Weight and Price Calculator"
      modes={[
        { id: 'bill', labelBn: 'গহনার দাম ও ভ্যাট হিসাব', labelEn: 'Jewellery Bill & VAT' },
        { id: 'weight', labelBn: 'ভরি–আনা–রতি ⇄ গ্রাম রূপান্তর', labelEn: 'Vori–Ana–Roti ⇄ Gram' },
      ]}
      activeMode={tab}
      onModeChange={(m) => setTab(m as GoldTab)}
      sourceNoteBn="মানক ওজন: ১ ভরি = ১১.৬৬৪ গ্রাম = ১৬ আনা = ৯৬ রতি = ৯৬০ পয়েন্ট। স্বর্ণ ও রুপার বাজারদর প্রতিদিন পরিবর্তিত হয়—সঠিক হিসাবের জন্য বাজুস (BAJUS) ঘোষিত আজকের দর বসিয়ে নিন। বাজুসের ক্যারেটভিত্তিক দর বসালে বিশুদ্ধতা আলাদাভাবে গুণ করা হয় না।"
      sourceNoteEn="Standard conversion: 1 Vori = 11.664 g = 16 Ana = 96 Roti = 960 Point. Gold & silver rates change daily; enter the latest BAJUS published rate for your karat. When entering a karat-specific rate, purity is never double-applied."
      relatedLinks={relatedLinks}
      onNavigate={onNavigate}
    >
      <div className="space-y-6">
        {/* Shared Weight Input Block */}
        <div className="p-4 rounded-lg bg-[#F5F7F6] border border-[#E3EAE8] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[15px] font-semibold text-[#182B29]">
              {bn ? 'গহনা বা ধাতুর ওজন' : 'Metal / Jewellery Weight'}
            </span>
            <div className="inline-flex rounded-lg border border-[#C7D3D0] bg-[#FFFFFF] p-0.5 text-[13px]">
              <button
                type="button"
                onClick={() => setWeightInputMode('vori-parts')}
                className={`px-3 py-1 rounded-md font-semibold ${
                  weightInputMode === 'vori-parts'
                    ? 'bg-[#075F53] text-white'
                    : 'text-[#435652]'
                }`}
              >
                {bn ? 'ভরি–আনা–রতি' : 'Vori–Ana–Roti'}
              </button>
              <button
                type="button"
                onClick={() => setWeightInputMode('grams')}
                className={`px-3 py-1 rounded-md font-semibold ${
                  weightInputMode === 'grams' ? 'bg-[#075F53] text-white' : 'text-[#435652]'
                }`}
              >
                {bn ? 'গ্রাম (Gram)' : 'Grams (g)'}
              </button>
            </div>
          </div>

          {weightInputMode === 'vori-parts' ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
              <div>
                <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                  {bn ? 'ভরি' : 'Vori'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={vori}
                  onChange={(e) => setVori(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                  {bn ? 'আনা (০–১৫)' : 'Ana (0–15)'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={ana}
                  onChange={(e) => setAna(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                  {bn ? 'রতি (০–৫)' : 'Roti (0–5)'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={roti}
                  onChange={(e) => setRoti(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                  {bn ? 'পয়েন্ট (০–৯)' : 'Point (0–9)'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={point}
                  onChange={(e) => setPoint(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          ) : (
            <div className="max-w-sm">
              <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                {bn ? 'মোট ওজন (গ্রাম)' : 'Total Weight (Grams)'}
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={gramsInput}
                onChange={(e) => setGramsInput(e.target.value)}
                className={inputClass}
              />
            </div>
          )}
        </div>

        {tab === 'weight' ? (
          <div aria-live="polite" className="space-y-3">
            <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-[14px] text-[#435652]">
                  {bn ? 'রূপান্তরিত ওজন' : 'Converted Weight'}
                </div>
                <div className="text-[26px] sm:text-[30px] font-bold text-[#182B29] tabular-nums mt-0.5">
                  {formatLocalizedNumber(weightBreakdown.totalGrams, lang, 3)}{' '}
                  {bn ? 'গ্রাম' : 'Grams'}
                </div>
                <div className="text-[15px] font-medium text-[#075F53] mt-1 tabular-nums">
                  {formatLocalizedNumber(weightBreakdown.vori, lang)} {bn ? 'ভরি' : 'Vori'}{' '}
                  {formatLocalizedNumber(weightBreakdown.ana, lang)} {bn ? 'আনা' : 'Ana'}{' '}
                  {formatLocalizedNumber(weightBreakdown.roti, lang)} {bn ? 'রতি' : 'Roti'}{' '}
                  {formatLocalizedNumber(weightBreakdown.point, lang, 2)} {bn ? 'পয়েন্ট' : 'Point'}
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
                <span className="text-[#435652]">{bn ? 'দশমিক ভরি' : 'Decimal Vori'}</span>
                <span className="font-semibold text-[#182B29]">
                  {formatLocalizedNumber(weightBreakdown.totalVoriDecimal, lang, 4)} {bn ? 'ভরি' : 'Vori'}
                </span>
              </div>
              <div className="px-4 py-3 flex justify-between">
                <span className="text-[#435652]">{bn ? 'মোট মিলিগ্রাম' : 'Total Milligrams'}</span>
                <span className="font-semibold text-[#182B29]">
                  {formatLocalizedNumber(weightBreakdown.totalMilligrams, lang)} mg
                </span>
              </div>
              <div className="px-4 py-3 flex justify-between">
                <span className="text-[#435652]">{bn ? '১ ভরি মানক' : '1 Vori Standard'}</span>
                <span className="font-semibold text-[#182B29]">
                  {formatLocalizedNumber(GRAMS_PER_VORI, lang, 3)} {bn ? 'গ্রাম' : 'g'}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Bill Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                  {bn ? 'ক্যারেট / মান' : 'Karat / Purity'}
                </label>
                <select
                  value={karatId}
                  onChange={(e) => setKaratId(e.target.value)}
                  className={inputClass}
                >
                  {KARAT_OPTIONS.map((k) => (
                    <option key={k.id} value={k.id}>
                      {bn ? k.labelBn : k.labelEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                  {bn ? 'আজকের বাজারদর (সম্পাদনাযোগ্য)' : 'Current Market Rate (Editable)'}
                </label>
                <input
                  type="number"
                  min="0"
                  value={rateAmount}
                  onChange={(e) => setRateAmount(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                  {bn ? 'দরের একক' : 'Rate Unit'}
                </label>
                <select
                  value={rateUnit}
                  onChange={(e) => setRateUnit(e.target.value as 'per-vori' | 'per-gram')}
                  className={inputClass}
                >
                  <option value="per-vori">{bn ? 'প্রতি ভরি (১১.৬৬৪ গ্রাম)' : 'Per Vori (11.664g)'}</option>
                  <option value="per-gram">{bn ? 'প্রতি গ্রাম' : 'Per Gram'}</option>
                </select>
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-[14px] text-[#435652] cursor-pointer">
              <input
                type="checkbox"
                checked={rateAlreadyKaratSpecific}
                onChange={(e) => setRateAlreadyKaratSpecific(e.target.checked)}
                className="mt-1 w-4 h-4 accent-[#075F53]"
              />
              <span>
                {bn
                  ? 'উপরের দরটি নির্বাচিত ক্যারেটের সরাসরি বাজারদর (যেমন বাজুসের ২২ ক্যারেট রেট — তাই আলাদা বিশুদ্ধতা গুণ হবে না)'
                  : 'The rate above is already quoted for the selected karat (e.g., BAJUS 22K rate — do not double-apply purity)'}
              </span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                  {bn ? 'মজুরি (Making Charge) ধরন' : 'Making Charge Type'}
                </label>
                <select
                  value={makingMode}
                  onChange={(e) => setMakingMode(e.target.value as MakingChargeMode)}
                  className={inputClass}
                >
                  <option value="percent">{bn ? 'শতকরা (%)' : 'Percentage (%)'}</option>
                  <option value="per-vori">{bn ? 'প্রতি ভরি (টাকা)' : 'Per Vori (BDT)'}</option>
                  <option value="flat">{bn ? 'এককালীন (টাকা)' : 'Flat Amount (BDT)'}</option>
                </select>
              </div>
              <div>
                <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                  {makingMode === 'percent'
                    ? bn
                      ? 'মজুরি (%)'
                      : 'Making (%)'
                    : bn
                    ? 'মজুরি (টাকা)'
                    : 'Making (BDT)'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={makingValue}
                  onChange={(e) => setMakingValue(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                  {bn ? 'ভ্যাট (VAT %)' : 'VAT (%)'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={vatPercent}
                  onChange={(e) => setVatPercent(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Bill Result */}
            <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
              <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-[14px] text-[#435652]">
                    {bn ? 'ভ্যাট ও মজুরিসহ সর্বমোট গহনার দাম' : 'Total Payable Jewellery Bill'}
                  </div>
                  <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
                    {formatTaka(bill.grandTotal, lang)}
                  </div>
                  <div className="text-[14px] text-[#435652] mt-1 tabular-nums">
                    {formatLocalizedNumber(weightBreakdown.totalGrams, lang, 3)} {bn ? 'গ্রাম' : 'g'} ·{' '}
                    {formatLocalizedNumber(weightBreakdown.totalVoriDecimal, lang, 4)}{' '}
                    {bn ? 'ভরি' : 'Vori'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-[14px] font-semibold text-[#075F53] bg-[#FFFFFF] border border-[#C7D3D0] hover:border-[#075F53] rounded-lg min-h-[42px]"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? (bn ? 'কপি হয়েছে' : 'Copied') : bn ? 'বিল কপি করুন' : 'Copy Bill'}</span>
                </button>
              </div>

              <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8] text-[15px] tabular-nums">
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-[#435652]">{bn ? 'ধাতুর মূল দাম' : 'Metal Value'}</span>
                  <span className="font-semibold text-[#182B29]">{formatTaka(bill.metalValue, lang)}</span>
                </div>
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-[#435652]">{bn ? 'মজুরি (Making Charge)' : 'Making Charge'}</span>
                  <span className="font-semibold text-[#182B29]">{formatTaka(bill.makingCharge, lang)}</span>
                </div>
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-[#435652]">
                    {bn ? `ভ্যাট (${formatLocalizedNumber(Number(vatPercent) || 0, 'bn')}%)` : `VAT (${vatPercent}%)`}
                  </span>
                  <span className="font-semibold text-[#182B29]">{formatTaka(bill.vatAmount, lang)}</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </CalculatorShell>
  );
}
