import React, { useState } from 'react';
import { useSiteLocale } from '../../../context/LocaleContext';
import { AlertCircle, Copy, Check } from 'lucide-react';
import { CalculatorShell, CalcRelatedLink } from './CalculatorShell';
import {
  calculateHinduDayabhagaInheritance,
  calculateMuslimHanafiInheritance,
  formatFraction,
  InheritanceLawSystem,
} from '../../../utils/batch4CalculatorLogic';
import {
  copyTextSafely,
  formatLocalizedNumber,
  formatTaka,
  toBanglaDigits,
} from '../../../utils/numberFormat';

interface WorkspaceProps {
  onNavigate?: (path: string) => void;
}

const INPUT_CLASS =
  'w-full px-3 py-2.5 text-[16px] tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg text-[#182B29] focus:outline-2 focus:outline-[#12649A]';

/**
 * DESIGN.md Reference Screen 3: উত্তরাধিকার ক্যালকুলেটর
 * Enforces explicit legal system selection (never silently defaults to Muslim or Hindu law),
 * keeps family relationships & estate strictly local (never in URL/analytics),
 * reconciles exact fractions to 1/1, and distinguishes blocked zero shares from unsupported cases.
 */
export function InheritanceWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [lawSystem, setLawSystem] = useState<InheritanceLawSystem | 'unselected'>('unselected');
  const [deceasedGender, setDeceasedGender] = useState<'male' | 'female'>('male');
  const [estateAmount, setEstateAmount] = useState('2400000');
  const [landShotok, setLandShotok] = useState('33');
  const [funeralDebts, setFuneralDebts] = useState('0');
  const [wasiyat, setWasiyat] = useState('0');

  // Muslim Hanafi heirs
  const [husband, setHusband] = useState('0');
  const [wives, setWives] = useState('1');
  const [sons, setSons] = useState('1');
  const [daughters, setDaughters] = useState('1');
  const [father, setFather] = useState('0');
  const [mother, setMother] = useState('0');
  const [grandfather, setGrandfather] = useState('0');
  const [grandmother, setGrandmother] = useState('0');
  const [fullBrothers, setFullBrothers] = useState('0');
  const [fullSisters, setFullSisters] = useState('0');

  // Hindu Dayabhaga heirs
  const [widow, setWidow] = useState('1');
  const [unmarriedDaughters, setUnmarriedDaughters] = useState('0');
  const [marriedDaughters, setMarriedDaughters] = useState('0');

  const [copied, setCopied] = useState(false);

  const bn = lang === 'bn';

  const result =
    lawSystem === 'muslim-hanafi'
      ? calculateMuslimHanafiInheritance({
          deceasedGender,
          totalEstateAmount: Number(estateAmount) || 0,
          totalLandShotok: Number(landShotok) || 0,
          funeralAndDebts: Number(funeralDebts) || 0,
          wasiyatAmount: Number(wasiyat) || 0,
          husband: Number(husband) || 0,
          wives: Number(wives) || 0,
          sons: Number(sons) || 0,
          daughters: Number(daughters) || 0,
          father: Number(father) || 0,
          mother: Number(mother) || 0,
          paternalGrandfather: Number(grandfather) || 0,
          grandmother: Number(grandmother) || 0,
          fullBrothers: Number(fullBrothers) || 0,
          fullSisters: Number(fullSisters) || 0,
        })
      : lawSystem === 'hindu-dayabhaga'
      ? calculateHinduDayabhagaInheritance({
          deceasedGender,
          totalEstateAmount: Number(estateAmount) || 0,
          totalLandShotok: Number(landShotok) || 0,
          widow: Number(widow) || 0,
          sons: Number(sons) || 0,
          unmarriedDaughters: Number(unmarriedDaughters) || 0,
          marriedDaughtersWithSons: Number(marriedDaughters) || 0,
          father: Number(father) || 0,
          mother: Number(mother) || 0,
          fullBrothers: Number(fullBrothers) || 0,
        })
      : null;

  const handleCopy = async () => {
    if (!result || !result.supported) return;
    const lines = result.rows.map((r) =>
      bn
        ? `${r.relationBn} (${toBanglaDigits(r.count)} জন): দলগত ${toBanglaDigits(formatFraction(r.groupFraction))} (${formatLocalizedNumber(r.groupPercent, 'bn', 2)}%) — প্রত্যেকে ${formatTaka(r.individualAmount, 'bn')}`
        : `${r.relationEn} (${r.count}): Group ${formatFraction(r.groupFraction)} (${r.groupPercent}%) — Each ${formatTaka(r.individualAmount, 'en')}`
    );
    await copyTextSafely(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const relatedLinks: CalcRelatedLink[] = [
    {
      path: '/calculators/land-calculator/?mode=khatian',
      labelBn: 'খতিয়ানের আনা–গন্ডা ও জমির হিস্যা',
      labelEn: 'Khatian Land Fraction Calculator',
      noteBn: 'পূর্বনির্ধারিত খতিয়ান অংশ থেকে জমি',
      noteEn: 'Calculate land from known Khatian share',
    },
    {
      path: '/calculators/deed-registration-fee-calculator/',
      labelBn: 'বণ্টননামা ও দলিল রেজিস্ট্রি খরচ',
      labelEn: 'Partition & Deed Registration Fee',
      noteBn: 'বণ্টননামা, হেবা ও সাফ-কবলা ফি',
      noteEn: 'Partition, Heba & Sale deed fees',
    },
    {
      path: '/calculators/zakat-calculator/',
      labelBn: 'যাকাত ক্যালকুলেটর',
      labelEn: 'Zakat Calculator',
      noteBn: 'নিসাব ও ২.৫% যাকাতের হিসাব',
      noteEn: 'Nisab & 2.5% Zakat calculation',
    },
  ];

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="উত্তরাধিকার ক্যালকুলেটর"
      breadcrumbEn="Inheritance Calculator"
      titleBn="উত্তরাধিকার ও সম্পত্তি বণ্টন (ফারায়েজ) ক্যালকুলেটর"
      titleEn="Bangladesh Inheritance & Faraid Calculator"
      sourceNoteBn="আইনি সতর্কতা: মুসলিম উত্তরাধিকার হিসাব বাংলাদেশের প্রচলিত সুন্নি হানাফি ফারায়েজ আইন (মুসলিম পারিবারিক আইন অধ্যাদেশ ১৯৬১-সহ) এবং হিন্দু উত্তরাধিকার হিসাব বাংলাদেশের দায়ভাগ আইন (হিন্দু নারীর সম্পত্তি অধিকার আইন ১৯৩৭-সহ) অনুসরণ করে তৈরি। দূরবর্তী আত্মীয় (যাবিল আরহাম), সৎ ভাইবোন বা প্রাক-মৃত পুত্রের সন্তানের (ধারা ৪) জটিল ক্ষেত্রে রেজিস্টার্ড বণ্টননামার আগে অভিজ্ঞ আইনজীবী বা মুফতির মাধ্যমে যাচাই করুন। আপনার পারিবারিক তথ্য কখনোই URL-এ বা সার্ভারে পাঠানো হয় না।"
      sourceNoteEn="Legal disclaimer: Muslim shares follow Bangladesh Sunni Hanafi Faraid rules; Hindu shares follow Bangladesh Dayabhaga law (including the 1937 Act). For complex cases (predeceased children under Sec. 4 MFLO, uterine/consanguine siblings, distant kindred, or Stridhan), verify with a qualified Bangladesh lawyer or Mufti before executing a partition deed. Family data never leaves your browser."
      relatedLinks={relatedLinks}
      onNavigate={onNavigate}
    >
      <div className="space-y-6">
        {/* Step 1: Mandatory Explicit Law Selection (NEVER silently defaulted) */}
        <section className="space-y-2.5">
          <div className="text-[15px] font-bold text-[#182B29]">
            {bn ? 'ধাপ ১: প্রযোজ্য উত্তরাধিকার আইন নির্বাচন করুন' : 'Step 1: Choose Applicable Inheritance Law'}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setLawSystem('muslim-hanafi')}
              aria-pressed={lawSystem === 'muslim-hanafi'}
              className={`p-4 rounded-xl border text-left transition-colors ${
                lawSystem === 'muslim-hanafi'
                  ? 'bg-[#EDF5F3] border-[#075F53] text-[#182B29]'
                  : 'bg-[#FFFFFF] border-[#C7D3D0] hover:border-[#075F53] text-[#182B29]'
              }`}
            >
              <div className="font-bold text-[16px]">
                {bn ? 'মুসলিম উত্তরাধিকার আইন (সুন্নি হানাফি ফারায়েজ)' : 'Muslim Inheritance Law (Sunni Hanafi Faraid)'}
              </div>
              <div className="text-[13px] text-[#435652] mt-1">
                {bn
                  ? 'আসহাবুল ফুরুজ, আসাবা, হজব (বঞ্চনা), আওল ও রাদ্দ সমন্বয়সহ'
                  : 'Fixed shares, Asaba, Hajb blocking, Awl & Radd reconciliation'}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setLawSystem('hindu-dayabhaga')}
              aria-pressed={lawSystem === 'hindu-dayabhaga'}
              className={`p-4 rounded-xl border text-left transition-colors ${
                lawSystem === 'hindu-dayabhaga'
                  ? 'bg-[#EDF5F3] border-[#075F53] text-[#182B29]'
                  : 'bg-[#FFFFFF] border-[#C7D3D0] hover:border-[#075F53] text-[#182B29]'
              }`}
            >
              <div className="font-bold text-[16px]">
                {bn ? 'হিন্দু উত্তরাধিকার আইন (বাংলাদেশ দায়ভাগ পদ্ধতি)' : 'Hindu Inheritance Law (Bangladesh Dayabhaga)'}
              </div>
              <div className="text-[13px] text-[#435652] mt-1">
                {bn
                  ? 'বাংলাদেশে প্রযোজ্য দায়ভাগ ও ১৯৩৭ সালের আইন অনুযায়ী পুরুষের সম্পত্তি'
                  : 'Bangladesh Dayabhaga succession & 1937 Act rules'}
              </div>
            </button>
          </div>
        </section>

        {lawSystem === 'unselected' ? (
          <div className="p-5 rounded-lg bg-[#F5F7F6] border border-[#E3EAE8] text-[15px] text-[#435652]">
            {bn
              ? 'উপরের দুটি অপশন থেকে প্রযোজ্য আইন নির্বাচন করলে ওয়ারিশ ও সম্পত্তির ফর্ম চালু হবে। কোনো আইন স্বয়ংক্রিয়ভাবে অনুমান করা হয় না।'
              : 'Select the applicable personal law above to open the heirs and estate form. No law system is silently assumed.'}
          </div>
        ) : (
          <>
            {/* Step 2: Deceased & Estate Info */}
            <section className="space-y-4 pt-2 border-t border-[#E3EAE8]">
              <div className="text-[15px] font-bold text-[#182B29]">
                {bn ? 'ধাপ ২: মৃত ব্যক্তি ও বণ্টনযোগ্য সম্পত্তি' : 'Step 2: Deceased & Distributable Estate'}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                    {bn ? 'মৃত ব্যক্তি' : 'Deceased'}
                  </label>
                  <select
                    value={deceasedGender}
                    onChange={(e) => {
                      const g = e.target.value as 'male' | 'female';
                      setDeceasedGender(g);
                      if (g === 'male') {
                        setHusband('0');
                        setWives('1');
                      } else {
                        setWives('0');
                        setHusband('1');
                      }
                    }}
                    className={INPUT_CLASS}
                  >
                    <option value="male">{bn ? 'পুরুষ (পিতা / স্বামী)' : 'Male (Father / Husband)'}</option>
                    <option value="female">{bn ? 'নারী (মাতা / স্ত্রী)' : 'Female (Mother / Wife)'}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                    {bn ? 'মোট নগদ/সম্পত্তির মূল্য (টাকা)' : 'Total Estate Value (BDT)'}
                  </label>
                  <input type="number" min="0" value={estateAmount} onChange={(e) => setEstateAmount(e.target.value)} className={INPUT_CLASS} />
                </div>
                <div>
                  <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                    {bn ? 'মোট জমির পরিমাণ (শতক — ঐচ্ছিক)' : 'Total Land (Shotok — Opt)'}
                  </label>
                  <input type="number" min="0" step="any" value={landShotok} onChange={(e) => setLandShotok(e.target.value)} className={INPUT_CLASS} />
                </div>
              </div>

              {lawSystem === 'muslim-hanafi' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                      {bn ? 'দাফন-কাফন ও ঋণ পরিশোধ বাদ (টাকা)' : 'Funeral Expenses & Debts (BDT)'}
                    </label>
                    <input type="number" min="0" value={funeralDebts} onChange={(e) => setFuneralDebts(e.target.value)} className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                      {bn ? 'বৈধ ওসিয়ত (সর্বোচ্চ ১/৩ অংশ)' : 'Valid Will / Wasiyat (Max 1/3rd)'}
                    </label>
                    <input type="number" min="0" value={wasiyat} onChange={(e) => setWasiyat(e.target.value)} className={INPUT_CLASS} />
                  </div>
                </div>
              )}
            </section>

            {/* Step 3: Living Heirs */}
            <section className="space-y-4 pt-2 border-t border-[#E3EAE8]">
              <div className="text-[15px] font-bold text-[#182B29]">
                {bn ? 'ধাপ ৩: জীবিত ওয়ারিশদের সংখ্যা লিখুন' : 'Step 3: Enter Number of Living Heirs'}
              </div>

              {lawSystem === 'muslim-hanafi' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 items-end">
                  {deceasedGender === 'female' ? (
                    <div>
                      <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'স্বামী (০ বা ১)' : 'Husband (0–1)'}</label>
                      <input type="number" min="0" max="1" value={husband} onChange={(e) => setHusband(e.target.value)} className={INPUT_CLASS} />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'স্ত্রী (০–৪)' : 'Wives (0–4)'}</label>
                      <input type="number" min="0" max="4" value={wives} onChange={(e) => setWives(e.target.value)} className={INPUT_CLASS} />
                    </div>
                  )}
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'পুত্র' : 'Sons'}</label>
                    <input type="number" min="0" value={sons} onChange={(e) => setSons(e.target.value)} className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'কন্যা' : 'Daughters'}</label>
                    <input type="number" min="0" value={daughters} onChange={(e) => setDaughters(e.target.value)} className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'পিতা (০ বা ১)' : 'Father (0–1)'}</label>
                    <input type="number" min="0" max="1" value={father} onChange={(e) => setFather(e.target.value)} className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'মাতা (০ বা ১)' : 'Mother (0–1)'}</label>
                    <input type="number" min="0" max="1" value={mother} onChange={(e) => setMother(e.target.value)} className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'দাদা (০ বা ১)' : 'Paternal Grandfather'}</label>
                    <input type="number" min="0" max="1" value={grandfather} onChange={(e) => setGrandfather(e.target.value)} className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'দাদি/নানি (০ বা ১)' : 'Grandmother'}</label>
                    <input type="number" min="0" max="1" value={grandmother} onChange={(e) => setGrandmother(e.target.value)} className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'আপন ভাই' : 'Full Brothers'}</label>
                    <input type="number" min="0" value={fullBrothers} onChange={(e) => setFullBrothers(e.target.value)} className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'আপন বোন' : 'Full Sisters'}</label>
                    <input type="number" min="0" value={fullSisters} onChange={(e) => setFullSisters(e.target.value)} className={INPUT_CLASS} />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 items-end">
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'বিধবা স্ত্রী (০ বা ১)' : 'Widow (0–1)'}</label>
                    <input type="number" min="0" max="1" value={widow} onChange={(e) => setWidow(e.target.value)} className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'পুত্র' : 'Sons'}</label>
                    <input type="number" min="0" value={sons} onChange={(e) => setSons(e.target.value)} className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'অবিবাহিত কন্যা' : 'Unmarried Daughters'}</label>
                    <input type="number" min="0" value={unmarriedDaughters} onChange={(e) => setUnmarriedDaughters(e.target.value)} className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'বিবাহিত কন্যা (পুত্রবতী/সম্ভাব্য)' : 'Married Daughters'}</label>
                    <input type="number" min="0" value={marriedDaughters} onChange={(e) => setMarriedDaughters(e.target.value)} className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'পিতা (০ বা ১)' : 'Father (0–1)'}</label>
                    <input type="number" min="0" max="1" value={father} onChange={(e) => setFather(e.target.value)} className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'মাতা (০ বা ১)' : 'Mother (0–1)'}</label>
                    <input type="number" min="0" max="1" value={mother} onChange={(e) => setMother(e.target.value)} className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">{bn ? 'আপন ভাই' : 'Full Brothers'}</label>
                    <input type="number" min="0" value={fullBrothers} onChange={(e) => setFullBrothers(e.target.value)} className={INPUT_CLASS} />
                  </div>
                </div>
              )}
            </section>

            {/* Step 4: Exact Result Table */}
            {result && (
              <section aria-live="polite" className="space-y-4 pt-3 border-t border-[#E3EAE8]">
                {!result.supported ? (
                  <div className="p-5 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 flex gap-3">
                    <AlertCircle className="w-5 h-5 text-[#9D3028] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="text-[15px] text-[#182B29]">
                      {bn ? result.unsupportedReasonBn : result.unsupportedReasonEn}
                    </div>
                  </div>
                ) : result.rows.length === 0 ? (
                  <div className="p-4 rounded-lg bg-[#F5F7F6] border border-[#E3EAE8] text-[15px] text-[#435652]">
                    {bn ? 'হিসাব দেখতে কমপক্ষে একজন জীবিত ওয়ারিশের সংখ্যা লিখুন।' : 'Enter at least one living heir to calculate shares.'}
                  </div>
                ) : (
                  <>
                    <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="text-[14px] text-[#435652]">
                          {bn ? 'বণ্টনযোগ্য নিট সম্পত্তি' : 'Distributable Net Estate'}
                        </div>
                        <div className="text-[26px] sm:text-[30px] font-bold text-[#182B29] tabular-nums mt-0.5">
                          {formatTaka(result.distributableEstate, lang)}
                          {result.distributableLandShotok > 0 && (
                            <span className="text-[18px] text-[#075F53] font-semibold ml-2">
                              · {formatLocalizedNumber(result.distributableLandShotok, lang, 2)} {bn ? 'শতক' : 'Shotok'}
                            </span>
                          )}
                        </div>
                        {result.adjustmentType === 'awl' && (
                          <div className="text-[13px] font-semibold text-[#075F53] mt-1">
                            {bn
                              ? 'আওল (Awl) নীতি প্রযোজ্য: নির্ধারিত অংশের যোগফল ১-এর বেশি হওয়ায় সবার অংশ আনুপাতিক হারে সমন্বয় করা হয়েছে।'
                              : 'Awl applied: Fixed shares exceeded 1 and were proportionally reduced.'}
                          </div>
                        )}
                        {result.adjustmentType === 'radd' && (
                          <div className="text-[13px] font-semibold text-[#075F53] mt-1">
                            {bn
                              ? 'রাদ্দ (Radd) নীতি প্রযোজ্য: আসাবা না থাকায় অবশিষ্ট অংশ রক্তের সম্পর্কের ওয়ারিশদের মাঝে ফেরত বণ্টিত হয়েছে।'
                              : 'Radd applied: Surplus returned proportionally to eligible blood sharers.'}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-[14px] font-semibold text-[#075F53] bg-[#FFFFFF] border border-[#C7D3D0] hover:border-[#075F53] rounded-lg min-h-[42px]"
                      >
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        <span>{copied ? (bn ? 'কপি হয়েছে' : 'Copied') : bn ? 'বণ্টন তালিকা কপি' : 'Copy Table'}</span>
                      </button>
                    </div>

                    {result.wasiyatCappedNoteBn && (
                      <div className="p-3.5 rounded-lg bg-[#F5F7F6] border border-[#C7D3D0] text-[14px] text-[#435652]">
                        {bn ? result.wasiyatCappedNoteBn : result.wasiyatCappedNoteEn}
                      </div>
                    )}

                    <div className="overflow-x-auto border border-[#E3EAE8] rounded-lg">
                      <table className="w-full text-left border-collapse text-[14px] tabular-nums">
                        <thead className="bg-[#F5F7F6] border-b border-[#E3EAE8] text-[#435652]">
                          <tr>
                            <th className="py-2.5 px-3">{bn ? 'সম্পর্ক' : 'Relation'}</th>
                            <th className="py-2.5 px-3 text-center">{bn ? 'সংখ্যা' : 'Count'}</th>
                            <th className="py-2.5 px-3 text-right">{bn ? 'প্রত্যেকের অংশ' : 'Individual Share'}</th>
                            <th className="py-2.5 px-3 text-right">{bn ? 'দলগত অংশ' : 'Group Share'}</th>
                            <th className="py-2.5 px-3 text-right">{bn ? 'প্রত্যেকের প্রাপ্য' : 'Each Receives'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E3EAE8]">
                          {result.rows.map((row) => (
                            <tr key={row.relationId} className={row.blocked ? 'bg-[#F9FAFA] text-[#667874]' : ''}>
                              <td className="py-2.5 px-3">
                                <div className="font-semibold text-[#182B29]">
                                  {bn ? row.relationBn : row.relationEn}
                                </div>
                                <div className="text-[12px] text-[#435652]">
                                  {bn ? row.basisBn : row.basisEn}
                                </div>
                              </td>
                              <td className="py-2.5 px-3 text-center font-medium">
                                {formatLocalizedNumber(row.count, lang)}
                              </td>
                              <td className="py-2.5 px-3 text-right">
                                <div className="font-semibold text-[#182B29]">
                                  {bn ? toBanglaDigits(formatFraction(row.individualFraction)) : formatFraction(row.individualFraction)}
                                </div>
                                <div className="text-[12px] text-[#435652]">
                                  ({formatLocalizedNumber(row.individualPercent, lang, 2)}%)
                                </div>
                              </td>
                              <td className="py-2.5 px-3 text-right">
                                <div className="font-semibold text-[#182B29]">
                                  {bn ? toBanglaDigits(formatFraction(row.groupFraction)) : formatFraction(row.groupFraction)}
                                </div>
                                <div className="text-[12px] text-[#435652]">
                                  ({formatLocalizedNumber(row.groupPercent, lang, 2)}%)
                                </div>
                              </td>
                              <td className="py-2.5 px-3 text-right">
                                <div className="font-bold text-[#075F53]">
                                  {formatTaka(row.individualAmount, lang)}
                                </div>
                                {result.distributableLandShotok > 0 && (
                                  <div className="text-[12px] text-[#435652]">
                                    {formatLocalizedNumber(row.individualLandShotok, lang, 3)} {bn ? 'শতক' : 'shotok'}
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </CalculatorShell>
  );
}
