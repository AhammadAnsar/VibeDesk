import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeBanglaSearchText,
  searchPublishedTools,
  resolveToolRouteOrAlias,
  validateToolRegistryIntegrity,
} from './toolRegistry.ts';

test('normalizeBanglaSearchText normalizes Bangla digits, nukta variants, and common typos', () => {
  assert.equal(normalizeBanglaSearchText('বসয় ক্যালকুলেটর ২০২৬'), 'বয়স ক্যালকুলেটর 2026');
  assert.equal(normalizeBanglaSearchText('সাইন্টিফিক ক্যালকুলেটর'), 'সায়েন্টিফিক ক্যালকুলেটর');
  assert.equal(normalizeBanglaSearchText('খতিয়ান অংশ'), 'খতিয়ান অংশ');
  assert.equal(normalizeBanglaSearchText('জাকাত হিসাব'), 'যাকাত হিসাব');
});

test('searchPublishedTools matches Bangla, typo, and Banglish queries for Batch 1 calculators', () => {
  const ageTypo = searchPublishedTools('বসয় ক্যালকুলেটর');
  assert.equal(ageTypo[0]?.id, 'age-calculator');

  const ageBanglish = searchPublishedTools('boyos calculator');
  assert.equal(ageBanglish[0]?.id, 'age-calculator');

  const khatian = searchPublishedTools('আনা গন্ডা খতিয়ান');
  assert.equal(khatian[0]?.id, 'bd-land-calculator');

  const nuCgpa = searchPublishedTools('জাতীয় বিশ্ববিদ্যালয় সিজিপিএ');
  assert.equal(nuCgpa[0]?.id, 'gpa-cgpa-calculator');

  const sci = searchPublishedTools('সাইন্টিফিক ক্যালকুলেটর');
  assert.equal(sci[0]?.id, 'basic-calculator');

  const arrears = searchPublishedTools('বকেয়া বেতন');
  assert.equal(arrears[0]?.id, 'bd-salary-calculator');

  const bankLoan = searchPublishedTools('ব্র্যাক ব্যাংক লোন ক্যালকুলেটর');
  assert.equal(bankLoan[0]?.id, 'loan-emi-calculator');

  const timeCalc = searchPublishedTools('সময় ক্যালকুলেটর');
  assert.equal(timeCalc[0]?.id, 'date-difference-calculator');
});

test('Batch 1 aliases resolve cleanly without registry collisions', () => {
  const integrity = validateToolRegistryIntegrity();
  assert.equal(integrity.valid, true, integrity.errors.join('; '));

  assert.equal(
    resolveToolRouteOrAlias('calculators', 'scientific-calculator')?.canonicalPath,
    '/calculators/basic-calculator/'
  );
  assert.equal(
    resolveToolRouteOrAlias('calculators', 'khatian-share-calculator')?.canonicalPath,
    '/calculators/land-calculator/'
  );
  assert.equal(
    resolveToolRouteOrAlias('calculators', 'time-calculator')?.canonicalPath,
    '/calculators/date-calculator/'
  );
  assert.equal(
    resolveToolRouteOrAlias('calculators', 'salary-arrears-calculator')?.canonicalPath,
    '/calculators/salary-calculator/'
  );
});
