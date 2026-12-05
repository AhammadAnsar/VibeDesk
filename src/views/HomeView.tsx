import React, { useState } from 'react';
import { Search, ArrowRight, RotateCcw, FileText } from 'lucide-react';
import {
  getPublishedTools,
  getToolById,
  normalizeBanglaSearchText,
} from '../data/toolRegistry';
import {
  getLocalizedTool,
  getToolBilingualSearchText,
} from '../data/toolLocalization';
import { getPublishedForms, searchPublishedForms } from '../data/formRegistry';
import { getFrequentToolRecords, clearLocalToolHistory } from '../utils/localUsage';
import { useSiteLocale } from '../context/LocaleContext';
import { toBanglaDigits } from '../utils/numberFormat';
import { ToolCard } from '../components/ToolCard';
import { ToolIcon } from '../components/ToolIcon';
import { HomeCategoryCarousel } from '../components/HomeCategoryCarousel';
import {
  HomeEditorialArtwork,
  ScholarshipFormPreviewArtwork,
} from '../components/ToolThumbnail';

interface HomeViewProps {
  onNavigate: (path: string) => void;
}

const SELECTED_TOOL_IDS = [
  'merge-pdf',
  'split-pdf',
  'resize-image',
  'compress-image',
  'age-calculator',
  'bd-land-calculator',
  'bd-salary-calculator',
  'deed-registration-fee-calculator',
];

const FIRST_VIEWPORT_TASKS = [
  { id: 'merge-pdf', path: '/pdf/merge-pdf/', labelEn: 'Merge PDF', labelBn: 'পিডিএফ একত্র করুন' },
  { id: 'compress-image', path: '/images/compress-image/', labelEn: 'Compress Image', labelBn: 'ছবি ছোট করুন' },
  { id: 'age-calculator', path: '/calculators/age-calculator/', labelEn: 'Age Calculator', labelBn: 'বয়স ক্যালকুলেটর' },
  { id: 'bd-land-calculator', path: '/calculators/land-calculator/', labelEn: 'Land Measurement', labelBn: 'জমি পরিমাপ' },
];

export function HomeView({ onNavigate }: HomeViewProps) {
  const { locale } = useSiteLocale();
  const [heroQuery, setHeroQuery] = useState('');
  const [frequentRecords, setFrequentRecords] = useState(() => getFrequentToolRecords(4));

  const trimmedQuery = heroQuery.trim();
  const normalizedQuery = normalizeBanglaSearchText(trimmedQuery);

  const liveToolResults = normalizedQuery
    ? getPublishedTools()
        .filter((tool) => {
          const hay = normalizeBanglaSearchText(getToolBilingualSearchText(tool));
          return normalizedQuery
            .split(' ')
            .filter(Boolean)
            .every((tok) => hay.includes(tok));
        })
        .slice(0, 6)
    : [];

  const liveFormResults = trimmedQuery ? searchPublishedForms(trimmedQuery).slice(0, 3) : [];
  const publishedFormsCount = getPublishedForms().length;

  const selectedTools = SELECTED_TOOL_IDS.map((id) => getToolById(id)).filter(
    (t): t is NonNullable<typeof t> => Boolean(t)
  );

  const quickTasks = FIRST_VIEWPORT_TASKS.map((item) => {
    const tool = getToolById(item.id);
    return tool ? { tool, path: item.path, labelEn: item.labelEn, labelBn: item.labelBn } : null;
  }).filter(
    (
      x
    ): x is {
      tool: NonNullable<ReturnType<typeof getToolById>>;
      path: string;
      labelEn: string;
      labelBn: string;
    } => Boolean(x)
  );

  const frequentTools = frequentRecords
    .map((rec) => {
      const tool = getToolById(rec.toolId);
      return tool ? { tool, count: rec.count } : null;
    })
    .filter(
      (item): item is { tool: NonNullable<ReturnType<typeof getToolById>>; count: number } =>
        Boolean(item)
    );

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (liveToolResults.length > 0) {
      const first = liveToolResults[0];
      onNavigate(`/${first.category}/${first.slug}/`);
    } else if (liveFormResults.length > 0) {
      onNavigate(`/forms/${liveFormResults[0].slug}/`);
    }
  };

  const fmtCount = (n: number) => (locale === 'bn' ? toBanglaDigits(n) : String(n));

  return (
    <div className="bg-[#FFFFFF] pb-12">
      {/* 1. Opening Band: Direct heading + labeled search + working tasks above the fold (desktop editorial artwork collapses on mobile) */}
      <section className="border-b border-[#E3EAE8] bg-[#FFFFFF]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-7 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-2.5">
                <h1 className="text-[28px] sm:text-[40px] font-bold text-[#182B29] leading-[1.18]">
                  {locale === 'bn'
                    ? 'ফাইল, ফরম ও হিসাবের টুলস'
                    : 'Tools for files, forms and calculations'}
                </h1>
                <p className="text-base sm:text-lg text-[#435652] max-w-xl leading-relaxed">
                  {locale === 'bn'
                    ? 'পিডিএফ সাজানো, ছবি রিসাইজ, সরকারি ফরম পূরণ এবং দৈনন্দিন ও বাংলাদেশের হিসাব সরাসরি আপনার ব্রাউজারে।'
                    : 'Work with PDFs, resize photos, fill official forms, and run everyday or Bangladesh-specific calculations locally in your browser.'}
                </p>
              </div>

              {/* Visible labeled search input with concrete example */}
              <div className="relative max-w-xl">
                <form onSubmit={handleHeroSearchSubmit} className="space-y-1.5">
                  <label
                    htmlFor="home-tool-search"
                    className="block text-sm font-semibold text-[#182B29]"
                  >
                    {locale === 'bn'
                      ? 'কাজ বা টুলের নাম লিখুন (যেমন: ছবি ছোট করা)'
                      : 'Search by task or tool (for example: compress image)'}
                  </label>
                  <div className="relative flex items-center">
                    <Search
                      className="w-5 h-5 text-[#435652] absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="home-tool-search"
                      type="search"
                      value={heroQuery}
                      onChange={(e) => setHeroQuery(e.target.value)}
                      placeholder={
                        locale === 'bn'
                          ? 'যেমন: ছবি ছোট করা, পিডিএফ একত্র, বয়স, জমি...'
                          : 'e.g. compress image, merge pdf, age, land...'
                      }
                      className="w-full pl-11 pr-24 py-3 text-base text-[#182B29] bg-[#FFFFFF] border border-[#C7D3D0] hover:border-[#075F53] rounded-lg min-h-[48px] placeholder:text-[#435652]/70 transition-colors"
                    />
                    <button
                      type="submit"
                      className="absolute right-1.5 px-4 py-2 text-sm font-semibold text-[#FFFFFF] bg-[#075F53] hover:bg-[#054A41] rounded-md min-h-[38px] transition-colors whitespace-nowrap"
                    >
                      {locale === 'bn' ? 'খুঁজুন' : 'Search'}
                    </button>
                  </div>
                </form>

                {/* Live Bilingual Search Results */}
                {trimmedQuery && (
                  <div className="absolute left-0 right-0 mt-2 bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl shadow-lg z-20 p-2">
                    {liveToolResults.length > 0 || liveFormResults.length > 0 ? (
                      <ul className="divide-y divide-[#E3EAE8]">
                        {liveToolResults.map((tool) => {
                          const loc = getLocalizedTool(tool, locale);
                          return (
                            <li key={tool.id}>
                              <button
                                type="button"
                                onClick={() => onNavigate(`/${tool.category}/${tool.slug}/`)}
                                className="w-full flex items-center justify-between gap-3 px-3 py-2.5 hover:bg-[#EDF5F3] rounded-lg text-left transition-colors"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className="w-8 h-8 rounded-md bg-[#EDF5F3] text-[#075F53] flex items-center justify-center shrink-0">
                                    <ToolIcon name={tool.icon} className="w-4 h-4" />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="text-sm font-semibold text-[#182B29] truncate">
                                      {loc.name}
                                    </div>
                                    <div className="text-xs text-[#435652] truncate">
                                      {loc.shortDescription}
                                    </div>
                                  </div>
                                </div>
                                <ArrowRight className="w-4 h-4 text-[#075F53] shrink-0" aria-hidden="true" />
                              </button>
                            </li>
                          );
                        })}
                        {liveFormResults.map((form) => (
                          <li key={`form-${form.id}`}>
                            <button
                              type="button"
                              onClick={() => onNavigate(`/forms/${form.slug}/`)}
                              className="w-full flex items-center justify-between gap-3 px-3 py-2.5 hover:bg-[#EDF5F3] rounded-lg text-left transition-colors"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-8 h-8 rounded-md bg-[#EDF5F3] text-[#075F53] flex items-center justify-center shrink-0">
                                  <FileText className="w-4 h-4" aria-hidden="true" />
                                </div>
                                <div className="min-w-0">
                                  <div className="text-sm font-semibold text-[#182B29] truncate">
                                    {locale === 'bn' ? form.bengaliTitle : form.title}
                                  </div>
                                  <div className="text-xs text-[#435652] truncate">
                                    {locale === 'bn' ? 'সরকারি ফরম পূরণ' : 'Official Form Filler'}
                                  </div>
                                </div>
                              </div>
                              <ArrowRight className="w-4 h-4 text-[#075F53] shrink-0" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="py-4 px-3 text-center text-sm text-[#435652]">
                        {locale === 'bn'
                          ? `“${trimmedQuery}” নামে কোনো টুল পাওয়া যায়নি। চেষ্টা করুন: ছবি ছোট করা, পিডিএফ, বয়স, জমি।`
                          : `No tools found for "${trimmedQuery}". Try: compress image, merge pdf, age, land.`}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Immediate working tasks visible within the first mobile viewport */}
              <div className="pt-1">
                <div className="text-xs font-semibold text-[#435652] mb-2.5">
                  {locale === 'bn' ? 'সরাসরি শুরু করুন' : 'Start a task'}
                </div>
                <div className="grid grid-cols-1 min-[350px]:grid-cols-2 gap-2.5">
                  {quickTasks.map(({ tool, path, labelEn, labelBn }) => {
                    return (
                      <a
                        key={tool.id}
                        href={path}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(path);
                        }}
                        className="group flex items-center gap-2.5 p-3 bg-[#F5F7F6] hover:bg-[#EDF5F3] border border-[#C7D3D0] hover:border-[#075F53] rounded-lg transition-colors min-h-[52px] min-w-0"
                      >
                        <div className="w-8 h-8 rounded-md bg-[#FFFFFF] border border-[#E3EAE8] text-[#075F53] flex items-center justify-center shrink-0">
                          <ToolIcon name={tool.icon} className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-semibold text-[#182B29] group-hover:text-[#075F53] leading-snug min-w-0 break-words">
                          {locale === 'bn' ? labelBn : labelEn}
                        </span>
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Desktop Signature Editorial Artwork — collapses on mobile so tasks stay above the fold */}
            <div className="hidden lg:block lg:col-span-5">
              <HomeEditorialArtwork />
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 sm:pt-14 space-y-14 sm:space-y-16">
        {/* 2. Device-local Recents — rendered ONLY when real device-local history exists */}
        {frequentTools.length > 0 && (
          <section aria-labelledby="recent-tools-heading" className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="recent-tools-heading"
                className="text-xl font-bold text-[#182B29]"
              >
                {locale === 'bn' ? 'সম্প্রতি ব্যবহৃত' : 'Recent on this device'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  clearLocalToolHistory();
                  setFrequentRecords([]);
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#435652] hover:text-[#182B29]"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{locale === 'bn' ? 'ইতিহাস মুছুন' : 'Clear history'}</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {frequentTools.map(({ tool, count }) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  onNavigate={onNavigate}
                  compact
                  usageCount={count}
                />
              ))}
            </div>
          </section>
        )}

        {/* 3. Eight-Card Category Carousel (4x2 Desktop, 2x4 Mobile/Tablet) */}
        <section aria-labelledby="categories-heading" className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="categories-heading"
              className="text-xl sm:text-2xl font-bold text-[#182B29]"
            >
              {locale === 'bn' ? 'বিভাগ অনুযায়ী টুলস' : 'Browse by category'}
            </h2>
            <a
              href="/tools/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/tools/');
              }}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#075F53] hover:underline"
            >
              <span>{locale === 'bn' ? 'সব টুলস দেখুন' : 'All tools'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <HomeCategoryCarousel locale={locale} onNavigate={onNavigate} />
        </section>

        {/* 4. Curated App Shelf: "Selected tools" / "বাছাই করা টুলস" (never unmeasured Popular) */}
        <section aria-labelledby="selected-tools-heading" className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="selected-tools-heading"
              className="text-xl sm:text-2xl font-bold text-[#182B29]"
            >
              {locale === 'bn' ? 'বাছাই করা টুলস' : 'Selected tools'}
            </h2>
            <a
              href="/tools/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/tools/');
              }}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#075F53] hover:underline"
            >
              <span>{locale === 'bn' ? 'সম্পূর্ণ তালিকা' : 'Full catalogue'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {selectedTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} onNavigate={onNavigate} />
            ))}
          </div>
        </section>

        {/* 5. Single Editorial Feature: Blank Digital Interface of the Live Scholarship Form */}
        <section
          aria-labelledby="scholarship-feature-heading"
          className="bg-[#F5F7F6] border border-[#C7D3D0] rounded-xl p-6 sm:p-8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="lg:col-span-6 space-y-3.5">
              <div className="text-xs font-semibold text-[#075F53]">
                {locale === 'bn'
                  ? 'সরকারি ফরম · প্রিন্টযোগ্য A4 ও Word'
                  : 'Official Form · Print-ready A4 & Word'}
              </div>
              <h2
                id="scholarship-feature-heading"
                className="text-xl sm:text-2xl font-bold text-[#182B29] leading-snug"
              >
                {locale === 'bn'
                  ? 'সমন্বিত উপবৃত্তি (HSP-MIS) আবেদন ফরম সরাসরি পূরণ করুন'
                  : 'Fill the Harmonized Stipend (HSP-MIS) Scholarship Form online'}
              </h2>
              <p className="text-base text-[#435652] leading-relaxed">
                {locale === 'bn'
                  ? 'শিক্ষার্থীর তথ্য, অভিভাবকের বিবরণ ও ব্যাংক/মোবাইল ব্যাংকিং হিসাব ব্রাউজারেই পূরণ করে সরাসরি প্রিন্টযোগ্য A4 পিডিএফ অথবা খালি ফরম ডাউনলোড করুন।'
                  : 'Type student details, guardian information, and payment account fields directly into the blank digital form, preview the A4 sheet live, and export PDF or Word locally.'}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="/forms/hsp-mis-upobritti/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/forms/hsp-mis-upobritti/');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-base font-semibold text-[#FFFFFF] bg-[#075F53] hover:bg-[#054A41] rounded-lg min-h-[44px] transition-colors"
                >
                  <span>
                    {locale === 'bn' ? 'উপবৃত্তি ফরম খুলুন' : 'Open Scholarship Form'}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="/forms/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/forms/');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-base font-medium text-[#182B29] bg-[#FFFFFF] hover:bg-[#EDF5F3] border border-[#C7D3D0] rounded-lg min-h-[44px] transition-colors"
                >
                  <span>
                    {locale === 'bn'
                      ? `সব ${fmtCount(publishedFormsCount)}টি ফরম দেখুন`
                      : `Browse all ${publishedFormsCount} forms`}
                  </span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <a
                href="/forms/hsp-mis-upobritti/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/forms/hsp-mis-upobritti/');
                }}
                aria-label={
                  locale === 'bn'
                    ? 'উপবৃত্তি আবেদন ফরম খুলুন'
                    : 'Open HSP-MIS Scholarship Form'
                }
                className="block rounded-lg overflow-hidden border border-[#C7D3D0] hover:border-[#075F53] transition-colors bg-[#FFFFFF]"
              >
                <ScholarshipFormPreviewArtwork />
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
