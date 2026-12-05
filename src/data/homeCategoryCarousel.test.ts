import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPublishedHomeCategories,
  getCarouselGridLayout,
  paginateCarouselCategories,
  resolvePageForFocusIndex,
  clampCarouselPage,
  type HomeCategoryCardItem,
} from './homeCategoryCarousel';

function makeFixtureCards(count: number): HomeCategoryCardItem[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `cat-${idx + 1}`,
    slug: `cat-${idx + 1}`,
    path: `/cat-${idx + 1}/`,
    icon: 'FileText',
    titleEn: `Category ${idx + 1}`,
    titleBn: `বিভাগ ${idx + 1}`,
    tagEn: `Task ${idx + 1}`,
    tagBn: `কাজ ${idx + 1}`,
    count: idx + 1,
    countUnitEn: 'tools',
    countUnitBn: 'টি টুল',
  }));
}

test('buildPublishedHomeCategories reflects full published tool categories + Forms (7 items at launch)', () => {
  const categories = buildPublishedHomeCategories();
  assert.equal(categories.length, 7);
  assert.deepEqual(
    categories.map((c) => c.slug),
    ['pdf', 'images', 'calculators', 'converters', 'text-tools', 'file-utilities', 'forms']
  );
  for (const cat of categories) {
    assert.ok(cat.titleEn.length > 0);
    assert.ok(cat.titleBn.length > 0);
    assert.ok(cat.tagEn.length > 0);
    assert.ok(cat.tagBn.length > 0);
    assert.ok(cat.count >= 1);
  }
});

test('getCarouselGridLayout enforces 2x4 on mobile/tablet and 4x2 on desktop with 8 cards per slide', () => {
  for (const width of [320, 360, 390, 768, 1023]) {
    assert.deepEqual(getCarouselGridLayout(width), {
      columns: 2,
      rows: 4,
      pageSize: 8,
    });
  }
  for (const width of [1024, 1280, 1440]) {
    assert.deepEqual(getCarouselGridLayout(width), {
      columns: 4,
      rows: 2,
      pageSize: 8,
    });
  }
});

test('paginateCarouselCategories handles 7, 8, 9, and 16 entries in row-major order without cloning', () => {
  // 7 items -> 1 slide of 7, no controls needed
  const p7 = paginateCarouselCategories(makeFixtureCards(7), 8);
  assert.equal(p7.length, 1);
  assert.equal(p7[0].length, 7);

  // 8 items -> 1 complete slide of 8, no controls needed
  const p8 = paginateCarouselCategories(makeFixtureCards(8), 8);
  assert.equal(p8.length, 1);
  assert.equal(p8[0].length, 8);

  // 9 items -> slide 1 has 8, slide 2 has 1 (no cloned padding items!)
  const p9 = paginateCarouselCategories(makeFixtureCards(9), 8);
  assert.equal(p9.length, 2);
  assert.equal(p9[0].length, 8);
  assert.equal(p9[1].length, 1);
  assert.equal(p9[1][0].id, 'cat-9');

  // 16 items -> 2 slides of 8 with exact row-major source preservation
  const items16 = makeFixtureCards(16);
  const p16 = paginateCarouselCategories(items16, 8);
  assert.equal(p16.length, 2);
  assert.deepEqual(
    p16.flat().map((c) => c.id),
    items16.map((c) => c.id)
  );
});

test('focus and active page survive resize between mobile 2x4 and desktop 4x2', () => {
  const mobileLayout = getCarouselGridLayout(390);
  const desktopLayout = getCarouselGridLayout(1440);
  const focusedItemIdx = 8; // 9th item -> page 1 (0-indexed)

  const pageOnMobile = resolvePageForFocusIndex(focusedItemIdx, mobileLayout.pageSize, 16);
  const pageOnDesktop = resolvePageForFocusIndex(focusedItemIdx, desktopLayout.pageSize, 16);
  assert.equal(pageOnMobile, 1);
  assert.equal(pageOnDesktop, 1);
  assert.equal(clampCarouselPage(5, 2), 1);
  assert.equal(clampCarouselPage(-1, 2), 0);
});
