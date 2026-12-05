import React, { useState } from 'react';
import { useSiteLocale } from '../../../context/LocaleContext';
import { Copy, Check, AlertCircle } from 'lucide-react';
import { CalculatorShell, CalcRelatedLink } from './CalculatorShell';
import {
  calculateBrtaCarRenewal,
  calculateBrtaMotorcycleRegistration,
  calculateDeedRegistrationFee,
  calculateLandDevelopmentTax,
  CarCcSlab,
  DeedLocality,
  DeedType,
  getDefaultDeedRates,
  getDefaultLandTaxRate,
  LandTaxCategory,
  LandTaxZone,
} from '../../../utils/batch3CalculatorLogic';
import {
  copyTextSafely,
  formatLocalizedNumber,
  formatTaka,
  getLocalTodayIso,
  toBanglaDigits,
} from '../../../utils/numberFormat';

interface WorkspaceProps {
  onNavigate?: (path: string) => void;
}

const INPUT_CLASS =
  'w-full px-3 py-2.5 text-[16px] tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg text-[#182B29] focus:outline-2 focus:outline-[#12649A]';

// ============================================================================
// 1. DEED REGISTRATION FEE CALCULATOR (DESIGN.md REFERENCE SCREEN 2)
// ============================================================================
export function DeedRegistrationFeeWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [deedType, setDeedType] = useState<DeedType>('sale');
  const [locality, setLocality] = useState<DeedLocality>('city-corp');
  const [regDate, setRegDate] = useState<string>(getLocalTodayIso());
  const [deedValue, setDeedValue] = useState<string>('1500000');

  const defaults = getDefaultDeedRates(deedType, locality);
  const [customGainPct, setCustomGainPct] = useState<string>('');
  const [includeMisc, setIncludeMisc] = useState<boolean>(true);
  const [copied, setCopied] = useState(false);

  const bn = lang === 'bn';
  const effectiveGainPct =
    customGainPct.trim() !== '' && Number.isFinite(Number(customGainPct))
      ? Math.max(0, Number(customGainPct))
      : defaults.gainTaxPercent;

  const res = calculateDeedRegistrationFee({
    deedType,
    locality,
    deedValue: Number(deedValue) || 0,
    gainTaxPercent: effectiveGainPct,
    includeMiscStatutoryFees: includeMisc,
  });

  const handleCopy = async () => {
    if (!res.supported) return;
    const text = bn
      ? `দলিল রেজিস্ট্রি খরচ (${formatTaka(res.deedValue, 'bn')} মূল্যের দলিল): মোট আনুমানিক খরচ ${formatTaka(res.totalPayable, 'bn')} (${formatLocalizedNumber(res.effectivePercentOfValue, 'bn', 2)}%)`
      : `Deed Registration Estimate (${formatTaka(res.deedValue, 'en')}): Total ${formatTaka(res.totalPayable, 'en')} (${res.effectivePercentOfValue}%)`;
    await copyTextSafely(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const relatedLinks: CalcRelatedLink[] = [
    {
      path: '/calculators/land-tax-calculator/',
      labelBn: 'ভূমি উন্নয়ন কর (খাজনা) ক্যালকুলেটর',
      labelEn: 'Land Development Tax (Khajna)',
      noteBn: 'কৃষি, আবাসিক ও বাণিজ্যিক জমির খাজনা',
      noteEn: 'Annual land tax & arrear estimate',
    },
    {
      path: '/calculators/mutation-fee-calculator/',
      labelBn: 'ই-নামজারি ও খতিয়ান ফি',
      labelEn: 'e-Mutation & Khatian Fee',
      noteBn: 'সরকারি নামজারি ফি ৳১,১৭০ বিশ্লেষণ',
      noteEn: 'Official BDT 1,170 e-Mutation fee',
    },
    {
      path: '/calculators/land-calculator/',
      labelBn: 'জমি পরিমাপ ও খতিয়ান হিস্যা',
      labelEn: 'Land Measurement & Khatian Share',
      noteBn: 'শতক, কাঠা, বিঘা ও আনা–গন্ডা হিসাব',
      noteEn: 'Shotok, Katha, Bigha & Khatian',
    },
  ];

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="দলিল রেজিস্ট্রি খরচ"
      breadcrumbEn="Deed Registration Fee"
      titleBn="জমি রেজিস্ট্রিতে কত খরচ হবে?"
      titleEn="Land & Flat Deed Registration Fee Calculator"
      sourceNoteBn="তফসিল ও সূত্র: নিবন্ধন আইন ১৯০৮, স্ট্যাম্প আইন ১৮৯৯, স্থানীয় সরকার কর বিধিমালা এবং আয়কর আইন ২০২৩ (ধারা ১২৫ — মৌজাভিত্তিক উৎস কর)। রাজউক, সিডিএ, কেডিএ ও নির্দিষ্ট পৌরসভার মৌজাভেদে কাঠা/শতকপ্রতি ন্যূনতম উৎস কর আলাদা হতে পারে—সাব-রেজিস্ট্রি অফিসের সর্বশেষ তালিকা মিলিয়ে নিন।"
      sourceNoteEn="Reference schedule: Registration Act 1908, Stamp Act 1899, Local Government Tax Rules, and Income Tax Act 2023 (Section 125 source tax). Per-katha/decimal minimum gain tax in RAJUK/CDA/KDA mouzas varies—confirm at the Sub-Registry Office."
      relatedLinks={relatedLinks}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        {/* Step 1: Deed type & Locality FIRST per DESIGN.md Reference Screen 2 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label htmlFor="deed-type" className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'দলিলের ধরন' : 'Deed Type'}
            </label>
            <select
              id="deed-type"
              value={deedType}
              onChange={(e) => {
                setDeedType(e.target.value as DeedType);
                setCustomGainPct('');
              }}
              className={INPUT_CLASS}
            >
              <option value="sale">{bn ? 'সাফ-কবলা / বিক্রয় দলিল (জমি ও ফ্ল্যাট)' : 'Sale Deed (Saf-Kabala)'}</option>
              <option value="heba-family">{bn ? 'হেবা / দানপত্র (পরিবারের মধ্যে — স্বামী/স্ত্রী/সন্তান/পিতামাতা/ভাইবোন)' : 'Heba / Family Gift Deed'}</option>
              <option value="heba-other">{bn ? 'দানপত্র (পরিবারের বাইরে)' : 'Gift Deed (Non-Family)'}</option>
              <option value="partition">{bn ? 'বণ্টননামা (Partition Deed)' : 'Partition Deed'}</option>
              <option value="mortgage">{bn ? 'বন্ধকী দলিল (Bank Mortgage)' : 'Mortgage Deed'}</option>
            </select>
          </div>
          <div>
            <label htmlFor="deed-locality" className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'জমির অবস্থান / এলাকা' : 'Property Locality'}
            </label>
            <select
              id="deed-locality"
              value={locality}
              onChange={(e) => {
                setLocality(e.target.value as DeedLocality);
                setCustomGainPct('');
              }}
              className={INPUT_CLASS}
            >
              <option value="city-corp">{bn ? 'সিটি কর্পোরেশন এলাকা' : 'City Corporation Area'}</option>
              <option value="pourashava">{bn ? 'পৌরসভা / ক্যান্টনমেন্ট বোর্ড' : 'Municipality (Pourashava)'}</option>
              <option value="union-rural">{bn ? 'ইউনিয়ন পরিষদ / গ্রামীণ এলাকা' : 'Union Parishad / Rural'}</option>
              <option value="unsupported-special">
                {bn ? 'বিশেষ অর্থনৈতিক অঞ্চল / বিশেষ মৌজা' : 'Special Economic Zone / Special Mouza'}
              </option>
            </select>
          </div>
        </div>

        {/* Step 2: Date, Value, Editable Gain Tax */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label htmlFor="deed-value" className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'দলিলের মূল্য (টাকা)' : 'Deed Value (BDT)'}
            </label>
            <input
              id="deed-value"
              type="number"
              min="0"
              step="any"
              value={deedValue}
              onChange={(e) => setDeedValue(e.target.value)}
              placeholder={bn ? 'দলিলের মূল্য লিখুন' : 'Enter deed value'}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="deed-date" className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'রেজিস্ট্রির তারিখ' : 'Registration Date'}
            </label>
            <input
              id="deed-date"
              type="date"
              value={regDate}
              onChange={(e) => setRegDate(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          {deedType === 'sale' && locality !== 'unsupported-special' && (
            <div>
              <label htmlFor="gain-tax-pct" className="block text-[14px] font-medium text-[#182B29] mb-1">
                {bn ? `উৎস কর হার (% — ডিফল্ট ${toBanglaDigits(defaults.gainTaxPercent)}%)` : `Gain Tax % (Default ${defaults.gainTaxPercent}%)`}
              </label>
              <input
                id="gain-tax-pct"
                type="number"
                min="0"
                max="20"
                step="0.5"
                value={customGainPct}
                onChange={(e) => setCustomGainPct(e.target.value)}
                placeholder={String(defaults.gainTaxPercent)}
                className={INPUT_CLASS}
              />
            </div>
          )}
        </div>

        <label className="flex items-center gap-2 text-[14px] text-[#435652] cursor-pointer">
          <input
            type="checkbox"
            checked={includeMisc}
            onChange={(e) => setIncludeMisc(e.target.checked)}
            className="w-4 h-4 accent-[#075F53]"
          />
          <span>
            {bn
              ? 'ই-ফি, এন-ফি, হলফনামা ও আনুষঙ্গিক সরকারি ফি (~৳৯০০) যোগ করুন'
              : 'Include statutory E-fee, N-fee & affidavit (~BDT 900)'}
          </span>
        </label>

        {/* Result or Unsupported Locality Warning */}
        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          {!res.supported ? (
            <div className="p-5 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 flex gap-3">
              <AlertCircle className="w-5 h-5 text-[#9D3028] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-[15px] text-[#182B29] leading-relaxed">
                <div className="font-bold text-[#9D3028] mb-1">
                  {bn ? 'এই এলাকার জন্য নির্দিষ্ট মৌজা তফসিল প্রযোজ্য' : 'Special Schedule Applies to This Locality'}
                </div>
                {bn ? res.unsupportedMessageBn : res.unsupportedMessageEn}
              </div>
            </div>
          ) : (
            <>
              <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-[14px] text-[#435652]">
                    {bn ? 'মোট সম্ভাব্য সরকারি রেজিস্ট্রি খরচ' : 'Estimated Total Government Registration Cost'}
                  </div>
                  <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
                    {formatTaka(res.totalPayable, lang)}
                  </div>
                  <div className="text-[14px] text-[#075F53] font-medium mt-1 tabular-nums">
                    {bn
                      ? `দলিল মূল্যের প্রায় ${formatLocalizedNumber(res.effectivePercentOfValue, 'bn', 2)}%`
                      : `Approx. ${res.effectivePercentOfValue}% of deed value`}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-[14px] font-semibold text-[#075F53] bg-[#FFFFFF] border border-[#C7D3D0] hover:border-[#075F53] rounded-lg min-h-[42px]"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? (bn ? 'কপি হয়েছে' : 'Copied') : bn ? 'হিসাব কপি করুন' : 'Copy Breakdown'}</span>
                </button>
              </div>

              <div className="overflow-x-auto border border-[#E3EAE8] rounded-lg">
                <table className="w-full text-left border-collapse text-[14px] tabular-nums">
                  <thead className="bg-[#F5F7F6] border-b border-[#E3EAE8] text-[#435652]">
                    <tr>
                      <th className="py-2.5 px-4">{bn ? 'খাত' : 'Charge'}</th>
                      <th className="py-2.5 px-4">{bn ? 'ভিত্তি / হার' : 'Basis'}</th>
                      <th className="py-2.5 px-4 text-right">{bn ? 'পরিমাণ' : 'Amount'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3EAE8]">
                    {res.lines.map((line) => (
                      <tr key={line.id}>
                        <td className="py-2.5 px-4 font-medium text-[#182B29]">
                          {bn ? line.labelBn : line.labelEn}
                        </td>
                        <td className="py-2.5 px-4 text-[#435652]">
                          {bn ? line.basisBn : line.basisEn}
                        </td>
                        <td className="py-2.5 px-4 text-right font-semibold text-[#182B29]">
                          {formatTaka(line.amount, lang)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 2. LAND DEVELOPMENT TAX (খাজনা) CALCULATOR
// ============================================================================
export function LandTaxCalculatorWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [category, setCategory] = useState<LandTaxCategory>('residential');
  const [zone, setZone] = useState<LandTaxZone>('district-pourashava');
  const [areaShotok, setAreaShotok] = useState('10');
  const [arrearYears, setArrearYears] = useState('0');
  const [customRate, setCustomRate] = useState('');

  const bn = lang === 'bn';
  const defaultRate = getDefaultLandTaxRate(category, zone, Number(areaShotok) || 0);
  const res = calculateLandDevelopmentTax({
    category,
    zone,
    areaShotok: Number(areaShotok) || 0,
    arrearYears: Number(arrearYears) || 0,
    customRatePerShotok:
      customRate.trim() !== '' && Number.isFinite(Number(customRate))
        ? Number(customRate)
        : undefined,
  });

  const relatedLinks: CalcRelatedLink[] = [
    {
      path: '/calculators/deed-registration-fee-calculator/',
      labelBn: 'দলিল রেজিস্ট্রি খরচ',
      labelEn: 'Deed Registration Fee',
      noteBn: 'জমি ও ফ্ল্যাট নিবন্ধন ফি বিশ্লেষণ',
      noteEn: 'Sale, Heba & Partition fee ledger',
    },
    {
      path: '/calculators/mutation-fee-calculator/',
      labelBn: 'ই-নামজারি ও খতিয়ান ফি',
      labelEn: 'e-Mutation Fee Calculator',
      noteBn: 'নামজারি খরচ ও সরকারি চালান',
      noteEn: 'Official e-Mutation charges',
    },
    {
      path: '/calculators/land-calculator/',
      labelBn: 'জমি পরিমাপ ক্যালকুলেটর',
      labelEn: 'Land Measurement Calculator',
      noteBn: 'শতক, কাঠা, বিঘা ও একর রূপান্তর',
      noteEn: 'Convert Shotok, Katha & Bigha',
    },
  ];

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="ভূমি উন্নয়ন কর (খাজনা)"
      breadcrumbEn="Land Development Tax"
      titleBn="ভূমি উন্নয়ন কর (জমির খাজনা) ক্যালকুলেটর"
      titleEn="Land Development Tax (Khajna) Calculator — Bangladesh"
      sourceNoteBn="সূত্র: ভূমি উন্নয়ন কর আইন ২০২৩ ও ভূমি মন্ত্রণালয়ের প্রজ্ঞাপন। ২৫ বিঘা (৮২৫ শতক) পর্যন্ত কৃষি জমি বার্ষিক ভূমি উন্নয়ন কর থেকে মওকুফ (শুধু দাখিলা ফি ৳১০ প্রযোজ্য)। প্রকৃত বকেয়া ও অনলাইন দাখিলা পরিশোধের জন্য সরকারি পোর্টাল ldtax.gov.bd যাচাই করুন।"
      sourceNoteEn="Reference: Land Development Tax Act 2023 (Ministry of Land, Bangladesh). Agricultural land up to 25 Bigha (825 shotok) is exempt from annual LD tax (only BDT 10 Dakhila fee applies). Verify exact holding dues at ldtax.gov.bd."
      relatedLinks={relatedLinks}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'জমির শ্রেণি / ব্যবহার' : 'Land Category / Use'}
            </label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value as LandTaxCategory);
                setCustomRate('');
              }}
              className={INPUT_CLASS}
            >
              <option value="agriculture">{bn ? 'কৃষি জমি (২৫ বিঘা পর্যন্ত করমুক্ত)' : 'Agricultural (≤25 Bigha Exempt)'}</option>
              <option value="residential">{bn ? 'আবাসিক / বসতভিটা (অকৃষি)' : 'Residential (Non-Agricultural)'}</option>
              <option value="commercial">{bn ? 'বাণিজ্যিক জমি' : 'Commercial Land'}</option>
              <option value="industrial">{bn ? 'শিল্প জমি' : 'Industrial Land'}</option>
            </select>
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'এলাকার ধরন' : 'Location Tier'}
            </label>
            <select
              value={zone}
              onChange={(e) => {
                setZone(e.target.value as LandTaxZone);
                setCustomRate('');
              }}
              className={INPUT_CLASS}
            >
              <option value="dhaka-ctg-ngj-gazipur">{bn ? 'ঢাকা, চট্টগ্রাম, নারায়ণগঞ্জ ও গাজীপুর সিটি' : 'Dhaka, Chattogram, Narayanganj, Gazipur City'}</option>
              <option value="other-city-corp">{bn ? 'অন্যান্য সিটি কর্পোরেশন' : 'Other City Corporations'}</option>
              <option value="district-pourashava">{bn ? 'জেলা সদর পৌরসভা' : 'District Pourashava'}</option>
              <option value="upazila-rural">{bn ? 'উপজেলা / ইউনিয়ন / গ্রামীণ' : 'Upazila / Union / Rural'}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'জমির পরিমাণ (শতক / ডেসিমাল)' : 'Land Area (Shotok / Decimal)'}
            </label>
            <input type="number" min="0" step="any" value={areaShotok} onChange={(e) => setAreaShotok(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'বকেয়া বছর সংখ্যা (যদি থাকে)' : 'Arrear Years (Optional)'}
            </label>
            <input type="number" min="0" max="50" step="1" value={arrearYears} onChange={(e) => setArrearYears(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? `প্রতি শতক হার (টাকা — ডিফল্ট ৳${toBanglaDigits(defaultRate)})` : `Rate per Shotok (Default ${defaultRate})`}
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={customRate}
              onChange={(e) => setCustomRate(e.target.value)}
              placeholder={String(defaultRate)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35">
            <div className="text-[14px] text-[#435652]">
              {res.exemptUnder25Bigha
                ? bn
                  ? '২৫ বিঘার নিচে কৃষি জমি — করমুক্ত (শুধু দাখিলা ফি)'
                  : 'Agricultural Land ≤25 Bigha — Exempt (Dakhila Fee Only)'
                : bn
                ? 'মোট আনুমানিক প্রদেয় ভূমি উন্নয়ন কর'
                : 'Total Estimated Land Development Tax'}
            </div>
            <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
              {formatTaka(res.totalEstimatedDue, lang)}
            </div>
            <div className="text-[14px] text-[#075F53] mt-1 tabular-nums">
              {bn
                ? `জমি: ${formatLocalizedNumber(res.areaShotok, 'bn', 2)} শতক (প্রায় ${formatLocalizedNumber(res.areaBigha, 'bn', 2)} বিঘা)`
                : `Area: ${res.areaShotok} shotok (~${res.areaBigha} Bigha)`}
            </div>
          </div>

          <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8] text-[15px] tabular-nums">
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'প্রতি শতক প্রযোজ্য হার' : 'Rate per Shotok'}</span>
              <span className="font-semibold text-[#182B29]">{formatTaka(res.ratePerShotok, lang)}</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'চলতি বছরের খাজনা' : 'Current Year Tax'}</span>
              <span className="font-semibold text-[#182B29]">{formatTaka(res.annualTax, lang)}</span>
            </div>
            {res.arrearPrincipal > 0 && (
              <>
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-[#435652]">{bn ? 'বকেয়া মূল কর' : 'Arrear Principal'}</span>
                  <span className="font-semibold text-[#182B29]">{formatTaka(res.arrearPrincipal, lang)}</span>
                </div>
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-[#435652]">{bn ? 'আনুমানিক বকেয়া সুদ (৬.২৫% সরল)' : 'Est. Arrear Interest (6.25%)'}</span>
                  <span className="font-semibold text-[#9D3028]">{formatTaka(res.estimatedArrearInterest, lang)}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 3. BRTA VEHICLE REGISTRATION & TAX TOKEN RENEWAL CALCULATOR
// ============================================================================
export function BrtaVehicleFeeWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [mode, setMode] = useState<'motorcycle' | 'car'>(() => {
    if (typeof window === 'undefined') return 'motorcycle';
    return new URLSearchParams(window.location.search).get('mode') === 'car' ? 'car' : 'motorcycle';
  });

  // Bike state
  const [bikeCc, setBikeCc] = useState<'upto-100' | '101-165' | 'above-165'>('101-165');
  const [bikeTokenTerm, setBikeTokenTerm] = useState<'2-year' | '10-year'>('10-year');

  // Car state
  const [carCc, setCarCc] = useState<CarCcSlab>('upto-1500');
  const [includeFitness, setIncludeFitness] = useState(true);
  const [lateMonths, setLateMonths] = useState('0');
  const [secondCar, setSecondCar] = useState(false);

  const bn = lang === 'bn';
  const res =
    mode === 'motorcycle'
      ? calculateBrtaMotorcycleRegistration({ engineCc: bikeCc, taxTokenTerm: bikeTokenTerm })
      : calculateBrtaCarRenewal({
          ccSlab: carCc,
          includeFitness,
          lateMonths: Number(lateMonths) || 0,
          hasSecondCarSurcharge: secondCar,
        });

  const relatedLinks: CalcRelatedLink[] = [
    {
      path: '/calculators/brta-driving-licence-fee/',
      labelBn: 'বিআরটিএ ড্রাইভিং লাইসেন্স ও RJSC ফি',
      labelEn: 'BRTA Driving Licence & RJSC Fee',
      noteBn: 'লার্নার, স্মার্টকার্ড ও নবায়ন ফি',
      noteEn: 'Learner, smart card & renewal',
    },
    {
      path: '/calculators/income-tax-calculator/',
      labelBn: 'ব্যক্তি শ্রেণির আয়কর ক্যালকুলেটর',
      labelEn: 'Personal Income Tax Calculator',
      noteBn: 'গাড়ির AIT ও বার্ষিক আয়কর সমন্বয়',
      noteEn: 'Reconcile car AIT with annual tax',
    },
    {
      path: '/calculators/loan-calculator/',
      labelBn: 'গাড়ি ও ব্যাংক লোন কিস্তি',
      labelEn: 'Auto & Bank Loan EMI',
      noteBn: 'মাসিক কিস্তি ও সুদের হিসাব',
      noteEn: 'Monthly EMI breakdown',
    },
  ];

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="বিআরটিএ যানবাহন ও ট্যাক্স টোকেন"
      breadcrumbEn="BRTA Vehicle & Tax Token"
      titleBn="বিআরটিএ মোটরযান রেজিস্ট্রেশন ও ট্যাক্স টোকেন ফি ক্যালকুলেটর"
      titleEn="BRTA Vehicle Registration & Tax Token Renewal Fee Calculator"
      modes={[
        { id: 'motorcycle', labelBn: 'মোটরসাইকেল রেজিস্ট্রেশন', labelEn: 'Motorcycle Registration' },
        { id: 'car', labelBn: 'প্রাইভেট কার ট্যাক্স টোকেন ও ফিটনেস', labelEn: 'Private Car Tax Token & Fitness' },
      ]}
      activeMode={mode}
      onModeChange={(id) => setMode(id as 'motorcycle' | 'car')}
      sourceNoteBn="সূত্র: বিআরটিএ (BRTA / bsp.brta.gov.bd) ফি তফসিল, ১৫% ভ্যাট এবং অর্থ আইনের অধীনে প্রাইভেট কারের অগ্রিম আয়কর (AIT) স্ল্যাব। পেমেন্টের আগে বিআরটিএ সার্ভিস পোর্টালে (BSP) আপনার গাড়ির চ্যাসিস/নম্বর দিয়ে নির্ধারিত ফি নিশ্চিত করুন।"
      sourceNoteEn="Reference: BRTA fee schedule (bsp.brta.gov.bd), 15% statutory VAT, and Finance Act Advance Income Tax (AIT) slabs for private cars. Confirm exact payable challan on BSP before payment."
      relatedLinks={relatedLinks}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        {mode === 'motorcycle' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                {bn ? 'মোটরসাইকেলের ইঞ্জিন ক্ষমতা (CC)' : 'Motorcycle Engine Capacity (CC)'}
              </label>
              <select
                value={bikeCc}
                onChange={(e) => setBikeCc(e.target.value as 'upto-100' | '101-165' | 'above-165')}
                className={INPUT_CLASS}
              >
                <option value="upto-100">{bn ? '১০০ সিসি পর্যন্ত (≤ 100cc)' : 'Up to 100 cc'}</option>
                <option value="101-165">{bn ? '১০১ – ১৬৫ সিসি (101–165cc)' : '101 – 165 cc'}</option>
                <option value="above-165">{bn ? '১৬৫ সিসির বেশি (> 165cc)' : 'Above 165 cc'}</option>
              </select>
            </div>
            <div>
              <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                {bn ? 'ট্যাক্স টোকেনের মেয়াদ' : 'Tax Token Term'}
              </label>
              <select
                value={bikeTokenTerm}
                onChange={(e) => setBikeTokenTerm(e.target.value as '2-year' | '10-year')}
                className={INPUT_CLASS}
              >
                <option value="10-year">{bn ? '১০ বছর (এককালীন পূর্ণ মেয়াদ)' : '10 Years (Full Term)'}</option>
                <option value="2-year">{bn ? '২ বছর মেয়াদি' : '2 Years'}</option>
              </select>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div>
                <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                  {bn ? 'গাড়ির ইঞ্জিন ক্ষমতা (CC স্ল্যাব)' : 'Car Engine Capacity (CC)'}
                </label>
                <select
                  value={carCc}
                  onChange={(e) => setCarCc(e.target.value as CarCcSlab)}
                  className={INPUT_CLASS}
                >
                  <option value="upto-1500">{bn ? '১,৫০০ সিসি পর্যন্ত (AIT ৳২৫,০০০)' : 'Up to 1,500 cc (AIT 25,000)'}</option>
                  <option value="1501-2000">{bn ? '১,৫০১ – ২,০০০ সিসি (AIT ৳৫০,০০০)' : '1,501 – 2,000 cc (AIT 50,000)'}</option>
                  <option value="2001-2500">{bn ? '২,০০১ – ২,৫০০ সিসি (AIT ৳৭৫,০০০)' : '2,001 – 2,500 cc (AIT 75,000)'}</option>
                  <option value="2501-3000">{bn ? '২,৫০১ – ৩,০০০ সিসি (AIT ৳১,২৫,০০০)' : '2,501 – 3,000 cc (AIT 125,000)'}</option>
                  <option value="above-3000">{bn ? '৩,০০০ সিসির বেশি (AIT ৳২,০০,০০০)' : 'Above 3,000 cc (AIT 200,000)'}</option>
                </select>
              </div>
              <div>
                <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                  {bn ? 'মেয়াদোত্তীর্ণ বিলম্ব (মাস — সময়মতো হলে ০)' : 'Overdue Delay (Months — 0 if on time)'}
                </label>
                <input
                  type="number"
                  min="0"
                  max="60"
                  value={lateMonths}
                  onChange={(e) => setLateMonths(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-5 text-[14px] text-[#435652]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeFitness}
                  onChange={(e) => setIncludeFitness(e.target.checked)}
                  className="w-4 h-4 accent-[#075F53]"
                />
                <span>{bn ? 'ফিটনেস নবায়ন ফি যোগ করুন' : 'Include Fitness Renewal Fee'}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={secondCar}
                  onChange={(e) => setSecondCar(e.target.checked)}
                  className="w-4 h-4 accent-[#075F53]"
                />
                <span>{bn ? 'একই নামে একাধিক গাড়ি (৫০% অতিরিক্ত AIT)' : 'Multiple Cars Under Same Owner (+50% AIT)'}</span>
              </label>
            </div>
          </div>
        )}

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35">
            <div className="text-[14px] text-[#435652]">
              {bn ? 'ভ্যাট ও প্রযোজ্য AIT সহ মোট আনুমানিক বিআরটিএ ফি' : 'Estimated Total BRTA Fee (Incl. VAT & AIT)'}
            </div>
            <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
              {formatTaka(res.grandTotal, lang)}
            </div>
          </div>

          <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8] text-[15px] tabular-nums">
            {res.lines.map((line) => (
              <div key={line.id} className="px-4 py-3 flex justify-between">
                <span className="text-[#435652]">{bn ? line.labelBn : line.labelEn}</span>
                <span className="font-semibold text-[#182B29]">{formatTaka(line.amount, lang)}</span>
              </div>
            ))}
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'ভ্যাট (১৫%)' : 'VAT (15%)'}</span>
              <span className="font-semibold text-[#182B29]">{formatTaka(res.vat15Percent, lang)}</span>
            </div>
            {res.aitAmount > 0 && (
              <div className="px-4 py-3 flex justify-between">
                <span className="text-[#435652]">{bn ? 'অগ্রিম আয়কর (AIT)' : 'Advance Income Tax (AIT)'}</span>
                <span className="font-semibold text-[#075F53]">{formatTaka(res.aitAmount, lang)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}
