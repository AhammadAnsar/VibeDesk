import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { resolveInitialLocale } from '../context/LocaleContext';
import { CATEGORIES, getPublishedTools } from './toolRegistry';
import {
  CATEGORY_LOCALIZATION,
  TOOL_LOCALIZATION,
  getLocalizedCategory,
  getLocalizedTool,
  getToolBilingualSearchText,
} from './toolLocalization';

describe('Global Locale Resolution (English Default + Override + Persistence)', () => {
  it('defaults to English on a fresh visit to a neutral URL even with no stored value', () => {
    assert.equal(resolveInitialLocale('', null), 'en');
    assert.equal(resolveInitialLocale('?mode=cutoff', null), 'en');
    assert.equal(resolveInitialLocale('?foo=bar', null), 'en');
  });

  it('honours explicit ?lang=bn and ?lang=en URL overrides over saved preference', () => {
    assert.equal(resolveInitialLocale('?lang=bn', 'en'), 'bn');
    assert.equal(resolveInitialLocale('?mode=cutoff&lang=bn', null), 'bn');
    assert.equal(resolveInitialLocale('?lang=en', 'bn'), 'en');
    assert.equal(resolveInitialLocale('?lang=BN', null), 'bn');
  });

  it('reuses valid saved preference on neutral URLs', () => {
    assert.equal(resolveInitialLocale('', 'bn'), 'bn');
    assert.equal(resolveInitialLocale('?mode=khatian', 'bn'), 'bn');
    assert.equal(resolveInitialLocale('', 'en'), 'en');
  });

  it('falls back safely to English for invalid stored or query values', () => {
    assert.equal(resolveInitialLocale('?lang=fr', null), 'en');
    assert.equal(resolveInitialLocale('', 'invalid'), 'en');
    assert.equal(resolveInitialLocale('?lang=de', 'bn'), 'bn');
  });
});

describe('Site-Wide Bilingual Tool & Category Catalogue Coverage', () => {
  it('provides non-empty English and Bangla entries for every published tool', () => {
    const tools = getPublishedTools();
    assert.ok(tools.length >= 75, `Expected at least 75 published tools, got ${tools.length}`);

    for (const tool of tools) {
      const entry = TOOL_LOCALIZATION[tool.id];
      assert.ok(entry, `Missing TOOL_LOCALIZATION entry for "${tool.id}"`);
      assert.ok(entry.nameEn.trim().length > 0, `Empty EN name for "${tool.id}"`);
      assert.ok(entry.descEn.trim().length > 0, `Empty EN desc for "${tool.id}"`);
      assert.ok(entry.nameBn.trim().length > 0, `Empty BN name for "${tool.id}"`);
      assert.ok(entry.descBn.trim().length > 0, `Empty BN desc for "${tool.id}"`);

      const locEn = getLocalizedTool(tool, 'en');
      const locBn = getLocalizedTool(tool, 'bn');
      assert.equal(locEn.name, entry.nameEn);
      assert.equal(locBn.name, entry.nameBn);

      const searchHay = getToolBilingualSearchText(tool);
      assert.ok(searchHay.includes(entry.nameEn));
      assert.ok(searchHay.includes(entry.nameBn));
    }
  });

  it('provides non-empty English and Bangla metadata for every category', () => {
    for (const cat of CATEGORIES) {
      assert.ok(CATEGORY_LOCALIZATION[cat.slug], `Missing CATEGORY_LOCALIZATION for "${cat.slug}"`);
      const en = getLocalizedCategory(cat, 'en');
      const bn = getLocalizedCategory(cat, 'bn');
      assert.ok(en.name.trim().length > 0);
      assert.ok(bn.name.trim().length > 0);
    }
  });
});

describe('Typography & Palette Guardrails (No Hind Siliguri, No Legacy Purple)', () => {
  it('excludes Hind Siliguri from index.html and src/index.css', () => {
    const html = fs.readFileSync(path.resolve('index.html'), 'utf8');
    const css = fs.readFileSync(path.resolve('src/index.css'), 'utf8');
    assert.equal(/Hind\s*\+?\s*Siliguri/i.test(html), false, 'index.html must not reference Hind Siliguri');
    assert.equal(/Hind\s*Siliguri/i.test(css), false, 'src/index.css must not reference Hind Siliguri');
    assert.equal(/Source\+Sans\+3/i.test(html), true, 'index.html must load Source Sans 3');
    assert.equal(/Noto\+Sans\+Bengali/i.test(html), true, 'index.html must load Noto Sans Bengali');
  });
});
