import React, { useState } from 'react';
import { useSiteLocale } from '../../../context/LocaleContext';
import { Plus, Trash2, Copy, Check } from 'lucide-react';
import { CalculatorShell, CalcRelatedLink } from './CalculatorShell';
import {
  calculateBricksForWall,
  calculateHouseConstructionCost,
  calculateRodWeight,
  calculateSoilSandVolume,
  calculateTilesNeeded,
  RodLineInput,
} from '../../../utils/batch2CalculatorLogic';
import {
  formatLocalizedNumber,
  formatTaka,
  copyTextSafely,
  toBanglaDigits,
} from '../../../utils/numberFormat';

interface WorkspaceProps {
  onNavigate?: (path: string) => void;
}

const INPUT_CLASS =
  'w-full px-3 py-2.5 text-[16px] tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg text-[#182B29] focus:outline-2 focus:outline-[#12649A]';

const CONSTRUCTION_LINKS: CalcRelatedLink[] = [
  {
    path: '/calculators/brick-calculator/',
    labelBn: 'ইটের হিসাব ক্যালকুলেটর',
    labelEn: 'Brick Calculator',
    noteBn: 'দেয়ালের মাপ অনুযায়ী ইট, সিমেন্ট ও বালু',
    noteEn: 'Wall bricks, cement & sand estimate',
  },
  {
    path: '/calculators/tiles-calculator/',
    labelBn: 'টাইলস ক্যালকুলেটর',
    labelEn: 'Tiles Calculator',
    noteBn: 'অপচয়সহ প্রয়োজনীয় টাইলস ও বক্স সংখ্যা',
    noteEn: 'Pieces & boxes with waste %',
  },
  {
    path: '/calculators/rod-weight-calculator/',
    labelBn: 'রডের ওজন ক্যালকুলেটর',
    labelEn: 'MS Rod Weight Calculator',
    noteBn: 'মিমি সাইজ অনুযায়ী কেজি ও টন হিসাব',
    noteEn: 'Steel bar weight in kg & metric tons',
  },
  {
    path: '/calculators/soil-sand-calculator/',
    labelBn: 'মাটি ও বালু পরিমাপ (CFT)',
    labelEn: 'Soil & Sand Volume (CFT)',
    noteBn: 'খনন, ভরাট ও ট্রাকের হিসাব',
    noteEn: 'Excavation, sand CFT & truckloads',
  },
  {
    path: '/calculators/house-cost-calculator/',
    labelBn: 'বাড়ি তৈরির খরচের হিসাব',
    labelEn: 'House Cost Estimator',
    noteBn: 'বর্গফুট ও তলা অনুযায়ী আনুমানিক বাজেট',
    noteEn: 'Built-up area cost breakdown',
  },
];

function relatedExcluding(path: string): CalcRelatedLink[] {
  return CONSTRUCTION_LINKS.filter((l) => l.path !== path).slice(0, 3);
}

// ============================================================================
// 1. BRICK CALCULATOR
// ============================================================================
export function BrickCalculatorWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [lengthFt, setLengthFt] = useState('20');
  const [heightFt, setHeightFt] = useState('10');
  const [thickness, setThickness] = useState<5 | 10>(5);
  const [openingsSqFt, setOpeningsSqFt] = useState('21');
  const [wastePercent, setWastePercent] = useState('5');
  const [pricePerBrick, setPricePerBrick] = useState('13');
  const [copied, setCopied] = useState(false);

  const bn = lang === 'bn';
  const res = calculateBricksForWall({
    wallLengthFt: Number(lengthFt) || 0,
    wallHeightFt: Number(heightFt) || 0,
    wallThicknessInches: thickness,
    openingsSqFt: Number(openingsSqFt) || 0,
    wastePercent: Number(wastePercent) || 0,
    pricePerBrick: Number(pricePerBrick) || 0,
  });

  const handleCopy = async () => {
    const text = bn
      ? `দেয়ালের ইটের হিসাব (${formatLocalizedNumber(res.netAreaSqFt, 'bn', 1)} বর্গফুট, ${toBanglaDigits(thickness)} ইঞ্চি দেয়াল): মোট ইট ${formatLocalizedNumber(res.totalBricksWithWaste, 'bn')} টি | আনুমানিক সিমেন্ট ${formatLocalizedNumber(res.estimatedCementBags, 'bn', 1)} ব্যাগ | বালু ${formatLocalizedNumber(res.estimatedSandCft, 'bn', 1)} সিএফটি`
      : `Wall Brick Estimate (${res.netAreaSqFt} sq ft, ${thickness}" wall): ${res.totalBricksWithWaste} bricks | Cement ~${res.estimatedCementBags} bags | Sand ~${res.estimatedSandCft} CFT`;
    await copyTextSafely(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="ইটের হিসাব"
      breadcrumbEn="Brick Calculator"
      titleBn="দেয়ালের ইট, সিমেন্ট ও বালু ক্যালকুলেটর"
      titleEn="Brick, Cement & Sand Wall Calculator"
      sourceNoteBn="বাংলাদেশের প্রচলিত মাপের ইট ও মর্টারসহ প্রতি ঘনফুটে গড়ে ১১.৫টি ইট এবং ১:৫ সিমেন্ট–বালু মসলা ধরে হিসাব করা হয়েছে। ভাঙা ও কাটিং অপচয় (%) আগে যোগ করে পূর্ণ সংখ্যার ইট নির্ণয় করা হয়েছে।"
      sourceNoteEn="Uses standard Bangladesh clay brick rate (~11.5 bricks/CFT with mortar) and 1:5 cement-sand mortar ratio. Waste percentage is applied before rounding up to whole purchasable bricks."
      relatedLinks={relatedExcluding('/calculators/brick-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'দেয়ালের দৈর্ঘ্য (ফুট)' : 'Wall Length (Feet)'}
            </label>
            <input type="number" min="0" step="any" value={lengthFt} onChange={(e) => setLengthFt(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'দেয়ালের উচ্চতা (ফুট)' : 'Wall Height (Feet)'}
            </label>
            <input type="number" min="0" step="any" value={heightFt} onChange={(e) => setHeightFt(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'দেয়ালের পুরুত্ব' : 'Wall Thickness'}
            </label>
            <select
              value={thickness}
              onChange={(e) => setThickness(Number(e.target.value) as 5 | 10)}
              className={INPUT_CLASS}
            >
              <option value={5}>{bn ? '৫ ইঞ্চি (পার্টিশন / হাফ ব্রিক)' : '5 inch (Half Brick)'}</option>
              <option value={10}>{bn ? '১০ ইঞ্চি (মূল দেয়াল / ফুল ব্রিক)' : '10 inch (Full Brick)'}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'দরজা-জানালার বাদ (বর্গফুট)' : 'Doors/Windows Deduction (sq ft)'}
            </label>
            <input type="number" min="0" step="any" value={openingsSqFt} onChange={(e) => setOpeningsSqFt(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'ভাঙা/অপচয় (%)' : 'Breakage / Waste (%)'}
            </label>
            <input type="number" min="0" step="any" value={wastePercent} onChange={(e) => setWastePercent(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'প্রতি ইটের দাম (টাকা — ঐচ্ছিক)' : 'Price per Brick (BDT — Optional)'}
            </label>
            <input type="number" min="0" step="any" value={pricePerBrick} onChange={(e) => setPricePerBrick(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[14px] text-[#435652]">
                {bn ? 'অপচয়সহ মোট প্রয়োজনীয় ইট' : 'Total Bricks Needed (With Waste)'}
              </div>
              <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
                {formatLocalizedNumber(res.totalBricksWithWaste, lang)} {bn ? 'টি ইট' : 'Bricks'}
              </div>
              {res.estimatedBrickCost > 0 && (
                <div className="text-[14px] font-medium text-[#075F53] mt-1 tabular-nums">
                  {bn ? 'ইটের আনুমানিক দাম:' : 'Estimated Brick Cost:'} {formatTaka(res.estimatedBrickCost, lang)}
                </div>
              )}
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
              <span className="text-[#435652]">{bn ? 'নিট দেয়ালের ক্ষেত্রফল' : 'Net Wall Area'}</span>
              <span className="font-semibold text-[#182B29]">{formatLocalizedNumber(res.netAreaSqFt, lang, 2)} {bn ? 'বর্গফুট' : 'sq ft'}</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'দেয়ালের আয়তন' : 'Wall Volume'}</span>
              <span className="font-semibold text-[#182B29]">{formatLocalizedNumber(res.wallVolumeCft, lang, 2)} {bn ? 'সিএফটি' : 'CFT'}</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'আনুমানিক সিমেন্ট (১:৫ মসলা)' : 'Est. Cement (1:5 mortar)'}</span>
              <span className="font-semibold text-[#182B29]">{formatLocalizedNumber(res.estimatedCementBags, lang, 1)} {bn ? 'ব্যাগ' : 'bags'}</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'আনুমানিক বালু' : 'Est. Sand'}</span>
              <span className="font-semibold text-[#182B29]">{formatLocalizedNumber(res.estimatedSandCft, lang, 1)} {bn ? 'সিএফটি' : 'CFT'}</span>
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 2. TILES CALCULATOR
// ============================================================================
const TILE_SIZE_PRESETS = [
  { id: '24x24', label: '24″ × 24″ (ফ্লোর)', l: 24, w: 24, perBox: 4 },
  { id: '16x16', label: '16″ × 16″ (ফ্লোর)', l: 16, w: 16, perBox: 6 },
  { id: '12x24', label: '12″ × 24″ (দেয়াল/ফ্লোর)', l: 12, w: 24, perBox: 6 },
  { id: '12x18', label: '12″ × 18″ (বাথরুম দেয়াল)', l: 12, w: 18, perBox: 8 },
  { id: '32x32', label: '32″ × 32″ (বড় ফ্লোর)', l: 32, w: 32, perBox: 2 },
];

export function TilesCalculatorWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [roomLengthFt, setRoomLengthFt] = useState('14');
  const [roomWidthFt, setRoomWidthFt] = useState('12');
  const [tileLengthIn, setTileLengthIn] = useState('24');
  const [tileWidthIn, setTileWidthIn] = useState('24');
  const [piecesPerBox, setPiecesPerBox] = useState('4');
  const [wastePercent, setWastePercent] = useState('10');
  const [pricePerSqFt, setPricePerSqFt] = useState('110');

  const bn = lang === 'bn';
  const areaSqFt = (Number(roomLengthFt) || 0) * (Number(roomWidthFt) || 0);
  const res = calculateTilesNeeded({
    areaSqFt,
    tileLengthInches: Number(tileLengthIn) || 0,
    tileWidthInches: Number(tileWidthIn) || 0,
    wastePercent: Number(wastePercent) || 0,
    piecesPerBox: Number(piecesPerBox) || 1,
    pricePerSqFt: Number(pricePerSqFt) || 0,
  });

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="টাইলস ক্যালকুলেটর"
      breadcrumbEn="Tiles Calculator"
      titleBn="ফ্লোর ও দেয়ালের টাইলস ক্যালকুলেটর"
      titleEn="Floor & Wall Tiles Calculator"
      sourceNoteBn="কাটিং অপচয় (%) প্রথমে মোট ক্ষেত্রফলের সাথে যোগ করে তারপর পূর্ণ পিস ও পূর্ণ বক্স সংখ্যা (ঊর্ধ্বমুখী পূর্ণসংখ্যা) বের করা হয়েছে যাতে দোকানে কম না পড়ে।"
      sourceNoteEn="Cutting waste percentage is applied to the net area before rounding up to whole tiles and full purchasable boxes."
      relatedLinks={relatedExcluding('/calculators/tiles-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {TILE_SIZE_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setTileLengthIn(String(p.l));
                setTileWidthIn(String(p.w));
                setPiecesPerBox(String(p.perBox));
              }}
              className={`px-3 py-1.5 text-[14px] rounded-lg border font-medium ${
                tileLengthIn === String(p.l) && tileWidthIn === String(p.w)
                  ? 'bg-[#075F53] text-white border-[#075F53]'
                  : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0] hover:border-[#075F53]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'ঘরের দৈর্ঘ্য (ফুট)' : 'Room Length (ft)'}
            </label>
            <input type="number" min="0" step="any" value={roomLengthFt} onChange={(e) => setRoomLengthFt(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'ঘরের প্রস্থ (ফুট)' : 'Room Width (ft)'}
            </label>
            <input type="number" min="0" step="any" value={roomWidthFt} onChange={(e) => setRoomWidthFt(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'টাইলস দৈর্ঘ্য (ইঞ্চি)' : 'Tile Length (in)'}
            </label>
            <input type="number" min="1" step="any" value={tileLengthIn} onChange={(e) => setTileLengthIn(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'টাইলস প্রস্থ (ইঞ্চি)' : 'Tile Width (in)'}
            </label>
            <input type="number" min="1" step="any" value={tileWidthIn} onChange={(e) => setTileWidthIn(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'কাটিং অপচয় (%)' : 'Cutting Waste (%)'}
            </label>
            <input type="number" min="0" step="any" value={wastePercent} onChange={(e) => setWastePercent(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'প্রতি বক্সে টাইলস (পিস)' : 'Tiles per Box'}
            </label>
            <input type="number" min="1" step="1" value={piecesPerBox} onChange={(e) => setPiecesPerBox(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'প্রতি বর্গফুট দাম (টাকা — ঐচ্ছিক)' : 'Price per sq ft (BDT)'}
            </label>
            <input type="number" min="0" step="any" value={pricePerSqFt} onChange={(e) => setPricePerSqFt(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35">
            <div className="text-[14px] text-[#435652]">
              {bn ? 'কেনার জন্য প্রয়োজনীয় টাইলস ও বক্স' : 'Purchasable Tiles & Boxes'}
            </div>
            <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
              {formatLocalizedNumber(res.purchasablePieces, lang)} {bn ? 'পিস' : 'Pieces'} ·{' '}
              {formatLocalizedNumber(res.boxesNeeded, lang)} {bn ? 'বক্স' : 'Boxes'}
            </div>
            {res.estimatedTileCost > 0 && (
              <div className="text-[14px] font-medium text-[#075F53] mt-1 tabular-nums">
                {bn ? 'আনুমানিক মোট খরচ (পূর্ণ বক্স অনুযায়ী):' : 'Estimated Cost (Full Boxes):'}{' '}
                {formatTaka(res.estimatedTileCost, lang)}
              </div>
            )}
          </div>

          <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8] text-[15px] tabular-nums">
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'নিট ক্ষেত্রফল' : 'Net Area'}</span>
              <span className="font-semibold text-[#182B29]">{formatLocalizedNumber(res.netAreaSqFt, lang, 2)} {bn ? 'বর্গফুট' : 'sq ft'}</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'অপচয়সহ ক্ষেত্রফল' : 'Area Including Waste'}</span>
              <span className="font-semibold text-[#182B29]">{formatLocalizedNumber(res.areaWithWasteSqFt, lang, 2)} {bn ? 'বর্গফুট' : 'sq ft'}</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? '১টি টাইলসের মাপ' : 'Single Tile Area'}</span>
              <span className="font-semibold text-[#182B29]">{formatLocalizedNumber(res.singleTileSqFt, lang, 3)} {bn ? 'বর্গফুট' : 'sq ft'}</span>
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 3. SOIL & SAND VOLUME CALCULATOR
// ============================================================================
export function SoilSandCalculatorWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [lengthFt, setLengthFt] = useState('30');
  const [widthFt, setWidthFt] = useState('20');
  const [depthFt, setDepthFt] = useState('3');
  const [bulkingPercent, setBulkingPercent] = useState('10');
  const [truckCft, setTruckCft] = useState('250');
  const [pricePerCft, setPricePerCft] = useState('45');

  const bn = lang === 'bn';
  const res = calculateSoilSandVolume({
    lengthFt: Number(lengthFt) || 0,
    widthFt: Number(widthFt) || 0,
    depthFt: Number(depthFt) || 0,
    compactionBulkingPercent: Number(bulkingPercent) || 0,
    truckCapacityCft: Number(truckCft) || 250,
    pricePerCft: Number(pricePerCft) || 0,
  });

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="মাটি ও বালু পরিমাপ"
      breadcrumbEn="Soil & Sand Volume"
      titleBn="মাটি ভরাট, খনন ও বালু পরিমাপ (CFT) ক্যালকুলেটর"
      titleEn="Soil Excavation, Filling & Sand Volume Calculator"
      sourceNoteBn="সূত্র: দৈর্ঘ্য (ফুট) × প্রস্থ (ফুট) × উচ্চতা/গভীরতা (ফুট) = ঘনফুট (CFT)। মাটি বা বালু ভরাটের পর বসে যাওয়ার (compaction) জন্য সাধারণত ১০%–১৫% অতিরিক্ত ধরা হয়।"
      sourceNoteEn="Formula: Length (ft) × Width (ft) × Depth (ft) = CFT. For loose earth filling, 10%–15% extra allowance is typically added for settling/compaction."
      relatedLinks={relatedExcluding('/calculators/soil-sand-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'দৈর্ঘ্য (ফুট)' : 'Length (Feet)'}
            </label>
            <input type="number" min="0" step="any" value={lengthFt} onChange={(e) => setLengthFt(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'প্রস্থ (ফুট)' : 'Width (Feet)'}
            </label>
            <input type="number" min="0" step="any" value={widthFt} onChange={(e) => setWidthFt(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'গভীরতা / উচ্চতা (ফুট)' : 'Depth / Height (Feet)'}
            </label>
            <input type="number" min="0" step="any" value={depthFt} onChange={(e) => setDepthFt(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'ভরাট/বসে যাওয়ার অতিরিক্ত (%)' : 'Compaction Allowance (%)'}
            </label>
            <input type="number" min="0" step="any" value={bulkingPercent} onChange={(e) => setBulkingPercent(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? '১ ট্রাক / ট্রলির ধারণক্ষমতা (CFT)' : 'Truck Capacity (CFT)'}
            </label>
            <input type="number" min="1" step="any" value={truckCft} onChange={(e) => setTruckCft(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'প্রতি সিএফটি দর (টাকা — ঐচ্ছিক)' : 'Rate per CFT (BDT)'}
            </label>
            <input type="number" min="0" step="any" value={pricePerCft} onChange={(e) => setPricePerCft(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35">
            <div className="text-[14px] text-[#435652]">
              {bn ? 'মোট প্রয়োজনীয় মাটি / বালু' : 'Total Adjusted Volume'}
            </div>
            <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
              {formatLocalizedNumber(res.adjustedVolumeCft, lang, 2)} {bn ? 'সিএফটি (CFT)' : 'CFT'}
            </div>
            <div className="text-[14px] font-medium text-[#075F53] mt-1 tabular-nums">
              {bn
                ? `প্রায় ${formatLocalizedNumber(res.truckLoadsRoundedUp, 'bn')} গাড়ি (${formatLocalizedNumber(res.truckLoadsExact, 'bn', 2)} গাড়ি)`
                : `~${res.truckLoadsRoundedUp} truckloads (${res.truckLoadsExact} exact)`}
              {res.estimatedCost > 0 ? ` · ${formatTaka(res.estimatedCost, lang)}` : ''}
            </div>
          </div>

          <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8] text-[15px] tabular-nums">
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'মূল জ্যামিতিক আয়তন' : 'Exact Geometric Volume'}</span>
              <span className="font-semibold text-[#182B29]">{formatLocalizedNumber(res.exactVolumeCft, lang, 2)} {bn ? 'সিএফটি' : 'CFT'}</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-[#435652]">{bn ? 'ঘনমিটার (m³)' : 'Cubic Meters (m³)'}</span>
              <span className="font-semibold text-[#182B29]">{formatLocalizedNumber(res.adjustedVolumeCubicMeters, lang, 3)} m³</span>
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 4. MS ROD WEIGHT CALCULATOR
// ============================================================================
const ROD_DIAMETERS = [8, 10, 12, 16, 20, 22, 25, 32];

export function RodWeightCalculatorWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [rows, setRows] = useState<RodLineInput[]>([
    { id: 'rod-1', diameterMm: 16, lengthPerPiece: 39.5, lengthUnit: 'feet', piecesCount: 20 },
  ]);
  const [pricePerKg, setPricePerKg] = useState('96');

  const bn = lang === 'bn';
  const summary = calculateRodWeight(rows, Number(pricePerKg) || 0);

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="রডের ওজন"
      breadcrumbEn="MS Rod Weight"
      titleBn="এমএস রডের ওজন ক্যালকুলেটর (কেজি ও টন)"
      titleEn="MS Steel Rod Weight Calculator (kg & Ton)"
      sourceNoteBn="সিভিল ইঞ্জিনিয়ারিং মানক সূত্র: প্রতি মিটার রডের ওজন = D² ÷ ১৬২.২ কেজি এবং প্রতি ফুট রডের ওজন = D² ÷ ৫৩৩ কেজি (এখানে D হলো রডের ব্যাস মিলিমিটারে, ইস্পাতের ঘনত্ব ৭,৮৫০ কেজি/ঘনমিটার)।"
      sourceNoteEn="Standard steel formula (density 7,850 kg/m³): Weight per meter = D² ÷ 162.2 kg, Weight per foot = D² ÷ 533 kg (where D is diameter in mm)."
      relatedLinks={relatedExcluding('/calculators/rod-weight-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="space-y-3">
          {rows.map((row, idx) => {
            const rowRes = summary.rows[idx];
            return (
              <div key={row.id} className="p-4 rounded-lg bg-[#F5F7F6] border border-[#E3EAE8] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[14px] font-semibold text-[#182B29]">
                    {bn ? `রড #${toBanglaDigits(idx + 1)} (${toBanglaDigits(row.diameterMm)} মিমি)` : `Rod #${idx + 1} (${row.diameterMm} mm)`}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-[14px] font-semibold text-[#075F53] tabular-nums">
                      {formatLocalizedNumber(rowRes?.totalWeightKg ?? 0, lang, 2)} {bn ? 'কেজি' : 'kg'}
                    </span>
                    {rows.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setRows((prev) => prev.filter((r) => r.id !== row.id))}
                        aria-label="Remove rod row"
                        className="p-1.5 text-[#9D3028] hover:bg-[#FDF2F1] rounded-md"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                      {bn ? 'ব্যাস (মিমি)' : 'Diameter (mm)'}
                    </label>
                    <select
                      value={row.diameterMm}
                      onChange={(e) =>
                        setRows((prev) =>
                          prev.map((r) =>
                            r.id === row.id ? { ...r, diameterMm: Number(e.target.value) } : r
                          )
                        )
                      }
                      className={INPUT_CLASS}
                    >
                      {ROD_DIAMETERS.map((d) => (
                        <option key={d} value={d}>
                          {bn ? `${toBanglaDigits(d)} মিমি` : `${d} mm`}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                      {bn ? 'প্রতি রডের দৈর্ঘ্য' : 'Length per Rod'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={row.lengthPerPiece}
                      onChange={(e) =>
                        setRows((prev) =>
                          prev.map((r) =>
                            r.id === row.id ? { ...r, lengthPerPiece: Number(e.target.value) } : r
                          )
                        )
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                      {bn ? 'একক' : 'Unit'}
                    </label>
                    <select
                      value={row.lengthUnit}
                      onChange={(e) =>
                        setRows((prev) =>
                          prev.map((r) =>
                            r.id === row.id
                              ? { ...r, lengthUnit: e.target.value as 'feet' | 'meter' }
                              : r
                          )
                        )
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="feet">{bn ? 'ফুট (ft)' : 'Feet (ft)'}</option>
                      <option value="meter">{bn ? 'মিটার (m)' : 'Meter (m)'}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                      {bn ? 'সংখ্যা (পিস)' : 'Pieces'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={row.piecesCount}
                      onChange={(e) =>
                        setRows((prev) =>
                          prev.map((r) =>
                            r.id === row.id ? { ...r, piecesCount: Number(e.target.value) } : r
                          )
                        )
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <button
            type="button"
            onClick={() =>
              setRows((prev) => [
                ...prev,
                {
                  id: `rod-${Date.now()}`,
                  diameterMm: 12,
                  lengthPerPiece: 39.5,
                  lengthUnit: 'feet',
                  piecesCount: 10,
                },
              ])
            }
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-[15px] font-semibold text-[#075F53] bg-[#FFFFFF] border border-[#075F53] hover:bg-[#EDF5F3] rounded-lg min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>{bn ? 'আরেকটি সাইজ যোগ করুন' : 'Add Another Diameter'}</span>
          </button>

          <div className="w-full sm:w-64">
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'প্রতি কেজি রডের দাম (টাকা — ঐচ্ছিক)' : 'Price per kg (BDT — Optional)'}
            </label>
            <input type="number" min="0" step="any" value={pricePerKg} onChange={(e) => setPricePerKg(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div aria-live="polite" className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35">
          <div className="text-[14px] text-[#435652]">{bn ? 'মোট রডের ওজন' : 'Total Steel Weight'}</div>
          <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
            {formatLocalizedNumber(summary.totalWeightKg, lang, 2)} {bn ? 'কেজি' : 'kg'} ·{' '}
            {formatLocalizedNumber(summary.totalMetricTons, lang, 3)} {bn ? 'টন' : 'Tons'}
          </div>
          {summary.estimatedCost > 0 && (
            <div className="text-[14px] font-medium text-[#075F53] mt-1 tabular-nums">
              {bn ? 'আনুমানিক মোট দাম:' : 'Estimated Cost:'} {formatTaka(summary.estimatedCost, lang)}
            </div>
          )}
        </div>
      </div>
    </CalculatorShell>
  );
}

// ============================================================================
// 5. HOUSE CONSTRUCTION COST ESTIMATOR
// ============================================================================
const FINISH_PRESETS = [
  { id: 'structure', labelBn: 'শুধু স্ট্রাকচার (৳১,৩৫০/বর্গফুট)', labelEn: 'Grey Structure (~1,350/sq ft)', rate: 1350 },
  { id: 'standard', labelBn: 'স্ট্যান্ডার্ড ফিনিশিং (৳২,২০০/বর্গফুট)', labelEn: 'Standard Finish (~2,200/sq ft)', rate: 2200 },
  { id: 'premium', labelBn: 'প্রিমিয়াম ফিনিশিং (৳৩,০০০/বর্গফুট)', labelEn: 'Premium Finish (~3,000/sq ft)', rate: 3000 },
];

export function HouseCostCalculatorWorkspace({ onNavigate }: WorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [floorArea, setFloorArea] = useState('1200');
  const [floorsCount, setFloorsCount] = useState('2');
  const [ratePerSqFt, setRatePerSqFt] = useState('2200');
  const [extraCost, setExtraCost] = useState('250000');

  const bn = lang === 'bn';
  const res = calculateHouseConstructionCost({
    floorAreaSqFt: Number(floorArea) || 0,
    floorsCount: Number(floorsCount) || 0,
    ratePerSqFt: Number(ratePerSqFt) || 0,
    extraFoundationOrPilingCost: Number(extraCost) || 0,
  });

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="বাড়ি তৈরির খরচ"
      breadcrumbEn="House Cost"
      titleBn="বাড়ি তৈরির আনুমানিক খরচ ক্যালকুলেটর"
      titleEn="House Construction Cost Estimator"
      sourceNoteBn="নির্মাণ সামগ্রীর দাম, জেলাভেদে শ্রম মজুরি ও মাটির ধরন (পাইলিং) অনুযায়ী প্রকৃত খরচ পরিবর্তিত হয়। এটি প্রাথমিক বাজেট ধারণার জন্য—প্রতি বর্গফুট হার নিজের এলাকার দর অনুযায়ী সম্পাদনা করুন।"
      sourceNoteEn="Actual construction costs vary by district, soil/piling requirements, and material prices. Edit the per-sq-ft rate to match local contractor quotes."
      relatedLinks={relatedExcluding('/calculators/house-cost-calculator/')}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {FINISH_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setRatePerSqFt(String(p.rate))}
              className={`px-3 py-1.5 text-[14px] rounded-lg border font-medium ${
                ratePerSqFt === String(p.rate)
                  ? 'bg-[#075F53] text-white border-[#075F53]'
                  : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0] hover:border-[#075F53]'
              }`}
            >
              {bn ? p.labelBn : p.labelEn}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'প্রতি তলার মাপ (বর্গফুট)' : 'Floor Area (sq ft)'}
            </label>
            <input type="number" min="0" step="any" value={floorArea} onChange={(e) => setFloorArea(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'মোট তলা সংখ্যা' : 'Number of Floors'}
            </label>
            <input type="number" min="1" step="1" value={floorsCount} onChange={(e) => setFloorsCount(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'প্রতি বর্গফুট হার (টাকা)' : 'Cost per sq ft (BDT)'}
            </label>
            <input type="number" min="0" step="any" value={ratePerSqFt} onChange={(e) => setRatePerSqFt(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'পাইলিং / নকশা / অতিরিক্ত (টাকা)' : 'Piling / Design Extra (BDT)'}
            </label>
            <input type="number" min="0" step="any" value={extraCost} onChange={(e) => setExtraCost(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35">
            <div className="text-[14px] text-[#435652]">
              {bn
                ? `আনুমানিক মোট নির্মাণ বাজেট (${formatLocalizedNumber(res.totalBuiltUpSqFt, 'bn')} বর্গফুট)`
                : `Estimated Total Construction Budget (${res.totalBuiltUpSqFt.toLocaleString()} sq ft)`}
            </div>
            <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums mt-0.5">
              {formatTaka(res.grandTotalCost, lang)}
            </div>
          </div>

          <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8] text-[15px] tabular-nums">
            {res.breakdown.map((item) => (
              <div key={item.id} className="px-4 py-3 flex items-center justify-between gap-2">
                <span className="text-[#435652]">
                  {bn ? item.labelBn : item.labelEn}{' '}
                  <span className="text-[13px] text-[#667874]">
                    ({formatLocalizedNumber(item.percent, lang)}%)
                  </span>
                </span>
                <span className="font-semibold text-[#182B29] shrink-0">
                  {formatTaka(item.amount, lang)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}
