import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAgeOnDate,
  calculateJobCutoffEligibility,
  calculateBirthDateFromAge,
  calculateTwoPersonAgeDifference,
  parseCivilDate,
  addDaysCivil,
  toIso,
} from './ageCalculatorLogic';
import { parseFlexibleNumber, formatLocalizedNumber, formatIsoDateLocalized } from './numberFormat';

test('numberFormat: parses Bangla digits, grouping commas, zero, blank, and rejects invalid strings', () => {
  assert.deepEqual(parseFlexibleNumber(''), { value: null, empty: true });
  assert.deepEqual(parseFlexibleNumber('০'), { value: 0, empty: false });
  assert.deepEqual(parseFlexibleNumber('২৫,৫০০.৫০'), { value: 25500.5, empty: false });
  assert.equal(parseFlexibleNumber('abc').error, 'invalid_number');
  assert.equal(parseFlexibleNumber('১২.৫', { integerOnly: true }).error, 'integer_required');
  assert.equal(formatLocalizedNumber(125000, 'bn'), '১,২৫,০০০');
  assert.equal(formatIsoDateLocalized('1996-06-15', 'bn'), '১৫ জুন ১৯৯৬');
});

test('calculateAgeOnDate: computes exact completed Y/M/D, month-end & leap-day edge cases', () => {
  // Known ordinary case: 1996-06-15 to 2026-06-15 = exactly 30 years 0 months 0 days
  const exact30 = calculateAgeOnDate('1996-06-15', '2026-06-15');
  assert.equal(exact30.valid, true);
  assert.equal(exact30.years, 30);
  assert.equal(exact30.months, 0);
  assert.equal(exact30.days, 0);
  assert.equal(exact30.isBirthdayToday, true);
  assert.equal(exact30.nextBirthdayDays, 0);

  // Month-end borrowing: born Jan 31, 2000 -> Mar 1, 2026 = 26y 1m 1d (Feb 2026 has 28 days)
  const monthEnd = calculateAgeOnDate('2000-01-31', '2026-03-01');
  assert.equal(monthEnd.valid, true);
  assert.equal(monthEnd.years, 26);
  assert.equal(monthEnd.months, 1);
  assert.equal(monthEnd.days, 1);

  // Leap day birth: Feb 29, 2000
  const leapBefore = calculateAgeOnDate('2000-02-29', '2025-02-28');
  assert.equal(leapBefore.valid, true);
  assert.equal(leapBefore.years, 24);
  assert.equal(leapBefore.bornOnLeapDay, true);

  const leapAfter = calculateAgeOnDate('2000-02-29', '2025-03-01');
  assert.equal(leapAfter.valid, true);
  assert.equal(leapAfter.years, 25);
  assert.equal(leapAfter.months, 0);
  assert.equal(leapAfter.days, 0);

  // Bangla digits DD/MM/YYYY accepted
  const bnInput = calculateAgeOnDate('১৫/০৬/১৯৯৬', '২০২৬-০৬-১৫');
  assert.equal(bnInput.valid, true);
  assert.equal(bnInput.years, 30);

  // Invalid: birth date after target date
  const futureDob = calculateAgeOnDate('2027-01-01', '2026-06-15');
  assert.equal(futureDob.valid, false);
  assert.equal(futureDob.errorCode, 'birth_after_target');

  // Invalid calendar date (2023 is not a leap year)
  const badLeap = calculateAgeOnDate('2023-02-29', '2026-06-15');
  assert.equal(badLeap.valid, false);
  assert.equal(badLeap.errorCode, 'invalid_birth_date');
});

test('calculateJobCutoffEligibility: enforces exact 32-year boundary, underage, and overage', () => {
  // Exactly 32 years 0 months 0 days on cutoff date -> eligible
  const exactBoundary = calculateJobCutoffEligibility('1994-07-01', '2026-07-01', 32, 18);
  assert.equal(exactBoundary.valid, true);
  assert.equal(exactBoundary.status, 'eligible');
  assert.equal(exactBoundary.marginYears, 0);
  assert.equal(exactBoundary.marginMonths, 0);
  assert.equal(exactBoundary.marginDays, 0);

  // 1 day over 32 years -> overage by 1 day
  const oneDayOver = calculateJobCutoffEligibility('1994-06-30', '2026-07-01', 32, 18);
  assert.equal(oneDayOver.valid, true);
  assert.equal(oneDayOver.status, 'overage');
  assert.equal(oneDayOver.marginDays, 1);

  // Under 18 -> underage
  const under18 = calculateJobCutoffEligibility('2010-07-01', '2026-07-01', 32, 18);
  assert.equal(under18.valid, true);
  assert.equal(under18.status, 'underage');
  assert.equal(under18.marginYears, 2);
});

test('calculateBirthDateFromAge: completed years returns mathematically tight inclusive range & exact mode works', () => {
  // Completed years only: 25 years on 2026-05-10 -> [2000-05-11, 2001-05-10]
  const rangeRes = calculateBirthDateFromAge('2026-05-10', 25, null, null);
  assert.equal(rangeRes.valid, true);
  assert.equal(rangeRes.mode, 'range');
  assert.equal(rangeRes.earliestBirthDateIso, '2000-05-11');
  assert.equal(rangeRes.latestBirthDateIso, '2001-05-10');

  // Verify mathematical tightness at all 4 boundary points
  const earliest = parseCivilDate(rangeRes.earliestBirthDateIso)!;
  const latest = parseCivilDate(rangeRes.latestBirthDateIso)!;
  assert.equal(calculateAgeOnDate(rangeRes.earliestBirthDateIso, '2026-05-10').years, 25);
  assert.equal(calculateAgeOnDate(toIso(addDaysCivil(earliest, -1)), '2026-05-10').years, 26);
  assert.equal(calculateAgeOnDate(rangeRes.latestBirthDateIso, '2026-05-10').years, 25);
  assert.equal(calculateAgeOnDate(toIso(addDaysCivil(latest, 1)), '2026-05-10').years, 24);

  // Leap year reference date tightness: 20 years on 2024-02-29
  const leapRange = calculateBirthDateFromAge('2024-02-29', 20, null, null);
  assert.equal(leapRange.valid, true);
  const leapEarliest = parseCivilDate(leapRange.earliestBirthDateIso)!;
  const leapLatest = parseCivilDate(leapRange.latestBirthDateIso)!;
  assert.equal(calculateAgeOnDate(leapRange.earliestBirthDateIso, '2024-02-29').years, 20);
  assert.equal(calculateAgeOnDate(toIso(addDaysCivil(leapEarliest, -1)), '2024-02-29').years, 21);
  assert.equal(calculateAgeOnDate(leapRange.latestBirthDateIso, '2024-02-29').years, 20);
  assert.equal(calculateAgeOnDate(toIso(addDaysCivil(leapLatest, 1)), '2024-02-29').years, 19);

  // Exact mode: 25 years 3 months 8 days before 2026-05-10 -> 2001-02-02
  const exactRes = calculateBirthDateFromAge('2026-05-10', 25, 3, 8);
  assert.equal(exactRes.valid, true);
  assert.equal(exactRes.mode, 'exact');
  assert.equal(exactRes.exactBirthDateIso, '2001-02-02');
  const verifyExact = calculateAgeOnDate(exactRes.exactBirthDateIso!, '2026-05-10');
  assert.equal(verifyExact.years, 25);
  assert.equal(verifyExact.months, 3);
  assert.equal(verifyExact.days, 8);

  // Invalid age input
  assert.equal(calculateBirthDateFromAge('2026-05-10', -1, null, null).valid, false);
  assert.equal(calculateBirthDateFromAge('2026-05-10', 25, 13, 0).valid, false);
});

test('calculateTwoPersonAgeDifference: calculates exact difference regardless of order', () => {
  const diff1 = calculateTwoPersonAgeDifference('1994-03-10', '1997-08-25');
  assert.equal(diff1.valid, true);
  assert.equal(diff1.olderPerson, 'first');
  assert.equal(diff1.years, 3);
  assert.equal(diff1.months, 5);
  assert.equal(diff1.days, 15);

  const diff2 = calculateTwoPersonAgeDifference('1997-08-25', '1994-03-10');
  assert.equal(diff2.valid, true);
  assert.equal(diff2.olderPerson, 'second');
  assert.equal(diff2.years, 3);
  assert.equal(diff2.months, 5);
  assert.equal(diff2.days, 15);
  assert.equal(diff2.totalDays, diff1.totalDays);

  const same = calculateTwoPersonAgeDifference('2000-01-01', '2000-01-01');
  assert.equal(same.valid, true);
  assert.equal(same.olderPerson, 'same');
  assert.equal(same.totalDays, 0);
});
