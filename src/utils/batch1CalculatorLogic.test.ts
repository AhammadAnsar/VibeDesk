import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateKhatianShareFromAnaGonda,
  calculateKhatianShareFromOjutangsho,
  calculateNuYearWiseCgpa,
  getNuPresetYears,
  calculateSalaryArrears,
  calculateTimeInterval,
  countWeekendWorkingDays,
  evaluateScientificExpression,
  calculateBinaryOperation,
  calculateFlatRateLoan,
} from './batch1CalculatorLogic';

test('Khatian fractional shares: 8 ana = 50% = 5000 ojutangsho, and 16 ana = 100%', () => {
  const half = calculateKhatianShareFromAnaGonda(
    { ana: 8, gonda: 0, kora: 0, kranti: 0, til: 0 },
    100
  );
  assert.equal(half.valid, true);
  assert.equal(half.sharePercent, 50);
  assert.equal(half.ojutangsho, 5000);
  assert.equal(half.allocatedDecimal, 50);
  assert.equal(half.exceedsFullShare, false);

  // 1 ana 5 gonda = 1/16 + 5/320 = 25/320 = 0.078125 = 781.25 ojutangsho
  const mixed = calculateKhatianShareFromAnaGonda(
    { ana: 1, gonda: 5, kora: 0, kranti: 0, til: 0 },
    32
  );
  assert.equal(mixed.ojutangsho, 781.25);
  assert.equal(mixed.allocatedDecimal, 2.5);

  // Reverse from ojutangsho: 2500 ojutangsho = 4 ana
  const quarter = calculateKhatianShareFromOjutangsho(2500, 40);
  assert.equal(quarter.valid, true);
  assert.equal(quarter.normalizedAnaGonda.ana, 4);
  assert.equal(quarter.normalizedAnaGonda.gonda, 0);
  assert.equal(quarter.allocatedDecimal, 10);

  // Exceeding 16 ana flags exceedsFullShare
  const over = calculateKhatianShareFromAnaGonda(
    { ana: 17, gonda: 0, kora: 0, kranti: 0, til: 0 },
    10
  );
  assert.equal(over.exceedsFullShare, true);
});

test('National University year-wise CGPA calculates weighted Honours & Degree CGPA accurately', () => {
  const honours = getNuPresetYears('honours');
  const res = calculateNuYearWiseCgpa(honours);
  assert.equal(res.valid, true);
  assert.equal(res.totalCredits, 120);
  // (24*3.25 + 28*3.5 + 32*3.5 + 36*3.75) / 120 = (78 + 98 + 112 + 135)/120 = 423/120 = 3.525 -> 3.53
  assert.equal(res.cgpa, 3.53);
  assert.equal(res.letterGrade, 'A-');

  const empty = calculateNuYearWiseCgpa([{ id: '1', labelBn: '', labelEn: '', credits: 0, gpa: 3.5 }]);
  assert.equal(empty.valid, false);
});

test('Salary arrears computes exact multi-period eligible minus paid difference', () => {
  const summary = calculateSalaryArrears([
    {
      id: 'p1',
      periodLabel: 'জুলাই ২০২৬ – ডিসেম্বর ২০২৬',
      monthsCount: 6,
      eligibleMonthlyGross: 52000,
      actualPaidMonthlyGross: 45000,
      eligibleMonthlyDeduction: 4000,
      actualPaidMonthlyDeduction: 3500,
    },
    {
      id: 'p2',
      periodLabel: 'জানুয়ারি ২০২৭ – মার্চ ২০২৭',
      monthsCount: 3,
      eligibleMonthlyGross: 55000,
      actualPaidMonthlyGross: 45000,
      eligibleMonthlyDeduction: 4000,
      actualPaidMonthlyDeduction: 3500,
    },
  ]);

  assert.equal(summary.totalMonths, 9);
  // Period 1: (7000 * 6) = 42,000 gross, 3,000 ded diff -> 39,000 net
  // Period 2: (10000 * 3) = 30,000 gross, 1,500 ded diff -> 28,500 net
  assert.equal(summary.totalGrossArrear, 72000);
  assert.equal(summary.totalDeductionDiff, 4500);
  assert.equal(summary.totalNetArrear, 67500);
});

test('Time interval & BD Fri-Sat working days handle overnight shifts and weekends', () => {
  const shift = calculateTimeInterval('09:30', '17:45', true);
  assert.equal(shift.valid, true);
  assert.equal(shift.hours, 8);
  assert.equal(shift.minutes, 15);
  assert.equal(shift.crossedMidnight, false);

  const overnight = calculateTimeInterval('22:00', '06:30', true);
  assert.equal(overnight.valid, true);
  assert.equal(overnight.hours, 8);
  assert.equal(overnight.minutes, 30);
  assert.equal(overnight.crossedMidnight, true);

  // 2026-05-01 is Friday, 2026-05-02 is Saturday, 2026-05-03 is Sunday
  const bdWeek = countWeekendWorkingDays('2026-05-01', '2026-05-07', 'bd_fri_sat', true);
  assert.equal(bdWeek.totalDays, 7);
  assert.equal(bdWeek.weekendDays, 2);
  assert.equal(bdWeek.workingDays, 5);
});

test('Scientific evaluator handles DEG/RAD trig, logs, powers, factorial, and domain errors', () => {
  assert.equal(evaluateScientificExpression('sin(30)', 'deg').result, 0.5);
  assert.equal(evaluateScientificExpression('cos(60) + sqrt(16)', 'deg').result, 4.5);
  assert.equal(evaluateScientificExpression('log(1000) + 2^3', 'deg').result, 11);
  assert.equal(evaluateScientificExpression('5!', 'deg').result, 120);
  assert.equal(evaluateScientificExpression('sin(pi/2)', 'rad').result, 1);
  assert.equal(evaluateScientificExpression('sqrt(-4)', 'deg').result, null);
  assert.equal(evaluateScientificExpression('10/0', 'deg').error, 'divide_by_zero');
});

test('Binary calculator handles binary add, sub, mul, div and rejects non-binary input', () => {
  const add = calculateBinaryOperation('1011', '1101', 'add'); // 11 + 13 = 24 = 11000
  assert.equal(add.valid, true);
  assert.equal(add.resultBin, '11000');
  assert.equal(add.resultDec, 24);
  assert.equal(add.resultHex, '18');

  const div = calculateBinaryOperation('1010', '11', 'div'); // 10 / 3 = 3 rem 1
  assert.equal(div.valid, true);
  assert.equal(div.resultBin, '11');
  assert.equal(div.remainderBin, '1');

  const bad = calculateBinaryOperation('102', '10', 'add');
  assert.equal(bad.valid, false);
  assert.equal(bad.error, 'invalid_binary');
});

test('Flat rate loan calculates total interest and higher effective reducing APR', () => {
  const flat = calculateFlatRateLoan(100000, 10, 12);
  assert.equal(flat.totalInterest, 10000);
  assert.equal(flat.totalPayment, 110000);
  assert.equal(flat.monthlyPayment, 9166.67);
  assert.ok(flat.effectiveAnnualRateApprox > 18);
});
