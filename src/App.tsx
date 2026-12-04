/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  getCategoryBySlug,
  getPublishedTools,
  resolveToolRouteOrAlias,
} from './data/toolRegistry';
import { getFormBySlug, getPublishedForms } from './data/formRegistry';
import {
  getSeoClusterBySlug,
  applyYearTemplate,
  getActiveSeoYear,
} from './data/upobrittiSeoClusters';
import { trackVirtualPageView, VIBEDESK_ICON_PATH } from './utils/analytics';
import { Layout } from './components/Layout';
import { SearchModal } from './components/SearchModal';
import { HomeView } from './views/HomeView';
import { CategoryView } from './views/CategoryView';
import { ToolPageView } from './views/ToolPageView';
import { StaticPagesView } from './views/StaticPagesView';
import { FormsDirectoryView } from './views/FormsDirectoryView';
import { UpobrittiFormView } from './views/UpobrittiFormView';
import { UniversalFormView } from './views/UniversalFormView';
import { UpobrittiSeoPageView } from './views/UpobrittiSeoPageView';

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

export default function App() {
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
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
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

  // Dynamic SEO Title, Meta Tags, Robots Directive, Canonical URL, Schema.org JSON-LD Graph & GA4/GTM Pageview
  useEffect(() => {
    let pageTitle = 'VibeDesk – Everyday Digital Tools, Beautifully Simple';
    let pageDesc =
      'Edit, convert, calculate and get things done with free, privacy-first browser utilities. Merge PDFs, compress images, fill official forms, and format data locally.';
    let pageLang = 'en';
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
        pageLang = 'bn';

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
            { '@type': 'ListItem', position: 2, name: 'Form Filler', item: `${SITE_ORIGIN}/forms/` },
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
        pageTitle = 'All Published Online Tools – VibeDesk Directory';
        pageDesc = `Browse all ${totalTools} free, local browser-based utilities on VibeDesk across PDF management, image optimization, calculators, converters, and developer tools.`;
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
        const totalForms = getPublishedForms().length;
        pageTitle = 'Form Filler – Bangladesh Official Forms (PDF & Word) | VibeDesk';
        pageDesc =
          `Browse ${totalForms} Bangladeshi official forms across 10 categories including Nikahnama 1601, Marriage & Divorce Gazette Forms (D 1, G 1), Divorce Notices, Upobritti, NID, and Birth Registration. Fill online and download PDF or Word (.docx).`;
        jsonLdGraph = [
          {
            '@type': 'CollectionPage',
            name: 'Bangladesh Official Form Filler Directory',
            alternateName: 'বাংলাদেশ সরকারি ও দাপ্তরিক ফরম ডিরেক্টরি',
            description: pageDesc,
            url: canonicalUrl,
            inLanguage: ['en', 'bn'],
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
              { '@type': 'ListItem', position: 2, name: 'Form Filler', item: canonicalUrl },
            ],
          },
        ];
      } else if (seg === 'about') {
        pageTitle = 'About VibeDesk – A SoftDows Venture';
        pageDesc =
          'Learn how VibeDesk builds fast, privacy-first browser tools and official form fillers that run locally on your device.';
      } else if (seg === 'contact') {
        pageTitle = 'Contact VibeDesk – Editorial & Technical Support';
        pageDesc = 'Contact the VibeDesk engineering and editorial team for tool feedback, form requests, or support.';
      } else if (seg === 'privacy') {
        pageTitle = 'Privacy Policy – Local Browser Processing & AdSense Disclosure | VibeDesk';
        pageDesc =
          'Read how VibeDesk protects your files with client-side browser processing, local storage controls, Google Analytics 4, and Google AdSense compliance.';
      } else if (seg === 'cookies') {
        pageTitle = 'Cookie & Local Storage Preferences | VibeDesk';
        pageDesc = 'Manage your local browser storage preferences and advertising consent on VibeDesk.';
      } else if (seg === 'terms') {
        pageTitle = 'Terms of Use | VibeDesk';
        pageDesc = 'Terms of service and usage guidelines for VibeDesk browser utilities and official form fillers.';
      } else {
        const cat = getCategoryBySlug(seg);
        if (cat) {
          pageTitle = `${cat.name} – Free Local Browser Utilities | VibeDesk`;
          pageDesc = cat.description;
          jsonLdGraph = [
            {
              '@type': 'CollectionPage',
              name: cat.name,
              description: cat.description,
              url: canonicalUrl,
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
                { '@type': 'ListItem', position: 2, name: cat.name, item: canonicalUrl },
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
        const form = getFormBySlug(segments[1]);
        if (form) {
          pageTitle = form.seoMetadata.title;
          pageDesc = form.seoMetadata.description;
          pageLang = form.templateVariant === 'divorce-certificate-en' ? 'en' : 'bn';
          jsonLdGraph = [
            {
              '@type': 'WebApplication',
              name: form.title,
              alternateName: form.bengaliTitle,
              url: canonicalUrl,
              applicationCategory: 'UtilitiesApplication',
              operatingSystem: 'All',
              inLanguage: ['bn', 'en'],
              description: form.seoMetadata.description,
              featureList: form.verifiedCapabilities,
              publisher: { '@id': `${SITE_ORIGIN}/#organization` },
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            },
            {
              '@type': 'HowTo',
              name: `${form.bengaliTitle} — পূরণ ও ডাউনলোড পদ্ধতি`,
              description: form.guidance.overviewBn,
              inLanguage: pageLang,
              step: [
                {
                  '@type': 'HowToStep',
                  position: 1,
                  text: 'প্রয়োজনীয় তথ্য বাংলা বা ইংরেজিতে নির্দিষ্ট ঘরগুলোতে পূরণ করুন (চাইলে ‘নমুনা’ বাটন দিয়ে উদাহরণ দেখতে পারেন)।',
                },
                {
                  '@type': 'HowToStep',
                  position: 2,
                  text: 'ডান পাশের লাইভ A4 প্রিভিউতে প্রতিটি দফা, নাম ও তারিখের বানান মূল কাগজপত্রের সাথে মিলিয়ে যাচাই করুন।',
                },
                {
                  '@type': 'HowToStep',
                  position: 3,
                  text: 'প্রয়োজন অনুযায়ী পূরণকৃত PDF, খালি PDF অথবা সম্পাদনাযোগ্য Word (.docx) ফাইল ডাউনলোড বা সরাসরি প্রিন্ট করুন।',
                },
              ],
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
                { '@type': 'ListItem', position: 2, name: 'Form Filler', item: `${SITE_ORIGIN}/forms/` },
                { '@type': 'ListItem', position: 3, name: form.bengaliTitle, item: canonicalUrl },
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
      } else {
        const resolved = resolveToolRouteOrAlias(segments[0], segments[1]);
        if (resolved) {
          const { tool, canonicalPath } = resolved;
          canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
          pageTitle = tool.seoMetadata.title;
          pageDesc = tool.seoMetadata.description;
          const cat = getCategoryBySlug(tool.category);
          jsonLdGraph = [
            {
              '@type': 'SoftwareApplication',
              name: tool.name,
              url: canonicalUrl,
              applicationCategory: 'UtilitiesApplication',
              operatingSystem: 'All',
              description: tool.seoMetadata.description,
              featureList: tool.verifiedCapabilities,
              publisher: { '@id': `${SITE_ORIGIN}/#organization` },
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            },
            {
              '@type': 'HowTo',
              name: `How to Use ${tool.name}`,
              description: tool.introduction,
              step: tool.instructions.map((stepText, idx) => ({
                '@type': 'HowToStep',
                position: idx + 1,
                text: stepText,
              })),
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: cat?.name || tool.category,
                  item: `${SITE_ORIGIN}/${tool.category}/`,
                },
                { '@type': 'ListItem', position: 3, name: tool.name, item: canonicalUrl },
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
      pageTitle = '404 – Page Not Found | VibeDesk';
      pageDesc = 'The requested utility or form route does not exist on VibeDesk.';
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

    document.documentElement.lang = pageLang;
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
    trackVirtualPageView(currentPath, pageTitle, canonicalUrl, pageLang);
  }, [currentPath, segments]);

  const renderRouteContent = () => {
    if (segments.length === 0) {
      return <HomeView onNavigate={handleNavigate} />;
    }

    if (segments.length === 1) {
      const seg = segments[0];
      const seoCluster = getSeoClusterBySlug(seg);
      if (seoCluster) {
        return <UpobrittiSeoPageView cluster={seoCluster} onNavigate={handleNavigate} />;
      }

      if (seg === 'tools') {
        return <CategoryView onNavigate={handleNavigate} />;
      }
      if (seg === 'forms') {
        return <FormsDirectoryView onNavigate={handleNavigate} searchQueryString={currentSearch} />;
      }
      if (seg === 'about') return <StaticPagesView page="about" onNavigate={handleNavigate} />;
      if (seg === 'contact') return <StaticPagesView page="contact" onNavigate={handleNavigate} />;
      if (seg === 'privacy') return <StaticPagesView page="privacy" onNavigate={handleNavigate} />;
      if (seg === 'cookies') return <StaticPagesView page="cookies" onNavigate={handleNavigate} />;
      if (seg === 'terms') return <StaticPagesView page="terms" onNavigate={handleNavigate} />;

      const cat = getCategoryBySlug(seg);
      if (cat) {
        return <CategoryView category={cat} onNavigate={handleNavigate} />;
      }
      return <StaticPagesView page="404" onNavigate={handleNavigate} />;
    }

    if (segments.length === 2) {
      if (segments[0] === 'forms') {
        const form = getFormBySlug(segments[1]);
        if (form) {
          if (form.slug === 'hsp-mis-upobritti') {
            return <UpobrittiFormView form={form} onNavigate={handleNavigate} />;
          }
          return <UniversalFormView form={form} onNavigate={handleNavigate} />;
        }
        return <StaticPagesView page="404" onNavigate={handleNavigate} />;
      }
      const resolved = resolveToolRouteOrAlias(segments[0], segments[1]);
      if (resolved) {
        return <ToolPageView tool={resolved.tool} onNavigate={handleNavigate} />;
      }
      return <StaticPagesView page="404" onNavigate={handleNavigate} />;
    }

    return <StaticPagesView page="404" onNavigate={handleNavigate} />;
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
