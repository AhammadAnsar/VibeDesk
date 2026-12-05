import React, { useState } from 'react';
import { useSiteLocale } from '../../../context/LocaleContext';
import { Plus, Trash2, Copy, Check } from 'lucide-react';
import { CalculatorShell, CalcRelatedLink } from './CalculatorShell';
import {
  calculateTimberVolume,
  TimberItemInput,
  TimberMode,
} from '../../../utils/batch2CalculatorLogic';
import {
  formatLocalizedNumber,
  formatTaka,
  copyTextSafely,
  toBanglaDigits,
} from '../../../utils/numberFormat';

interface TimberCalculatorWorkspaceProps {
  onNavigate?: (path: string) => void;
}

export function TimberCalculatorWorkspace({ onNavigate }: TimberCalculatorWorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [activeMode, setActiveMode] = useState<TimberMode>(() => {
    if (typeof window === 'undefined') return 'round-log';
    return new URLSearchParams(window.location.search).get('mode') === 'sawn'
      ? 'sawn'
      : 'round-log';
  });
  const [rows, setRows] = useState<TimberItemInput[]>([
    {
      id: 't-1',
      mode: activeMode,
      lengthFt: 10,
      girthInches: 48,
      widthInches: 6,
      thicknessInches: 2,
      quantity: 1,
    },
  ]);
  const [ratePerCft, setRatePerCft] = useState<string>('2200');
  const [copied, setCopied] = useState(false);

  const bn = lang === 'bn';

  const handleModeChange = (next: TimberMode) => {
    setActiveMode(next);
    setRows((prev) => prev.map((r) => ({ ...r, mode: next })));
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (next === 'round-log') url.searchParams.delete('mode');
      else url.searchParams.set('mode', next);
      window.history.replaceState({}, '', `${url.pathname}${url.search}`);
    }
  };

  const result = calculateTimberVolume(rows, Number(ratePerCft) || 0);

  const handleCopy = async () => {
    const text = bn
      ? `কাঠের হিসাব (${activeMode === 'round-log' ? 'গোল কাঠ — হপাস সূত্র' : 'চিরাই কাঠ'}): মোট ${formatLocalizedNumber(result.totalCft, 'bn', 3)} সিএফটি (ঘনফুট) | ${formatLocalizedNumber(result.totalCubicMeters, 'bn', 3)} ঘনমিটার${result.totalCost > 0 ? ` | আনুমানিক মূল্য ${formatTaka(result.totalCost, 'bn')}` : ''}`
      : `Timber Volume (${activeMode === 'round-log' ? 'Round Log Hoppus' : 'Sawn CFT'}): ${result.totalCft} CFT (${result.totalCubicMeters} m³)${result.totalCost > 0 ? ` | Estimated Cost: ${formatTaka(result.totalCost, 'en')}` : ''}`;
    await copyTextSafely(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const relatedLinks: CalcRelatedLink[] = [
    {
      path: '/calculators/land-calculator/',
      labelBn: 'জমি পরিমাপ ক্যালকুলেটর',
      labelEn: 'Land Area Calculator',
      noteBn: 'শতক, কাঠা, বিঘা ও খতিয়ান অংশ',
      noteEn: 'Shotok, Katha, Bigha & Khatian',
    },
    {
      path: '/calculators/brick-calculator/',
      labelBn: 'ইটের হিসাব ক্যালকুলেটর',
      labelEn: 'Brick Calculator',
      noteBn: 'দেয়ালের দৈর্ঘ্য ও উচ্চতায় ইট',
      noteEn: 'Wall bricks, cement & sand',
    },
    {
      path: '/calculators/house-cost-calculator/',
      labelBn: 'বাড়ি তৈরির খরচের হিসাব',
      labelEn: 'House Cost Estimator',
      noteBn: 'বর্গফুট ও তলা অনুযায়ী আনুমানিক বাজেট',
      noteEn: 'Floor area & finish tier estimate',
    },
  ];

  const inputClass =
    'w-full px-3 py-2.5 text-[16px] tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg text-[#182B29] focus:outline-2 focus:outline-[#12649A]';

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      breadcrumbBn="কাঠের হিসাব"
      breadcrumbEn="Timber Volume"
      titleBn="কাঠ পরিমাপ (CFT) ক্যালকুলেটর"
      titleEn="Timber Volume (CFT) Calculator"
      modes={[
        { id: 'round-log', labelBn: 'গোল কাঠ (বেড় / হপাস)', labelEn: 'Round Log (Hoppus)' },
        { id: 'sawn', labelBn: 'চিরাই কাঠ / তক্তা', labelEn: 'Sawn Timber / Plank' },
      ]}
      activeMode={activeMode}
      onModeChange={(id) => handleModeChange(id as TimberMode)}
      sourceNoteBn={
        activeMode === 'round-log'
          ? 'গোল কাঠের হপাস (Hoppus / কোয়ার্টার-গার্থ) সূত্র: (গোল বেড় ইঞ্চি ÷ ৪)² × দৈর্ঘ্য ফুট ÷ ১৪৪ = ঘনফুট (CFT)। গোল কাঠের মাঝামাঝি অংশে (ছাল বাদ দিয়ে) ফিতা ধরে বেড় মাপুন।'
          : 'চিরাই কাঠের সূত্র: (পুরুত্ব ইঞ্চি × প্রস্থ ইঞ্চি × দৈর্ঘ্য ফুট) ÷ ১৪৪ = ঘনফুট (CFT)।'
      }
      sourceNoteEn={
        activeMode === 'round-log'
          ? 'Round log Hoppus / quarter-girth formula: (Mid-girth in inches ÷ 4)² × Length in feet ÷ 144 = CFT. Measure girth at the middle of the log (under bark).'
          : 'Sawn timber formula: (Thickness in inches × Width in inches × Length in feet) ÷ 144 = CFT.'
      }
      relatedLinks={relatedLinks}
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        <div className="space-y-3">
          {rows.map((row, idx) => {
            const rowRes = result.items[idx];
            return (
              <div
                key={row.id}
                className="p-4 rounded-lg bg-[#F5F7F6] border border-[#E3EAE8] space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[14px] font-semibold text-[#182B29]">
                    {bn
                      ? `${activeMode === 'round-log' ? 'গোল কাঠ' : 'তক্তা / চিরাই'} #${toBanglaDigits(idx + 1)}`
                      : `${activeMode === 'round-log' ? 'Log' : 'Plank'} #${idx + 1}`}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-[14px] font-semibold text-[#075F53] tabular-nums">
                      {formatLocalizedNumber(rowRes?.totalCft ?? 0, lang, 3)}{' '}
                      {bn ? 'সিএফটি' : 'CFT'}
                    </span>
                    {rows.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setRows((prev) => prev.filter((r) => r.id !== row.id))}
                        aria-label="Remove item"
                        className="p-1.5 text-[#9D3028] hover:bg-[#FDF2F1] rounded-md"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {activeMode === 'round-log' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                    <div>
                      <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                        {bn ? 'গোল বেড় (ইঞ্চি)' : 'Mid Girth (Inches)'}
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={row.girthInches ?? ''}
                        onChange={(e) =>
                          setRows((prev) =>
                            prev.map((r) =>
                              r.id === row.id ? { ...r, girthInches: Number(e.target.value) } : r
                            )
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                        {bn ? 'দৈর্ঘ্য (ফুট)' : 'Length (Feet)'}
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={row.lengthFt}
                        onChange={(e) =>
                          setRows((prev) =>
                            prev.map((r) =>
                              r.id === row.id ? { ...r, lengthFt: Number(e.target.value) } : r
                            )
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                        {bn ? 'সংখ্যা (পিস)' : 'Quantity (Pieces)'}
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={row.quantity}
                        onChange={(e) =>
                          setRows((prev) =>
                            prev.map((r) =>
                              r.id === row.id ? { ...r, quantity: Number(e.target.value) } : r
                            )
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
                    <div>
                      <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                        {bn ? 'পুরুত্ব (ইঞ্চি)' : 'Thickness (in)'}
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={row.thicknessInches ?? ''}
                        onChange={(e) =>
                          setRows((prev) =>
                            prev.map((r) =>
                              r.id === row.id
                                ? { ...r, thicknessInches: Number(e.target.value) }
                                : r
                            )
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                        {bn ? 'প্রস্থ (ইঞ্চি)' : 'Width (in)'}
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={row.widthInches ?? ''}
                        onChange={(e) =>
                          setRows((prev) =>
                            prev.map((r) =>
                              r.id === row.id ? { ...r, widthInches: Number(e.target.value) } : r
                            )
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                        {bn ? 'দৈর্ঘ্য (ফুট)' : 'Length (ft)'}
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={row.lengthFt}
                        onChange={(e) =>
                          setRows((prev) =>
                            prev.map((r) =>
                              r.id === row.id ? { ...r, lengthFt: Number(e.target.value) } : r
                            )
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-[14px] font-medium text-[#182B29] mb-1">
                        {bn ? 'সংখ্যা (পিস)' : 'Pieces'}
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={row.quantity}
                        onChange={(e) =>
                          setRows((prev) =>
                            prev.map((r) =>
                              r.id === row.id ? { ...r, quantity: Number(e.target.value) } : r
                            )
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}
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
                  id: `t-${Date.now()}`,
                  mode: activeMode,
                  lengthFt: 10,
                  girthInches: 40,
                  widthInches: 6,
                  thicknessInches: 1.5,
                  quantity: 1,
                },
              ])
            }
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-[15px] font-semibold text-[#075F53] bg-[#FFFFFF] border border-[#075F53] hover:bg-[#EDF5F3] rounded-lg min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>{bn ? 'আরেকটি কাঠ যোগ করুন' : 'Add Another Piece'}</span>
          </button>

          <div className="w-full sm:w-64">
            <label htmlFor="timber-rate" className="block text-[14px] font-medium text-[#182B29] mb-1">
              {bn ? 'প্রতি সিএফটি দর (টাকা — ঐচ্ছিক)' : 'Rate per CFT (BDT — Optional)'}
            </label>
            <input
              id="timber-rate"
              type="number"
              min="0"
              value={ratePerCft}
              onChange={(e) => setRatePerCft(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        {/* Result Area */}
        <div aria-live="polite" className="space-y-3 pt-2 border-t border-[#E3EAE8]">
          <div className="p-5 rounded-lg bg-[#EDF5F3] border border-[#075F53]/35 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[14px] text-[#435652]">
                {bn ? 'মোট কাঠের পরিমাণ' : 'Total Timber Volume'}
              </div>
              <div className="text-[28px] sm:text-[32px] font-bold text-[#182B29] tabular-nums leading-[1.25] mt-0.5">
                {formatLocalizedNumber(result.totalCft, lang, 3)} {bn ? 'সিএফটি (ঘনফুট)' : 'CFT'}
              </div>
              <div className="text-[14px] text-[#435652] mt-1 tabular-nums">
                {formatLocalizedNumber(result.totalCubicMeters, lang, 3)}{' '}
                {bn ? 'ঘনমিটার (m³)' : 'Cubic Meters (m³)'}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[14px] font-semibold text-[#075F53] bg-[#FFFFFF] border border-[#C7D3D0] hover:border-[#075F53] rounded-lg min-h-[42px]"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? (bn ? 'কপি হয়েছে' : 'Copied') : bn ? 'ফলাফল কপি করুন' : 'Copy Result'}</span>
            </button>
          </div>

          {result.totalCost > 0 && (
            <div className="border border-[#E3EAE8] rounded-lg divide-y divide-[#E3EAE8]">
              <div className="px-4 py-3 flex items-center justify-between text-[15px]">
                <span className="text-[#435652]">{bn ? 'আনুমানিক মোট মূল্য' : 'Estimated Total Cost'}</span>
                <span className="font-bold text-[#075F53] tabular-nums">
                  {formatTaka(result.totalCost, lang)}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </CalculatorShell>
  );
}
