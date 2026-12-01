import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EMPTY_UPOBRITTI_DATA,
  SAMPLE_UPOBRITTI_DATA,
  UPOBRITTI_TEXT_COORDS,
  UPOBRITTI_CHECKBOX_COORDS,
  SOCIOECONOMIC_QUESTIONS,
  UPOBRITTI_PHOTO_BOX,
  UPOBRITTI_SIGNATURE_SLOTS,
  validateUpobrittiIdentifiers,
} from './upobrittiSchema.ts';

test('all Upobritti coordinate targets are normalized within 0..1 page bounds', () => {
  for (const item of UPOBRITTI_TEXT_COORDS) {
    assert.ok(item.pageIndex >= 0 && item.pageIndex < 5);
    assert.ok(item.xPct >= 0 && item.xPct <= 1, `xPct out of bounds for ${String(item.field)}`);
    assert.ok(item.yPct >= 0 && item.yPct <= 1, `yPct out of bounds for ${String(item.field)}`);
    assert.ok(item.maxWPct > 0 && item.maxWPct <= 1);
  }

  for (const cb of UPOBRITTI_CHECKBOX_COORDS) {
    assert.ok(cb.pageIndex >= 0 && cb.pageIndex < 5);
    assert.ok(cb.xPct >= 0 && cb.xPct <= 1);
    assert.ok(cb.yPct >= 0 && cb.yPct <= 1);
  }

  assert.ok(UPOBRITTI_PHOTO_BOX.xPct + UPOBRITTI_PHOTO_BOX.wPct <= 1);
  assert.ok(UPOBRITTI_PHOTO_BOX.yPct + UPOBRITTI_PHOTO_BOX.hPct <= 1);

  for (const sig of UPOBRITTI_SIGNATURE_SLOTS) {
    assert.ok(sig.pageIndex >= 0 && sig.pageIndex < 4);
    assert.ok(sig.xPct + sig.wPct <= 1);
    assert.ok(sig.yPct + sig.hPct <= 1);
  }
});

test('all 30 socioeconomic survey questions exist with valid options and coordinates', () => {
  assert.equal(SOCIOECONOMIC_QUESTIONS.length, 30);
  for (const q of SOCIOECONOMIC_QUESTIONS) {
    assert.ok(q.options.length >= 2);
    for (const opt of q.options) {
      assert.ok(opt.xPct >= 0 && opt.xPct <= 1);
      assert.ok(opt.yPct >= 0 && opt.yPct <= 1);
      assert.ok(opt.wPct > 0 && opt.wPct < 0.5);
    }
  }
});

test('validateUpobrittiIdentifiers checks birth cert, NID, and mobile formats', () => {
  const emptyWarnings = validateUpobrittiIdentifiers(EMPTY_UPOBRITTI_DATA);
  assert.equal(emptyWarnings.birthCertNo, undefined);

  const sampleWarnings = validateUpobrittiIdentifiers(SAMPLE_UPOBRITTI_DATA);
  assert.equal(sampleWarnings.birthCertNo, undefined);
  assert.equal(sampleWarnings.fatherNid, undefined);
  assert.equal(sampleWarnings.guardianMobile, undefined);

  const badWarnings = validateUpobrittiIdentifiers({
    ...EMPTY_UPOBRITTI_DATA,
    birthCertNo: '12345',
    fatherNid: '999',
    guardianMobile: '12345',
  });
  assert.ok(badWarnings.birthCertNo);
  assert.ok(badWarnings.fatherNid);
  assert.ok(badWarnings.guardianMobile);
});

test('all 5 Upobritti SEO clusters exist with valid paths, FAQs, and year substitution', async () => {
  const {
    UPOBRITTI_SEO_CLUSTERS,
    getSeoClusterBySlug,
    applyYearTemplate,
    searchSeoClusters,
  } = await import('./upobrittiSeoClusters.ts');

  assert.equal(UPOBRITTI_SEO_CLUSTERS.length, 5);
  const expectedSlugs = [
    'somonnito-upobritti-kormosuchi',
    'upobritti-abedon-form-puron',
    'upobritti-taka-kobe-dibe',
    'upobritti-songkranto-notice',
    'pmeat-upobritti-vorti-sohayota',
  ];

  for (const slug of expectedSlugs) {
    const cluster = getSeoClusterBySlug(slug);
    assert.ok(cluster, `Missing SEO cluster ${slug}`);
    assert.ok(cluster.sections.length >= 2);
    assert.ok(cluster.faqs.length >= 2);
    assert.equal(cluster.path, `/${slug}/`);
    assert.ok(!applyYearTemplate(cluster.titleTemplate, 2026).includes('{YEAR}'));
  }

  assert.ok(searchSeoClusters('টাকা').length >= 1);
  assert.ok(searchSeoClusters('উপবৃত্তি').length === 5);
});

test('institution office section defaults to blank for student applicants', () => {
  assert.equal(EMPTY_UPOBRITTI_DATA.includeInstitutionOfficeSection, false);
  assert.equal(SAMPLE_UPOBRITTI_DATA.includeInstitutionOfficeSection, false);
});

