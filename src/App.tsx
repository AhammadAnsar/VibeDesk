/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  getCategoryBySlug,
  getToolBySlug,
} from './data/toolRegistry';
import { getFormBySlug } from './data/formRegistry';
import {
  getSeoClusterBySlug,
  applyYearTemplate,
  getActiveSeoYear,
} from './data/upobrittiSeoClusters';
import { Layout } from './components/Layout';
import { SearchModal } from './components/SearchModal';
import { HomeView } from './views/HomeView';
import { CategoryView } from './views/CategoryView';
import { ToolPageView } from './views/ToolPageView';
import { StaticPagesView } from './views/StaticPagesView';
import { FormsDirectoryView } from './views/FormsDirectoryView';
import { UpobrittiFormView } from './views/UpobrittiFormView';
import { UpobrittiSeoPageView } from './views/UpobrittiSeoPageView';

const SITE_ORIGIN = 'https://vibedesk.si';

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
    '@graph': graph,
  });
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInitialQuery, setSearchInitialQuery] = useState('');

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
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
    const norm = normalizePath(targetPath);
    if (norm !== currentPath) {
      window.history.pushState({}, '', norm);
      setCurrentPath(norm);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleOpenSearch = (initialQuery = '') => {
    setSearchInitialQuery(initialQuery);
    setSearchOpen(true);
  };

  const segments = currentPath.split('/').filter(Boolean);

  // Dynamic SEO Title, Meta Tags, Canonical URL & Schema.org JSON-LD Graph
  useEffect(() => {
    let pageTitle = 'VibeDesk – Everyday Digital Tools, Beautifully Simple';
    let pageDesc =
      'Edit, convert, calculate and get things done with free, privacy-first browser utilities. Merge PDFs, compress images, convert units, and format code locally.';
    let pageLang = 'en';
    let jsonLdGraph: Array<Record<string, unknown>> | null = null;
    const canonicalUrl = `${SITE_ORIGIN}${currentPath}`;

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
          author: { '@type': 'Organization', name: 'VibeDesk' },
          publisher: {
            '@type': 'Organization',
            name: 'VibeDesk — SoftDows',
            url: SITE_ORIGIN,
          },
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
        pageTitle = 'All Published Online Tools – VibeDesk Directory';
        pageDesc = 'Browse all 27 free, local browser-based utilities on VibeDesk.';
      } else if (seg === 'forms') {
        pageTitle = 'Form Filler – Fill Official PDF Forms Online Free | VibeDesk';
        pageDesc =
          'Fill multi-page official PDF forms directly in your browser with Bengali & English text, student photo, signatures, live preview, and 300-DPI PDF export.';
      } else if (seg === 'about') {
        pageTitle = 'About VibeDesk – A SoftDows Venture';
      } else if (seg === 'contact') {
        pageTitle = 'Contact VibeDesk';
      } else if (seg === 'privacy') {
        pageTitle = 'Privacy Policy – Local Browser Processing | VibeDesk';
      } else if (seg === 'cookies') {
        pageTitle = 'Cookie & Local Storage Preferences | VibeDesk';
      } else if (seg === 'terms') {
        pageTitle = 'Terms of Use | VibeDesk';
      } else {
        const cat = getCategoryBySlug(seg);
        if (cat) {
          pageTitle = `${cat.name} – Free Local Browser Utilities | VibeDesk`;
          pageDesc = cat.description;
        }
      }
    } else if (segments.length === 2) {
      if (segments[0] === 'forms') {
        const form = getFormBySlug(segments[1]);
        if (form) {
          pageTitle = form.seoMetadata.title;
          pageDesc = form.seoMetadata.description;
          jsonLdGraph = [
            {
              '@type': 'WebApplication',
              name: form.title,
              alternateName: form.bengaliTitle,
              url: canonicalUrl,
              applicationCategory: 'UtilitiesApplication',
              operatingSystem: 'All',
              description: form.seoMetadata.description,
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
                { '@type': 'ListItem', position: 2, name: 'Form Filler', item: `${SITE_ORIGIN}/forms/` },
                { '@type': 'ListItem', position: 3, name: form.title, item: canonicalUrl },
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
        }
      } else {
        const tool = getToolBySlug(segments[0], segments[1]);
        if (tool) {
          pageTitle = tool.seoMetadata.title;
          pageDesc = tool.seoMetadata.description;
        }
      }
    }

    document.documentElement.lang = pageLang;
    document.title = pageTitle;
    upsertMetaTag('name', 'description', pageDesc);
    upsertMetaTag('property', 'og:title', pageTitle);
    upsertMetaTag('property', 'og:description', pageDesc);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('name', 'twitter:title', pageTitle);
    upsertMetaTag('name', 'twitter:description', pageDesc);
    upsertCanonical(canonicalUrl);
    setRouteJsonLd(jsonLdGraph);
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
        return <FormsDirectoryView onNavigate={handleNavigate} />;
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
        if (form && form.slug === 'hsp-mis-upobritti') {
          return <UpobrittiFormView form={form} onNavigate={handleNavigate} />;
        }
        return <StaticPagesView page="404" onNavigate={handleNavigate} />;
      }
      const tool = getToolBySlug(segments[0], segments[1]);
      if (tool) {
        return <ToolPageView tool={tool} onNavigate={handleNavigate} />;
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
