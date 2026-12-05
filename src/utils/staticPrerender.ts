import fs from 'node:fs';
import path from 'node:path';
import { CATEGORIES, getToolsByCategory } from '../data/toolRegistry';
import { getPublishedCountries } from '../data/countryFormsRegistry';
import { buildPublishedHomeCategories } from '../data/homeCategoryCarousel';

const SITE_ORIGIN = 'https://vibedesk.si';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

interface PrerenderRouteSpec {
  outRelPath: string;
  title: string;
  description: string;
  canonicalUrl: string;
  jsonLdGraph: Array<Record<string, unknown>>;
  rootHtml: string;
}

function applyRouteTemplate(
  templateHtml: string,
  spec: PrerenderRouteSpec
): string {
  const escTitle = escapeHtml(spec.title);
  const escDesc = escapeHtml(spec.description);
  const escCanon = escapeHtml(spec.canonicalUrl);
  const jsonLdPayload = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_ORIGIN}/#organization`,
        name: 'VibeDesk',
        url: SITE_ORIGIN,
      },
      ...spec.jsonLdGraph,
    ],
  });

  let html = templateHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escTitle}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escDesc}" />`
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${escCanon}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escTitle}" />`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${escDesc}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${escCanon}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${escTitle}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${escDesc}" />`
  );
  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">${jsonLdPayload}</script>`
  );
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root">${spec.rootHtml}</div>`
  );
  return html;
}

export function prerenderStaticRoutes(distDir: string): number {
  const templatePath = path.join(distDir, 'index.html');
  if (!fs.existsSync(templatePath)) return 0;

  const templateHtml = fs.readFileSync(templatePath, 'utf8');
  const publishedCountries = getPublishedCountries();
  const homeCategories = buildPublishedHomeCategories();

  const routes: PrerenderRouteSpec[] = [];

  // 1. Homepage crawlable fallback HTML inside #root
  routes.push({
    outRelPath: 'index.html',
    title: 'VibeDesk – Tools for files, forms and calculations',
    description:
      'Merge PDFs, compress and resize images, complete official forms, and run everyday or Bangladesh-specific calculations locally in your browser.',
    canonicalUrl: `${SITE_ORIGIN}/`,
    jsonLdGraph: [
      {
        '@type': 'WebSite',
        '@id': `${SITE_ORIGIN}/#website`,
        url: `${SITE_ORIGIN}/`,
        name: 'VibeDesk',
        publisher: { '@id': `${SITE_ORIGIN}/#organization` },
      },
    ],
    rootHtml: `<main style="max-width:1200px;margin:0 auto;padding:24px;"><h1>Tools for files, forms and calculations</h1><p>Work with PDFs, resize photos, fill official forms, and run calculations locally in your browser.</p><section><h2>Browse by category</h2><ul>${homeCategories
      .map(
        (c) =>
          `<li><a href="${escapeHtml(c.path)}">${escapeHtml(c.titleEn)} (${c.count}) – ${escapeHtml(c.tagEn)}</a></li>`
      )
      .join('')}</ul></section></main>`,
  });

  // 2. /forms/ country directory
  routes.push({
    outRelPath: path.join('forms', 'index.html'),
    title: 'Forms by Country | VibeDesk',
    description:
      'Browse fillable, print-ready official forms by country directly in your browser.',
    canonicalUrl: `${SITE_ORIGIN}/forms/`,
    jsonLdGraph: [
      {
        '@type': 'CollectionPage',
        name: 'Forms by Country',
        url: `${SITE_ORIGIN}/forms/`,
        inLanguage: ['en', 'bn'],
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Forms', item: `${SITE_ORIGIN}/forms/` },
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
    ],
    rootHtml: `<main style="max-width:1200px;margin:0 auto;padding:24px;"><nav aria-label="Breadcrumb"><a href="/">Home</a> &gt; <span>Forms</span></nav><h1>Forms by country</h1><p>Select a country to open fillable, print-ready official forms in your browser.</p><ul>${publishedCountries
      .map(
        (c) =>
          `<li><a href="${escapeHtml(c.path)}">${escapeHtml(c.formsHeadingEn)} (${c.formCount} forms)</a></li>`
      )
      .join('')}</ul></main>`,
  });

  // 3. Every published country page (launch = /forms/bangladesh/)
  for (const country of publishedCountries) {
    const isBd = country.code === 'BD';
    const title = isBd
      ? 'Bangladesh Forms – School Admission & HSP Stipend | VibeDesk'
      : `${country.formsHeadingEn} | VibeDesk`;
    const description = isBd
      ? `Fill and print the Bangladesh school admission form, HSP-MIS stipend form, and ${country.formCount} verified local forms directly in your browser.`
      : country.introEn;

    routes.push({
      outRelPath: path.join('forms', country.slug, 'index.html'),
      title,
      description,
      canonicalUrl: `${SITE_ORIGIN}${country.path}`,
      jsonLdGraph: [
        {
          '@type': 'CollectionPage',
          name: country.formsHeadingEn,
          alternateName: country.formsHeadingBn,
          description,
          url: `${SITE_ORIGIN}${country.path}`,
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
              name: country.formsHeadingEn,
              item: `${SITE_ORIGIN}${country.path}`,
            },
          ],
        },
        {
          '@type': 'ItemList',
          name: country.formsHeadingEn,
          numberOfItems: country.forms.length,
          itemListElement: country.forms.map((form, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: form.title,
            url: `${SITE_ORIGIN}/forms/${form.slug}/`,
          })),
        },
      ],
      rootHtml: `<main style="max-width:1200px;margin:0 auto;padding:24px;"><nav aria-label="Breadcrumb"><a href="/">Home</a> &gt; <a href="/forms/">Forms</a> &gt; <span>${escapeHtml(country.formsHeadingEn)}</span></nav><h1>${escapeHtml(country.formsHeadingEn)}</h1><p>${escapeHtml(country.introEn)}</p><ul>${country.forms
        .map(
          (f) =>
            `<li><a href="/forms/${escapeHtml(f.slug)}/">${escapeHtml(f.title)} – ${escapeHtml(f.bengaliTitle)}</a></li>`
        )
        .join('')}</ul></main>`,
    });
  }

  // 4. Category discovery pages
  for (const cat of CATEGORIES) {
    const tools = getToolsByCategory(cat.slug);
    routes.push({
      outRelPath: path.join(cat.slug, 'index.html'),
      title: `${cat.name} | VibeDesk`,
      description: cat.description,
      canonicalUrl: `${SITE_ORIGIN}/${cat.slug}/`,
      jsonLdGraph: [
        {
          '@type': 'CollectionPage',
          name: cat.name,
          description: cat.description,
          url: `${SITE_ORIGIN}/${cat.slug}/`,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: cat.name,
              item: `${SITE_ORIGIN}/${cat.slug}/`,
            },
          ],
        },
      ],
      rootHtml: `<main style="max-width:1200px;margin:0 auto;padding:24px;"><nav aria-label="Breadcrumb"><a href="/">Home</a> &gt; <span>${escapeHtml(cat.name)}</span></nav><h1>${escapeHtml(cat.name)}</h1><p>${escapeHtml(cat.description)}</p><ul>${tools
        .map(
          (t) =>
            `<li><a href="/${escapeHtml(t.category)}/${escapeHtml(t.slug)}/">${escapeHtml(t.name)}</a></li>`
        )
        .join('')}</ul></main>`,
    });
  }

  for (const spec of routes) {
    const fullOutPath = path.join(distDir, spec.outRelPath);
    fs.mkdirSync(path.dirname(fullOutPath), { recursive: true });
    fs.writeFileSync(fullOutPath, applyRouteTemplate(templateHtml, spec), 'utf8');
  }

  return routes.length;
}
