import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BANGLADESH_FORM_CATEGORIES,
  BANGLADESH_FORMS_CATALOG,
  getFieldsForFormSeed,
} from './bangladeshFormsCatalog.ts';
import {
  getPublishedForms,
  getPriorityForms,
  getFormsByCategory,
  getFormBySlug,
  searchPublishedForms,
} from './formRegistry.ts';

test('catalog contains all 10 Bangladeshi categories and all 68 forms with unique slugs and ids', () => {
  assert.equal(BANGLADESH_FORM_CATEGORIES.length, 10);
  assert.equal(BANGLADESH_FORMS_CATALOG.length, 68);
  assert.equal(getPublishedForms().length, 68);

  const ids = new Set(BANGLADESH_FORMS_CATALOG.map((f) => f.id));
  const slugs = new Set(BANGLADESH_FORMS_CATALOG.map((f) => f.slug));
  assert.equal(ids.size, 68);
  assert.equal(slugs.size, 68);

  for (const cat of BANGLADESH_FORM_CATEGORIES) {
    const inCat = getFormsByCategory(cat.id);
    assert.ok(inCat.length >= 3, `Expected >= 3 forms in category ${cat.id}`);
  }
});

test('all 5 priority forms resolve cleanly and every catalog form yields structured fields', () => {
  const prioritySlugs = [
    'hsp-mis-upobritti',
    'family-tcb-card',
    'birth-registration-new',
    'voter-transfer-form-13',
    'govt-acr-form',
  ];

  const priority = getPriorityForms();
  assert.equal(priority.length, 5);

  for (const slug of prioritySlugs) {
    const form = getFormBySlug(slug);
    assert.ok(form, `Missing priority form: ${slug}`);
    assert.equal(form.isTopPriority, true);
  }

  for (const seed of BANGLADESH_FORMS_CATALOG) {
    const fields = getFieldsForFormSeed(seed);
    assert.ok(fields.length >= 6, `Expected >= 6 fields for ${seed.slug}`);
    const fieldKeys = new Set(fields.map((f) => f.key));
    assert.equal(fieldKeys.size, fields.length, `Duplicate field keys in ${seed.slug}`);
  }
});

test('searchPublishedForms matches Bengali and English keywords accurately', () => {
  const form13 = searchPublishedForms('ফরম ১৩');
  assert.ok(form13.some((f) => f.slug === 'voter-transfer-form-13'));

  const familyCard = searchPublishedForms('ফ্যামিলি কার্ড');
  assert.ok(familyCard.some((f) => f.slug === 'family-tcb-card'));

  const acr = searchPublishedForms('ACR');
  assert.ok(acr.some((f) => f.slug === 'govt-acr-form'));
});
