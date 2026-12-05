import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { CalcLang } from '../utils/numberFormat';

export type SiteLocale = CalcLang; // 'en' | 'bn'

export const LOCALE_STORAGE_KEY = 'vibedesk_locale';

export interface InitialLocaleResolution {
  locale: SiteLocale;
  hasExplicitLocale: boolean;
}

/**
 * Pure resolver testable without DOM.
 * Rules:
 * 1. Explicit locale query param (?lang=bn or ?lang=en) wins on arrival -> hasExplicitLocale: true.
 * 2. Otherwise reuse saved preference from storage ('en' or 'bn') -> hasExplicitLocale: true.
 * 3. On a fresh visit to a neutral URL, return implicit site fallback 'en' with hasExplicitLocale: false
 *    so Bengali-default routes (such as /forms/student-admission-registration/) can start in Bengali
 *    until the user explicitly selects English or Bengali.
 */
export function resolveInitialLocaleState(
  search: string,
  storedValue: string | null
): InitialLocaleResolution {
  try {
    const params = new URLSearchParams(search || '');
    const explicit = params.get('lang')?.trim().toLowerCase();
    if (explicit === 'bn' || explicit === 'en') {
      return { locale: explicit, hasExplicitLocale: true };
    }
  } catch {
    // ignore malformed search string
  }
  if (storedValue === 'bn' || storedValue === 'en') {
    return { locale: storedValue, hasExplicitLocale: true };
  }
  return { locale: 'en', hasExplicitLocale: false };
}

export function resolveInitialLocale(search: string, storedValue: string | null): SiteLocale {
  return resolveInitialLocaleState(search, storedValue).locale;
}

export function resolveRouteEffectiveLocale(
  siteLocale: SiteLocale,
  hasExplicitLocale: boolean,
  routeDefaultLocale: SiteLocale
): SiteLocale {
  return hasExplicitLocale ? siteLocale : routeDefaultLocale;
}

function readStoredLocale(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(LOCALE_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStoredLocale(locale: SiteLocale): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // ignore private browsing quota errors
  }
}

interface LocaleContextValue {
  locale: SiteLocale;
  lang: SiteLocale;
  hasExplicitLocale: boolean;
  setLocale: (next: SiteLocale) => void;
  setLang: (next: SiteLocale) => void;
  toggleLocale: () => void;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: 'en',
  lang: 'en',
  hasExplicitLocale: false,
  setLocale: () => {},
  setLang: () => {},
  toggleLocale: () => {},
});

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<InitialLocaleResolution>(() => {
    if (typeof window === 'undefined') return { locale: 'en', hasExplicitLocale: false };
    const resolved = resolveInitialLocaleState(window.location.search, readStoredLocale());
    // Persist explicit URL ?lang= preference immediately so reloads/navigation keep it
    const params = new URLSearchParams(window.location.search);
    const explicit = params.get('lang')?.trim().toLowerCase();
    if (explicit === 'bn' || explicit === 'en') {
      writeStoredLocale(explicit);
    }
    return resolved;
  });

  const { locale, hasExplicitLocale } = state;

  // Sync <html lang> immediately and whenever locale changes
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  // Honour ?lang= when navigating via browser Back/Forward
  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const explicit = params.get('lang')?.trim().toLowerCase();
      if (explicit === 'bn' || explicit === 'en') {
        setState({ locale: explicit, hasExplicitLocale: true });
        writeStoredLocale(explicit);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const setLocale = useCallback((next: SiteLocale) => {
    // Even if next === current implicit fallback ('en'), mark explicit so route-specific defaults yield
    setState({ locale: next, hasExplicitLocale: true });
    writeStoredLocale(next);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next;
    }
    // If URL currently has an explicit ?lang= param, keep it aligned without losing ?mode= or pathname
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (url.searchParams.has('lang')) {
        url.searchParams.set('lang', next);
        window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
      }
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === 'en' ? 'bn' : 'en');
  }, [locale, setLocale]);

  return (
    <LocaleContext.Provider
      value={{
        locale,
        lang: locale,
        hasExplicitLocale,
        setLocale,
        setLang: setLocale,
        toggleLocale,
      }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useSiteLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}
