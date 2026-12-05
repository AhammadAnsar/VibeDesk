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
import {
  CATEGORIES,
  getPublishedTools,
} from './toolRegistry.ts';
import {
  getFeaturedSiteLinks,
  getRelatedFormsForForm,
  getRelatedFormsForToolCategory,
  getRelatedToolsForFormCategory,
} from './internalLinkGraph.ts';

test('catalog contains all 10 Bangladeshi categories and all 73 forms with unique slugs and ids', () => {
  assert.equal(BANGLADESH_FORM_CATEGORIES.length, 10);
  assert.equal(BANGLADESH_FORMS_CATALOG.length, 73);
  assert.equal(getPublishedForms().length, 73);

  const ids = new Set(BANGLADESH_FORMS_CATALOG.map((f) => f.id));
  const slugs = new Set(BANGLADESH_FORMS_CATALOG.map((f) => f.slug));
  assert.equal(ids.size, 73);
  assert.equal(slugs.size, 73);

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

test('all 7 authentic Marriage & Divorce statutory forms have exact templates, fields, guidance, and FAQs', () => {
  const expectedVariants: Array<{
    slug: string;
    variant: string;
    pageCount: number;
    minFields: number;
  }> = [
    { slug: 'marriage-kabinnama-form', variant: 'nikahnama-1601', pageCount: 2, minFields: 25 },
    { slug: 'marriage-certificate-form-d1', variant: 'marriage-certificate-d1', pageCount: 1, minFields: 18 },
    { slug: 'divorce-notice-form', variant: 'husband-divorce-notice-7-1', pageCount: 1, minFields: 12 },
    { slug: 'wife-divorce-notice-form', variant: 'wife-divorce-notice-7-1', pageCount: 1, minFields: 12 },
    { slug: 'divorce-talaknama-form', variant: 'talak-tafweez-1605b', pageCount: 2, minFields: 11 },
    { slug: 'divorce-certificate-form-g1', variant: 'divorce-certificate-g1', pageCount: 1, minFields: 20 },
    { slug: 'divorce-certificate-english', variant: 'divorce-certificate-en', pageCount: 1, minFields: 16 },
  ];

  const catForms = getFormsByCategory('marriage-family-law');
  assert.equal(catForms.length, 9, 'Expected 9 forms in marriage-family-law category');

  for (const spec of expectedVariants) {
    const form = getFormBySlug(spec.slug);
    const seed = BANGLADESH_FORMS_CATALOG.find((s) => s.slug === spec.slug);
    assert.ok(form, `Missing Marriage & Divorce form: ${spec.slug}`);
    assert.ok(seed, `Missing catalog seed: ${spec.slug}`);
    const fields = getFieldsForFormSeed(seed);
    assert.equal(form.templateVariant, spec.variant);
    assert.equal(form.pageCount, spec.pageCount);
    assert.ok(
      fields.length >= spec.minFields,
      `Expected >= ${spec.minFields} fields for ${spec.slug}, got ${fields.length}`
    );
    assert.equal(form.faqs.length, 4, `Expected 4 bespoke FAQs for ${spec.slug}`);
    assert.ok(form.guidance.overviewBn.length > 80, `Expected rich guidance overview for ${spec.slug}`);
    assert.ok(form.guidance.requiredDocsBn.length >= 3, `Expected >= 3 required docs for ${spec.slug}`);

    // Ensure zero third-party watermarks in schema, guidance, or FAQs
    const serialized = JSON.stringify({ form, seed, fields }).toLowerCase();
    assert.ok(!serialized.includes('bdlawhub'), `Unexpected third-party watermark in ${spec.slug}`);
  }
});

test('internalLinkGraph resolves only valid published routes across all forms and tool categories', () => {
  const validToolPaths = new Set(
    getPublishedTools().map((t) => `/${t.category}/${t.slug}/`)
  );
  const validFormSlugs = new Set(getPublishedForms().map((f) => f.slug));
  const validCategoryIds = new Set(BANGLADESH_FORM_CATEGORIES.map((c) => c.id));

  for (const form of getPublishedForms()) {
    const { siblingForms, crossCategoryForms } = getRelatedFormsForForm(form);
    assert.ok(siblingForms.length >= 2, `Expected sibling forms for ${form.slug}`);
    assert.ok(crossCategoryForms.length >= 3, `Expected cross-category forms for ${form.slug}`);
    for (const rel of [...siblingForms, ...crossCategoryForms]) {
      assert.ok(validFormSlugs.has(rel.slug), `Invalid related form slug: ${rel.slug}`);
      assert.notEqual(rel.slug, form.slug, `Form ${form.slug} linked to itself`);
    }

    const relatedTools = getRelatedToolsForFormCategory(form.categoryId);
    assert.ok(relatedTools.length >= 3, `Expected >= 3 related tools for ${form.categoryId}`);
    for (const tool of relatedTools) {
      const toolPath = `/${tool.category}/${tool.slug}/`;
      assert.ok(validToolPaths.has(toolPath), `Invalid tool path ${toolPath}`);
    }
  }

  for (const cat of CATEGORIES) {
    const relatedForms = getRelatedFormsForToolCategory(cat.slug);
    assert.ok(relatedForms.length >= 4, `Expected >= 4 related forms for tool category ${cat.slug}`);
    for (const form of relatedForms) {
      assert.ok(validFormSlugs.has(form.slug), `Invalid form slug ${form.slug} for ${cat.slug}`);
    }
  }

  const validCountrySlugs = new Set(['bangladesh']);
  const featured = getFeaturedSiteLinks();
  assert.ok(featured.length >= 6);
  for (const link of featured) {
    const [pathname, query] = link.path.split('?');
    if (pathname.startsWith('/forms/') && pathname !== '/forms/') {
      const slug = pathname.replace(/^\/forms\/|\/$/g, '');
      assert.ok(
        validFormSlugs.has(slug) || validCountrySlugs.has(slug),
        `Broken featured form path: ${link.path}`
      );
    } else if (pathname === '/forms/' && query?.startsWith('cat=')) {
      const catId = query.replace('cat=', '') as typeof BANGLADESH_FORM_CATEGORIES[number]['id'];
      assert.ok(validCategoryIds.has(catId), `Broken featured form category query: ${link.path}`);
    } else if (pathname !== '/tools/' && pathname !== '/forms/') {
      assert.ok(validToolPaths.has(pathname), `Broken featured tool path: ${link.path}`);
    }
  }
});

test('searchPublishedForms matches Bengali and English keywords accurately', () => {
  const form13 = searchPublishedForms('ফরম ১৩');
  assert.ok(form13.some((f) => f.slug === 'voter-transfer-form-13'));

  const familyCard = searchPublishedForms('ফ্যামিলি কার্ড');
  assert.ok(familyCard.some((f) => f.slug === 'family-tcb-card'));

  const acr = searchPublishedForms('ACR');
  assert.ok(acr.some((f) => f.slug === 'govt-acr-form'));

  const form1601 = searchPublishedForms('১৬০১');
  assert.ok(form1601.some((f) => f.slug === 'marriage-kabinnama-form'));

  const formD1 = searchPublishedForms('ফরম ঘ ১');
  assert.ok(formD1.some((f) => f.slug === 'marriage-certificate-form-d1'));

  const formG1 = searchPublishedForms('ফরম ছ ১');
  assert.ok(formG1.some((f) => f.slug === 'divorce-certificate-form-g1'));

  const tafweez = searchPublishedForms('তাফউইজ');
  assert.ok(tafweez.some((f) => f.slug === 'wife-divorce-notice-form'));
  assert.ok(tafweez.some((f) => f.slug === 'divorce-talaknama-form'));

  const admissionBn = searchPublishedForms('শিক্ষার্থী ভর্তি ফরম');
  assert.ok(admissionBn.some((f) => f.slug === 'student-admission-registration'));

  const admissionUid = searchPublishedForms('UID সম্পূরক তথ্য');
  assert.ok(admissionUid.some((f) => f.slug === 'student-admission-registration'));

  const admissionEn = searchPublishedForms('school admission form bangladesh');
  assert.ok(admissionEn.some((f) => f.slug === 'student-admission-registration'));

  const admissionForm = getFormBySlug('student-admission-registration');
  assert.ok(admissionForm);
  assert.equal(admissionForm.pageCount, 5);
  assert.equal(admissionForm.pdfAssetUrl, '/assets/forms/student-admission-template-neutral.pdf');

  // Verify HSP route and asset remain completely preserved
  const hspForm = getFormBySlug('hsp-mis-upobritti');
  assert.ok(hspForm);
  assert.equal(hspForm.pageCount, 5);
  assert.equal(hspForm.pdfAssetUrl, '/assets/aistudio/HSP_MIS_Upobritti_form_fc8d5764.pdf');
});
