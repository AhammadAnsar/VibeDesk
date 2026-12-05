import React, { useState } from 'react';
import { useSiteLocale } from '../../../context/LocaleContext';
import { CalculatorShell, CalcRelatedLink } from './CalculatorShell';
import {
  calculateZakat,
  GOLD_NISAB_GRAMS,
  NisabStandard,
  SILVER_NISAB_GRAMS,
} from '../../../utils/batch4CalculatorLogic';
import { GRAMS_PER_VORI } from '../../../utils/batch2CalculatorLogic';
import {
  formatLocalizedNumber,
  formatTaka,
} from '../../../utils/numberFormat';

interface WorkspaceProps {
  onNavigate?: (path: string) => void;
}

const INPUT_CLASS =
  'w-full px-3 py-2.5 text-[16px] tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg text-[#182B29] focus:outline-2 focus:outline-[#12649A]';

export function ZakatWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [nisabStandard, setNisabStandard] = useState<NisabStandard>('silver');
  const [cashBank, setCashBank] = useState('150000');
  const [savingsFdr, setSavingsFdr] = useState('100000');
  const [goldVori, setGoldVori] = useState('2');
  const [goldPricePerVori, setGoldPricePerVori] = useState('150000');
  const [silverVori, setSilverVori] = useState('0');
  const [silverPricePerVori, setSilverPricePerVori] = useState('2100');
  const [businessStock, setBusinessStock] = useState('0');
  const [receivables, setReceivables] = useState('0');
  const [liabilities, setLiabilities] = useState('25000');

  const bn = lang === 'bn';

  const goldGrams = (Number(goldVori) || 0) * GRAMS_PER_VORI;
  const silverGrams = (Number(silverVori) || 0) * GRAMS_PER_VORI;
  const goldPricePerGram = (Number(goldPricePerVori) || 0) / GRAMS_PER_VORI;
  const silverPricePerGram = (Number(silverPricePerVori) || 0) / GRAMS_PER_VORI;

  const res = calculateZakat({
    cashAndBank: Number(cashBank) || 0,
    savingsAndFdr: Number(savingsFdr) || 0,
    goldGrams,
    goldPricePerGram,
    silverGrams,
    silverPricePerGram,
    businessInventory: Number(businessStock) || 0,
    receivables: Number(receivables) || 0,
    immediateLiabilities: Number(liabilities) || 0,
    nisabStandard,
  });

  const relatedLinks: CalcRelatedLink[] = [
    {
      path: '/calculators/gold-calculator/',
      labelBn: 'স্বর্ণ ও রুপার ওজন (ভরি ⇄ গ্রাম)',
      labelEn: 'Gold & Silver Weight Converter',
      noteBn: 'ভরি–আনা–রতি থেকে গ্রাম ও বিক্রয়মূল্য',
      noteEn: 'Convert Vori–Ana–Roti to grams',
    },
    {
      path: '/calculators/inheritance-calculator/',
      labelBn: 'উত্তরাধিকার (ফারায়েজ) ক্যালকুলেটর',
      labelEn: 'Inheritance (Faraid) Calculator',
      noteBn: 'ইসলামি ও দায়ভাগ সম্পত্তি বণ্টন',
      noteEn: 'Islamic Faraid & Dayabhaga',
    },
    {
      path: '/calculators/percentage/',
      labelBn: 'শতকরা (২.৫% / পার্সেন্টেজ) ক্যালকুলেটর',
      labelEn: 'Percentage Calculator',
      noteBn: 'হাতে ২.৫% (÷ ৪০) হিসাবের নিয়ম',
      noteEn: 'Manual 2.5% calculation guide',
    },
  ];

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="যাকাত ক্যালকুলেটর"
      breadcrumbEn="Zakat Calculator"
      titleBn="যাকাত ক্যালকুলেটর (নগদ, সোনা–রুপা ও ব্যবসায়িক সম্পদ)"
      titleEn="Zakat Calculator Bangladesh (Editable Silver & Gold Nisab)"
      sourceNoteBn="নিসাবের পরিমাণ: ৫২.৫ তোলা (৬১২.৩৬ গ্রাম) রুপা অথবা ৭.৫ তোলা (৮৭.৪৮ গ্রাম) সোনা। সোনা-রুপার বাজারদর প্রতিদিন পরিবর্তিত হয়—সঠিক নিসাব ও যাকাত বের করতে বাজুস (BAJUS) ঘোষিত আজকের বিক্রয়মূল্য (পুরনো গহনার ক্ষেত্রে জুয়েলারির বিক্রয়মূল্য) বসিয়ে নিন। এক চান্দ্রবর্ষ পূর্ণ হলে নিট সম্পদের ২.৫% (৪০ ভাগের ১ ভাগ) যাকাত ফরজ হয়।"
      sourceNoteEn="Nisab thresholds: 52.5 Tola (612.36g) silver or 7.5 Tola (87.48g) gold. Because bullion prices change daily, edit the per-vori gold & silver rates to match today's BAJUS/resale rate. Zakat is 2.5% of net zakatable wealth held for one lunar year."
      relatedLinks={relatedLinks}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        {/* Nisab Selector & Editable Metal Prices */}
        <div className="p-4 rounded-lg bg-[#F5F7F6] border border-[#E3EAE8] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[15px] font-semibold text-[#182B29]">
              {bn ? 'নিসাবের মানদণ্ড ও আজকের বাজারদর (সম্পাদনাযোগ্য)' : 'Nisab Standard & Current Market Rates (Editable)'}
            </span>
            <div className="inline-flex rounded-lg border border-[#C7D3D0] bg-[#FFFFFF] p-0.5 text-[13px]">
              <button
                type="button"
                onClick={() => setNisabStandard('silver')}
                className={`px-3 py-1 rounded-md font-semibold ${
                  nisabStandard === 'silver' ? 'bg-[#075F53] text-white' : 'text-[#435652]'
                }`}
              >
                {bn ? 'রুপার নিসাব (৫২.৫ ভরি)' : 'Silver Nisab (52.5 Vori)'}
              </button>
              <button
                type="button"
                onClick={() => setNisabStandard('gold')}
                className={`px-3 py-1 rounded-md font-semibold ${
                  nisabStandard === 'gold' ? 'bg-[#075F53] text-white' : 'text-[#435652]'
                }`}
              >
                {bn ? 'সোনার নিসাব (৭.৫ ভরি)' : 'Gold Nisab (7.5 Vori)'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                {bn ? 'প্রতি ভরি সোনার বিক্রয়মূল্য (টাকা — সম্পাদনাযোগ্য)' : 'Gold Resale Price per Vori (BDT)'}
              </label>
              <input type="number" min="0" value={goldPricePerVori} onChange={(e) => setGoldPricePerVori(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                {bn ? 'প্রতি ভরি রুপার বিক্রয়মূল্য (টাকা — সম্পাদনাযোগ্য)' : 'Silver Resale Price per Vori (BDT)'}
              </label>
              <input type="number" min="0" value={silverPricePerVori} onChange={(e) => setSilverPricePerVori(e.target.value)} className={INPUT_CLASS} />
            </div>
          </div>
        </div>

        {/* Assets & Liabilities */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'হাতে নগদ ও ব্যাংক ব্যালেন্স (টাকা)' : 'Cash in Hand & Bank'}
            </label>
            <input type="number" min="0" value={cashBank} onChange={(e) => setCashBank(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'সঞ্চয়পত্র / ডিপিএস / এফডিআর / শেয়ার' : 'Savings / DPS / FDR / Shares'}
            </label>
            <input type="number" min="0" value={savingsFdr} onChange={(e) => setSavingsFdr(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'সোনার পরিমাণ (ভরি)' : 'Gold Weight (Vori)'}
            </label>
            <input type="number" min="0" step="any" value={goldVori} onChange={(e) => setGoldVori(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'রুপার পরিমাণ (ভরি)' : 'Silver Weight (Vori)'}
            </label>
            <input type="number" min="0" step="any" value={silverVori} onChange={(e) => setSilverVori(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'ব্যবসায়িক বিক্রয়যোগ্য পণ্য (টাকা)' : 'Business Saleable Inventory'}
            </label>
            <input type="number" min="0" value={businessStock} onChange={(e) => setBusinessStock(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'পাওনা টাকা (নিশ্চিত ফেরতযোগ্য)' : 'Collectible Receivables'}
            </label>
            <input type="number" min="0" value={receivables} onChange={(e) => setReceivables(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div className="max-w-sm">
          <label className="block text-[14px] font-medium text-[#9D3028] mb-1">
            {bn ? 'তাৎক্ষণিক ঋণ ও বকেয়া দেনা বাদ দিন (টাকা)' : 'Deduct Immediate Debts & Liabilities (BDT)'}
          </label>
          <input type="number" min="0" value={liabilities} onChange={(e) => setLiabilities(e.target.value)} className={INPUT_CLASS} />
        </div>

        {/* Result */}
        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          <div
            className={`p-5 rounded-lg border ${
              res.zakatApplicable ? 'bg-[#EDF5F3] border-[#075F53]' : 'bg-[#F5F7F6] border-[#435652]'
            }`}
          >
            <div className="text-[14px] text-[#435652]">
              {res.zakatApplicable
                ? bn
                  ? 'মোট প্রদেয় যাকাত (২.৫%)'
                  : 'Total Zakat Payable (2.5%)'
                : bn
                ? 'আপনার নিট সম্পদ নির্বাচিত নিসাবের নিচে — যাকাত ফরজ নয়'
                : 'Net wealth is below selected Nisab — Zakat is not due'}
            </div>
            <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
              {formatTaka(res.zakatPayable, lang)}
            </div>
            <div className="text-[14px] text-[#435652] mt-1 tabular-nums">
              {bn
                ? `নির্বাচিত নিসাব সীমা (${nisabStandard === 'silver' ? `${formatLocalizedNumber(SILVER_NISAB_GRAMS, 'bn', 2)} গ্রাম রুপা` : `${formatLocalizedNumber(GOLD_NISAB_GRAMS, 'bn', 2)} গ্রাম সোনা`}): ${formatTaka(res.nisabThreshold, 'bn')}`
                : `Selected Nisab Threshold: ${formatTaka(res.nisabThreshold, 'en')}`}
            </div>
          </div>

          <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8] text-[15px] tabular-nums">
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'মোট যাকাতযোগ্য সম্পদ' : 'Total Zakatable Assets'}</span>
              <span className="font-semibold text-[#182B29]">{formatTaka(res.totalAssets, lang)}</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'ঋণ বাদে নিট সম্পদ' : 'Net Zakatable Wealth'}</span>
              <span className="font-bold text-[#075F53]">{formatTaka(res.netZakatableWealth, lang)}</span>
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}
