import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  ChevronRight,
  ClipboardList,
  FileText,
  GraduationCap,
  HeartHandshake,
  IdCard,
  MapPin,
  Plane,
  Search,
  Shield,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import {
  BANGLADESH_FORM_CATEGORIES,
  type FormCategoryId,
  type FormDefinition,
  searchPublishedForms,
} from '../data/formRegistry';
import {
  getCountryBySlug,
  savePreferredCountry,
} from '../data/countryFormsRegistry';
import {
  UPOBRITTI_SEO_CLUSTERS,
  applyYearTemplate,
} from '../data/upobrittiSeoClusters';
import { useSiteLocale } from '../context/LocaleContext';
import { toBanglaDigits } from '../utils/numberFormat';
import { trackCardClick, trackCardImpression } from '../utils/analytics';
import { CountryFlag } from '../components/CountryFlag';

interface CountryFormsViewProps {
  countrySlug: string;
  onNavigate: (path: string) => void;
  initialCategory?: FormCategoryId | 'all';
}

const LEAD_FLAGSHIP_META: Record<
  string,
  {
    thumbSrc: string;
    altEn: string;
    altBn: string;
    outputEn: string;
    outputBn: string;
    icon: 'admission' | 'stipend';
  }
> = {
  'student-admission-registration': {
    thumbSrc: '/assets/forms/thumbs/student-admission-thumb.webp',
    altEn: 'Student admission form first page with perforated admit card edge preview',
    altBn: 'শিক্ষার্থী ভর্তি ও নিবন্ধন ফরম এবং প্রবেশপত্রের নমুনা প্রিভিউ',
    outputEn: '5-page Bengali A4 admission sheet & admit card · Print or PDF',
    outputBn: '৫ পৃষ্ঠার A4 ভর্তি ফরম ও প্রবেশপত্র · প্রিন্ট ও PDF',
    icon: 'admission',
  },
  'hsp-mis-upobritti': {
    thumbSrc: '/assets/forms/thumbs/hsp-mis-upobritti-thumb.webp',
    altEn: 'HSP-MIS Harmonized Stipend scholarship application blank sheet preview',
    altBn: 'সমন্বিত উপবৃত্তি (HSP-MIS) আবেদন ফরমের নমুনা প্রিভিউ',
    outputEn: '5-page stipend form for classes 6–12 · Live A4 PDF',
    outputBn: 'ষষ্ঠ–দ্বাদশ শ্রেণির উপবৃত্তি আবেদন · ৫ পৃষ্ঠার A4 PDF',
    icon: 'stipend',
  },
};

function CategoryTopicIcon({
  categoryId,
  className = 'w-4 h-4 text-[#075F53] shrink-0',
}: {
  categoryId: FormCategoryId;
  className?: string;
}) {
  switch (categoryId) {
    case 'nid-voter':
      return <UserCheck className={className} aria-hidden="true" />;
    case 'birth-local-govt':
      return <FileText className={className} aria-hidden="true" />;
    case 'education-scholarship':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'govt-employee':
      return <Building2 className={className} aria-hidden="true" />;
    case 'marriage-family-law':
      return <HeartHandshake className={className} aria-hidden="true" />;
    case 'social-welfare':
      return <Shield className={className} aria-hidden="true" />;
    case 'passport-visa':
      return <Plane className={className} aria-hidden="true" />;
    case 'bank-tax-finance':
      return <Wallet className={className} aria-hidden="true" />;
    case 'land-vehicle-utility':
      return <MapPin className={className} aria-hidden="true" />;
    default:
      return <ClipboardList className={className} aria-hidden="true" />;
  }
}

export function CountryFormsView({
  countrySlug,
  onNavigate,
  initialCategory = 'all',
}: CountryFormsViewProps) {
  const { locale } = useSiteLocale();
  const bn = locale === 'bn';

  const country = useMemo(() => getCountryBySlug(countrySlug), [countrySlug]);

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FormCategoryId | 'all'>(
    initialCategory
  );
  const cardRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  // Reset filter when navigating between different country pages
  useEffect(() => {
    setQuery('');
  }, [countrySlug]);

  const fmtCount = (n: number) => (bn ? toBanglaDigits(n) : String(n));

  const allCountryForms = country?.forms ?? [];
  const trimmedQuery = query.trim();

  const filteredForms = useMemo(() => {
    if (!country) return [];
    const base = trimmedQuery
      ? searchPublishedForms(trimmedQuery, allCountryForms)
      : allCountryForms;
    return selectedCategory === 'all'
      ? base
      : base.filter((f) => f.categoryId === selectedCategory);
  }, [country, allCountryForms, trimmedQuery, selectedCategory]);

  const showLeadPair =
    country?.code === 'BD' &&
    !trimmedQuery &&
    selectedCategory === 'all';

  const leadForms = useMemo(() => {
    if (!showLeadPair) return [];
    const order = ['student-admission-registration', 'hsp-mis-upobritti'];
    return order
      .map((slug) => allCountryForms.find((f) => f.slug === slug))
      .filter((f): f is FormDefinition => Boolean(f));
  }, [showLeadPair, allCountryForms]);

  const leadIdSet = useMemo(
    () => new Set(leadForms.map((f) => f.id)),
    [leadForms]
  );

  // Deduplicated impression telemetry for visible form cards
  useEffect(() => {
    if (!country || typeof IntersectionObserver === 'undefined') return;
    const routePath = country.path;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          const cardId = el.dataset.cardId;
          const destination = el.dataset.destination;
          const section = el.dataset.section || 'country_forms_grid';
          const position = Number(el.dataset.position || '0');
          if (cardId && destination && position > 0) {
            trackCardImpression({
              route: routePath,
              section,
              cardId,
              position,
              destination,
              locale,
            });
          }
          observer.unobserve(el);
        }
      },
      { threshold: 0.25 }
    );

    for (const el of cardRefs.current.values()) {
      observer.observe(el);
    }
    return () => observer.disconnect();
  }, [country, filteredForms, showLeadPair, locale]);

  if (!country) {
    return null;
  }

  const countryLabel = bn ? country.formsHeadingBn : country.formsHeadingEn;
  const countryIntro = bn ? country.introBn : country.introEn;
  const activeCategoryMeta =
    selectedCategory !== 'all'
      ? BANGLADESH_FORM_CATEGORIES.find((c) => c.id === selectedCategory)
      : undefined;

  const registerCardRef = (key: string) => (node: HTMLAnchorElement | null) => {
    if (node) {
      cardRefs.current.set(key, node);
    } else {
      cardRefs.current.delete(key);
    }
  };

  const handleOpenForm = (
    e: React.MouseEvent<HTMLAnchorElement>,
    form: FormDefinition,
    section: string,
    position: number
  ) => {
    e.preventDefault();
    savePreferredCountry(country.code);
    trackCardClick({
      route: country.path,
      section,
      cardId: form.slug,
      position,
      destination: `/forms/${form.slug}/`,
      locale,
    });
    onNavigate(`/forms/${form.slug}/`);
  };

  const renderCompactFormCard = (
    form: FormDefinition,
    position: number,
    section: string
  ) => {
    const targetPath = `/forms/${form.slug}/`;
    const primaryTitle = bn ? form.bengaliTitle : form.title;
    const detailLine = form.formCode
      ? `${form.formCode} · ${form.authority}`
      : form.authority;

    return (
      <a
        key={form.id}
        ref={registerCardRef(`${section}-${form.id}`)}
        href={targetPath}
        data-card-id={form.slug}
        data-destination={targetPath}
        data-section={section}
        data-position={position}
        onClick={(e) => handleOpenForm(e, form, section, position)}
        className="group bg-[#FFFFFF] border border-[#C7D3D0] hover:border-[#075F53] rounded-xl p-4 flex items-center justify-between gap-3 transition-colors min-h-[76px]"
      >
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[#EDF5F3] flex items-center justify-center shrink-0 mt-0.5">
            <CategoryTopicIcon categoryId={form.categoryId} />
          </div>
          <div className="min-w-0 space-y-0.5">
            <h3 className="text-[15px] font-bold text-[#182B29] group-hover:text-[#075F53] leading-snug transition-colors">
              {primaryTitle}
            </h3>
            <p className="text-xs text-[#435652] leading-snug line-clamp-1">
              {detailLine}
            </p>
          </div>
        </div>
        <ChevronRight
          className="w-4 h-4 text-[#435652] group-hover:text-[#075F53] shrink-0 transition-colors"
          aria-hidden="true"
        />
      </a>
    );
  };

  let runningPosition = leadForms.length;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-9">
      {/* Breadcrumb */}
      <nav
        aria-label={bn ? 'অবস্থান পথ' : 'Breadcrumb'}
        className="flex flex-wrap items-center gap-1.5 text-sm text-[#435652]"
      >
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="hover:text-[#075F53] hover:underline underline-offset-2 transition-colors"
        >
          {bn ? 'হোম' : 'Home'}
        </a>
        <ChevronRight className="w-4 h-4 text-[#435652]/70 shrink-0" aria-hidden="true" />
        <a
          href="/forms/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/forms/');
          }}
          className="hover:text-[#075F53] hover:underline underline-offset-2 transition-colors"
        >
          {bn ? 'ফরম' : 'Forms'}
        </a>
        <ChevronRight className="w-4 h-4 text-[#435652]/70 shrink-0" aria-hidden="true" />
        <span className="font-semibold text-[#182B29]">{countryLabel}</span>
      </nav>

      {/* Country Header with restrained BD green/red accent + flag + single unified filter/search */}
      <header className="relative overflow-hidden bg-[#FFFFFF] border border-[#C7D3D0] rounded-2xl p-5 sm:p-7 space-y-5">
        {country.code === 'BD' && (
          <div className="absolute top-0 left-0 right-0 h-[3px] flex" aria-hidden="true">
            <span className="w-[74%] bg-[#006A4E]" />
            <span className="w-[26%] bg-[#F42A41]" />
          </div>
        )}

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <CountryFlag
                countryCode={country.code}
                className="w-9 h-[22px] sm:w-10 sm:h-6"
              />
              <h1 className="text-[26px] sm:text-[34px] font-bold text-[#182B29] leading-[1.18]">
                {countryLabel}
              </h1>
              <span className="text-sm font-semibold text-[#075F53] tabular-nums">
                {bn
                  ? `${fmtCount(allCountryForms.length)}টি ফরম`
                  : `${allCountryForms.length} forms`}
              </span>
            </div>

            <p className="text-base text-[#435652] leading-relaxed">
              {countryIntro}
            </p>
          </div>

          {/* Single focused Search + Topic Filter */}
          <div className="w-full lg:w-[440px] shrink-0 grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-7 relative">
              <label htmlFor="country-forms-search" className="sr-only">
                {bn ? 'ফরম বা কোড খুঁজুন' : 'Search forms'}
              </label>
              <Search
                className="w-4 h-4 text-[#435652] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="country-forms-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  bn
                    ? 'ফরম খুঁজুন (ভর্তি, উপবৃত্তি...)'
                    : 'Search (admission, stipend...)'
                }
                className="w-full min-h-[44px] pl-9 pr-8 py-2 text-sm bg-[#F5F7F6] focus:bg-[#FFFFFF] border border-[#C7D3D0] focus:border-[#075F53] rounded-lg transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={bn ? 'অনুসন্ধান মুছুন' : 'Clear search'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#435652] hover:text-[#182B29] p-1"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {country.code === 'BD' && (
              <div className="sm:col-span-5">
                <label htmlFor="country-forms-topic" className="sr-only">
                  {bn ? 'বিভাগ নির্বাচন' : 'Filter by category'}
                </label>
                <select
                  id="country-forms-topic"
                  value={selectedCategory}
                  onChange={(e) =>
                    setSelectedCategory(e.target.value as FormCategoryId | 'all')
                  }
                  className="w-full min-h-[44px] px-3 py-2 text-sm font-medium text-[#182B29] bg-[#F5F7F6] border border-[#C7D3D0] focus:border-[#075F53] rounded-lg transition-colors"
                >
                  <option value="all">
                    {bn
                      ? `সব বিভাগ (${fmtCount(allCountryForms.length)})`
                      : `All topics (${allCountryForms.length})`}
                  </option>
                  {BANGLADESH_FORM_CATEGORIES.map((cat) => {
                    const count = allCountryForms.filter(
                      (f) => f.categoryId === cat.id
                    ).length;
                    return (
                      <option key={cat.id} value={cat.id}>
                        {bn
                          ? `${cat.shortLabelBn} (${fmtCount(count)})`
                          : `${cat.titleEn} (${count})`}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Flagship 5-page forms with art-directed real blank document thumbnails */}
      {showLeadPair && leadForms.length > 0 && (
        <section
          aria-labelledby="flagship-forms-heading"
          className="space-y-4"
        >
          <h2
            id="flagship-forms-heading"
            className="text-lg font-bold text-[#182B29]"
          >
            {bn
              ? 'বিদ্যালয় ভর্তি ও উপবৃত্তির ফরম'
              : 'School admission & stipend forms'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {leadForms.map((form, idx) => {
              const meta = LEAD_FLAGSHIP_META[form.slug];
              const targetPath = `/forms/${form.slug}/`;
              const position = idx + 1;
              return (
                <a
                  key={form.id}
                  ref={registerCardRef(`lead-${form.id}`)}
                  href={targetPath}
                  data-card-id={form.slug}
                  data-destination={targetPath}
                  data-section="country_forms_lead"
                  data-position={position}
                  onClick={(e) =>
                    handleOpenForm(e, form, 'country_forms_lead', position)
                  }
                  className="group bg-[#FFFFFF] border border-[#C7D3D0] hover:border-[#075F53] rounded-xl overflow-hidden transition-colors flex flex-col"
                >
                  <div className="aspect-[16/10] bg-[#F5F7F6] border-b border-[#E3EAE8] overflow-hidden">
                    <img
                      src={meta.thumbSrc}
                      alt={bn ? meta.altBn : meta.altEn}
                      width={640}
                      height={400}
                      fetchPriority="high"
                      decoding="async"
                      className="w-full h-full object-cover object-top group-hover:scale-[1.01] transition-transform duration-200"
                    />
                  </div>

                  <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-[#EDF5F3] text-[#075F53] flex items-center justify-center shrink-0 mt-0.5">
                        {meta.icon === 'admission' ? (
                          <IdCard className="w-4.5 h-4.5" aria-hidden="true" />
                        ) : (
                          <GraduationCap className="w-4.5 h-4.5" aria-hidden="true" />
                        )}
                      </div>
                      <div className="min-w-0 space-y-1">
                        <h3 className="text-base sm:text-lg font-bold text-[#182B29] group-hover:text-[#075F53] leading-snug transition-colors">
                          {bn ? form.bengaliTitle : form.title}
                        </h3>
                        <p className="text-sm text-[#435652] leading-snug line-clamp-2 sm:line-clamp-1">
                          {bn ? meta.outputBn : meta.outputEn}
                        </p>
                      </div>
                    </div>
                    <ChevronRight
                      className="w-5 h-5 text-[#435652] group-hover:text-[#075F53] shrink-0 transition-colors"
                      aria-hidden="true"
                    />
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      )}

      {/* Remaining forms grouped cleanly by topic OR active search/topic filter results (never duplicating cards) */}
      <section aria-label={bn ? 'সকল ফরমের তালিকা' : 'Complete forms inventory'} className="space-y-9">
        {filteredForms.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl p-10 text-center space-y-3">
            <p className="text-base font-semibold text-[#182B29]">
              {bn
                ? `“${query}” নামে কোনো ফরম পাওয়া যায়নি`
                : `No forms match "${query}"`}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('all');
              }}
              className="px-4 py-2 text-sm font-semibold text-[#FFFFFF] bg-[#075F53] hover:bg-[#054A41] rounded-lg min-h-[42px]"
            >
              {bn
                ? `সব ${fmtCount(allCountryForms.length)}টি ফরম দেখুন`
                : `Show all ${allCountryForms.length} forms`}
            </button>
          </div>
        ) : trimmedQuery || selectedCategory !== 'all' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3EAE8] pb-3">
              <div>
                <h2 className="text-lg font-bold text-[#182B29]">
                  {activeCategoryMeta
                    ? bn
                      ? activeCategoryMeta.titleBn
                      : activeCategoryMeta.titleEn
                    : bn
                    ? `খোঁজার ফলাফল (${fmtCount(filteredForms.length)}টি ফরম)`
                    : `Search results (${filteredForms.length} forms)`}
                </h2>
                {activeCategoryMeta && (
                  <p className="text-sm text-[#435652] mt-0.5">
                    {bn
                      ? activeCategoryMeta.descriptionBn
                      : `${filteredForms.length} forms in ${activeCategoryMeta.titleEn}`}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedCategory('all');
                }}
                className="px-3.5 py-2 text-xs font-semibold text-[#182B29] bg-[#F5F7F6] hover:bg-[#EDF5F3] border border-[#C7D3D0] rounded-lg min-h-[38px]"
              >
                {bn
                  ? `সব ${fmtCount(allCountryForms.length)}টি ফরম দেখুন`
                  : `Show all ${allCountryForms.length} forms`}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredForms.map((form, idx) =>
                renderCompactFormCard(form, idx + 1, 'country_forms_filtered')
              )}
            </div>
          </div>
        ) : (
          BANGLADESH_FORM_CATEGORIES.map((cat) => {
            const catForms = allCountryForms.filter(
              (f) => f.categoryId === cat.id && !leadIdSet.has(f.id)
            );
            if (catForms.length === 0) return null;

            return (
              <div key={cat.id} id={`cat-${cat.id}`} className="space-y-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E3EAE8] pb-2.5">
                  <div className="flex items-center gap-2.5">
                    <CategoryTopicIcon categoryId={cat.id} />
                    <h2 className="text-base sm:text-lg font-bold text-[#182B29]">
                      {bn ? cat.titleBn : cat.titleEn}
                    </h2>
                  </div>
                  <span className="text-xs font-semibold text-[#435652] tabular-nums">
                    {bn ? `${fmtCount(catForms.length)}টি ফরম` : `${catForms.length} forms`}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {catForms.map((form) => {
                    runningPosition += 1;
                    return renderCompactFormCard(
                      form,
                      runningPosition,
                      'country_forms_category'
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* Practical Print & HSP-MIS Guide Links */}
      {country.code === 'BD' && (
        <section className="pt-4 border-t border-[#E3EAE8] space-y-3.5">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#075F53]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#182B29]">
              {bn
                ? 'সমন্বিত উপবৃত্তি (HSP-MIS) ও ভর্তি ফরম সংক্রান্ত নির্দেশিকা'
                : 'Stipend & school form guides'}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {UPOBRITTI_SEO_CLUSTERS.map((cluster) => (
              <a
                key={cluster.id}
                href={cluster.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(cluster.path);
                }}
                className="group p-4 rounded-xl border border-[#C7D3D0] hover:border-[#075F53] bg-[#FFFFFF] transition-colors flex flex-col justify-between gap-2"
              >
                <div className="text-sm font-bold text-[#182B29] group-hover:text-[#075F53] leading-snug">
                  {applyYearTemplate(cluster.h1Template)}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#075F53]">
                  <span>{bn ? 'নির্দেশিকা পড়ুন' : 'Read guide'}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
