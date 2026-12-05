/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useEffect, useState } from 'react';
import {
  getCategoryBySlug,
  getPublishedTools,
  resolveToolRouteOrAlias,
} from './data/toolRegistry';
import { getLocalizedCategory, getLocalizedTool } from './data/toolLocalization';
import {
  BANGLADESH_FORM_CATEGORIES,
  getFormBySlug,
  getPublishedForms,
} from './data/formRegistry';
import {
  getCountryBySlug,
  getPublishedCountries,
} from './data/countryFormsRegistry';
import {
  getSeoClusterBySlug,
  applyYearTemplate,
  getActiveSeoYear,
} from './data/upobrittiSeoClusters';
import {
  LocaleProvider,
  resolveRouteEffectiveLocale,
  useSiteLocale,
} from './context/LocaleContext';
import { trackVirtualPageView, VIBEDESK_ICON_PATH } from './utils/analytics';
import { Layout } from './components/Layout';
import { SearchModal } from './components/SearchModal';
import { HomeView } from './views/HomeView';
import { FormsDirectoryView } from './views/FormsDirectoryView';
import { CountryFormsView } from './views/CountryFormsView';

// Lazy-load all PDF/image/calculator tool workspaces and form fillers so discovery routes stay tiny
const CategoryView = React.lazy(() =>
  import('./views/CategoryView').then((m) => ({ default: m.CategoryView }))
);
const ToolPageView = React.lazy(() =>
  import('./views/ToolPageView').then((m) => ({ default: m.ToolPageView }))
);
const StaticPagesView = React.lazy(() =>
  import('./views/StaticPagesView').then((m) => ({ default: m.StaticPagesView }))
);
const UpobrittiFormView = React.lazy(() =>
  import('./views/UpobrittiFormView').then((m) => ({ default: m.UpobrittiFormView }))
);
const UniversalFormView = React.lazy(() =>
  import('./views/UniversalFormView').then((m) => ({ default: m.UniversalFormView }))
);
const UpobrittiSeoPageView = React.lazy(() =>
  import('./views/UpobrittiSeoPageView').then((m) => ({ default: m.UpobrittiSeoPageView }))
);
const AdmissionFormView = React.lazy(() => import('./views/AdmissionFormView'));

const SITE_ORIGIN = 'https://vibedesk.si';
const BRAND_LOGO_URL = `${SITE_ORIGIN}${VIBEDESK_ICON_PATH}`;

const ORGANIZATION_SCHEMA: Record<string, unknown> = {
  '@type': 'Organization',
  '@id': `${SITE_ORIGIN}/#organization`,
  name: 'VibeDesk',
  url: SITE_ORIGIN,
  logo: {
    '@type': 'ImageObject',
    url: BRAND_LOGO_URL,
  },
  parentOrganization: {
    '@type': 'Organization',
    name: 'SoftDows',
    url: 'https://softdows.com',
  },
};

function normalizePath(rawPath: string): string {
  if (!rawPath || rawPath === '/') return '/';
  const cleaned = rawPath.split('?')[0].split('#')[0];
  return cleaned.endsWith('/') ? cleaned : `${cleaned}/`;
}

function upsertMetaTag(attrName: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attrName}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url: string) {
  let el = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', url);
}

function setRouteJsonLd(graph: Array<Record<string, unknown>> | null) {
  const existing = document.getElementById('vibedesk-route-jsonld');
  if (!graph || graph.length === 0) {
    existing?.remove();
    return;
  }
  const scriptEl =
    existing ||
    (() => {
      const s = document.createElement('script');
      s.id = 'vibedesk-route-jsonld';
      s.type = 'application/ld+json';
      document.head.appendChild(s);
      return s;
    })();

  scriptEl.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [ORGANIZATION_SCHEMA, ...graph],
  });
}

function RouteLoadingFallback({ locale }: { locale: 'en' | 'bn' }) {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 text-sm text-[#435652]">
      {locale === 'bn' ? 'লোড হচ্ছে...' : 'Loading workspace...'}
    </div>
  );
}

function AppContent() {
  const { locale, hasExplicitLocale } = useSiteLocale();
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );
  const [currentSearch, setCurrentSearch] = useState<string>(() => window.location.search);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInitialQuery, setSearchInitialQuery] = useState('');

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
      setCurrentSearch(window.location.search);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Global keyboard shortcut Cmd/Ctrl + K for tool & guide search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchInitialQuery('');
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavigate = (targetPath: string) => {
    const [rawPathname, rawQuery] = targetPath.split('?');
    const norm = normalizePath(rawPathname);
    const nextSearch = rawQuery ? `?${rawQuery.split('#')[0]}` : '';
    const nextUrl = `${norm}${nextSearch}`;
    if (norm !== currentPath || nextSearch !== currentSearch) {
      window.history.pushState({}, '', nextUrl);
      setCurrentPath(norm);
      setCurrentSearch(nextSearch);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleOpenSearch = (initialQuery = '') => {
    setSearchInitialQuery(initialQuery);
    setSearchOpen(true);
  };

  const segments = currentPath.split('/').filter(Boolean);

  // Dynamic SEO Title, Meta Tags, Robots Directive, Canonical URL, Schema.org JSON-LD & GA4/GTM Pageview
  useEffect(() => {
    let pageTitle =
      locale === 'bn'
        ? 'VibeDesk – ফাইল, ফরম ও হিসাবের টুলস'
        : 'VibeDesk – Tools for files, forms and calculations';
    let pageDesc =
      locale === 'bn'
        ? 'ব্রাউজারেই সরাসরি পিডিএফ একত্র করা, ছবি ছোট করা, সরকারি ফরম পূরণ এবং বয়স, জমি ও বেতনের হিসাব করুন—বিনামূল্যে ও সম্পূর্ণ ব্যক্তিগতভাবে।'
        : 'Merge PDFs, compress and resize images, complete official forms, and run everyday or Bangladesh-specific calculations locally in your browser.';
    let isNotFound = false;
    let jsonLdGraph: Array<Record<string, unknown>> | null = [
      {
        '@type': 'WebSite',
        '@id': `${SITE_ORIGIN}/#website`,
        url: `${SITE_ORIGIN}/`,
        name: 'VibeDesk',
        description: pageDesc,
        publisher: { '@id': `${SITE_ORIGIN}/#organization` },
      },
    ];
    let canonicalUrl = `${SITE_ORIGIN}${currentPath}`;

    if (segments.length === 1) {
      const seg = segments[0];
      const seoCluster = getSeoClusterBySlug(seg);

      if (seoCluster) {
        const year = getActiveSeoYear();
        pageTitle = applyYearTemplate(seoCluster.titleTemplate, year);
        pageDesc = applyYearTemplate(seoCluster.metaDescriptionTemplate, year);

        const articleNode: Record<string, unknown> = {
          '@type': 'Article',
          headline: applyYearTemplate(seoCluster.h1Template, year),
          description: pageDesc,
          inLanguage: 'bn',
          mainEntityOfPage: canonicalUrl,
          image: BRAND_LOGO_URL,
          author: { '@id': `${SITE_ORIGIN}/#organization` },
          publisher: { '@id': `${SITE_ORIGIN}/#organization` },
          dateModified: `${year}-01-15`,
        };

        const breadcrumbNode: Record<string, unknown> = {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Forms', item: `${SITE_ORIGIN}/forms/` },
            { '@type': 'ListItem', position: 3, name: seoCluster.clusterName, item: canonicalUrl },
          ],
        };

        const faqNode: Record<string, unknown> = {
          '@type': 'FAQPage',
          mainEntity: seoCluster.faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        };

        jsonLdGraph = [articleNode, breadcrumbNode, faqNode];

        if (seoCluster.id === 'CL-02') {
          const stepsSection = seoCluster.sections.find(
            (s) => s.orderedSteps && s.orderedSteps.length > 0
          );
          if (stepsSection?.orderedSteps) {
            jsonLdGraph.push({
              '@type': 'HowTo',
              name: applyYearTemplate(seoCluster.h1Template, year),
              description: pageDesc,
              inLanguage: 'bn',
              step: stepsSection.orderedSteps.map((st, idx) => ({
                '@type': 'HowToStep',
                position: idx + 1,
                text: st,
              })),
            });
          }
        }
      } else if (seg === 'tools') {
        const totalTools = getPublishedTools().length;
        pageTitle =
          locale === 'bn'
            ? 'সব টুলস ডিরেক্টরি – VibeDesk'
            : 'All Tools Directory – VibeDesk';
        pageDesc =
          locale === 'bn'
            ? `পিডিএফ, ছবি, ক্যালকুলেটর, কনভার্টার ও টেক্সটসহ VibeDesk-এর ${totalTools}টি ব্রাউজার টুল এক জায়গায় দেখুন।`
            : `Browse all ${totalTools} local browser utilities on VibeDesk across PDF tools, image optimization, calculators, converters, and text utilities.`;
        jsonLdGraph = [
          {
            '@type': 'CollectionPage',
            name: pageTitle,
            description: pageDesc,
            url: canonicalUrl,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
              { '@type': 'ListItem', position: 2, name: 'All Tools', item: canonicalUrl },
            ],
          },
        ];
      } else if (seg === 'forms') {
        const catParam = currentSearch ? new URLSearchParams(currentSearch).get('cat') : null;
        const legacyCatMeta = catParam
          ? BANGLADESH_FORM_CATEGORIES.find((c) => c.id === catParam)
          : undefined;

        if (legacyCatMeta) {
          canonicalUrl = `${SITE_ORIGIN}/forms/bangladesh/`;
          pageTitle =
            locale === 'bn'
              ? `${legacyCatMeta.titleBn} | বাংলাদেশের ফরম | VibeDesk`
              : `${legacyCatMeta.titleEn} – Bangladesh Forms | VibeDesk`;
          pageDesc =
            locale === 'bn'
              ? `${legacyCatMeta.descriptionBn} অনলাইনে পূরণ ও প্রিন্টযোগ্য A4 PDF ডাউনলোড।`
              : `Fill and print official Bangladesh forms in ${legacyCatMeta.titleEn} directly in your browser.`;
          jsonLdGraph = [
            {
              '@type': 'CollectionPage',
              name: legacyCatMeta.titleEn,
              url: canonicalUrl,
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
                { '@type': 'ListItem', position: 2, name: 'Forms', item: `${SITE_ORIGIN}/forms/` },
                { '@type': 'ListItem', position: 3, name: 'Bangladesh Forms', item: `${SITE_ORIGIN}/forms/bangladesh/` },
              ],
            },
          ];
        } else {
          const publishedCountries = getPublishedCountries();
          const totalForms = getPublishedForms().length;
          pageTitle =
            locale === 'bn'
              ? 'দেশভিত্তিক ফরম | VibeDesk'
              : 'Forms by Country | VibeDesk';
          pageDesc =
            locale === 'bn'
              ? `দেশ অনুযায়ী পূরণযোগ্য ও প্রিন্ট-রেডি দাপ্তরিক ফরম দেখুন। বর্তমানে বাংলাদেশের ${totalForms}টি ফরম উপলব্ধ।`
              : `Browse fillable, print-ready official forms by country in your browser, starting with ${totalForms} forms for Bangladesh.`;
          jsonLdGraph = [
            {
              '@type': 'CollectionPage',
              name: 'Forms by Country',
              alternateName: 'দেশভিত্তিক ফরম',
              description: pageDesc,
              url: canonicalUrl,
              inLanguage: ['en', 'bn'],
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
                { '@type': 'ListItem', position: 2, name: 'Forms', item: canonicalUrl },
              ],
            },
            {
              '@type': 'ItemList',
              name: 'Published Countries',
              numberOfItems: publishedCountries.length,
              itemListElement: publishedCountries.map((country, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                name: country.formsHeadingEn,
                url: `${SITE_ORIGIN}${country.path}`,
              })),
            },
          ];
        }
      } else if (seg === 'about') {
        pageTitle = locale === 'bn' ? 'VibeDesk সম্পর্কে' : 'About VibeDesk – A SoftDows Venture';
        pageDesc =
          locale === 'bn'
            ? 'VibeDesk কীভাবে ব্রাউজারের ভেতরেই নিরাপদে ফাইল, ফরম ও হিসাবের টুল তৈরি করে তা জানুন।'
            : 'Learn how VibeDesk builds fast, privacy-first browser tools and official form fillers that run locally on your device.';
      } else if (seg === 'contact') {
        pageTitle = locale === 'bn' ? 'যোগাযোগ – VibeDesk' : 'Contact VibeDesk – Editorial & Technical Support';
        pageDesc =
          locale === 'bn'
            ? 'টুলের মতামত, নতুন ফরমের অনুরোধ বা কারিগরি সহায়তার জন্য VibeDesk টিমের সাথে যোগাযোগ করুন।'
            : 'Contact the VibeDesk engineering and editorial team for tool feedback, form requests, or support.';
      } else if (seg === 'privacy') {
        pageTitle = locale === 'bn' ? 'গোপনীয়তা নীতি – VibeDesk' : 'Privacy Policy – Local Browser Processing | VibeDesk';
        pageDesc =
          locale === 'bn'
            ? 'VibeDesk কীভাবে আপনার ফাইল ব্রাউজারেই সুরক্ষিত রাখে এবং লোকাল স্টোরেজ ও বিজ্ঞাপন নীতিমালা অনুসরণ করে তা পড়ুন।'
            : 'Read how VibeDesk protects your files with client-side browser processing, local storage controls, Google Analytics 4, and Google AdSense compliance.';
      } else if (seg === 'cookies') {
        pageTitle = locale === 'bn' ? 'কুকি ও লোকাল স্টোরেজ – VibeDesk' : 'Cookie & Local Storage Preferences | VibeDesk';
        pageDesc =
          locale === 'bn'
            ? 'VibeDesk-এ আপনার লোকাল ব্রাউজার স্টোরেজ ও কুকি পছন্দ নিয়ন্ত্রণ করুন।'
            : 'Manage your local browser storage preferences and advertising consent on VibeDesk.';
      } else if (seg === 'terms') {
        pageTitle = locale === 'bn' ? 'ব্যবহারের শর্তাবলি – VibeDesk' : 'Terms of Use | VibeDesk';
        pageDesc =
          locale === 'bn'
            ? 'VibeDesk-এর ব্রাউজার টুলস ও সরকারি ফরম পূরণ সেবার ব্যবহারের শর্তাবলি।'
            : 'Terms of service and usage guidelines for VibeDesk browser utilities and official form fillers.';
      } else {
        const cat = getCategoryBySlug(seg);
        if (cat) {
          const locCat = getLocalizedCategory(cat, locale);
          pageTitle = `${locCat.name} | VibeDesk`;
          pageDesc = locCat.description;
          jsonLdGraph = [
            {
              '@type': 'CollectionPage',
              name: locCat.name,
              description: locCat.description,
              url: canonicalUrl,
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
                { '@type': 'ListItem', position: 2, name: locCat.name, item: canonicalUrl },
              ],
            },
          ];
          if (cat.faqs.length > 0) {
            jsonLdGraph.push({
              '@type': 'FAQPage',
              mainEntity: cat.faqs.map((f) => ({
                '@type': 'Question',
                name: f.question,
                acceptedAnswer: { '@type': 'Answer', text: f.answer },
              })),
            });
          }
        } else {
          isNotFound = true;
        }
      }
    } else if (segments.length === 2) {
      if (segments[0] === 'forms') {
        const countryEntry = getCountryBySlug(segments[1]);
        if (countryEntry) {
          if (countryEntry.code === 'BD') {
            pageTitle =
              locale === 'bn'
                ? 'বাংলাদেশের স্কুল ভর্তি ও উপবৃত্তির ফরম | VibeDesk'
                : 'Bangladesh Forms – School Admission & HSP Stipend | VibeDesk';
            pageDesc =
              locale === 'bn'
                ? `স্কুলে ভর্তির ফরম (৫ পৃষ্ঠা) ও HSP-MIS উপবৃত্তি ফরমসহ বাংলাদেশের ${countryEntry.formCount}টি পূরণযোগ্য সরকারি ও নাগরিক ফরম।`
                : `Fill and print the Bangladesh school admission form, HSP-MIS stipend form, and ${countryEntry.formCount} verified local forms directly in your browser.`;
          } else {
            pageTitle =
              locale === 'bn'
                ? `${countryEntry.formsHeadingBn} | VibeDesk`
                : `${countryEntry.formsHeadingEn} | VibeDesk`;
            pageDesc = locale === 'bn' ? countryEntry.introBn : countryEntry.introEn;
          }

          jsonLdGraph = [
            {
              '@type': 'CollectionPage',
              name: countryEntry.formsHeadingEn,
              alternateName: countryEntry.formsHeadingBn,
              description: pageDesc,
              url: canonicalUrl,
              inLanguage: ['en', 'bn'],
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
                { '@type': 'ListItem', position: 2, name: 'Forms', item: `${SITE_ORIGIN}/forms/` },
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: countryEntry.formsHeadingEn,
                  item: canonicalUrl,
                },
              ],
            },
            {
              '@type': 'ItemList',
              name: countryEntry.formsHeadingEn,
              numberOfItems: countryEntry.forms.length,
              itemListElement: countryEntry.forms.map((form, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                name: form.title,
                url: `${SITE_ORIGIN}/forms/${form.slug}/`,
              })),
            },
          ];
        } else {
          const form = getFormBySlug(segments[1]);
          if (form) {
            if (form.slug === 'student-admission-registration') {
              const admissionLocale = resolveRouteEffectiveLocale(locale, hasExplicitLocale, 'bn');
              pageTitle =
                admissionLocale === 'bn'
                  ? 'শিক্ষার্থী ভর্তি ও নিবন্ধন ফরম পূরণ ও PDF প্রিন্ট | VibeDesk'
                  : 'School Admission Form Bangladesh – Fill & Print PDF | VibeDesk';
              pageDesc =
                admissionLocale === 'bn'
                  ? 'বাংলাদেশের মাধ্যমিক বিদ্যালয়ের ৫ পৃষ্ঠার শিক্ষার্থী ভর্তি, বোর্ড রেজিস্ট্রেশন (eSIF), উপবৃত্তি (HSP-MIS), UID ও প্রবেশপত্র ফরম অনলাইনে পূরণ ও A4 PDF প্রিন্ট করুন।'
                  : form.seoMetadata.description;
            } else {
              pageTitle = locale === 'bn' ? `${form.bengaliTitle} | VibeDesk` : form.seoMetadata.title;
              pageDesc = form.seoMetadata.description;
            }
            jsonLdGraph = [
              {
                '@type': 'WebApplication',
                name: form.title,
                alternateName: form.bengaliTitle,
                url: canonicalUrl,
                applicationCategory: 'UtilitiesApplication',
                operatingSystem: 'All',
                inLanguage: ['en', 'bn'],
                description: form.seoMetadata.description,
                featureList: form.verifiedCapabilities,
                publisher: { '@id': `${SITE_ORIGIN}/#organization` },
                offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
              },
              {
                '@type': 'BreadcrumbList',
                itemListElement: [
                  { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
                  { '@type': 'ListItem', position: 2, name: 'Forms', item: `${SITE_ORIGIN}/forms/` },
                  {
                    '@type': 'ListItem',
                    position: 3,
                    name: 'Bangladesh Forms',
                    item: `${SITE_ORIGIN}/forms/bangladesh/`,
                  },
                  { '@type': 'ListItem', position: 4, name: form.title, item: canonicalUrl },
                ],
              },
              {
                '@type': 'FAQPage',
                mainEntity: form.faqs.map((f) => ({
                  '@type': 'Question',
                  name: f.question,
                  acceptedAnswer: { '@type': 'Answer', text: f.answer },
                })),
              },
            ];
          } else {
            isNotFound = true;
          }
        }
      } else {
        const resolved = resolveToolRouteOrAlias(segments[0], segments[1]);
        if (resolved) {
          const { tool, canonicalPath } = resolved;
          canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
          const locTool = getLocalizedTool(tool, locale);
          pageTitle = `${locTool.name} | VibeDesk`;
          pageDesc = locTool.shortDescription || tool.seoMetadata.description;
          const cat = getCategoryBySlug(tool.category);
          const locCat = cat ? getLocalizedCategory(cat, locale) : null;
          jsonLdGraph = [
            {
              '@type': 'SoftwareApplication',
              name: locTool.name,
              url: canonicalUrl,
              applicationCategory: 'UtilitiesApplication',
              operatingSystem: 'All',
              description: pageDesc,
              featureList: tool.verifiedCapabilities,
              publisher: { '@id': `${SITE_ORIGIN}/#organization` },
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: locCat?.name || tool.category,
                  item: `${SITE_ORIGIN}/${tool.category}/`,
                },
                { '@type': 'ListItem', position: 3, name: locTool.name, item: canonicalUrl },
              ],
            },
          ];
          if (tool.faqs.length > 0) {
            jsonLdGraph.push({
              '@type': 'FAQPage',
              mainEntity: tool.faqs.map((f) => ({
                '@type': 'Question',
                name: f.question,
                acceptedAnswer: { '@type': 'Answer', text: f.answer },
              })),
            });
          }
        } else {
          isNotFound = true;
        }
      }
    } else if (segments.length > 2) {
      isNotFound = true;
    }

    if (isNotFound) {
      pageTitle = locale === 'bn' ? '৪০৪ – পাতা পাওয়া যায়নি | VibeDesk' : '404 – Page Not Found | VibeDesk';
      pageDesc =
        locale === 'bn'
          ? 'অনুরোধকৃত টুল বা পাতা VibeDesk-এ পাওয়া যায়নি।'
          : 'The requested utility or form route does not exist on VibeDesk.';
      canonicalUrl = `${SITE_ORIGIN}/`;
      jsonLdGraph = null;
      upsertMetaTag('name', 'robots', 'noindex, nofollow');
    } else {
      upsertMetaTag(
        'name',
        'robots',
        'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
      );
    }

    const effectiveDocLang =
      currentPath === '/forms/student-admission-registration/'
        ? resolveRouteEffectiveLocale(locale, hasExplicitLocale, 'bn')
        : locale;
    document.documentElement.lang = effectiveDocLang;
    document.title = pageTitle;
    upsertMetaTag('name', 'description', pageDesc);
    upsertMetaTag('property', 'og:title', pageTitle);
    upsertMetaTag('property', 'og:description', pageDesc);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:image', BRAND_LOGO_URL);
    upsertMetaTag('name', 'twitter:title', pageTitle);
    upsertMetaTag('name', 'twitter:description', pageDesc);
    upsertMetaTag('name', 'twitter:image', BRAND_LOGO_URL);
    upsertCanonical(canonicalUrl);
    setRouteJsonLd(jsonLdGraph);
    trackVirtualPageView(currentPath, pageTitle, canonicalUrl, effectiveDocLang);
  }, [currentPath, currentSearch, segments, locale, hasExplicitLocale]);

  const renderRouteContent = () => {
    if (segments.length === 0) {
      return <HomeView onNavigate={handleNavigate} />;
    }

    if (segments.length === 1) {
      const seg = segments[0];
      const seoCluster = getSeoClusterBySlug(seg);
      if (seoCluster) {
        return (
          <Suspense fallback={<RouteLoadingFallback locale={locale} />}>
            <UpobrittiSeoPageView cluster={seoCluster} onNavigate={handleNavigate} />
          </Suspense>
        );
      }

      if (seg === 'tools') {
        return (
          <Suspense fallback={<RouteLoadingFallback locale={locale} />}>
            <CategoryView onNavigate={handleNavigate} />
          </Suspense>
        );
      }
      if (seg === 'forms') {
        return <FormsDirectoryView onNavigate={handleNavigate} searchQueryString={currentSearch} />;
      }
      if (seg === 'about' || seg === 'contact' || seg === 'privacy' || seg === 'cookies' || seg === 'terms') {
        return (
          <Suspense fallback={<RouteLoadingFallback locale={locale} />}>
            <StaticPagesView page={seg} onNavigate={handleNavigate} />
          </Suspense>
        );
      }

      const cat = getCategoryBySlug(seg);
      if (cat) {
        return (
          <Suspense fallback={<RouteLoadingFallback locale={locale} />}>
            <CategoryView category={cat} onNavigate={handleNavigate} />
          </Suspense>
        );
      }
      return (
        <Suspense fallback={<RouteLoadingFallback locale={locale} />}>
          <StaticPagesView page="404" onNavigate={handleNavigate} />
        </Suspense>
      );
    }

    if (segments.length === 2) {
      if (segments[0] === 'forms') {
        const countryEntry = getCountryBySlug(segments[1]);
        if (countryEntry) {
          return (
            <CountryFormsView
              countrySlug={countryEntry.slug}
              onNavigate={handleNavigate}
            />
          );
        }

        const form = getFormBySlug(segments[1]);
        if (form) {
          if (form.slug === 'hsp-mis-upobritti') {
            return (
              <Suspense fallback={<RouteLoadingFallback locale={locale} />}>
                <UpobrittiFormView form={form} onNavigate={handleNavigate} />
              </Suspense>
            );
          }
          if (form.slug === 'student-admission-registration') {
            const admissionLocale = resolveRouteEffectiveLocale(locale, hasExplicitLocale, 'bn');
            return (
              <Suspense
                fallback={
                  <div className="max-w-[1200px] mx-auto px-4 py-12 text-sm text-[#4E5B55]">
                    {admissionLocale === 'bn'
                      ? 'শিক্ষার্থী ভর্তি ও নিবন্ধন ফরম লোড হচ্ছে...'
                      : 'Loading Student Admission & Registration Form...'}
                  </div>
                }
              >
                <AdmissionFormView onNavigate={handleNavigate} />
              </Suspense>
            );
          }
          return (
            <Suspense fallback={<RouteLoadingFallback locale={locale} />}>
              <UniversalFormView form={form} onNavigate={handleNavigate} />
            </Suspense>
          );
        }
        return (
          <Suspense fallback={<RouteLoadingFallback locale={locale} />}>
            <StaticPagesView page="404" onNavigate={handleNavigate} />
          </Suspense>
        );
      }

      const resolved = resolveToolRouteOrAlias(segments[0], segments[1]);
      if (resolved) {
        return (
          <Suspense fallback={<RouteLoadingFallback locale={locale} />}>
            <ToolPageView tool={resolved.tool} onNavigate={handleNavigate} />
          </Suspense>
        );
      }
      return (
        <Suspense fallback={<RouteLoadingFallback locale={locale} />}>
          <StaticPagesView page="404" onNavigate={handleNavigate} />
        </Suspense>
      );
    }

    return (
      <Suspense fallback={<RouteLoadingFallback locale={locale} />}>
        <StaticPagesView page="404" onNavigate={handleNavigate} />
      </Suspense>
    );
  };

  return (
    <Layout
      currentPath={currentPath}
      onNavigate={handleNavigate}
      onOpenSearch={handleOpenSearch}
    >
      {renderRouteContent()}
      <SearchModal
        isOpen={searchOpen}
        initialQuery={searchInitialQuery}
        onClose={() => setSearchOpen(false)}
        onNavigate={handleNavigate}
      />
    </Layout>
  );
}

export default function App() {
  return (
    <LocaleProvider>
      <AppContent />
    </LocaleProvider>
  );
}
