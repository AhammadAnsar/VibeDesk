import React from 'react';
import { ChevronRight, ArrowRight } from 'lucide-react';
import { CalcLang } from '../../../utils/numberFormat';
import { useSiteLocale } from '../../../context/LocaleContext';

export interface CalcModeTab {
  id: string;
  labelBn: string;
  labelEn: string;
}

export interface CalcRelatedLink {
  path: string;
  labelBn: string;
  labelEn: string;
  noteBn?: string;
  noteEn?: string;
}

interface CalculatorShellProps {
  /** Optional explicit override; defaults to site-wide LocaleContext */
  lang?: CalcLang;
  onLangChange?: (lang: CalcLang) => void;
  titleBn: string;
  titleEn: string;
  breadcrumbBn: string;
  breadcrumbEn: string;
  modes?: CalcModeTab[];
  activeMode?: string;
  onModeChange?: (modeId: string) => void;
  onNavigate?: (path: string) => void;
  relatedLinks?: CalcRelatedLink[];
  sourceNoteBn?: string;
  sourceNoteEn?: string;
  children: React.ReactNode;
}

/**
 * Shared DESIGN.md-compliant shell for all VibeDesk calculators.
 * - Defaults to site-wide LocaleContext (English default; controlled by the single visible header English / বাংলা switch).
 * - Renders zero duplicate language switches, zero purple accents, and Source Sans 3 + Noto Sans Bengali typography.
 */
export function CalculatorShell({
  lang: propLang,
  titleBn,
  titleEn,
  breadcrumbBn,
  breadcrumbEn,
  modes,
  activeMode,
  onModeChange,
  onNavigate,
  relatedLinks,
  sourceNoteBn,
  sourceNoteEn,
  children,
}: CalculatorShellProps) {
  const { locale } = useSiteLocale();
  const lang = propLang ?? locale;

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (!onNavigate) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="vd-calc-root space-y-6">
      {/* Single clean breadcrumb */}
      <nav
        aria-label={lang === 'bn' ? 'অবস্থান পথ' : 'Breadcrumb'}
        className="flex flex-wrap items-center gap-1.5 text-sm text-[#435652]"
      >
        <a
          href="/"
          onClick={(e) => handleLink(e, '/')}
          className="hover:text-[#075F53] underline-offset-2 hover:underline"
        >
          {lang === 'bn' ? 'হোম' : 'Home'}
        </a>
        <ChevronRight className="w-4 h-4 text-[#435652]/70 shrink-0" aria-hidden="true" />
        <a
          href="/calculators/"
          onClick={(e) => handleLink(e, '/calculators/')}
          className="hover:text-[#075F53] underline-offset-2 hover:underline"
        >
          {lang === 'bn' ? 'ক্যালকুলেটর' : 'Calculators'}
        </a>
        <ChevronRight className="w-4 h-4 text-[#435652]/70 shrink-0" aria-hidden="true" />
        <span className="font-medium text-[#182B29]">
          {lang === 'bn' ? breadcrumbBn : breadcrumbEn}
        </span>
      </nav>

      {/* Top row: single result-oriented H1 (global header owns the English / বাংলা switch) */}
      <header>
        <h1 className="text-[26px] sm:text-[32px] font-bold text-[#182B29] leading-[1.22]">
          {lang === 'bn' ? titleBn : titleEn}
        </h1>
      </header>

      {/* Optional compact mode selector */}
      {modes && modes.length > 1 && onModeChange && (
        <div
          role="tablist"
          aria-label={lang === 'bn' ? 'হিসাবের ধরন' : 'Calculation mode'}
          className="flex flex-wrap gap-2 border-b border-[#E3EAE8] pb-3"
        >
          {modes.map((m) => {
            const isActive = m.id === activeMode;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onModeChange(m.id)}
                className={`px-4 py-2 text-sm sm:text-base font-semibold rounded-lg border min-h-[44px] transition-colors ${
                  isActive
                    ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                    : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0] hover:bg-[#F5F7F6]'
                }`}
              >
                {lang === 'bn' ? m.labelBn : m.labelEn}
              </button>
            );
          })}
        </div>
      )}

      {/* Main calculator workspace */}
      <div className="bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl p-5 sm:p-7 space-y-6">
        {children}
      </div>

      {/* Policy / formula / effective date source line */}
      {(sourceNoteBn || sourceNoteEn) && (
        <div className="bg-[#F5F7F6] border border-[#E3EAE8] rounded-xl px-4 py-3.5 text-sm text-[#435652]">
          {lang === 'bn' ? sourceNoteBn : sourceNoteEn}
        </div>
      )}

      {/* Related tasks */}
      {relatedLinks && relatedLinks.length > 0 && (
        <section
          className="pt-2 space-y-3"
          aria-label={lang === 'bn' ? 'সংশ্লিষ্ট হিসাব' : 'Related calculators'}
        >
          <h2 className="text-lg font-bold text-[#182B29]">
            {lang === 'bn' ? 'সংশ্লিষ্ট হিসাব' : 'Related calculators'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {relatedLinks.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLink(e, item.path)}
                className="group bg-[#FFFFFF] border border-[#C7D3D0] hover:border-[#075F53] rounded-xl p-4 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-base font-semibold text-[#182B29] group-hover:text-[#075F53]">
                    {lang === 'bn' ? item.labelBn : item.labelEn}
                  </div>
                  {(item.noteBn || item.noteEn) && (
                    <div className="text-sm text-[#435652] mt-0.5 truncate">
                      {lang === 'bn' ? item.noteBn : item.noteEn}
                    </div>
                  )}
                </div>
                <ArrowRight
                  className="w-4 h-4 text-[#435652] group-hover:text-[#075F53] shrink-0"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
