import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getPublishedTools,
  resolveToolRouteOrAlias,
  validateToolRegistryIntegrity,
  searchPublishedTools,
} from './toolRegistry';

test('ToolRegistry Integrity: all 75 published tools have unique IDs, canonical paths, and non-colliding aliases', () => {
  const integrity = validateToolRegistryIntegrity();
  assert.equal(integrity.valid, true, `Registry errors: ${integrity.errors.join(', ')}`);
  assert.equal(integrity.publishedCount, 75);
});

test('Government Service Aliases resolve to their exact canonical tool definitions', () => {
  const aliasExpectations: Array<{
    cat: string;
    aliasSlug: string;
    expectedId: string;
    expectedCanonical: string;
  }> = [
    {
      cat: 'calculators',
      aliasSlug: 'passport-fee-calculator-bd',
      expectedId: 'epassport-fee-calculator',
      expectedCanonical: '/calculators/epassport-fee-calculator/',
    },
    {
      cat: 'calculators',
      aliasSlug: 'namjari-fee-calculator',
      expectedId: 'mutation-khatian-fee-calculator',
      expectedCanonical: '/calculators/mutation-fee-calculator/',
    },
    {
      cat: 'calculators',
      aliasSlug: 'palli-bidyut-bill-calculator',
      expectedId: 'electricity-bill-calculator',
      expectedCanonical: '/calculators/electricity-bill-calculator/',
    },
    {
      cat: 'calculators',
      aliasSlug: 'rjsc-registration-fee-calculator',
      expectedId: 'brta-rjsc-fee-calculator',
      expectedCanonical: '/calculators/brta-driving-licence-fee/',
    },
    {
      cat: 'calculators',
      aliasSlug: 'police-clearance-checklist-bd',
      expectedId: 'govt-service-readiness-checker',
      expectedCanonical: '/calculators/government-service-readiness/',
    },
    {
      cat: 'calculators',
      aliasSlug: 'national-pay-scale-2026-calculator',
      expectedId: 'bd-salary-calculator',
      expectedCanonical: '/calculators/salary-calculator/',
    },
    {
      cat: 'calculators',
      aliasSlug: 'mpo-teacher-salary-calculator-bd',
      expectedId: 'mpo-salary-calculator',
      expectedCanonical: '/calculators/mpo-salary-calculator/',
    },
    {
      cat: 'images',
      aliasSlug: 'government-file-optimizer',
      expectedId: 'resize-image',
      expectedCanonical: '/images/resize-image/',
    },
  ];

  for (const item of aliasExpectations) {
    const resolved = resolveToolRouteOrAlias(item.cat, item.aliasSlug);
    assert.ok(resolved, `Expected alias /${item.cat}/${item.aliasSlug}/ to resolve`);
    assert.equal(resolved.isAlias, true);
    assert.equal(resolved.tool.id, item.expectedId);
    assert.equal(resolved.canonicalPath, item.expectedCanonical);
  }
});

test('Bilingual Search Discovery: Bangla & Banglish queries locate the new Government Service & Pay Scale 2026 tools', () => {
  assert.equal(searchPublishedTools('ই-পাসপোর্ট ফি')[0]?.id, 'epassport-fee-calculator');
  assert.equal(searchPublishedTools('ই-নামজারি ফি 1170')[0]?.id, 'mutation-khatian-fee-calculator');
  assert.equal(searchPublishedTools('বিদ্যুৎ বিল ক্যালকুলেটর')[0]?.id, 'electricity-bill-calculator');
  assert.equal(searchPublishedTools('বিআরটিএ ড্রাইভিং লাইসেন্স')[0]?.id, 'brta-rjsc-fee-calculator');
  assert.equal(searchPublishedTools('পুলিশ ক্লিয়ারেন্স চালান')[0]?.id, 'govt-service-readiness-checker');
  assert.equal(searchPublishedTools('জাতীয় বেতনস্কেল ২০২৬')[0]?.id, 'bd-salary-calculator');
  assert.equal(searchPublishedTools('এমপিও বেতন ক্যালকুলেটর')[0]?.id, 'mpo-salary-calculator');
  assert.equal(searchPublishedTools('দলিল রেজিস্ট্রেশন খরচ')[0]?.id, 'deed-registration-fee-calculator');
  assert.equal(searchPublishedTools('উত্তরাধিকার ক্যালকুলেটর')[0]?.id, 'inheritance-calculator');
  assert.equal(searchPublishedTools('জাকাত ক্যালকুলেটর বিডি')[0]?.id, 'zakat-calculator');
  assert.equal(searchPublishedTools('প্রেগনেন্সি ক্যালকুলেটর')[0]?.id, 'pregnancy-calculator');
  assert.equal(searchPublishedTools('নেট রান রেট ক্যালকুলেটর')[0]?.id, 'cricket-nrr-calculator');
  assert.equal(getPublishedTools().length, 75);
});

