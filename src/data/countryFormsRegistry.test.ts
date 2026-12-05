import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getPublishedCountries,
  getCountryBySlug,
  resolveCountryDirectoryOrder,
  extractCountryFromLocaleTag,
  matchesCountryQuery,
  COUNTRY_DEFINITIONS,
} from './countryFormsRegistry';
import { getPublishedForms, type FormDefinition } from './formRegistry';

function makeMockForm(
  overrides: Partial<FormDefinition> & Pick<FormDefinition, 'id' | 'slug' | 'title'>
): FormDefinition {
  const base = getPublishedForms()[0];
  return {
    ...base,
    ...overrides,
  };
}

test('getPublishedCountries publishes only countries with at least 1 published form and excludes drafts', () => {
  const defaultPublished = getPublishedCountries();
  assert.equal(defaultPublished.length, 1);
  assert.equal(defaultPublished[0].code, 'BD');
  assert.equal(defaultPublished[0].slug, 'bangladesh');
  assert.equal(defaultPublished[0].formCount, 73);
  assert.equal(getCountryBySlug('india'), undefined);
  assert.equal(getCountryBySlug('united-states'), undefined);
  assert.equal(getCountryBySlug('saudi-arabia'), undefined);

  // Fixture: add 1 published IN form and 1 planned/draft US form
  const fixtureForms: FormDefinition[] = [
    ...getPublishedForms(),
    makeMockForm({
      id: 'in-fixture-1',
      slug: 'in-school-admission',
      title: 'India School Admission Form',
      countryCode: 'IN',
      status: 'published',
    }),
    makeMockForm({
      id: 'us-draft-1',
      slug: 'us-w9-draft',
      title: 'US W-9 Draft',
      countryCode: 'US',
      status: 'planned',
    }),
  ];

  const countries = getPublishedCountries(fixtureForms);
  assert.deepEqual(
    countries.map((c) => c.code),
    ['BD', 'IN']
  );
  assert.equal(getCountryBySlug('india', fixtureForms)?.formCount, 1);
  assert.equal(getCountryBySlug('united-states', fixtureForms), undefined);
});

test('extractCountryFromLocaleTag rejects bare language codes and accepts explicit regional locales', () => {
  assert.equal(extractCountryFromLocaleTag('en'), null);
  assert.equal(extractCountryFromLocaleTag('bn'), null);
  assert.equal(extractCountryFromLocaleTag('hi'), null);
  assert.equal(extractCountryFromLocaleTag('ar'), null);
  assert.equal(extractCountryFromLocaleTag('en-IN'), 'IN');
  assert.equal(extractCountryFromLocaleTag('bn-BD'), 'BD');
  assert.equal(extractCountryFromLocaleTag('en-US'), 'US');
  assert.equal(extractCountryFromLocaleTag('ar-SA'), 'SA');
  assert.equal(extractCountryFromLocaleTag('fr-FR'), null);
});

test('resolveCountryDirectoryOrder handles saved override, visitor country, unsupported fallback, and Bangladesh default', () => {
  const fixtureForms: FormDefinition[] = [
    ...getPublishedForms(),
    makeMockForm({
      id: 'in-fixture-1',
      slug: 'in-school-admission',
      title: 'India Admission Form',
      countryCode: 'IN',
      status: 'published',
    }),
    makeMockForm({
      id: 'us-fixture-1',
      slug: 'us-school-form',
      title: 'US School Enrollment Form',
      countryCode: 'US',
      status: 'published',
    }),
  ];
  const published = getPublishedCountries(fixtureForms);

  // 1. Default without signals -> BD first
  assert.deepEqual(
    resolveCountryDirectoryOrder(published, {}).map((c) => c.code),
    ['BD', 'IN', 'US']
  );

  // 2. Supported hosting country (IN) -> IN first, BD remains accessible
  assert.deepEqual(
    resolveCountryDirectoryOrder(published, { hostingCountry: 'IN' }).map((c) => c.code),
    ['IN', 'BD', 'US']
  );

  // 3. Bare language "en" / "bn" never overrides; explicit regional "en-US" works weakly
  assert.deepEqual(
    resolveCountryDirectoryOrder(published, { navigatorLanguages: ['en', 'bn'] }).map((c) => c.code),
    ['BD', 'IN', 'US']
  );
  assert.deepEqual(
    resolveCountryDirectoryOrder(published, { navigatorLanguages: ['en-US'] }).map((c) => c.code),
    ['US', 'BD', 'IN']
  );

  // 4. Unsupported/unknown country falls back deterministically to Bangladesh
  assert.deepEqual(
    resolveCountryDirectoryOrder(published, {
      hostingCountry: 'FR',
      navigatorLanguages: ['fr-FR'],
    }).map((c) => c.code),
    ['BD', 'IN', 'US']
  );

  // 5. Saved override always beats passive visitor country, while unsupported saved choice falls back
  assert.deepEqual(
    resolveCountryDirectoryOrder(published, {
      savedCountry: 'US',
      hostingCountry: 'IN',
    }).map((c) => c.code),
    ['US', 'BD', 'IN']
  );
  assert.deepEqual(
    resolveCountryDirectoryOrder(published, {
      savedCountry: 'SA', // not published in fixture
      hostingCountry: 'IN',
    }).map((c) => c.code),
    ['IN', 'BD', 'US']
  );
});

test('country search aliases match USA and KSA in addition to localized names', () => {
  assert.equal(matchesCountryQuery(COUNTRY_DEFINITIONS.US, 'USA'), true);
  assert.equal(matchesCountryQuery(COUNTRY_DEFINITIONS.SA, 'KSA'), true);
  assert.equal(matchesCountryQuery(COUNTRY_DEFINITIONS.BD, 'বাংলাদেশ'), true);
  assert.equal(matchesCountryQuery(COUNTRY_DEFINITIONS.IN, 'ভারত'), true);
});
