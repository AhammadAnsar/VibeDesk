import React, { useEffect } from 'react';
import { ChevronRight } from 'lucide-react';
import {
  ToolDefinition,
  getCategoryBySlug,
  getRelatedTools,
} from '../data/toolRegistry';
import { getLocalizedCategory, getLocalizedTool } from '../data/toolLocalization';
import { useSiteLocale } from '../context/LocaleContext';
import { recordToolVisit } from '../utils/localUsage';
import { ToolCard } from '../components/ToolCard';
import { AdSlot } from '../components/AdSlot';
import { PdfToolRunner } from '../components/workspaces/PdfToolRunner';
import { ImageToolRunner } from '../components/workspaces/ImageToolRunner';
import { CalculatorToolRunner } from '../components/workspaces/CalculatorToolRunner';
import { ConverterToolRunner } from '../components/workspaces/ConverterToolRunner';
import { TextToolRunner } from '../components/workspaces/TextToolRunner';
import { FileUtilityRunner } from '../components/workspaces/FileUtilityRunner';

interface ToolPageViewProps {
  tool: ToolDefinition;
  onNavigate: (path: string) => void;
}

const SELF_CONTAINED_CALCULATOR_IDS = new Set<string>([
  'bd-salary-calculator',
  'mpo-salary-calculator',
  'age-calculator',
  'bd-land-calculator',
  'gpa-cgpa-calculator',
  'date-difference-calculator',
  'basic-calculator',
  'percentage-calculator',
  'loan-emi-calculator',
  'timber-calculator',
  'gold-calculator',
  'brick-calculator',
  'tiles-calculator',
  'soil-sand-calculator',
  'rod-weight-calculator',
  'house-cost-calculator',
  'cash-out-charge-calculator',
  'compound-interest-calculator',
  'budget-calculator',
  'daily-profit-calculator',
  'deed-registration-fee-calculator',
  'land-tax-calculator',
  'brta-vehicle-fee-calculator',
  'pension-gratuity-calculator',
  'prl-retirement-calculator',
  'gpf-calculator',
  'sanchaypatra-calculator',
  'dps-calculator',
  'income-tax-calculator',
  'postal-rate-calculator',
  'insurance-premium-calculator',
  'ibas-tada-calculator',
  'inheritance-calculator',
  'zakat-calculator',
  'pregnancy-calculator',
  'period-ovulation-calculator',
  'bmi-calculator',
  'calorie-calculator',
  'egfr-calculator',
  'solar-calculator',
  'cattle-weight-calculator',
  'bearing-size-finder',
  'cricket-nrr-calculator',
  'zodiac-calculator',
  'calculator-buying-exam-guide',
]);

export function ToolPageView({ tool, onNavigate }: ToolPageViewProps) {
  const { locale } = useSiteLocale();
  const isBn = locale === 'bn';
  const category = getCategoryBySlug(tool.category);
  const locCat = category ? getLocalizedCategory(category, locale) : null;
  const locTool = getLocalizedTool(tool, locale);
  const relatedTools = getRelatedTools(tool, 3);

  useEffect(() => {
    recordToolVisit(tool.id);
  }, [tool.id]);

  const renderWorkspace = () => {
    switch (tool.category) {
      case 'pdf':
        return <PdfToolRunner tool={tool} />;
      case 'images':
        return <ImageToolRunner tool={tool} />;
      case 'calculators':
        return <CalculatorToolRunner tool={tool} onNavigate={onNavigate} />;
      case 'converters':
        return <ConverterToolRunner tool={tool} />;
      case 'text-tools':
        return <TextToolRunner tool={tool} />;
      case 'file-utilities':
        return <FileUtilityRunner tool={tool} />;
    }
  };

  const isSelfContainedCalculator = SELF_CONTAINED_CALCULATOR_IDS.has(tool.id);

  return (
    <div
      className={`max-w-[1200px] mx-auto px-4 sm:px-6 ${
        isSelfContainedCalculator ? 'py-5 sm:py-7 space-y-6' : 'py-5 sm:py-7 space-y-8'
      }`}
    >
      {/* 1. Single Breadcrumb (omitted when self-contained CalculatorShell renders its own) */}
      {!isSelfContainedCalculator && (
        <nav
          aria-label={isBn ? 'অবস্থান পথ' : 'Breadcrumb'}
          className="flex flex-wrap items-center gap-1.5 text-sm text-[#435652]"
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="hover:text-[#075F53] hover:underline underline-offset-2"
          >
            {isBn ? 'হোম' : 'Home'}
          </a>
          <ChevronRight className="w-4 h-4 text-[#435652]/70" aria-hidden="true" />
          <a
            href={`/${tool.category}/`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(`/${tool.category}/`);
            }}
            className="hover:text-[#075F53] hover:underline underline-offset-2"
          >
            {locCat?.name}
          </a>
          <ChevronRight className="w-4 h-4 text-[#435652]/70" aria-hidden="true" />
          <span className="font-medium text-[#182B29]">{locTool.name}</span>
        </nav>
      )}

      {/* 2. Title & first useful control directly together on entry */}
      {!isSelfContainedCalculator && (
        <header className="space-y-1">
          <h1 className="text-[26px] sm:text-[32px] font-bold text-[#182B29] leading-[1.22]">
            {locTool.name}
          </h1>
          <p className="text-base text-[#435652] max-w-2xl leading-relaxed">
            {locTool.shortDescription}
          </p>
        </header>
      )}

      {/* 3. Main Interactive Workspace */}
      <section aria-label={`${locTool.name} workspace`}>{renderWorkspace()}</section>

      {/* Safe AdSlot separation below workspace (disabled by default) */}
      <AdSlot slotId={`tool-below-${tool.id}`} format="horizontal" enabled={false} />

      {/* 4. Practical Notes & FAQs after the task (concise, no repetitive 3-card boilerplate) */}
      {!isSelfContainedCalculator && (
        <>
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="bg-[#F5F7F6] border border-[#E3EAE8] rounded-xl p-5 space-y-3">
              <h2 className="text-base font-bold text-[#182B29]">
                {isBn ? 'ব্যবহারের ধাপ' : 'How it works'}
              </h2>
              <ol className="space-y-2 text-sm text-[#435652] leading-relaxed list-decimal list-inside">
                {tool.instructions.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="bg-[#F5F7F6] border border-[#E3EAE8] rounded-xl p-5 space-y-3">
              <h2 className="text-base font-bold text-[#182B29]">
                {isBn ? 'সমর্থিত ফরম্যাট ও নোট' : 'Formats & notes'}
              </h2>
              <div className="space-y-1.5 text-sm text-[#435652]">
                <div>
                  <strong className="text-[#182B29]">{isBn ? 'ইনপুট:' : 'Inputs:'}</strong>{' '}
                  {tool.supportedInputs.join(', ')}
                </div>
                <div>
                  <strong className="text-[#182B29]">{isBn ? 'আউটপুট:' : 'Outputs:'}</strong>{' '}
                  {tool.supportedOutputs.join(', ')}
                </div>
              </div>
              {tool.limitations.length > 0 && (
                <ul className="space-y-1.5 pt-2 border-t border-[#E3EAE8] text-sm text-[#435652] list-disc list-inside">
                  {tool.limitations.map((lim, i) => (
                    <li key={i}>{lim}</li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {tool.faqs.length > 0 && (
            <section className="border-t border-[#E3EAE8] pt-6 space-y-4">
              <h2 className="text-lg font-bold text-[#182B29]">
                {isBn ? 'সাধারণ প্রশ্নোত্তর' : 'Frequently asked questions'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {tool.faqs.map((faq) => (
                  <div key={faq.question} className="space-y-1">
                    <h3 className="text-base font-semibold text-[#182B29]">{faq.question}</h3>
                    <p className="text-sm text-[#435652] leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Related Tools after the task */}
          {relatedTools.length > 0 && (
            <section className="border-t border-[#E3EAE8] pt-6 space-y-4">
              <h2 className="text-lg font-bold text-[#182B29]">
                {isBn
                  ? `${locCat?.shortName || ''} বিভাগের আরও টুলস`
                  : `More in ${locCat?.name || tool.category}`}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {relatedTools.map((rel) => (
                  <ToolCard key={rel.id} tool={rel} onNavigate={onNavigate} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
