import React, { useState, useEffect } from 'react';
import { useSiteLocale } from '../../../context/LocaleContext';
import { Copy, Check, AlertCircle } from 'lucide-react';
import {
  convertBdLandArea,
  calculatePlotLandArea,
  BdLandUnitId,
} from '../../../utils/banglaAndPolicyLogic';
import {
  calculateKhatianShareFromAnaGonda,
  calculateKhatianShareFromOjutangsho,
} from '../../../utils/batch1CalculatorLogic';
import {
  formatLocalizedNumber,
  parseFlexibleNumber,
  toBanglaDigits,
  copyTextSafely,
} from '../../../utils/numberFormat';
import { CalculatorShell, CalcModeTab, CalcRelatedLink } from './CalculatorShell';

type LandMode = 'unit' | 'plot' | 'khatian';
const VALID_MODES: LandMode[] = ['unit', 'plot', 'khatian'];

const LAND_MODES: CalcModeTab[] = [
  { id: 'unit', labelBn: 'একক রূপান্তর', labelEn: 'Unit Converter' },
  { id: 'plot', labelBn: '৪-বাহু জমির মাপ', labelEn: '4-Side Plot Area' },
  { id: 'khatian', labelBn: 'খতিয়ানের হিস্যা (আনা–গন্ডা)', labelEn: 'Khatian Shares' },
];

const RELATED_LINKS: CalcRelatedLink[] = [
  {
    path: '/calculators/mutation-fee-calculator/',
    labelBn: 'নামজারি ও খতিয়ান ফি',
    labelEn: 'Land Mutation & Khatian Fee',
    noteBn: 'সরকারি ই-নামজারি ৳১,১৭০ ও পর্চা ফি',
    noteEn: 'Official e-Mutation & Khatian schedule',
  },
  {
    path: '/converters/unit-converter/',
    labelBn: 'দৈর্ঘ্য ও ক্ষেত্রফল কনভার্টার',
    labelEn: 'Length & Area Unit Converter',
    noteBn: 'ফুট, মিটার, গজ ও বর্গমিটার',
    noteEn: 'Feet, meters, yards & sq meters',
  },
  {
    path: '/calculators/loan-calculator/',
    labelBn: 'লোন ও কিস্তি ক্যালকুলেটর',
    labelEn: 'Loan EMI Calculator',
    noteBn: 'জমি বা বাড়ি ঋণের মাসিক কিস্তি',
    noteEn: 'Monthly EMI breakdown',
  },
];

function readInitialMode(): LandMode {
  if (typeof window === 'undefined') return 'unit';
  const param = new URLSearchParams(window.location.search).get('mode');
  if (param && VALID_MODES.includes(param as LandMode)) return param as LandMode;
  return 'unit';
}

interface LandCalculatorWorkspaceProps {
  onNavigate?: (path: string) => void;
}

export function LandCalculatorWorkspace({ onNavigate }: LandCalculatorWorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [mode, setMode] = useState<LandMode>(readInitialMode);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Shared Katha convention
  const [kathaStd, setKathaStd] = useState<number>(720);

  // Mode 1: Unit converter
  const [unitValueRaw, setUnitValueRaw] = useState<string>('10');
  const [fromUnit, setFromUnit] = useState<BdLandUnitId>('decimal');

  // Mode 2: 4-side plot area
  const [northRaw, setNorthRaw] = useState<string>('60');
  const [southRaw, setSouthRaw] = useState<string>('60');
  const [eastRaw, setEastRaw] = useState<string>('36');
  const [westRaw, setWestRaw] = useState<string>('36');

  // Mode 3: Khatian fractional shares
  const [khatianInputType, setKhatianInputType] = useState<'anagonda' | 'ojutangsho'>('anagonda');
  const [totalPlotDecimalRaw, setTotalPlotDecimalRaw] = useState<string>('100');
  const [anaRaw, setAnaRaw] = useState<string>('4');
  const [gondaRaw, setGondaRaw] = useState<string>('0');
  const [koraRaw, setKoraRaw] = useState<string>('0');
  const [krantiRaw, setKrantiRaw] = useState<string>('0');
  const [tilRaw, setTilRaw] = useState<string>('0');
  const [ojutangshoRaw, setOjutangshoRaw] = useState<string>('2500');

  const handleModeSwitch = (nextId: string) => {
    const next = nextId as LandMode;
    setMode(next);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (next === 'unit') url.searchParams.delete('mode');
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

  // Compute Unit Mode
  const parsedUnitVal = parseFlexibleNumber(unitValueRaw);
  const unitRes =
    !parsedUnitVal.empty && !parsedUnitVal.error && parsedUnitVal.value !== null
      ? convertBdLandArea(parsedUnitVal.value, fromUnit, kathaStd)
      : null;

  // Compute 4-side Plot Mode
  const pN = parseFlexibleNumber(northRaw);
  const pS = parseFlexibleNumber(southRaw);
  const pE = parseFlexibleNumber(eastRaw);
  const pW = parseFlexibleNumber(westRaw);
  const plotValid =
    !pN.error && !pS.error && !pE.error && !pW.error &&
    pN.value !== null && pS.value !== null && pE.value !== null && pW.value !== null;
  const plotRes = plotValid
    ? calculatePlotLandArea(pN.value!, pS.value!, pE.value!, pW.value!, kathaStd)
    : null;

  // Compute Khatian Share Mode
  const pTotalDec = parseFlexibleNumber(totalPlotDecimalRaw);
  const pAna = parseFlexibleNumber(anaRaw || '0');
  const pGonda = parseFlexibleNumber(gondaRaw || '0');
  const pKora = parseFlexibleNumber(koraRaw || '0');
  const pKranti = parseFlexibleNumber(krantiRaw || '0');
  const pTil = parseFlexibleNumber(tilRaw || '0');
  const pOju = parseFlexibleNumber(ojutangshoRaw || '0');

  const khatianRes =
    !pTotalDec.error && pTotalDec.value !== null
      ? khatianInputType === 'anagonda'
        ? !pAna.error && !pGonda.error && !pKora.error && !pKranti.error && !pTil.error
          ? calculateKhatianShareFromAnaGonda(
              {
                ana: pAna.value ?? 0,
                gonda: pGonda.value ?? 0,
                kora: pKora.value ?? 0,
                kranti: pKranti.value ?? 0,
                til: pTil.value ?? 0,
              },
              pTotalDec.value,
              kathaStd
            )
          : null
        : !pOju.error && pOju.value !== null
        ? calculateKhatianShareFromOjutangsho(pOju.value, pTotalDec.value, kathaStd)
        : null
      : null;

  const activeAreaResult = mode === 'unit' ? unitRes : plotRes;

  const conversionRows = activeAreaResult
    ? [
        { id: 'decimal', bn: 'শতাংশ / শতক (Decimal)', en: 'Shotok / Decimal', val: activeAreaResult.decimal, highlight: true },
        { id: 'katha', bn: `কাঠা (${toBanglaDigits(kathaStd)} বর্গফুট মান)`, en: `Katha (${kathaStd} sq ft)`, val: activeAreaResult.katha, highlight: true },
        { id: 'sqft', bn: 'বর্গফুট (Sq Ft)', en: 'Square Feet', val: activeAreaResult.totalSqFt },
        { id: 'sqm', bn: 'বর্গমিটার (Sq Meter)', en: 'Square Meters', val: activeAreaResult.totalSqMeters },
        { id: 'bigha', bn: 'বিঘা (২০ কাঠা)', en: 'Bigha (20 Katha)', val: activeAreaResult.bigha },
        { id: 'acre', bn: 'একর (১০০ শতাংশ)', en: 'Acre (100 Decimal)', val: activeAreaResult.acre },
        { id: 'kani', bn: 'কানি (১২০ শতাংশ মান)', en: 'Kani (120 Decimal)', val: activeAreaResult.kani },
        { id: 'chotak', bn: 'ছটাক (১/১৬ কাঠা)', en: 'Chotak (1/16 Katha)', val: activeAreaResult.chotak },
      ]
    : [];

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      titleBn="জমির হিসাব ক্যালকুলেটর"
      titleEn="Bangladesh Land Area & Khatian Calculator"
      breadcrumbBn="জমির হিসাব"
      breadcrumbEn="Land Calculator"
      modes={LAND_MODES}
      activeMode={mode}
      onModeChange={handleModeSwitch}
      onNavigate={onNavigate}
      relatedLinks={RELATED_LINKS}
      sourceNoteBn="একক মানদণ্ড (DLRS / ভূমি মন্ত্রণালয়): ১ শতাংশ (শতক) = ৪৩৫.৬ বর্গফুট, ১ সরকারি/রাজউক কাঠা = ৭২০ বর্গফুট, ১ একর = ১০০ শতাংশ, ১৬ আনা = ১.০০০০ অংশ = ১০,০০০ অযুতাংশ (৭৬,৮০০ তিল)। আঞ্চলিক কাঠা বা কানি এলাকাভেদে ভিন্ন হতে পারে—উপরে প্রযোজ্য কাঠার মান নির্বাচন করুন।"
      sourceNoteEn="Standard units (DLRS Bangladesh): 1 Decimal (Shotok) = 435.6 sq ft, 1 Standard/RAJUK Katha = 720 sq ft, 1 Acre = 100 Decimal, 16 Ana = 1.0000 share = 10,000 Ojutangsho (76,800 Til)."
    >
      {/* Shared Katha Standard Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E3EAE8]">
        <label htmlFor="land-katha-std" className="text-base font-semibold text-[#182B29]">
          {lang === 'bn' ? 'কাঠার প্রযোজ্য মানদণ্ড' : 'Katha Standard'}
        </label>
        <select
          id="land-katha-std"
          value={kathaStd}
          onChange={(e) => setKathaStd(Number(e.target.value))}
          className="px-3.5 py-2 text-base bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[44px]"
        >
          <option value={720}>
            {lang === 'bn' ? '৭২০ বর্গফুট (সরকারি / রাজউক মান)' : '720 sq ft (Official Govt / RAJUK)'}
          </option>
          <option value={1620}>
            {lang === 'bn' ? '১,৬২০ বর্গফুট (আঞ্চলিক মাঝারি কাঠা)' : '1,620 sq ft (Regional Medium Katha)'}
          </option>
          <option value={3240}>
            {lang === 'bn' ? '৩,২৪০ বর্গফুট (আঞ্চলিক বড় কাঠা)' : '3,240 sq ft (Regional Large Katha)'}
          </option>
        </select>
      </div>

      {/* MODE 1: UNIT CONVERTER (auto-updates live) */}
      {mode === 'unit' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="land-val" className="block text-base font-semibold text-[#182B29] mb-1.5">
                {lang === 'bn' ? 'জমির পরিমাণ লিখুন' : 'Land Area Value'}
              </label>
              <input
                id="land-val"
                type="text"
                inputMode="decimal"
                value={unitValueRaw}
                onChange={(e) => setUnitValueRaw(e.target.value)}
                placeholder={lang === 'bn' ? 'যেমন ১০' : 'e.g. 10'}
                className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[46px]"
              />
            </div>
            <div>
              <label htmlFor="land-from-unit" className="block text-base font-semibold text-[#182B29] mb-1.5">
                {lang === 'bn' ? 'ইনপুট একক' : 'Input Unit'}
              </label>
              <select
                id="land-from-unit"
                value={fromUnit}
                onChange={(e) => setFromUnit(e.target.value as BdLandUnitId)}
                className="w-full px-3.5 py-2.5 text-base bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[46px]"
              >
                <option value="decimal">{lang === 'bn' ? 'শতাংশ / শতক (৪৩৫.৬ বর্গফুট)' : 'Shotok / Decimal (435.6 sq ft)'}</option>
                <option value="katha">{lang === 'bn' ? `কাঠা (${toBanglaDigits(kathaStd)} বর্গফুট)` : `Katha (${kathaStd} sq ft)`}</option>
                <option value="bigha">{lang === 'bn' ? 'বিঘা (২০ কাঠা)' : 'Bigha (20 Katha)'}</option>
                <option value="acre">{lang === 'bn' ? 'একর (১০০ শতাংশ)' : 'Acre (100 Decimal)'}</option>
                <option value="sqft">{lang === 'bn' ? 'বর্গফুট' : 'Square Feet'}</option>
                <option value="sqm">{lang === 'bn' ? 'বর্গমিটার' : 'Square Meters'}</option>
                <option value="kani">{lang === 'bn' ? 'কানি (১২০ শতাংশ)' : 'Kani (120 Decimal)'}</option>
                <option value="chotak">{lang === 'bn' ? 'ছটাক (১/১৬ কাঠা)' : 'Chotak (1/16 Katha)'}</option>
              </select>
            </div>
          </div>

          {parsedUnitVal.error && (
            <div role="alert" className="flex items-center gap-2 p-3.5 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 text-[#9D3028] text-base">
              <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{lang === 'bn' ? 'সঠিক সংখ্যা লিখুন (বাংলা বা ইংরেজি অঙ্কে)।' : 'Enter a valid non-negative number.'}</span>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: 4-SIDED PLOT AREA */}
      {mode === 'plot' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            {[
              { id: 'p-north', bn: 'উত্তর বাহু (ফুট)', en: 'North Side (ft)', val: northRaw, set: setNorthRaw },
              { id: 'p-south', bn: 'দক্ষিণ বাহু (ফুট)', en: 'South Side (ft)', val: southRaw, set: setSouthRaw },
              { id: 'p-east', bn: 'পূর্ব বাহু (ফুট)', en: 'East Side (ft)', val: eastRaw, set: setEastRaw },
              { id: 'p-west', bn: 'পশ্চিম বাহু (ফুট)', en: 'West Side (ft)', val: westRaw, set: setWestRaw },
            ].map((side) => (
              <div key={side.id}>
                <label htmlFor={side.id} className="block text-base font-semibold text-[#182B29] mb-1.5">
                  {lang === 'bn' ? side.bn : side.en}
                </label>
                <input
                  id={side.id}
                  type="text"
                  inputMode="decimal"
                  value={side.val}
                  onChange={(e) => side.set(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[46px]"
                />
              </div>
            ))}
          </div>

          <div className="p-4 rounded-lg bg-[#F5F7F6] border border-[#E3EAE8] text-sm text-[#435652]">
            <strong className="text-[#182B29]">
              {lang === 'bn' ? 'সতর্কতা (আনুমানিক গড় পদ্ধতি বনাম জরিপ): ' : 'Note (4-side approximation vs surveyed area): '}
            </strong>
            {lang === 'bn'
              ? 'চার বাহুর গড় দৈর্ঘ্য × গড় প্রস্থ পদ্ধতিটি কেবল আয়তাকার বা প্রায়-আয়তাকার জমির ক্ষেত্রে প্রযোজ্য। জমির কোণ বাঁকা বা অনিয়মিত হলে এই হিসাব প্রকৃত ক্ষেত্রফলের চেয়ে কিছুটা বেশি দেখাতে পারে; সেক্ষেত্রে ত্রিভুজাকারে বিভক্ত করে (কর্ণ মেপে) সার্ভেয়ার বা আমিন দিয়ে জরিপ করা প্রয়োজন।'
              : 'The average-opposite-sides formula is exact only for rectangles and approximates near-rectangular plots. For skewed or irregular polygons, split into triangles with a diagonal measurement or use an official survey.'}
          </div>
        </div>
      )}

      {/* Shared output table for Mode 1 & Mode 2 */}
      {(mode === 'unit' || mode === 'plot') && conversionRows.length > 0 && (
        <div aria-live="polite" className="overflow-x-auto border border-[#E3EAE8] rounded-xl">
          <table className="w-full text-left border-collapse text-base">
            <thead className="bg-[#F5F7F6] border-b border-[#E3EAE8] text-sm text-[#435652]">
              <tr>
                <th className="py-3 px-4 font-semibold">{lang === 'bn' ? 'একক' : 'Unit'}</th>
                <th className="py-3 px-4 text-right font-semibold">{lang === 'bn' ? 'পরিমাণ' : 'Converted Area'}</th>
                <th className="py-3 px-3 text-right font-semibold w-24">{lang === 'bn' ? 'কপি' : 'Copy'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3EAE8]">
              {conversionRows.map((row) => {
                const displayVal = formatLocalizedNumber(row.val, lang, { maximumFractionDigits: 4 });
                return (
                  <tr
                    key={row.id}
                    className={row.highlight ? 'bg-[#EDF5F3]' : 'bg-[#FFFFFF]'}
                  >
                    <th scope="row" className="py-3 px-4 font-medium text-[#182B29]">
                      {lang === 'bn' ? row.bn : row.en}
                    </th>
                    <td className="py-3 px-4 text-right font-bold tabular-nums text-[#182B29]">
                      {displayVal}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleCopy(row.id, displayVal)}
                        aria-label={`${lang === 'bn' ? 'কপি করুন' : 'Copy'} ${lang === 'bn' ? row.bn : row.en}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-sm font-medium text-[#075F53] hover:bg-[#FFFFFF] rounded-md"
                      >
                        {copiedId === row.id ? (
                          <Check className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Copy className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* MODE 3: KHATIAN FRACTIONAL SHARES (আনা–গন্ডা–কড়া–ক্রান্তি–তিল & অযুতাংশ) */}
      {mode === 'khatian' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setKhatianInputType('anagonda')}
              className={`px-4 py-2 text-sm sm:text-base font-semibold rounded-lg border min-h-[42px] ${
                khatianInputType === 'anagonda'
                  ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                  : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0]'
              }`}
            >
              {lang === 'bn' ? 'আনা–গন্ডা–কড়া–ক্রান্তি–তিল (সিএস/এসএ/আরএস)' : 'Ana–Gonda–Kora–Kranti–Til'}
            </button>
            <button
              type="button"
              onClick={() => setKhatianInputType('ojutangsho')}
              className={`px-4 py-2 text-sm sm:text-base font-semibold rounded-lg border min-h-[42px] ${
                khatianInputType === 'ojutangsho'
                  ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                  : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0]'
              }`}
            >
              {lang === 'bn' ? 'অযুতাংশ থেকে শতাংশ (বিএস/আধুনিক খতিয়ান)' : 'Ojutangsho (out of 10,000)'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="khatian-total-dec" className="block text-base font-semibold text-[#182B29] mb-1.5">
                {lang === 'bn' ? 'দাগে বা খতিয়ানে মোট জমি (শতাংশ)' : 'Total Plot / Khatian Area (Decimal)'}
              </label>
              <input
                id="khatian-total-dec"
                type="text"
                inputMode="decimal"
                value={totalPlotDecimalRaw}
                onChange={(e) => setTotalPlotDecimalRaw(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[46px]"
              />
            </div>

            {khatianInputType === 'ojutangsho' && (
              <div>
                <label htmlFor="khatian-oju" className="block text-base font-semibold text-[#182B29] mb-1.5">
                  {lang === 'bn' ? 'খতিয়ানের অংশ (অযুতাংশ — সর্বোচ্চ ১০,০০০)' : 'Share in Ojutangsho (max 10,000)'}
                </label>
                <input
                  id="khatian-oju"
                  type="text"
                  inputMode="decimal"
                  value={ojutangshoRaw}
                  onChange={(e) => setOjutangshoRaw(e.target.value)}
                  placeholder="যেমন ২৫০০ (= ০.২৫০০)"
                  className="w-full px-3.5 py-2.5 text-base tabular-nums bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[46px]"
                />
              </div>
            )}
          </div>

          {khatianInputType === 'anagonda' && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { id: 'k-ana', bn: 'আনা (০–১৬)', en: 'Ana (0–16)', val: anaRaw, set: setAnaRaw },
                { id: 'k-gonda', bn: 'গন্ডা (০–১৯)', en: 'Gonda (0–19)', val: gondaRaw, set: setGondaRaw },
                { id: 'k-kora', bn: 'কড়া (০–৩)', en: 'Kora (0–3)', val: koraRaw, set: setKoraRaw },
                { id: 'k-kranti', bn: 'ক্রান্তি (০–২)', en: 'Kranti (0–2)', val: krantiRaw, set: setKrantiRaw },
                { id: 'k-til', bn: 'তিল (০–১৯)', en: 'Til (0–19)', val: tilRaw, set: setTilRaw },
              ].map((f) => (
                <div key={f.id}>
                  <label htmlFor={f.id} className="block text-sm font-semibold text-[#182B29] mb-1">
                    {lang === 'bn' ? f.bn : f.en}
                  </label>
                  <input
                    id={f.id}
                    type="text"
                    inputMode="numeric"
                    value={f.val}
                    onChange={(e) => f.set(e.target.value)}
                    className="w-full px-3 py-2.5 text-base tabular-nums bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[44px]"
                  />
                </div>
              ))}
            </div>
          )}

          {khatianRes && khatianRes.valid && (
            <div aria-live="polite" className="space-y-4">
              {khatianRes.exceedsFullShare && (
                <div role="alert" className="flex items-start gap-2.5 p-4 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 text-[#9D3028] text-base font-medium">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    {lang === 'bn'
                      ? 'প্রদত্ত হিস্যা পূর্ণ অংশের (১৬ আনা বা ১০,০০০ অযুতাংশ) চেয়ে বেশি। খতিয়ানের সংখ্যা যাচাই করুন।'
                      : 'Entered share exceeds a full share (16 Ana or 10,000 Ojutangsho). Please check the Khatian record.'}
                  </span>
                </div>
              )}

              <div className="p-5 rounded-xl bg-[#EDF5F3] border border-[#075F53]/35">
                <div className="text-sm font-medium text-[#435652]">
                  {lang === 'bn' ? 'প্রাপ্য জমির পরিমাণ' : 'Allocated Land Area'}
                </div>
                <div className="text-2xl sm:text-3xl font-bold tabular-nums text-[#182B29] mt-1">
                  {formatLocalizedNumber(khatianRes.allocatedDecimal, lang, { maximumFractionDigits: 4 })}{' '}
                  {lang === 'bn' ? 'শতাংশ' : 'Decimal'}
                </div>
                <div className="text-base text-[#435652] mt-1 tabular-nums">
                  {formatLocalizedNumber(khatianRes.allocatedKatha, lang, { maximumFractionDigits: 4 })}{' '}
                  {lang === 'bn' ? 'কাঠা' : 'Katha'} ·{' '}
                  {formatLocalizedNumber(khatianRes.allocatedSqFt, lang, { maximumFractionDigits: 2 })}{' '}
                  {lang === 'bn' ? 'বর্গফুট' : 'sq ft'}
                </div>
              </div>

              <div className="overflow-x-auto border border-[#E3EAE8] rounded-xl">
                <table className="w-full text-left border-collapse text-base">
                  <tbody className="divide-y divide-[#E3EAE8]">
                    <tr className="bg-[#FFFFFF]">
                      <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                        {lang === 'bn' ? 'শতকরা হিস্যা' : 'Percentage Share'}
                      </th>
                      <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#182B29]">
                        {formatLocalizedNumber(khatianRes.sharePercent, lang, { maximumFractionDigits: 4 })}%
                      </td>
                    </tr>
                    <tr className="bg-[#F5F7F6]">
                      <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                        {lang === 'bn' ? 'অযুতাংশ (১০,০০০ ভাগের)' : 'Ojutangsho (out of 10,000)'}
                      </th>
                      <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#182B29]">
                        {formatLocalizedNumber(khatianRes.ojutangsho, lang, { maximumFractionDigits: 2 })}{' '}
                        ({formatLocalizedNumber(khatianRes.shareFraction, lang, { minimumFractionDigits: 4, maximumFractionDigits: 4 })})
                      </td>
                    </tr>
                    <tr className="bg-[#FFFFFF]">
                      <th scope="row" className="py-3 px-4 font-medium text-[#435652]">
                        {lang === 'bn' ? 'সমতুল্য আনা–গন্ডা–কড়া–ক্রান্তি–তিল' : 'Equivalent Ana–Gonda–Kora–Kranti–Til'}
                      </th>
                      <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#182B29]">
                        {lang === 'bn'
                          ? `${toBanglaDigits(khatianRes.normalizedAnaGonda.ana)} আনা ${toBanglaDigits(khatianRes.normalizedAnaGonda.gonda)} গন্ডা ${toBanglaDigits(khatianRes.normalizedAnaGonda.kora)} কড়া ${toBanglaDigits(khatianRes.normalizedAnaGonda.kranti)} ক্রান্তি ${toBanglaDigits(khatianRes.normalizedAnaGonda.til)} তিল`
                          : `${khatianRes.normalizedAnaGonda.ana} Ana ${khatianRes.normalizedAnaGonda.gonda} Gonda ${khatianRes.normalizedAnaGonda.kora} Kora ${khatianRes.normalizedAnaGonda.kranti} Kranti ${khatianRes.normalizedAnaGonda.til} Til`}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p className="text-sm text-[#435652]">
                {lang === 'bn'
                  ? 'দ্রষ্টব্য: এই হিসাবটি খতিয়ানে পূর্বনির্ধারিত জানা হিস্যা (আনা–গন্ডা বা অযুতাংশ) থেকে জমির পরিমাণ বের করার জন্য। ওয়ারিশদের সম্পর্ক অনুযায়ী সম্পত্তি বণ্টনের জন্য উত্তরাধিকার (ফারায়েজ) ক্যালকুলেটর ব্যবহার করতে হয়।'
                  : 'Note: This converts known Khatian share fractions into land area. For estate division by family heirs, use an inheritance law calculator.'}
              </p>
            </div>
          )}
        </div>
      )}
    </CalculatorShell>
  );
}
