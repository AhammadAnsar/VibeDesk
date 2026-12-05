import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Search, ChevronRight, ArrowRight } from 'lucide-react';
import {
  CATEGORIES,
  CategoryDefinition,
  getToolsByCategory,
  getPublishedTools,
  normalizeBanglaSearchText,
  ToolDefinition,
} from '../data/toolRegistry';
import {
  getLocalizedCategory,
  getLocalizedTool,
  getToolBilingualSearchText,
  localizeSubcategory,
} from '../data/toolLocalization';
import { useSiteLocale } from '../context/LocaleContext';
import { ToolCard } from '../components/ToolCard';
import { toBanglaDigits } from '../utils/numberFormat';

interface CategoryViewProps {
  category?: CategoryDefinition; // undefined when viewing /tools/ (All Tools)
  onNavigate: (path: string) => void;
}

interface CalculatorCatalogueItem {
  key: string;
  tool: ToolDefinition;
  titleEn: string;
  titleBn: string;
  descEn: string;
  descBn: string;
  href: string;
  thumbnailToolId?: string;
  keywords: string;
}

interface CalculatorTopicSection {
  id: string;
  headingEn: string;
  headingBn: string;
  entries: CalculatorCatalogueItem[];
}

interface SavedCategoryState {
  filterQuery: string;
  activeSubcategory: string;
  scrollY: number;
}

function getCategoryStorageKey(slug: string): string {
  return `vd_cat_state:${slug}`;
}

function readSavedCategoryState(slug: string): SavedCategoryState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(getCategoryStorageKey(slug));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedCategoryState>;
    return {
      filterQuery: typeof parsed.filterQuery === 'string' ? parsed.filterQuery : '',
      activeSubcategory: typeof parsed.activeSubcategory === 'string' ? parsed.activeSubcategory : 'all',
      scrollY: typeof parsed.scrollY === 'number' ? parsed.scrollY : 0,
    };
  } catch {
    return null;
  }
}

function writeSavedCategoryState(slug: string, state: SavedCategoryState): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(getCategoryStorageKey(slug), JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

function buildCalculatorSections(calcTools: ToolDefinition[]): CalculatorTopicSection[] {
  const byId = new Map(calcTools.map((t) => [t.id, t]));

  const pick = (
    id: string,
    overrides?: {
      titleEn?: string;
      titleBn?: string;
      descEn?: string;
      descBn?: string;
      href?: string;
      thumbnailToolId?: string;
      extraKeywords?: string;
    }
  ): CalculatorCatalogueItem | null => {
    const tool = byId.get(id);
    if (!tool) return null;
    const locEn = getLocalizedTool(tool, 'en');
    const locBn = getLocalizedTool(tool, 'bn');
    return {
      key: `${id}:${overrides?.href ?? tool.slug}`,
      tool,
      titleEn: overrides?.titleEn ?? locEn.name,
      titleBn: overrides?.titleBn ?? locBn.name,
      descEn: overrides?.descEn ?? locEn.shortDescription,
      descBn: overrides?.descBn ?? locBn.shortDescription,
      href: overrides?.href ?? `/${tool.category}/${tool.slug}/`,
      thumbnailToolId: overrides?.thumbnailToolId,
      keywords: [
        getToolBilingualSearchText(tool),
        overrides?.titleEn ?? '',
        overrides?.titleBn ?? '',
        overrides?.descEn ?? '',
        overrides?.descBn ?? '',
        overrides?.extraKeywords ?? '',
      ].join(' '),
    };
  };

  const rawSections: Array<{
    id: string;
    headingEn: string;
    headingBn: string;
    items: Array<CalculatorCatalogueItem | null>;
  }> = [
    {
      id: 'age-date-math',
      headingEn: 'Age, Date & Everyday Math',
      headingBn: 'বয়স, তারিখ ও দৈনন্দিন গণনা',
      items: [
        pick('age-calculator'),
        pick('age-calculator', {
          titleEn: 'Govt Job Age Cutoff (32 Years)',
          titleBn: 'চাকরির আবেদনের বয়স কাট-অফ (৩২ বছর)',
          descEn: 'Check Bangladesh job circular eligibility by cutoff date and age limit.',
          descBn: 'সার্কুলারের কাট-অফ তারিখে আপনার বয়স ও যোগ্যতা যাচাই করুন।',
          href: '/calculators/age-calculator/?mode=cutoff',
          thumbnailToolId: 'age-cutoff-mode',
          extraKeywords: 'job cutoff bcs 32 years চাকরির বয়স কাট অফ',
        }),
        pick('date-difference-calculator'),
        pick('basic-calculator'),
        pick('percentage-calculator'),
        pick('discount-vat-calculator'),
        pick('average-statistics-calculator'),
      ],
    },
    {
      id: 'land-property',
      headingEn: 'Land, Khatian, Deeds & Khajna',
      headingBn: 'জমি, খতিয়ান, দলিল ও খাজনা',
      items: [
        pick('bd-land-calculator'),
        pick('bd-land-calculator', {
          titleEn: 'Khatian Ana–Gonda & Ojutangsho Share',
          titleBn: 'খতিয়ানের আনা–গন্ডা ও অযুতাংশ হিসাব',
          descEn: 'Compute CS/SA/RS 16-ana and BS ojutangsho land shares precisely.',
          descBn: 'সিএস/এসএ/আরএস খতিয়ানের আনা-গন্ডা ও বিএস অযুতাংশ থেকে জমির অংশ।',
          href: '/calculators/land-calculator/?mode=khatian',
          thumbnailToolId: 'khatian-share-mode',
          extraKeywords: 'ana gonda kora kranti til ojutangsho khatian আনা গন্ডা কড়া ক্রান্তি তিল অযুতাংশ খতিয়ান',
        }),
        pick('deed-registration-fee-calculator'),
        pick('land-tax-calculator'),
        pick('mutation-khatian-fee-calculator'),
      ],
    },
    {
      id: 'salary-govt-service',
      headingEn: 'Salary, Pension & Government Service',
      headingBn: 'বেতন, পেনশন ও সরকারি চাকরি',
      items: [
        pick('bd-salary-calculator'),
        pick('mpo-salary-calculator'),
        pick('bd-salary-calculator', {
          titleEn: 'Salary Arrears Calculator',
          titleBn: 'বকেয়া বেতন (এরিয়ার) ক্যালকুলেটর',
          descEn: 'Compare old vs revised pay across months to calculate total arrears.',
          descBn: 'পূর্বের ও নতুন বেতনের মাসভিত্তিক পার্থক্য ধরে মোট বকেয়া হিসাব।',
          href: '/calculators/salary-calculator/?mode=arrears',
          thumbnailToolId: 'salary-arrears-mode',
          extraKeywords: 'arrears বকেয়া বেতন এরিয়ার',
        }),
        pick('pension-gratuity-calculator'),
        pick('prl-retirement-calculator'),
        pick('gpf-calculator'),
        pick('ibas-tada-calculator'),
      ],
    },
    {
      id: 'inheritance-zakat',
      headingEn: 'Inheritance & Zakat',
      headingBn: 'উত্তরাধিকার ও যাকাত',
      items: [pick('inheritance-calculator'), pick('zakat-calculator')],
    },
    {
      id: 'savings-banking-tax',
      headingEn: 'Savings, Banking, Tax & Everyday Finance',
      headingBn: 'সঞ্চয়, ব্যাংক, আয়কর ও দৈনন্দিন অর্থনীতি',
      items: [
        pick('sanchaypatra-calculator'),
        pick('dps-calculator'),
        pick('income-tax-calculator'),
        pick('loan-emi-calculator'),
        pick('gold-calculator'),
        pick('cash-out-charge-calculator'),
        pick('compound-interest-calculator'),
        pick('insurance-premium-calculator'),
        pick('budget-calculator'),
        pick('daily-profit-calculator'),
      ],
    },
    {
      id: 'construction-timber',
      headingEn: 'Timber & House Construction',
      headingBn: 'কাঠ ও বাড়ি নির্মাণ হিসাব',
      items: [
        pick('timber-calculator'),
        pick('brick-calculator'),
        pick('tiles-calculator'),
        pick('rod-weight-calculator'),
        pick('soil-sand-calculator'),
        pick('house-cost-calculator'),
      ],
    },
    {
      id: 'health-pregnancy',
      headingEn: 'Health, Pregnancy & Nutrition',
      headingBn: 'স্বাস্থ্য, প্রেগন্যান্সি ও পুষ্টি',
      items: [
        pick('pregnancy-calculator'),
        pick('period-ovulation-calculator'),
        pick('bmi-calculator'),
        pick('calorie-calculator'),
        pick('egfr-calculator'),
      ],
    },
    {
      id: 'public-services',
      headingEn: 'Bangladesh Public Services & Fees',
      headingBn: 'বাংলাদেশ সরকারি ফি ও সেবা',
      items: [
        pick('epassport-fee-calculator'),
        pick('electricity-bill-calculator'),
        pick('brta-vehicle-fee-calculator'),
        pick('brta-rjsc-fee-calculator'),
        pick('postal-rate-calculator'),
        pick('govt-service-readiness-checker'),
      ],
    },
    {
      id: 'education-guides',
      headingEn: 'Education, GPA & Exam Guides',
      headingBn: 'শিক্ষা, পরীক্ষার ফল ও গাইড',
      items: [
        pick('gpa-cgpa-calculator'),
        pick('gpa-cgpa-calculator', {
          titleEn: 'National University (NU) CGPA',
          titleBn: 'জাতীয় বিশ্ববিদ্যালয় (NU) সিজিপিএ',
          descEn: '4-year Honours, 3-year Degree, and Masters CGPA and division.',
          descBn: 'অনার্স ৪ বর্ষ, ডিগ্রি ৩ বর্ষ ও মাস্টার্সের গড় সিজিপিএ ও শ্রেণি।',
          href: '/calculators/gpa-calculator/?mode=nu',
          thumbnailToolId: 'nu-cgpa-mode',
          extraKeywords: 'national university nu honours degree cgpa জাতীয় বিশ্ববিদ্যালয় অনার্স ডিগ্রি',
        }),
        pick('calculator-buying-exam-guide'),
      ],
    },
    {
      id: 'specialist-tools',
      headingEn: 'Specialist & Practical Tools',
      headingBn: 'বিশেষায়িত ও ব্যবহারিক হিসাব',
      items: [
        pick('solar-calculator'),
        pick('cattle-weight-calculator'),
        pick('bearing-size-finder'),
        pick('cricket-nrr-calculator'),
        pick('zodiac-calculator'),
      ],
    },
  ];

  // Auto-include any published calculator not explicitly listed above
  const listedIds = new Set(
    rawSections.flatMap((sec) =>
      sec.items
        .filter((item): item is CalculatorCatalogueItem => item !== null)
        .map((item) => item.tool.id)
    )
  );
  const extraTools = calcTools.filter((t) => !listedIds.has(t.id));
  if (extraTools.length > 0) {
    rawSections.push({
      id: 'more-calculators',
      headingEn: 'More Calculators',
      headingBn: 'অন্যান্য ক্যালকুলেটর',
      items: extraTools.map((tool) => {
        const locEn = getLocalizedTool(tool, 'en');
        const locBn = getLocalizedTool(tool, 'bn');
        return {
          key: tool.id,
          tool,
          titleEn: locEn.name,
          titleBn: locBn.name,
          descEn: locEn.shortDescription,
          descBn: locBn.shortDescription,
          href: `/${tool.category}/${tool.slug}/`,
          keywords: getToolBilingualSearchText(tool),
        };
      }),
    });
  }

  return rawSections
    .map((sec) => ({
      id: sec.id,
      headingEn: sec.headingEn,
      headingBn: sec.headingBn,
      entries: sec.items.filter((x): x is CalculatorCatalogueItem => x !== null),
    }))
    .filter((sec) => sec.entries.length > 0);
}

export function CategoryView({ category, onNavigate }: CategoryViewProps) {
  const { locale } = useSiteLocale();
  const storageSlug = category ? category.slug : 'all-tools';

  const [filterQuery, setFilterQuery] = useState<string>(
    () => readSavedCategoryState(storageSlug)?.filterQuery ?? ''
  );
  const [activeSubcategory, setActiveSubcategory] = useState<string>(
    () => readSavedCategoryState(storageSlug)?.activeSubcategory ?? 'all'
  );
  const restoredForSlugRef = useRef<string | null>(null);

  // Restore saved filter & scroll position when switching categories or returning via browser Back
  useEffect(() => {
    const saved = readSavedCategoryState(storageSlug);
    setFilterQuery(saved?.filterQuery ?? '');
    setActiveSubcategory(saved?.activeSubcategory ?? 'all');
    if (saved && saved.scrollY > 0 && restoredForSlugRef.current !== storageSlug) {
      restoredForSlugRef.current = storageSlug;
      requestAnimationFrame(() => {
        window.scrollTo({ top: saved.scrollY, behavior: 'instant' as ScrollBehavior });
      });
    }
  }, [storageSlug]);

  // Persist filter changes immediately so Back restores filter cleanly
  useEffect(() => {
    const existing = readSavedCategoryState(storageSlug);
    writeSavedCategoryState(storageSlug, {
      filterQuery,
      activeSubcategory,
      scrollY: existing?.scrollY ?? 0,
    });
  }, [storageSlug, filterQuery, activeSubcategory]);

  const handleNavigateFromCard = (targetPath: string) => {
    writeSavedCategoryState(storageSlug, {
      filterQuery,
      activeSubcategory,
      scrollY: typeof window !== 'undefined' ? window.scrollY : 0,
    });
    restoredForSlugRef.current = null;
    onNavigate(targetPath);
  };

  const baseTools = category ? getToolsByCategory(category.slug) : getPublishedTools();
  const isCalculatorsDirectory = category?.slug === 'calculators';
  const locCat = category ? getLocalizedCategory(category, locale) : null;
  const normalizedQuery = normalizeBanglaSearchText(filterQuery);
  const fmtCount = (n: number) => (locale === 'bn' ? toBanglaDigits(n) : String(n));

  const calculatorSections = useMemo(
    () => (isCalculatorsDirectory ? buildCalculatorSections(baseTools) : []),
    [isCalculatorsDirectory, baseTools]
  );

  const relatedCategories = CATEGORIES.filter((c) => c.slug !== category?.slug);

  // 1. Calculators Catalogue: Topic headings + bespoke 320x180 thumbnail cards + mode deep-links
  if (isCalculatorsDirectory) {
    const filteredSections = calculatorSections
      .map((sec) => ({
        ...sec,
        entries: sec.entries.filter((entry) => {
          if (!normalizedQuery) return true;
          const haystack = normalizeBanglaSearchText(entry.keywords);
          return normalizedQuery
            .split(' ')
            .filter(Boolean)
            .every((tok) => haystack.includes(tok));
        }),
      }))
      .filter((sec) => sec.entries.length > 0);

    const totalVisible = filteredSections.reduce((sum, sec) => sum + sec.entries.length, 0);

    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        <nav
          aria-label={locale === 'bn' ? 'অবস্থান পথ' : 'Breadcrumb'}
          className="flex items-center gap-1.5 text-sm text-[#435652]"
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="hover:text-[#075F53] hover:underline underline-offset-2"
          >
            {locale === 'bn' ? 'হোম' : 'Home'}
          </a>
          <ChevronRight className="w-4 h-4 text-[#435652]/70" aria-hidden="true" />
          <span className="font-semibold text-[#182B29]">{locCat?.name}</span>
        </nav>

        <header className="space-y-4 border-b border-[#E3EAE8] pb-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <h1 className="text-[28px] sm:text-[34px] font-bold text-[#182B29] leading-[1.2]">
                {locCat?.name}
              </h1>
              <p className="text-base text-[#435652] leading-relaxed">
                {locCat?.description}
              </p>
            </div>
            <div className="w-full md:w-80 shrink-0 space-y-1">
              <label
                htmlFor="calc-directory-search"
                className="block text-sm font-semibold text-[#182B29]"
              >
                {locale === 'bn' ? 'ক্যালকুলেটর খুঁজুন' : 'Filter calculators'}
              </label>
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#435652] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="calc-directory-search"
                  type="search"
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  placeholder={
                    locale === 'bn'
                      ? 'যেমন: বয়স, জমি, বেতন, দলিল, লোন...'
                      : 'e.g. age, land, salary, deed, loan...'
                  }
                  className="w-full pl-10 pr-4 py-2.5 text-base bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg text-[#182B29] placeholder:text-[#435652]/70 min-h-[44px]"
                />
              </div>
            </div>
          </div>

          {!normalizedQuery && (
            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-sm">
              {calculatorSections.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="font-semibold text-[#075F53] hover:underline underline-offset-2"
                >
                  {locale === 'bn' ? sec.headingBn : sec.headingEn}
                </a>
              ))}
            </div>
          )}
        </header>

        {totalVisible === 0 ? (
          <div className="p-8 bg-[#F5F7F6] border border-[#C7D3D0] rounded-xl text-center space-y-3">
            <p className="text-base font-semibold text-[#182B29]">
              {locale === 'bn'
                ? `“${filterQuery}” নামে কোনো ক্যালকুলেটর পাওয়া যায়নি।`
                : `No calculators match "${filterQuery}".`}
            </p>
            <p className="text-sm text-[#435652]">
              {locale === 'bn'
                ? 'বাংলা বা ইংরেজিতে সহজ শব্দ লিখে দেখুন (যেমন: বয়স, জমি, বেতন, জিপিএ, লোন)।'
                : 'Try a simpler term in English or Bangla (e.g. age, land, salary, GPA, loan).'}
            </p>
            <button
              type="button"
              onClick={() => setFilterQuery('')}
              className="px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] bg-[#075F53] hover:bg-[#054A41] rounded-lg min-h-[44px]"
            >
              {locale === 'bn' ? 'সব ক্যালকুলেটর দেখুন' : 'Show all calculators'}
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {filteredSections.map((sec) => (
              <section key={sec.id} id={sec.id} className="space-y-4">
                <div className="flex items-baseline justify-between border-b border-[#E3EAE8] pb-2">
                  <h2 className="text-xl font-bold text-[#182B29]">
                    {locale === 'bn' ? sec.headingBn : sec.headingEn}
                  </h2>
                  <span className="text-sm text-[#435652] tabular-nums">
                    {locale === 'bn'
                      ? `${fmtCount(sec.entries.length)}টি টুল`
                      : `${sec.entries.length} ${sec.entries.length === 1 ? 'tool' : 'tools'}`}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {sec.entries.map((entry) => (
                    <ToolCard
                      key={entry.key}
                      tool={entry.tool}
                      onNavigate={handleNavigateFromCard}
                      hrefOverride={entry.href}
                      titleOverride={locale === 'bn' ? entry.titleBn : entry.titleEn}
                      descriptionOverride={locale === 'bn' ? entry.descBn : entry.descEn}
                      thumbnailToolId={entry.thumbnailToolId}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        <section className="pt-6 border-t border-[#E3EAE8] space-y-3">
          <h2 className="text-lg font-bold text-[#182B29]">
            {locale === 'bn' ? 'অন্যান্য বিভাগ' : 'Other categories'}
          </h2>
          <div className="flex flex-wrap gap-x-6 gap-y-2.5 text-base">
            {relatedCategories.map((rel) => {
              const relLoc = getLocalizedCategory(rel, locale);
              return (
                <a
                  key={rel.slug}
                  href={`/${rel.slug}/`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/${rel.slug}/`);
                  }}
                  className="font-semibold text-[#075F53] hover:underline underline-offset-2"
                >
                  {relLoc.name}
                </a>
              );
            })}
            <a
              href="/forms/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/forms/');
              }}
              className="font-semibold text-[#075F53] hover:underline underline-offset-2"
            >
              {locale === 'bn' ? 'সরকারি ফরম পূরণ' : 'Official Form Filler'}
            </a>
          </div>
        </section>
      </div>
    );
  }

  // 2. All Other Categories (PDF, Images, Converters, Text Tools, File Utilities, and /tools/)
  const filteredTools = baseTools.filter((tool) => {
    const matchesSub =
      !category || activeSubcategory === 'all' || tool.subcategory === activeSubcategory;
    if (!normalizedQuery) return matchesSub;
    const haystack = normalizeBanglaSearchText(getToolBilingualSearchText(tool));
    return (
      matchesSub &&
      normalizedQuery
        .split(' ')
        .filter(Boolean)
        .every((tok) => haystack.includes(tok))
    );
  });

  const subcategories = category
    ? category.subcategories.filter((sub) => baseTools.some((t) => t.subcategory === sub))
    : [];

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      <nav
        aria-label={locale === 'bn' ? 'অবস্থান পথ' : 'Breadcrumb'}
        className="flex items-center gap-1.5 text-sm text-[#435652]"
      >
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="hover:text-[#075F53] hover:underline underline-offset-2"
        >
          {locale === 'bn' ? 'হোম' : 'Home'}
        </a>
        <ChevronRight className="w-4 h-4 text-[#435652]/70" aria-hidden="true" />
        <span className="font-semibold text-[#182B29]">
          {locCat ? locCat.name : locale === 'bn' ? 'সব টুলস' : 'All Tools'}
        </span>
      </nav>

      <header className="space-y-4 border-b border-[#E3EAE8] pb-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h1 className="text-[28px] sm:text-[34px] font-bold text-[#182B29] leading-[1.2]">
              {locCat ? locCat.name : locale === 'bn' ? 'সব টুলস' : 'All Tools'}
            </h1>
            <p className="text-base text-[#435652] leading-relaxed">
              {locCat
                ? locCat.description
                : locale === 'bn'
                ? 'পিডিএফ, ছবি, ক্যালকুলেটর, কনভার্টার ও টেক্সট—সব ব্রাউজার টুল এক পাতায়।'
                : 'Browse every local browser utility across PDF tools, images, calculators, converters, text tools, and files.'}
            </p>
          </div>

          <div className="w-full md:w-80 shrink-0 space-y-1">
            <label
              htmlFor="category-tool-filter"
              className="block text-sm font-semibold text-[#182B29]"
            >
              {locale === 'bn'
                ? 'টুল খুঁজুন'
                : `Filter ${locCat ? (locCat.shortName === 'PDF' ? 'PDF' : locCat.shortName.toLowerCase()) : 'all'} tools`}
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#435652] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="category-tool-filter"
                type="search"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder={
                  locale === 'bn'
                    ? 'নাম বা কাজের ধরন লিখুন...'
                    : 'Type a tool name or task...'
                }
                className="w-full pl-10 pr-4 py-2.5 text-base bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg text-[#182B29] placeholder:text-[#435652]/70 min-h-[44px]"
              />
            </div>
          </div>
        </div>

        {category && subcategories.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setActiveSubcategory('all')}
              aria-pressed={activeSubcategory === 'all'}
              className={`px-3.5 py-2 text-sm font-semibold rounded-lg border min-h-[40px] transition-colors whitespace-nowrap ${
                activeSubcategory === 'all'
                  ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                  : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0] hover:bg-[#F5F7F6]'
              }`}
            >
              {locale === 'bn'
                ? `সব (${fmtCount(baseTools.length)})`
                : `All (${baseTools.length})`}
            </button>
            {subcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setActiveSubcategory(sub)}
                aria-pressed={activeSubcategory === sub}
                className={`px-3.5 py-2 text-sm font-semibold rounded-lg border min-h-[40px] transition-colors whitespace-nowrap ${
                  activeSubcategory === sub
                    ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                    : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0] hover:bg-[#F5F7F6]'
                }`}
              >
                {localizeSubcategory(sub, locale)}
              </button>
            ))}
          </div>
        )}
      </header>

      {filteredTools.length === 0 ? (
        <div className="p-8 bg-[#F5F7F6] border border-[#C7D3D0] rounded-xl text-center space-y-3">
          <p className="text-base font-semibold text-[#182B29]">
            {locale === 'bn'
              ? `“${filterQuery}” নামে কোনো টুল পাওয়া যায়নি।`
              : `No tools match "${filterQuery}".`}
          </p>
          <button
            type="button"
            onClick={() => {
              setFilterQuery('');
              setActiveSubcategory('all');
            }}
            className="px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] bg-[#075F53] hover:bg-[#054A41] rounded-lg min-h-[44px]"
          >
            {locale === 'bn' ? 'ফিল্টার মুছুন' : 'Reset filter'}
          </button>
        </div>
      ) : category && activeSubcategory === 'all' && !normalizedQuery ? (
        <div className="space-y-10">
          {subcategories.map((sub) => {
            const subTools = filteredTools.filter((t) => t.subcategory === sub);
            if (subTools.length === 0) return null;
            return (
              <section key={sub} className="space-y-4">
                <div className="flex items-baseline justify-between border-b border-[#E3EAE8] pb-2">
                  <h2 className="text-xl font-bold text-[#182B29]">
                    {localizeSubcategory(sub, locale)}
                  </h2>
                  <span className="text-sm text-[#435652] tabular-nums">
                    {locale === 'bn'
                      ? `${fmtCount(subTools.length)}টি টুল`
                      : `${subTools.length} ${subTools.length === 1 ? 'tool' : 'tools'}`}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {subTools.map((tool) => (
                    <ToolCard
                      key={tool.id}
                      tool={tool}
                      onNavigate={handleNavigateFromCard}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : !category && !normalizedQuery ? (
        <div className="space-y-10">
          {CATEGORIES.map((cat) => {
            const catTools = filteredTools.filter((t) => t.category === cat.slug);
            if (catTools.length === 0) return null;
            const cLoc = getLocalizedCategory(cat, locale);
            return (
              <section key={cat.slug} className="space-y-4">
                <div className="flex items-baseline justify-between border-b border-[#E3EAE8] pb-2">
                  <h2 className="text-xl font-bold text-[#182B29]">{cLoc.name}</h2>
                  <a
                    href={`/${cat.slug}/`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/${cat.slug}/`);
                    }}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#075F53] hover:underline"
                  >
                    <span>
                      {locale === 'bn'
                        ? `সব ${fmtCount(catTools.length)}টি`
                        : `View all ${catTools.length}`}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {catTools.map((tool) => (
                    <ToolCard
                      key={tool.id}
                      tool={tool}
                      onNavigate={handleNavigateFromCard}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTools.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              onNavigate={handleNavigateFromCard}
            />
          ))}
        </div>
      )}

      <section className="pt-6 border-t border-[#E3EAE8] space-y-3">
        <h2 className="text-lg font-bold text-[#182B29]">
          {locale === 'bn' ? 'অন্যান্য বিভাগ ও সরকারি ফরম' : 'Explore other categories'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {relatedCategories.map((rel) => {
            const relLoc = getLocalizedCategory(rel, locale);
            return (
              <a
                key={rel.slug}
                href={`/${rel.slug}/`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/${rel.slug}/`);
                }}
                className="group p-4 bg-[#FFFFFF] border border-[#C7D3D0] hover:border-[#075F53] rounded-xl flex items-center justify-between gap-2 transition-colors"
              >
                <span className="text-sm font-semibold text-[#182B29] group-hover:text-[#075F53] truncate">
                  {relLoc.name}
                </span>
                <ArrowRight
                  className="w-4 h-4 text-[#435652] group-hover:text-[#075F53] shrink-0"
                  aria-hidden="true"
                />
              </a>
            );
          })}
          <a
            href="/forms/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/forms/');
            }}
            className="group p-4 bg-[#FFFFFF] border border-[#C7D3D0] hover:border-[#075F53] rounded-xl flex items-center justify-between gap-2 transition-colors"
          >
            <span className="text-sm font-semibold text-[#182B29] group-hover:text-[#075F53] truncate">
              {locale === 'bn' ? 'সরকারি ফরম পূরণ (PDF ও Word)' : 'Official Form Filler (PDF & Word)'}
            </span>
            <ArrowRight
              className="w-4 h-4 text-[#435652] group-hover:text-[#075F53] shrink-0"
              aria-hidden="true"
            />
          </a>
        </div>
      </section>
    </div>
  );
}
