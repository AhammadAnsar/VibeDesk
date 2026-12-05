import React, { useState } from 'react';
import { useSiteLocale } from '../../../context/LocaleContext';
import { Plus, Trash2 } from 'lucide-react';
import { CalculatorShell, CalcRelatedLink } from './CalculatorShell';
import {
  calculateBirthDateZodiac,
  calculateCattleLiveWeight,
  calculateCricketNrr,
  calculateSolarSizing,
  CricketMatchInput,
  searchBearings,
  ZodiacMethod,
} from '../../../utils/batch5CalculatorLogic';
import {
  formatLocalizedNumber,
  toBanglaDigits,
} from '../../../utils/numberFormat';

interface WorkspaceProps {
  onNavigate?: (path: string) => void;
}

const INPUT_CLASS =
  'w-full px-3 py-2.5 text-[16px] tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg text-[#182B29] focus:outline-2 focus:outline-[#12649A]';

// ============================================================================
// 1. ROOFTOP SOLAR SIZING CALCULATOR
// ============================================================================
export function SolarCalculatorWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [dailyKwh, setDailyKwh] = useState('6');
  const [sunHours, setSunHours] = useState('4.2');
  const [panelWatt, setPanelWatt] = useState('550');
  const [backupDays, setBackupDays] = useState('1');
  const [batteryVolt, setBatteryVolt] = useState<12 | 24 | 48>(24);
  const [dodPercent, setDodPercent] = useState('50');

  const bn = lang === 'bn';
  const res = calculateSolarSizing({
    dailyLoadWattHours: (Number(dailyKwh) || 0) * 1000,
    peakSunHoursPerDay: Number(sunHours) || 4.2,
    systemEfficiency: 0.78,
    panelWattage: Number(panelWatt) || 550,
    backupDays: Number(backupDays) || 0,
    batteryVoltage: batteryVolt,
    batteryDodPercent: Number(dodPercent) || 50,
  });

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="সোলার প্যানেল হিসাব"
      breadcrumbEn="Rooftop Solar Sizing"
      titleBn="রুফটপ সোলার প্যানেল, ব্যাটারি ও ইনভার্টার ক্যালকুলেটর"
      titleEn="Rooftop Solar Panel, Battery & Inverter Sizing Calculator"
      sourceNoteBn="অনুমানিত মানদণ্ড: বাংলাদেশে গড় পিক সান আওয়ার ~৪.২ ঘণ্টা/দিন, সিস্টেম দক্ষতা ৭৮% (ইনভার্টার ও তারের লস বাদে) এবং প্রতি কিলোওয়াট প্যানেলের জন্য ~১০০ বর্গফুট ছায়ামুক্ত ছাদ। প্রকৃত ছাদের ছায়া ও লোড অনুযায়ী প্রকৌশলীর মাধ্যমে চূড়ান্ত ডিজাইন করুন।"
      sourceNoteEn="Assumptions: Bangladesh average ~4.2 peak sun hours/day, 78% overall system efficiency, and ~100 sq ft shadow-free roof area per kW. Confirm shading and surge loads with a solar engineer."
      relatedLinks={[
        {
          path: '/calculators/electricity-bill-calculator/',
          labelBn: 'বিদ্যুৎ বিল ক্যালকুলেটর',
          labelEn: 'Electricity Bill Calculator',
          noteBn: 'মাসিক ইউনিট থেকে বিদ্যুৎ বিল হিসাব',
          noteEn: 'Estimate monthly BERC bill',
        },
      ]}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'দৈনিক বিদ্যুৎ ব্যবহার (ইউনিট / kWh)' : 'Daily Electricity Use (kWh / Units)'}
            </label>
            <input type="number" min="0" step="0.5" value={dailyKwh} onChange={(e) => setDailyKwh(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'পিক সান আওয়ার (ঘণ্টা/দিন)' : 'Peak Sun Hours / Day'}
            </label>
            <input type="number" min="2" max="7" step="0.1" value={sunHours} onChange={(e) => setSunHours(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'একটি প্যানেলের ক্ষমতা (ওয়াট)' : 'Single Panel Wattage (W)'}
            </label>
            <input type="number" min="100" step="10" value={panelWatt} onChange={(e) => setPanelWatt(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'ব্যাটারি ব্যাকআপ (দিন — গ্রিড-টাই হলে ০)' : 'Backup Autonomy (Days — 0 for Grid-Tie)'}
            </label>
            <input type="number" min="0" max="5" step="0.5" value={backupDays} onChange={(e) => setBackupDays(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'সিস্টেম ভোল্টেজ (V)' : 'Battery Bank Voltage'}
            </label>
            <select value={batteryVolt} onChange={(e) => setBatteryVolt(Number(e.target.value) as 12 | 24 | 48)} className={INPUT_CLASS}>
              <option value={12}>12V</option>
              <option value={24}>24V</option>
              <option value={48}>48V</option>
            </select>
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'ব্যাটারির ধরন (DoD %)' : 'Battery Type (DoD %)'}
            </label>
            <select value={dodPercent} onChange={(e) => setDodPercent(e.target.value)} className={INPUT_CLASS}>
              <option value="50">{bn ? 'টিউবুলার লেড-অ্যাসিড (৫০% DoD)' : 'Tubular Lead-Acid (50% DoD)'}</option>
              <option value="80">{bn ? 'লিথিয়াম LiFePO4 (৮০% DoD)' : 'Lithium LiFePO4 (80% DoD)'}</option>
            </select>
          </div>
        </div>

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35">
            <div className="text-[14px] text-[#435652]">{bn ? 'প্রয়োজনীয় সোলার প্যানেল সংখ্যা ও ক্ষমতা' : 'Recommended Solar Array'}</div>
            <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
              {formatLocalizedNumber(res.panelCount, lang)} {bn ? `টি প্যানেল (${toBanglaDigits(panelWatt)}W)` : `Panels (${panelWatt}W)`}
            </div>
            <div className="text-[14px] text-[#075F53] mt-1 tabular-nums">
              {bn
                ? `ন্যূনতম প্রয়োজন: ${formatLocalizedNumber(res.requiredArrayKw, 'bn', 2)} kW · আনুমানিক ছাদ প্রয়োজন ~${formatLocalizedNumber(res.estimatedRoofAreaSqFt, 'bn')} বর্গফুট`
                : `Required: ${res.requiredArrayKw} kW · Roof area ~${res.estimatedRoofAreaSqFt} sq ft`}
            </div>
          </div>

          <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8] text-[15px] tabular-nums">
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'প্রস্তাবিত ইনভার্টার সাইজ' : 'Recommended Inverter'}</span>
              <span className="font-semibold text-[#182B29]">{formatLocalizedNumber(res.recommendedInverterKva, lang, 1)} kVA</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? `প্রয়োজনীয় ব্যাটারি ব্যাংক (${toBanglaDigits(batteryVolt)}V)` : `Battery Bank (${batteryVolt}V)`}</span>
              <span className="font-semibold text-[#182B29]">
                {res.requiredBatteryAh > 0
                  ? `${formatLocalizedNumber(res.requiredBatteryAh, lang)} Ah`
                  : bn
                  ? 'ব্যাটারি প্রযোজ্য নয় (গ্রিড-টাই)'
                  : 'No battery (Grid-Tie)'}
              </span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'মাসিক আনুমানিক বিদ্যুৎ উৎপাদন' : 'Est. Monthly Generation'}</span>
              <span className="font-semibold text-[#075F53]">{formatLocalizedNumber(res.estimatedMonthlyUnitsKwh, lang)} {bn ? 'ইউনিট (kWh)' : 'kWh'}</span>
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 2. CATTLE LIVE WEIGHT CALCULATOR (SCHAEFFER'S FORMULA)
// ============================================================================
export function CattleWeightWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [girthIn, setGirthIn] = useState('64');
  const [lengthIn, setLengthIn] = useState('52');
  const [dressingPct, setDressingPct] = useState('55');

  const bn = lang === 'bn';
  const res = calculateCattleLiveWeight({
    heartGirthInches: Number(girthIn) || 0,
    bodyLengthInches: Number(lengthIn) || 0,
    dressingPercent: Number(dressingPct) || 55,
  });

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="গরুর ওজন পরিমাপ"
      breadcrumbEn="Cattle Live Weight"
      titleBn="ফিতা দিয়ে গরুর লাইভ ওজন ও মাংস পরিমাপ ক্যালকুলেটর"
      titleEn="Cattle Live Weight & Meat Yield Calculator (Schaeffer's Formula)"
      sourceNoteBn="সূত্র: শেফার-এর সূত্র (Schaeffer's Formula) — লাইভ ওজন (পাউন্ড) = (বুকের বেড় ইঞ্চি² × দৈর্ঘ্য ইঞ্চি) ÷ ৩০০, এরপর ২.২০৪৬২ দিয়ে ভাগ করে কেজি। এটি ফিতা দিয়ে আনুমানিক (Estimated) ওজন; ডিজিটাল স্কেলে মাপা প্রকৃত ওজনের সাথে ±৫–৭% পার্থক্য হতে পারে।"
      sourceNoteEn="Formula: Schaeffer's Formula — Live weight (lbs) = (Heart Girth² × Body Length) ÷ 300, converted to kg. Tape-based estimates may vary ±5–7% from a calibrated livestock scale."
      relatedLinks={[
        {
          path: '/converters/unit-converter/',
          labelBn: 'ওজন ও দৈর্ঘ্য রূপান্তরকারী',
          labelEn: 'Unit Converter',
          noteBn: 'কেজি, পাউন্ড, মণ ও ইঞ্চি রূপান্তর',
          noteEn: 'Convert kg, lbs, mon & inches',
        },
      ]}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'বুকের বেড় (ইঞ্চি — সামনের পায়ের ঠিক পেছনে)' : 'Heart Girth (Inches)'}
            </label>
            <input type="number" min="0" step="0.5" value={girthIn} onChange={(e) => setGirthIn(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'শরীরের দৈর্ঘ্য (ইঞ্চি — কাঁধ থেকে লেজের গোড়া)' : 'Body Length (Inches)'}
            </label>
            <input type="number" min="0" step="0.5" value={lengthIn} onChange={(e) => setLengthIn(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'আনুমানিক মাংস অনুপাত (% — সাধারণত ৫৫%)' : 'Dressing Yield (% — Avg 55%)'}
            </label>
            <input type="number" min="40" max="70" value={dressingPct} onChange={(e) => setDressingPct(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35">
              <div className="text-[14px] text-[#435652]">{bn ? 'আনুমানিক জীবিত ওজন (Live Weight)' : 'Estimated Live Weight'}</div>
              <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
                {formatLocalizedNumber(res.liveWeightKg, lang, 1)} {bn ? 'কেজি' : 'kg'}
              </div>
              <div className="text-[14px] text-[#075F53] mt-1 tabular-nums">
                {bn
                  ? `প্রায় ${formatLocalizedNumber(res.liveWeightMon, 'bn', 2)} মণ (${formatLocalizedNumber(res.liveWeightLbs, 'bn', 1)} পাউন্ড)`
                  : `~${res.liveWeightMon} Mon (${res.liveWeightLbs} lbs)`}
              </div>
            </div>

            <div className="p-5 rounded-lg bg-[#F5F7F6] border border-[#C7D3D0]">
              <div className="text-[14px] text-[#435652]">
                {bn ? `আনুমানিক মাংস (${toBanglaDigits(dressingPct)}% হারে)` : `Estimated Dressed Meat (${dressingPct}%)`}
              </div>
              <div className="text-[28px] sm:text-[32px] font-bold text-[#075F53] tabular-nums mt-0.5">
                {formatLocalizedNumber(res.estimatedMeatKg, lang, 1)} {bn ? 'কেজি' : 'kg'}
              </div>
              <div className="text-[14px] text-[#435652] mt-1 tabular-nums">
                {bn
                  ? `প্রায় ${formatLocalizedNumber(res.estimatedMeatMon, 'bn', 2)} মণ`
                  : `~${res.estimatedMeatMon} Mon`}
              </div>
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 3. ISO BALL BEARING SIZE FINDER
// ============================================================================
export function BearingFinderWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [code, setCode] = useState('');
  const [bore, setBore] = useState('');
  const [outer, setOuter] = useState('');
  const [width, setWidth] = useState('');

  const bn = lang === 'bn';
  const matches = searchBearings({
    code,
    boreMm: bore ? Number(bore) : null,
    outerMm: outer ? Number(outer) : null,
    widthMm: width ? Number(width) : null,
  });

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="বেয়ারিং সাইজ ফাইন্ডার"
      breadcrumbEn="Bearing Size Finder"
      titleBn="বেয়ারিং নম্বর ও মাপ (ISO 6000/6200/6300) ফাইন্ডার"
      titleEn="ISO Ball Bearing Size & Number Finder (mm)"
      sourceNoteBn="ISO ১৫ ডিপ-গ্রুভ বল বেয়ারিং মানদণ্ড (d = ভেতরের বোর ব্যাস, D = বাইরের ব্যাস, B = প্রস্থ — সব মাপ মিলিমিটারে)। কোড ০৪ বা তার বেশি হলে শেষ দুটি অঙ্ক × ৫ = ভেতরের ব্যাস (যেমন 6205 → ০৫ × ৫ = ২৫ মিমি)।"
      sourceNoteEn="ISO 15 deep-groove ball bearing dimensions (d = inner bore, D = outer diameter, B = width in mm). For bore codes 04+, bore diameter = code × 5 mm (e.g., 6205 → 25 mm)."
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'বেয়ারিং নম্বর (যেমন 6204)' : 'Bearing No. (e.g. 6204)'}
            </label>
            <input type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder="6204" className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'ভেতরের বোর d (মিমি)' : 'Inner Bore d (mm)'}
            </label>
            <input type="number" min="0" value={bore} onChange={(e) => setBore(e.target.value)} placeholder="20" className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'বাইরের ব্যাস D (মিমি)' : 'Outer Dia D (mm)'}
            </label>
            <input type="number" min="0" value={outer} onChange={(e) => setOuter(e.target.value)} placeholder="47" className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'প্রস্থ B (মিমি)' : 'Width B (mm)'}
            </label>
            <input type="number" min="0" value={width} onChange={(e) => setWidth(e.target.value)} placeholder="14" className={INPUT_CLASS} />
          </div>
        </div>

        <div className="overflow-x-auto border border-[#E3EAE8] rounded-lg">
          <table className="w-full text-left border-collapse text-[14px] tabular-nums">
            <thead className="bg-[#F5F7F6] border-b border-[#E3EAE8] text-[#435652]">
              <tr>
                <th className="py-2.5 px-4">{bn ? 'বেয়ারিং নম্বর' : 'Bearing Code'}</th>
                <th className="py-2.5 px-4">{bn ? 'সিরিজ' : 'Series'}</th>
                <th className="py-2.5 px-4 text-right">{bn ? 'ভেতরের ব্যাস (d)' : 'Bore d (mm)'}</th>
                <th className="py-2.5 px-4 text-right">{bn ? 'বাইরের ব্যাস (D)' : 'Outer D (mm)'}</th>
                <th className="py-2.5 px-4 text-right">{bn ? 'প্রস্থ (B)' : 'Width B (mm)'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3EAE8]">
              {matches.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-4 px-4 text-center text-[#435652]">
                    {bn ? 'এই মাপের সাথে মিলে যাওয়া কোনো মানক বেয়ারিং পাওয়া যায়নি।' : 'No matching standard bearing found.'}
                  </td>
                </tr>
              ) : (
                matches.map((b) => (
                  <tr key={b.code}>
                    <td className="py-2.5 px-4 font-bold text-[#075F53]">{b.code}</td>
                    <td className="py-2.5 px-4 text-[#435652]">{b.series}</td>
                    <td className="py-2.5 px-4 text-right font-semibold text-[#182B29]">{b.boreMm} mm</td>
                    <td className="py-2.5 px-4 text-right font-semibold text-[#182B29]">{b.outerMm} mm</td>
                    <td className="py-2.5 px-4 text-right font-semibold text-[#182B29]">{b.widthMm} mm</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 4. CRICKET NET RUN RATE (NRR) CALCULATOR
// ============================================================================
export function CricketNrrWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [quotaOvers, setQuotaOvers] = useState('20');
  const [matches, setMatches] = useState<CricketMatchInput[]>([
    {
      id: 'm-1',
      runsScored: 165,
      oversFacedRaw: '19.3',
      teamAllOut: false,
      runsConceded: 152,
      oversBowledRaw: '20',
      opponentAllOut: false,
      matchQuotaOvers: 20,
    },
  ]);

  const bn = lang === 'bn';
  const res = calculateCricketNrr(
    matches.map((m) => ({ ...m, matchQuotaOvers: Number(quotaOvers) || 20 }))
  );

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="ক্রিকেট নেট রান রেট (NRR)"
      breadcrumbEn="Cricket Net Run Rate"
      titleBn="ক্রিকেট নেট রান রেট (NRR) ক্যালকুলেটর"
      titleEn="Cricket Net Run Rate (NRR) Calculator"
      sourceNoteBn="ICC নিয়ম: ১৭.৩ ওভার মানে ১৭ ওভার ৩ বল (= ১০৫ বল = ১৭.৫ দশমিক ওভার)। দশমিকের পর কেবল ০ থেকে ৫ বল গ্রহণযোগ্য। কোনো দল অলআউট হলে পুরো নির্ধারিত ওভার কোটা (যেমন T20-তে ২০ ওভার বা ODI-তে ৫০ ওভার) হিসাব করা হয়।"
      sourceNoteEn="ICC Rule: 17.3 overs equals 17 overs 3 balls (105 balls = 17.5 decimal overs). Ball digits must be 0–5. An all-out team is credited with the full match quota overs."
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="max-w-xs">
          <label className="block text-[14px] font-medium text-[#182B29] mb-1">
            {bn ? 'ম্যাচের ফরম্যাট / ওভার কোটা' : 'Match Format / Over Quota'}
          </label>
          <select value={quotaOvers} onChange={(e) => setQuotaOvers(e.target.value)} className={INPUT_CLASS}>
            <option value="20">{bn ? 'টি-টোয়েন্টি (২০ ওভার)' : 'T20 (20 Overs)'}</option>
            <option value="50">{bn ? 'ওয়ানডে / ODI (৫০ ওভার)' : 'ODI (50 Overs)'}</option>
            <option value="10">{bn ? 'টি-১০ (১০ ওভার)' : 'T10 (10 Overs)'}</option>
          </select>
        </div>

        <div className="space-y-3">
          {matches.map((m, idx) => (
            <div key={m.id} className="p-4 rounded-lg bg-[#F5F7F6] border border-[#E3EAE8] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-semibold text-[#182B29]">
                  {bn ? `ম্যাচ #${toBanglaDigits(idx + 1)}` : `Match #${idx + 1}`}
                </span>
                {matches.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setMatches((prev) => prev.filter((x) => x.id !== m.id))}
                    aria-label="Remove match"
                    className="p-1.5 text-[#9D3028] hover:bg-[#FDF2F1] rounded-md"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="block text-[13px] font-medium text-[#182B29] mb-1">
                    {bn ? 'নিজের রান' : 'Runs Scored'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={m.runsScored}
                    onChange={(e) =>
                      setMatches((prev) =>
                        prev.map((x) => (x.id === m.id ? { ...x, runsScored: Number(e.target.value) } : x))
                      )
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#182B29] mb-1">
                    {bn ? 'খেলা ওভার (যেমন 17.3)' : 'Overs Faced (e.g. 17.3)'}
                  </label>
                  <input
                    type="text"
                    value={m.oversFacedRaw}
                    disabled={m.teamAllOut}
                    onChange={(e) =>
                      setMatches((prev) =>
                        prev.map((x) => (x.id === m.id ? { ...x, oversFacedRaw: e.target.value } : x))
                      )
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#182B29] mb-1">
                    {bn ? 'বিপক্ষের রান' : 'Runs Conceded'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={m.runsConceded}
                    onChange={(e) =>
                      setMatches((prev) =>
                        prev.map((x) => (x.id === m.id ? { ...x, runsConceded: Number(e.target.value) } : x))
                      )
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#182B29] mb-1">
                    {bn ? 'বোলিং ওভার (যেমন 20)' : 'Overs Bowled'}
                  </label>
                  <input
                    type="text"
                    value={m.oversBowledRaw}
                    disabled={m.opponentAllOut}
                    onChange={(e) =>
                      setMatches((prev) =>
                        prev.map((x) => (x.id === m.id ? { ...x, oversBowledRaw: e.target.value } : x))
                      )
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 text-[13px] text-[#435652]">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={m.teamAllOut}
                    onChange={(e) =>
                      setMatches((prev) =>
                        prev.map((x) => (x.id === m.id ? { ...x, teamAllOut: e.target.checked } : x))
                      )
                    }
                    className="w-4 h-4 accent-[#075F53]"
                  />
                  <span>{bn ? 'নিজের দল অলআউট (পূর্ণ কোটা ওভার ধরবে)' : 'Team All Out (Use Full Quota)'}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={m.opponentAllOut}
                    onChange={(e) =>
                      setMatches((prev) =>
                        prev.map((x) => (x.id === m.id ? { ...x, opponentAllOut: e.target.checked } : x))
                      )
                    }
                    className="w-4 h-4 accent-[#075F53]"
                  />
                  <span>{bn ? 'বিপক্ষ দল অলআউট (পূর্ণ কোটা ওভার ধরবে)' : 'Opponent All Out (Use Full Quota)'}</span>
                </label>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() =>
            setMatches((prev) => [
              ...prev,
              {
                id: `m-${Date.now()}`,
                runsScored: 150,
                oversFacedRaw: quotaOvers,
                teamAllOut: false,
                runsConceded: 150,
                oversBowledRaw: quotaOvers,
                opponentAllOut: false,
                matchQuotaOvers: Number(quotaOvers) || 20,
              },
            ])
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 text-[14px] font-semibold text-[#075F53] bg-[#FFFFFF] border border-[#075F53] hover:bg-[#EDF5F3] rounded-lg min-h-[42px]"
        >
          <Plus className="w-4 h-4" />
          <span>{bn ? 'আরেকটি ম্যাচ যোগ করুন' : 'Add Another Match'}</span>
        </button>

        <div aria-live="polite" className="pt-2 border-t border-[#E3EAE8]">
          {!res.valid ? (
            <div className="p-4 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 text-[15px] text-[#9D3028]">
              {bn ? res.errorBn : res.errorEn}
            </div>
          ) : (
            <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-[14px] text-[#435652]">{bn ? 'নেট রান রেট (NRR)' : 'Net Run Rate (NRR)'}</div>
                <div className="text-[30px] sm:text-[34px] font-bold text-[#182B29] tabular-nums mt-0.5">
                  {res.netRunRate >= 0 ? '+' : ''}
                  {formatLocalizedNumber(res.netRunRate, lang, { minimumFractionDigits: 3, maximumFractionDigits: 3 })}
                </div>
              </div>
              <div className="flex gap-6 text-[14px] tabular-nums">
                <div>
                  <div className="text-[#435652]">{bn ? 'রান রেট (For)' : 'Run Rate For'}</div>
                  <div className="font-bold text-[#075F53]">{formatLocalizedNumber(res.runRateFor, lang, 3)}</div>
                </div>
                <div>
                  <div className="text-[#435652]">{bn ? 'বিপক্ষের রেট (Against)' : 'Run Rate Against'}</div>
                  <div className="font-bold text-[#182B29]">{formatLocalizedNumber(res.runRateAgainst, lang, 3)}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 5. BIRTH-DATE ZODIAC SIGN FINDER (EXPLICIT METHOD)
// ============================================================================
export function ZodiacCalculatorWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [method, setMethod] = useState<ZodiacMethod>('western-tropical');
  const [month, setMonth] = useState('4');
  const [day, setDay] = useState('15');

  const bn = lang === 'bn';
  const res = calculateBirthDateZodiac(Number(month), Number(day), method);

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="রাশি নির্ণয়"
      breadcrumbEn="Zodiac Sign"
      titleBn="জন্মতারিখ থেকে সূর্যরাশি নির্ণয় ক্যালকুলেটর"
      titleEn="Birth-Date Sun Sign (Zodiac) Finder"
      modes={[
        { id: 'western-tropical', labelBn: 'পাশ্চাত্য ট্রপিক্যাল সূর্যরাশি', labelEn: 'Western Tropical Sun Sign' },
        { id: 'vedic-sidereal-sun', labelBn: 'বাংলা / বৈদিক নিরয়ণ সূর্যরাশি', labelEn: 'Vedic / Bengali Sidereal Sun' },
      ]}
      activeMode={method}
      onModeChange={(id) => setMethod(id as ZodiacMethod)}
      sourceNoteBn="পদ্ধতি উল্লেখ: এখানে কেবল ইংরেজি জন্মমাস ও তারিখ থেকে সূর্যরাশি (Sun Sign) দেখানো হয়। পাশ্চাত্য ট্রপিক্যাল ও বাংলা নিরয়ণ (লাহিড়ী অয়নাংশ) পদ্ধতির মধ্যে প্রায় ২৩–২৪ দিনের পার্থক্য থাকে। বৈদিক চন্দ্ররাশির (Moon Sign) জন্য জন্মের সঠিক সময় ও স্থানের অক্ষাংশ-দ্রাঘিমাংশ প্রয়োজন। এটি সাংস্কৃতিক ও সাধারণ জানার জন্য।"
      sourceNoteEn="Method note: Displays Sun Sign from calendar month & day only. Western Tropical and Vedic Sidereal (Lahiri) dates differ by ~23–24 days. Traditional Moon Sign (Chandra Rashi) requires exact birth time and location."
      relatedLinks={[
        {
          path: '/calculators/age-calculator/',
          labelBn: 'বয়স ক্যালকুলেটর',
          labelEn: 'Age Calculator',
          noteBn: 'জন্মতারিখ থেকে পূর্ণ বয়স ও চাকরির কাট-অফ',
          noteEn: 'Exact age & job cutoff checker',
        },
      ]}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-4 max-w-md">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'জন্মমাস' : 'Birth Month'}
            </label>
            <select value={month} onChange={(e) => setMonth(e.target.value)} className={INPUT_CLASS}>
              {[
                ['1', 'জানুয়ারি', 'January'],
                ['2', 'ফেব্রুয়ারি', 'February'],
                ['3', 'মার্চ', 'March'],
                ['4', 'এপ্রিল', 'April'],
                ['5', 'মে', 'May'],
                ['6', 'জুন', 'June'],
                ['7', 'জুলাই', 'July'],
                ['8', 'আগস্ট', 'August'],
                ['9', 'সেপ্টেম্বর', 'September'],
                ['10', 'অক্টোবর', 'October'],
                ['11', 'নভেম্বর', 'November'],
                ['12', 'ডিসেম্বর', 'December'],
              ].map(([val, b, e]) => (
                <option key={val} value={val}>
                  {bn ? b : e}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'জন্মদিন (১–৩১)' : 'Birth Day (1–31)'}
            </label>
            <input type="number" min="1" max="31" value={day} onChange={(e) => setDay(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        {res.valid && (
          <div aria-live="polite" className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35">
            <div className="text-[14px] text-[#435652]">
              {method === 'western-tropical'
                ? bn
                  ? 'পাশ্চাত্য ট্রপিক্যাল সূর্যরাশি'
                  : 'Western Tropical Sun Sign'
                : bn
                ? 'বাংলা / বৈদিক নিরয়ণ সূর্যরাশি'
                : 'Vedic Sidereal Sun Sign'}
            </div>
            <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] mt-0.5">
              {bn ? res.signBn : res.signEn}
            </div>
            <div className="text-[14px] text-[#075F53] mt-1">
              {bn
                ? `তারিখ পরিসর: ${res.dateRangeBn} · উপাদান: ${res.elementBn}`
                : `Date range: ${res.dateRangeEn} · Element: ${res.elementEn}`}
            </div>
          </div>
        )}
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 6. CALCULATOR BUYING, EXAM MODELS, OFF-SHORTCUT & INSTALL GUIDE
// ============================================================================
export function CalculatorGuideWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [section, setSection] = useState<'exam' | 'price' | 'turnoff' | 'install'>('exam');
  const bn = lang === 'bn';

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="ক্যালকুলেটর গাইড"
      breadcrumbEn="Calculator Guide"
      titleBn="ক্যালকুলেটর গাইড: পরীক্ষার অনুমোদিত মডেল, বাজারদর ও ব্যবহারবিধি"
      titleEn="Bangladesh Calculator Guide: Allowed Exam Models, Price & Usage"
      modes={[
        { id: 'exam', labelBn: 'পরীক্ষায় অনুমোদিত মডেল', labelEn: 'Exam Allowed Models' },
        { id: 'price', labelBn: 'বাংলাদেশে বাজারদর', labelEn: 'BD Market Price' },
        { id: 'turnoff', labelBn: 'অফ করার নিয়ম ও ইতিহাস', labelEn: 'Turn-Off & History' },
        { id: 'install', labelBn: 'মোবাইলে শর্টকাট / অফলাইন', labelEn: 'Mobile Shortcut' },
      ]}
      activeMode={section}
      onModeChange={(id) => setSection(id as 'exam' | 'price' | 'turnoff' | 'install')}
      sourceNoteBn="শিক্ষা বোর্ড (এসএসসি/এইচএসসি), বিসিএস (PSC) ও বিশ্ববিদ্যালয় ভর্তি পরীক্ষায় অনুমোদিত মডেলের তালিকা বছরভেদে হালনাগাদ হতে পারে—পরীক্ষার আগে সংশ্লিষ্ট বোর্ডের সর্বশেষ নির্দেশনা দেখে নিন।"
      sourceNoteEn="Permitted exam calculator lists are updated by Education Boards, BPSC, and university admission committees—always verify your admit card notice before the exam."
      relatedLinks={[
        {
          path: '/calculators/basic-calculator/?mode=scientific',
          labelBn: 'অনলাইন সায়েন্টিফিক ক্যালকুলেটর',
          labelEn: 'Online Scientific Calculator',
          noteBn: 'DEG/RAD, লগ, sin/cos/tan ও বাইনারি',
          noteEn: 'DEG/RAD trig, logs & binary',
        },
        {
          path: '/calculators/gpa-calculator/',
          labelBn: 'এসএসসি, এইচএসসি ও NU জিপিএ',
          labelEn: 'SSC, HSC & NU GPA Calculator',
          noteBn: 'বোর্ড ৫.০০ ও বিশ্ববিদ্যালয় ৪.০০ স্কেল',
          noteEn: '5.00 board & 4.00 university GPA',
        },
      ]}
      onNavigate={onNavigate}
    >
      {section === 'exam' && (
        <div className="space-y-4 text-[15px] text-[#182B29] leading-relaxed">
          <h2 className="text-[18px] font-bold">
            {bn ? 'এসএসসি, এইচএসসি ও ভর্তি পরীক্ষায় সাধারণত অনুমোদিত নন-প্রোগ্রামেবল মডেল' : 'Common Non-Programmable Models Allowed in BD Exams'}
          </h2>
          <p className="text-[#435652]">
            {bn
              ? 'বাংলাদেশের মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড এবং প্রকৌশল ভর্তি পরীক্ষায় কেবল নন-প্রোগ্রামেবল সায়েন্টিফিক ক্যালকুলেটর অনুমোদিত। প্রোগ্রামেবল, গ্রাফিং বা মেমোরি-স্টোরেজযুক্ত ক্যালকুলেটর নিষিদ্ধ।'
              : 'Bangladesh Education Boards and admission exams permit non-programmable scientific calculators only. Programmable or graphing calculators are prohibited.'}
          </p>
          <div className="overflow-x-auto border border-[#E3EAE8] rounded-lg">
            <table className="w-full text-left border-collapse text-[14px]">
              <thead className="bg-[#F5F7F6] border-b border-[#E3EAE8] text-[#435652]">
                <tr>
                  <th className="py-2.5 px-4">{bn ? 'মডেল' : 'Model'}</th>
                  <th className="py-2.5 px-4">{bn ? 'ধরন' : 'Type'}</th>
                  <th className="py-2.5 px-4">{bn ? 'পরীক্ষার উপযোগিতা' : 'Exam Suitability'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3EAE8]">
                <tr>
                  <td className="py-2.5 px-4 font-semibold">Casio fx-82MS / fx-100MS</td>
                  <td className="py-2.5 px-4">Non-programmable</td>
                  <td className="py-2.5 px-4 text-[#075F53]">{bn ? 'এসএসসি, এইচএসসি ও অধিকাংশ বোর্ড পরীক্ষায় ব্যাপকভাবে গ্রহণযোগ্য' : 'Widely accepted in SSC & HSC'}</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold">Casio fx-991MS / fx-991ES Plus</td>
                  <td className="py-2.5 px-4">Non-programmable</td>
                  <td className="py-2.5 px-4 text-[#075F53]">{bn ? 'এইচএসসি বিজ্ঞান ও বুয়েট/ইঞ্জিনিয়ারিং ভর্তি (বিজ্ঞপ্তি যাচাই সাপেক্ষে)' : 'HSC Science & Engineering admissions (verify circular)'}</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold">Casio fx-991EX / fx-991CW</td>
                  <td className="py-2.5 px-4">Non-programmable</td>
                  <td className="py-2.5 px-4 text-[#435652]">{bn ? 'আধুনিক মডেল—ভর্তি পরীক্ষার নোটিশে নির্দিষ্ট মডেল অনুমোদিত কি না দেখে নিন' : 'Modern ClassWiz — verify specific exam list'}</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold">{bn ? 'বিসিএস প্রিলিমিনারি (BCS)' : 'BCS Preliminary'}</td>
                  <td className="py-2.5 px-4">—</td>
                  <td className="py-2.5 px-4 text-[#9D3028]">{bn ? 'প্রিলিমিনারিতে কোনো ক্যালকুলেটর নেওয়া যায় না (লিখিত পরীক্ষায় কেবল সাধারণ ক্যালকুলেটর, বিজ্ঞপ্তি অনুযায়ী)' : 'No calculator in Preliminary; basic only in Written per BPSC notice'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === 'price' && (
        <div className="space-y-4 text-[15px] text-[#182B29] leading-relaxed">
          <h2 className="text-[18px] font-bold">
            {bn ? 'বাংলাদেশে ক্যালকুলেটরের আনুমানিক বাজারদর (রেফারেন্স পরিসর)' : 'Indicative Calculator Price Ranges in Bangladesh'}
          </h2>
          <p className="text-[#435652]">
            {bn
              ? 'আসল (Original) ও কপি পণ্যের দামের বড় পার্থক্য থাকে। আমদানি শুল্ক ও ডলার রেট অনুযায়ী দাম পরিবর্তিত হতে পারে—নীলক্ষেত, নিউমার্কেট বা অনুমোদিত ডিলার থেকে QR কোড যাচাই করে কিনুন।'
              : 'Prices vary significantly between authentic distributor stock and clones. Always verify authenticity QR codes on Casio ClassWiz models.'}
          </p>
          <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8] text-[15px] tabular-nums">
            <div className="px-4 py-3 flex justify-between">
              <span>{bn ? 'সাধারণ ডেস্কটপ ক্যালকুলেটর (Citizen CT-512 / Casio DJ-120D)' : 'Desktop Check & Correct (CT-512 / DJ-120D)'}</span>
              <span className="font-semibold text-[#075F53]">৳৩৫০ – ৳১,৪০০</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span>Casio fx-82MS / fx-100MS (Original)</span>
              <span className="font-semibold text-[#075F53]">৳১,১০০ – ৳১,৮০০</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span>Casio fx-991ES Plus (2nd Edition)</span>
              <span className="font-semibold text-[#075F53]">৳২,২০০ – ৳২,৮০০</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span>Casio fx-991CW (ClassWiz)</span>
              <span className="font-semibold text-[#075F53]">৳২,৬০০ – ৳৩,৪০০</span>
            </div>
          </div>
        </div>
      )}

      {section === 'turnoff' && (
        <div className="space-y-4 text-[15px] text-[#182B29] leading-relaxed">
          <h2 className="text-[18px] font-bold">
            {bn ? 'ক্যালকুলেটর বন্ধ করার নিয়ম (মডেল অনুযায়ী)' : 'How to Turn Off Common Calculators'}
          </h2>
          <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8]">
            <div className="p-4">
              <div className="font-bold text-[#075F53]">Casio Scientific (fx-82MS, 100MS, 991ES, 991EX, 991CW)</div>
              <p className="text-[#435652] mt-1">
                {bn ? 'প্রথমে SHIFT বাটন চেপে তারপর AC বাটন চাপুন — সাথে সাথে স্ক্রিন বন্ধ হয়ে যাবে।' : 'Press SHIFT then AC.'}
              </p>
            </div>
            <div className="p-4">
              <div className="font-bold text-[#075F53]">Citizen / সাধারণ ডেস্কটপ ক্যালকুলেটর (CT-512 ইত্যাদি)</div>
              <p className="text-[#435652] mt-1">
                {bn
                  ? 'পরপর চাপুন: ÷ তারপর × তারপর % তারপর CHECK তারপর CORRECT (দুইবার)। কিছু মডেলে ৫–১০ মিনিট ব্যবহার না করলে স্বয়ংক্রিয়ভাবে বন্ধ হয়।'
                  : 'Press in order: ÷ → × → % → CHECK → CORRECT (twice). Most models also auto-power-off after ~6 minutes.'}
              </p>
            </div>
            <div className="p-4">
              <div className="font-bold text-[#182B29]">{bn ? 'ক্যালকুলেটর কে আবিষ্কার করেন ও এর বাংলা অর্থ কী?' : 'Who Invented the Calculator?'}</div>
              <p className="text-[#435652] mt-1">
                {bn
                  ? 'ক্যালকুলেটর-এর বাংলা অর্থ “গণনাযন্ত্র”। ১৬৪২ সালে ফরাসি গণিতবিদ ব্লেইজ প্যাস্কেল (Blaise Pascal) প্রথম যান্ত্রিক গণনাযন্ত্র “প্যাস্কালিন” তৈরি করেন এবং আধুনিক ইলেকট্রনিক পকেট ক্যালকুলেটরের সূচনা হয় ১৯৬০–৭০-এর দশকে।'
                  : 'Blaise Pascal built the first mechanical calculator (Pascaline) in 1642; modern electronic pocket calculators emerged in the late 1960s and 1970s.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {section === 'install' && (
        <div className="space-y-4 text-[15px] text-[#182B29] leading-relaxed">
          <h2 className="text-[18px] font-bold">
            {bn ? 'অ্যাপ ডাউনলোড ছাড়াই মোবাইলে VibeDesk ক্যালকুলেটর ব্যবহার করুন' : 'Add VibeDesk Calculator to Your Home Screen'}
          </h2>
          <p className="text-[#435652]">
            {bn
              ? 'কোনো ভারী অ্যাপ বা অপ্রয়োজনীয় পারমিশন ছাড়াই আপনি আপনার অ্যান্ড্রয়েড বা আইফোনের হোম স্ক্রিনে VibeDesk ক্যালকুলেটর শর্টকাট যুক্ত করে নিতে পারেন:'
              : 'You can pin VibeDesk Calculators directly to your Android or iPhone home screen without installing a separate app:'}
          </p>
          <ol className="list-decimal pl-5 space-y-2 text-[#182B29]">
            <li>{bn ? 'Chrome (Android) বা Safari (iPhone) ব্রাউজারে vibedesk.si/calculators/ খুলুন।' : 'Open vibedesk.si/calculators/ in Chrome (Android) or Safari (iOS).'}</li>
            <li>{bn ? 'Chrome-এ উপরে ডানদিকে ৩-ডট মেনু থেকে “Add to Home screen” অথবা Safari-তে Share আইকন থেকে “Add to Home Screen” নির্বাচন করুন।' : 'Tap the browser menu → Add to Home Screen.'}</li>
            <li>{bn ? 'একবার লোড হয়ে গেলে আপনার সব ক্যালকুলেটর দ্রুত ব্রাউজার থেকেই সরাসরি গণনা করে—কোনো অ্যাকাউন্ট বা লগইন লাগে না।' : 'All calculations run directly in your browser with zero sign-up.'}</li>
          </ol>
        </div>
      )}
    </CalculatorShell>
  );
}
