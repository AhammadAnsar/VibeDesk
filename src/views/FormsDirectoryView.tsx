import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, FileText, Search, X } from 'lucide-react';
import {
  BANGLADESH_FORM_CATEGORIES,
  type FormCategoryId,
  searchPublishedForms,
} from '../data/formRegistry';
import {
  getPublishedCountries,
  matchesCountryQuery,
  readPassiveCountrySignals,
  resolveCountryDirectoryOrder,
  savePreferredCountry,
  type PublishedCountryEntry,
} from '../data/countryFormsRegistry';
import { useSiteLocale } from '../context/LocaleContext';
import { toBanglaDigits } from '../utils/numberFormat';
import { trackCardClick, trackCardImpression } from '../utils/analytics';
import { CountryFlag } from '../components/CountryFlag';
import { CountryFormsView } from './CountryFormsView';

interface FormsDirectoryViewProps {
  onNavigate: (path: string) => void;
  searchQueryString?: string;
}

function resolveCategoryFromQuery(qs: string): FormCategoryId | null {
  if (!qs) return null;
  try {
    const cat = new URLSearchParams(qs).get('cat');
    if (cat && BANGLADESH_FORM_CATEGORIES.some((c) => c.id === cat)) {
      return cat as FormCategoryId;
    }
  } catch {
    // ignore invalid query strings
  }
  return null;
}

export function FormsDirectoryView({
  onNavigate,
  searchQueryString = '',
}: FormsDirectoryViewProps) {
  const { locale } = useSiteLocale();
  const bn = locale === 'bn';

  const legacyCategory = useMemo(
    () =>
      resolveCategoryFromQuery(
        searchQueryString ||
          (typeof window !== 'undefined' ? window.location.search : '')
      ),
    [searchQueryString]
  );

  // Preserve incoming ?cat=<categoryId> deep links cleanly via Bangladesh Forms view
  if (legacyCategory) {
    return (
      <CountryFormsView
        countrySlug="bangladesh"
        initialCategory={legacyCategory}
        onNavigate={onNavigate}
      />
    );
  }

  return <CountryDirectoryContent onNavigate={onNavigate} />;
}

function CountryDirectoryContent({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const { locale } = useSiteLocale();
  const bn = locale === 'bn';
  const fmtCount = (n: number) => (bn ? toBanglaDigits(n) : String(n));

  // Compute ordering once from saved preference / passive country metadata / BD fallback so cards never reorder mid-interaction
  const [orderedCountries] = useState<PublishedCountryEntry[]>(() =>
    resolveCountryDirectoryOrder(
      getPublishedCountries(),
      readPassiveCountrySignals()
    )
  );

  const [query, setQuery] = useState('');
  const countryRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());

  const trimmedQuery = query.trim();

  const matchingForms = useMemo(() => {
    if (!trimmedQuery) return [];
    const pool = orderedCountries.flatMap((c) => c.forms);
    return searchPublishedForms(trimmedQuery, pool).slice(0, 8);
  }, [orderedCountries, trimmedQuery]);

  const visibleCountries = useMemo(() => {
    if (!trimmedQuery) return orderedCountries;
    return orderedCountries.filter(
      (c) =>
        matchesCountryQuery(c, trimmedQuery) ||
        c.forms.some((f) => matchingForms.some((mf) => mf.id === f.id))
    );
  }, [orderedCountries, trimmedQuery, matchingForms]);

  // Consent-aware, deduplicated country card impressions
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          const cardId = el.dataset.cardId;
          const destination = el.dataset.destination;
          const position = Number(el.dataset.position || '0');
          if (cardId && destination && position > 0) {
            trackCardImpression({
              route: '/forms/',
              section: 'forms_country_directory',
              cardId,
              position,
              destination,
              locale,
            });
          }
          observer.unobserve(el);
        }
      },
      { threshold: 0.35 }
    );

    for (const el of countryRefs.current.values()) {
      observer.observe(el);
    }
    return () => observer.disconnect();
  }, [visibleCountries, locale]);

  const handleOpenCountry = (
    e: React.MouseEvent<HTMLAnchorElement>,
    country: PublishedCountryEntry,
    position: number
  ) => {
    e.preventDefault();
    savePreferredCountry(country.code);
    trackCardClick({
      route: '/forms/',
      section: 'forms_country_directory',
      cardId: country.code,
      position,
      destination: country.path,
      locale,
    });
    onNavigate(country.path);
  };

  const singleCountry = orderedCountries.length === 1 && !trimmedQuery;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      {/* Concise Breadcrumb */}
      <nav
        aria-label={bn ? 'অবস্থান পথ' : 'Breadcrumb'}
        className="flex items-center gap-1.5 text-sm text-[#435652]"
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
        <span className="font-semibold text-[#182B29]">
          {bn ? 'ফরম' : 'Forms'}
        </span>
      </nav>

      {/* First screen: Heading + direct search */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E3EAE8] pb-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-[28px] sm:text-[36px] font-bold text-[#182B29] leading-[1.18]">
            {bn ? 'দেশভিত্তিক ফরম' : 'Forms by country'}
          </h1>
          <p className="text-base text-[#435652] leading-relaxed">
            {bn
              ? 'দেশ নির্বাচন করে সরাসরি ব্রাউজারে পূরণযোগ্য ও প্রিন্ট-রেডি দাপ্তরিক ফরম খুলুন।'
              : 'Select a country to open fillable, print-ready official forms directly in your browser.'}
          </p>
        </div>

        <div className="w-full md:w-[340px] shrink-0">
          <label htmlFor="forms-country-search" className="sr-only">
            {bn ? 'দেশ বা ফরম খুঁজুন' : 'Search country or form'}
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#435652] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="forms-country-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                bn
                  ? 'দেশ বা ফরমের নাম লিখুন...'
                  : 'Search country or form name...'
              }
              className="w-full min-h-[44px] pl-10 pr-9 py-2 text-sm bg-[#F5F7F6] focus:bg-[#FFFFFF] border border-[#C7D3D0] focus:border-[#075F53] rounded-xl transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={bn ? 'অনুসন্ধান মুছুন' : 'Clear search'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#435652] hover:text-[#182B29] p-1"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Published Country Cards */}
      <section aria-label={bn ? 'উপলব্ধ দেশসমূহ' : 'Published countries'} className="space-y-6">
        {visibleCountries.length === 0 && matchingForms.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#C7D3D0] rounded-xl p-10 text-center space-y-3">
            <p className="text-base font-semibold text-[#182B29]">
              {bn
                ? `“${query}” নামে কোনো দেশ বা প্রকাশিত ফরম পাওয়া যায়নি।`
                : `No published country or form matches "${query}".`}
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="px-4 py-2 text-sm font-semibold text-[#FFFFFF] bg-[#075F53] hover:bg-[#054A41] rounded-lg min-h-[42px]"
            >
              {bn ? 'সব দেশ দেখুন' : 'Show published countries'}
            </button>
          </div>
        ) : singleCountry ? (
          /* Single-country intentional launch composition */
          (() => {
            const country = visibleCountries[0];
            return (
              <a
                key={country.code}
                ref={(node) => {
                  if (node) countryRefs.current.set(country.code, node);
                  else countryRefs.current.delete(country.code);
                }}
                href={country.path}
                data-card-id={country.code}
                data-destination={country.path}
                data-position={1}
                onClick={(e) => handleOpenCountry(e, country, 1)}
                className="group block bg-[#FFFFFF] border border-[#C7D3D0] hover:border-[#075F53] rounded-2xl p-5 sm:p-7 transition-colors"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  {/* Left: Flag, Country title, live count, summary */}
                  <div className="md:col-span-7 space-y-3.5">
                    <div className="flex flex-wrap items-center gap-3">
                      <CountryFlag
                        countryCode={country.code}
                        className="w-9 h-[22px] sm:w-10 sm:h-6"
                      />
                      <span className="text-xs font-semibold uppercase tracking-wide text-[#075F53]">
                        {country.code}
                      </span>
                      <span className="text-sm font-semibold text-[#435652] tabular-nums">
                        {bn
                          ? `${fmtCount(country.formCount)}টি ফরম`
                          : `${country.formCount} forms`}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h2 className="text-2xl sm:text-[28px] font-bold text-[#182B29] group-hover:text-[#075F53] leading-snug transition-colors">
                        {bn ? country.formsHeadingBn : country.formsHeadingEn}
                      </h2>
                      <p className="text-base text-[#435652] leading-relaxed max-w-xl">
                        {bn
                          ? 'স্কুলে ভর্তির ফরম (৫ পৃষ্ঠা), সমন্বিত উপবৃত্তি (HSP-MIS), এনআইডি, জন্ম নিবন্ধন, বিবাহ ও ভূমির ফরম পূরণ ও প্রিন্ট করুন।'
                          : 'Fill and print school admission (5-page), HSP-MIS stipend, NID, birth registration, marriage, and land forms.'}
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#075F53] pt-1">
                      <span>
                        {bn ? 'বাংলাদেশের সব ফরম দেখুন' : 'Open Bangladesh Forms'}
                      </span>
                      <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </div>
                  </div>

                  {/* Right (below label on phones): Decorative compact stack of actual published blank form thumbnails */}
                  <div
                    aria-hidden="true"
                    className="md:col-span-5 flex items-center justify-center md:justify-end"
                  >
                    <div className="relative w-full max-w-[340px] pt-2 pb-1 pr-2 sm:pr-4">
                      {/* Back sheet: HSP-MIS Stipend blank sheet */}
                      <div className="relative z-0 ml-auto w-[78%] aspect-[16/10] rounded-xl border border-[#C7D3D0] bg-[#FFFFFF] overflow-hidden shadow-xs">
                        <img
                          src="/assets/forms/thumbs/hsp-mis-upobritti-thumb.webp"
                          alt=""
                          width={640}
                          height={400}
                          decoding="async"
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      {/* Front sheet: 5-page Student Admission + perforated admit edge */}
                      <div className="relative z-10 -mt-[34%] mr-auto w-[78%] aspect-[16/10] rounded-xl border border-[#182B29]/25 bg-[#FFFFFF] overflow-hidden shadow-md">
                        <img
                          src="/assets/forms/thumbs/student-admission-thumb.webp"
                          alt=""
                          width={640}
                          height={400}
                          fetchPriority="high"
                          decoding="async"
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </a>
            );
          })()
        ) : (
          /* Compact multi-country grid reusing the exact same linked component */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleCountries.map((country, idx) => (
              <a
                key={country.code}
                ref={(node) => {
                  if (node) countryRefs.current.set(country.code, node);
                  else countryRefs.current.delete(country.code);
                }}
                href={country.path}
                data-card-id={country.code}
                data-destination={country.path}
                data-position={idx + 1}
                onClick={(e) => handleOpenCountry(e, country, idx + 1)}
                className="group bg-[#FFFFFF] border border-[#C7D3D0] hover:border-[#075F53] rounded-xl p-5 flex items-center justify-between gap-4 transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <CountryFlag
                    countryCode={country.code}
                    className="w-9 h-[22px] mt-0.5"
                  />
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold text-[#182B29] group-hover:text-[#075F53] transition-colors">
                        {bn ? country.formsHeadingBn : country.formsHeadingEn}
                      </h2>
                      <span className="text-xs font-semibold text-[#435652] tabular-nums shrink-0">
                        {bn
                          ? `${fmtCount(country.formCount)}টি`
                          : `${country.formCount} forms`}
                      </span>
                    </div>
                    <p className="text-sm text-[#435652] line-clamp-1">
                      {bn ? country.introBn : country.introEn}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  className="w-5 h-5 text-[#435652] group-hover:text-[#075F53] shrink-0"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        )}

        {/* Direct form matches when searching from /forms/ */}
        {matchingForms.length > 0 && (
          <div className="space-y-3 pt-2">
            <h2 className="text-base font-bold text-[#182B29]">
              {bn ? 'সরাসরি ফরম ফলাফল' : 'Matching forms'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {matchingForms.map((form) => (
                <a
                  key={form.id}
                  href={`/forms/${form.slug}/`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/forms/${form.slug}/`);
                  }}
                  className="group bg-[#FFFFFF] border border-[#C7D3D0] hover:border-[#075F53] rounded-xl p-4 flex items-center justify-between gap-3 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[#EDF5F3] text-[#075F53] flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#182B29] group-hover:text-[#075F53] truncate">
                        {bn ? form.bengaliTitle : form.title}
                      </div>
                      <div className="text-xs text-[#435652] truncate">
                        {form.authority}
                      </div>
                    </div>
                  </div>
                  <ChevronRight
                    className="w-4 h-4 text-[#435652] group-hover:text-[#075F53] shrink-0"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
