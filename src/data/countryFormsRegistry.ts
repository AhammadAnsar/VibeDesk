import { getPublishedForms, type FormDefinition } from './formRegistry';
import type { SiteLocale } from '../context/LocaleContext';

export type CountryCode = 'BD' | 'IN' | 'US' | 'SA';

export interface CountryDefinition {
  code: CountryCode;
  slug: string;
  nameEn: string;
  nameBn: string;
  formsHeadingEn: string;
  formsHeadingBn: string;
  introEn: string;
  introBn: string;
  searchAliases: string[];
  isDefaultFallback?: boolean;
}

export interface PublishedCountryEntry extends CountryDefinition {
  path: string;
  formCount: number;
  forms: FormDefinition[];
}

export const COUNTRY_PREFERENCE_STORAGE_KEY = 'vibedesk_preferred_country_v1';

export const COUNTRY_DEFINITIONS: Record<CountryCode, CountryDefinition> = {
  BD: {
    code: 'BD',
    slug: 'bangladesh',
    nameEn: 'Bangladesh',
    nameBn: 'বাংলাদেশ',
    formsHeadingEn: 'Bangladesh Forms',
    formsHeadingBn: 'বাংলাদেশের ফরম',
    introEn: 'Fill and print school admission and HSP stipend forms for Bangladesh, plus verified civil, marriage, NID, passport, land, and banking sheets.',
    introBn: 'স্কুলে ভর্তির ফরম ও HSP-MIS উপবৃত্তির ফরমসহ বাংলাদেশের নাগরিক, বিবাহ, এনআইডি, পাসপোর্ট, ভূমি ও ব্যাংকিং ফরম পূরণ করে প্রিন্ট করুন।',
    searchAliases: ['bd', 'bangladesh', 'বাংলাদেশ'],
    isDefaultFallback: true,
  },
  IN: {
    code: 'IN',
    slug: 'india',
    nameEn: 'India',
    nameBn: 'ভারত',
    formsHeadingEn: 'India Forms',
    formsHeadingBn: 'ভারতের ফরম',
    introEn: 'Fill and print official forms for India.',
    introBn: 'ভারতের দাপ্তরিক ফরম পূরণ ও প্রিন্ট করুন।',
    searchAliases: ['in', 'india', 'bharat', 'ভারত'],
  },
  US: {
    code: 'US',
    slug: 'united-states',
    nameEn: 'United States',
    nameBn: 'যুক্তরাষ্ট্র',
    formsHeadingEn: 'United States Forms',
    formsHeadingBn: 'যুক্তরাষ্ট্রের ফরম',
    introEn: 'Fill and print official forms for the United States.',
    introBn: 'যুক্তরাষ্ট্রের দাপ্তরিক ফরম পূরণ ও প্রিন্ট করুন।',
    searchAliases: ['us', 'usa', 'united states', 'america', 'যুক্তরাষ্ট্র'],
  },
  SA: {
    code: 'SA',
    slug: 'saudi-arabia',
    nameEn: 'Saudi Arabia',
    nameBn: 'সৌদি আরব',
    formsHeadingEn: 'Saudi Arabia Forms',
    formsHeadingBn: 'সৌদি আরবের ফরম',
    introEn: 'Fill and print official forms for Saudi Arabia.',
    introBn: 'সৌদি আরবের দাপ্তরিক ফরম পূরণ ও প্রিন্ট করুন।',
    searchAliases: ['sa', 'ksa', 'saudi', 'saudi arabia', 'সৌদি আরব'],
  },
};

export const COUNTRY_CODE_ORDER: CountryCode[] = ['BD', 'IN', 'US', 'SA'];

const SUPPORTED_COUNTRY_SET = new Set<CountryCode>(COUNTRY_CODE_ORDER);

export function normalizeCountryCode(raw: string | null | undefined): CountryCode | null {
  if (!raw || typeof raw !== 'string') return null;
  const upper = raw.trim().toUpperCase();
  if (upper === 'USA') return 'US';
  if (upper === 'KSA') return 'SA';
  return SUPPORTED_COUNTRY_SET.has(upper as CountryCode) ? (upper as CountryCode) : null;
}

/**
 * Bare language tags like "en" or "bn" NEVER identify a country.
 * Only explicit regional BCP-47 tags like "en-IN", "bn-BD", "en-US", or "ar-SA" map to a country.
 */
export function extractCountryFromLocaleTag(localeTag: string | null | undefined): CountryCode | null {
  if (!localeTag || typeof localeTag !== 'string') return null;
  const parts = localeTag.trim().replace(/_/g, '-').split('-');
  if (parts.length < 2) return null;
  const regionSubtag = parts.slice(1).find((p) => /^[A-Za-z]{2}$/.test(p));
  return normalizeCountryCode(regionSubtag);
}

export function getPublishedFormsForCountry(
  countryCode: CountryCode,
  forms: readonly FormDefinition[] = getPublishedForms()
): FormDefinition[] {
  return forms.filter(
    (f) => f.status === 'published' && (f.countryCode ?? 'BD') === countryCode
  );
}

/**
 * Publishes ONLY countries with >= 1 published form (drafts excluded).
 * Adding a published form with a supported country code automatically surfaces that country.
 */
export function getPublishedCountries(
  forms: readonly FormDefinition[] = getPublishedForms()
): PublishedCountryEntry[] {
  const entries: PublishedCountryEntry[] = [];
  for (const code of COUNTRY_CODE_ORDER) {
    const def = COUNTRY_DEFINITIONS[code];
    const countryForms = getPublishedFormsForCountry(code, forms);
    if (countryForms.length >= 1) {
      entries.push({
        ...def,
        path: `/forms/${def.slug}/`,
        formCount: countryForms.length,
        forms: countryForms,
      });
    }
  }
  return entries;
}

export function getCountryBySlug(
  slug: string,
  forms: readonly FormDefinition[] = getPublishedForms()
): PublishedCountryEntry | undefined {
  const clean = slug.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  if (!clean) return undefined;
  return getPublishedCountries(forms).find((c) => c.slug === clean);
}

export function readPreferredCountry(): CountryCode | null {
  if (typeof window === 'undefined') return null;
  try {
    return normalizeCountryCode(window.localStorage.getItem(COUNTRY_PREFERENCE_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function savePreferredCountry(countryCode: CountryCode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COUNTRY_PREFERENCE_STORAGE_KEY, countryCode);
  } catch {
    // Ignore private mode / storage quota restrictions
  }
}

export interface CountryDetectionSignals {
  savedCountry?: string | null;
  hostingCountry?: string | null;
  navigatorLanguages?: readonly string[] | null;
}

/**
 * Reads non-blocking passive country signals already present in document/browser.
 * Never requests GPS, never performs a blocking IP lookup, and never switches site language.
 */
export function readPassiveCountrySignals(): CountryDetectionSignals {
  const savedCountry = readPreferredCountry();
  let hostingCountry: string | null = null;
  let navigatorLanguages: readonly string[] | null = null;

  if (typeof document !== 'undefined') {
    const metaCountry = document
      .querySelector('meta[name="vibedesk-visitor-country"], meta[name="visitor-country"]')
      ?.getAttribute('content');
    const htmlCountry = document.documentElement.getAttribute('data-visitor-country');
    hostingCountry = metaCountry || htmlCountry || null;
  }

  if (typeof navigator !== 'undefined') {
    if (Array.isArray(navigator.languages) && navigator.languages.length > 0) {
      navigatorLanguages = navigator.languages;
    } else if (navigator.language) {
      navigatorLanguages = [navigator.language];
    }
  }

  return {
    savedCountry,
    hostingCountry,
    navigatorLanguages,
  };
}

/**
 * Deterministic priority order for /forms/:
 * 1. Saved / explicitly chosen country (if published)
 * 2. Hosting-provided visitor country (if published), else explicit regional locale e.g. en-IN (if published)
 * 3. Bangladesh ('BD') fallback if published, else first published country
 * Preserves all remaining published countries in stable registry order.
 */
export function resolveCountryDirectoryOrder(
  publishedCountries: readonly PublishedCountryEntry[],
  signals: CountryDetectionSignals = {}
): PublishedCountryEntry[] {
  if (publishedCountries.length <= 1) {
    return [...publishedCountries];
  }

  const byCode = new Map<CountryCode, PublishedCountryEntry>(
    publishedCountries.map((c) => [c.code, c])
  );

  const saved = normalizeCountryCode(signals.savedCountry);
  let primaryCode: CountryCode | null = saved && byCode.has(saved) ? saved : null;

  if (!primaryCode) {
    const hosted = normalizeCountryCode(signals.hostingCountry);
    if (hosted && byCode.has(hosted)) {
      primaryCode = hosted;
    }
  }

  if (!primaryCode && signals.navigatorLanguages) {
    for (const tag of signals.navigatorLanguages) {
      const fromTag = extractCountryFromLocaleTag(tag);
      if (fromTag && byCode.has(fromTag)) {
        primaryCode = fromTag;
        break;
      }
    }
  }

  if (!primaryCode) {
    primaryCode = byCode.has('BD') ? 'BD' : publishedCountries[0].code;
  }

  const primary = byCode.get(primaryCode);
  if (!primary) return [...publishedCountries];
  return [primary, ...publishedCountries.filter((c) => c.code !== primaryCode)];
}

export function matchesCountryQuery(country: CountryDefinition, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const hay = [
    country.code.toLowerCase(),
    country.slug,
    country.nameEn.toLowerCase(),
    country.nameBn,
    ...country.searchAliases.map((a) => a.toLowerCase()),
  ].join(' ');
  return hay.includes(q);
}

export function getCountryLocalizedLabel(
  country: Pick<CountryDefinition, 'nameEn' | 'nameBn'>,
  locale: SiteLocale
): string {
  return locale === 'bn' ? country.nameBn : country.nameEn;
}
