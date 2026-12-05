import {
  CATEGORIES,
  getPublishedTools,
  type CategoryDefinition,
  type ToolDefinition,
} from './toolRegistry';
import { getLocalizedCategory } from './toolLocalization';
import { getPublishedForms, type FormDefinition } from './formRegistry';
import type { SiteLocale } from '../context/LocaleContext';

export interface HomeCategoryCardItem {
  id: string;
  slug: string;
  path: string;
  icon: string;
  titleEn: string;
  titleBn: string;
  tagEn: string;
  tagBn: string;
  count: number;
  countUnitEn: 'tool' | 'tools' | 'form' | 'forms';
  countUnitBn: string;
}

export interface CarouselGridLayout {
  columns: 2 | 4;
  rows: 2 | 4;
  pageSize: 8;
}

const TOOL_CATEGORY_FACTUAL_TAGS: Record<string, { tagEn: string; tagBn: string }> = {
  pdf: { tagEn: 'Merge · Split', tagBn: 'একত্র · বিভাজন' },
  images: { tagEn: 'Compress · Resize', tagBn: 'কম্প্রেস · রিসাইজ' },
  calculators: { tagEn: 'Salary · Land · Age', tagBn: 'বেতন · জমি · বয়স' },
  converters: { tagEn: 'Units · CSV · Base64', tagBn: 'একক · CSV · Base64' },
  'text-tools': { tagEn: 'Diff · JSON · Bijoy', tagBn: 'তুলনা · JSON · বিজয়' },
  'file-utilities': { tagEn: 'ZIP · Checksums', tagBn: 'ZIP · চেকসাম' },
};

export function buildPublishedHomeCategories(
  categories: readonly CategoryDefinition[] = CATEGORIES,
  tools: readonly ToolDefinition[] = getPublishedTools(),
  forms: readonly FormDefinition[] = getPublishedForms()
): HomeCategoryCardItem[] {
  const items: HomeCategoryCardItem[] = [];

  for (const cat of categories) {
    const count = tools.filter((t) => t.category === cat.slug && t.status === 'published').length;
    if (count === 0) continue;

    const enLoc = getLocalizedCategory(cat, 'en');
    const bnLoc = getLocalizedCategory(cat, 'bn');
    const tagPair = TOOL_CATEGORY_FACTUAL_TAGS[cat.slug] ?? {
      tagEn: cat.subcategories[0] ?? enLoc.name,
      tagBn: bnLoc.shortName,
    };

    items.push({
      id: cat.slug,
      slug: cat.slug,
      path: `/${cat.slug}/`,
      icon: cat.icon,
      titleEn: enLoc.name,
      titleBn: bnLoc.name,
      tagEn: tagPair.tagEn,
      tagBn: tagPair.tagBn,
      count,
      countUnitEn: count === 1 ? 'tool' : 'tools',
      countUnitBn: 'টি টুল',
    });
  }

  const publishedFormsCount = forms.filter((f) => f.status === 'published').length;
  if (publishedFormsCount > 0) {
    items.push({
      id: 'forms',
      slug: 'forms',
      path: '/forms/',
      icon: 'FileText',
      titleEn: 'Official Forms',
      titleBn: 'সরকারি ও আইনি ফরম',
      tagEn: 'Admission · Stipend',
      tagBn: 'ভর্তি · উপবৃত্তি',
      count: publishedFormsCount,
      countUnitEn: publishedFormsCount === 1 ? 'form' : 'forms',
      countUnitBn: 'টি ফরম',
    });
  }

  return items;
}

/**
 * Tested width-based breakpoint matching specification:
 * - Desktop >= 1024px (e.g. 1280 / 1440px): 4 columns x 2 rows = 8 cards per slide
 * - Mobile (320 / 360 / 390px) & Tablet (< 1024px): 2 columns x 4 rows = 8 cards per slide
 */
export function getCarouselGridLayout(viewportWidth: number): CarouselGridLayout {
  if (viewportWidth >= 1024) {
    return { columns: 4, rows: 2, pageSize: 8 };
  }
  return { columns: 2, rows: 4, pageSize: 8 };
}

/**
 * Splits items into successive row-major slides of 8 without cloning or duplicating cards.
 */
export function paginateCarouselCategories<T>(
  items: readonly T[],
  pageSize = 8
): T[][] {
  if (items.length === 0) return [];
  const pages: T[][] = [];
  for (let i = 0; i < items.length; i += pageSize) {
    pages.push(items.slice(i, i + pageSize));
  }
  return pages;
}

export function clampCarouselPage(pageIndex: number, totalPages: number): number {
  if (totalPages <= 1) return 0;
  return Math.max(0, Math.min(pageIndex, totalPages - 1));
}

export function resolvePageForFocusIndex(
  focusedIndex: number,
  pageSize = 8,
  totalItems = 0
): number {
  if (focusedIndex < 0 || totalItems === 0) return 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  return clampCarouselPage(Math.floor(focusedIndex / pageSize), totalPages);
}

export function getHomeCategoryCardText(
  card: HomeCategoryCardItem,
  locale: SiteLocale
): { title: string; tag: string } {
  return {
    title: locale === 'bn' ? card.titleBn : card.titleEn,
    tag: locale === 'bn' ? card.tagBn : card.tagEn,
  };
}
