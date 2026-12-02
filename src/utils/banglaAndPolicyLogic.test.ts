import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseNumberListStrict,
  convertUnicodeToBijoy,
  convertBijoyToUnicode,
  numberToWordsEn,
  numberToWordsBn,
  calculateExactCalendarAge,
  calculateBdBoardGpa,
  calculateUniversityCgpa,
  convertBdLandArea,
  calculatePlotLandArea,
  calculateBdGovtSalary,
} from './banglaAndPolicyLogic.ts';

test('parseNumberListStrict separates valid numeric values from invalid tokens', () => {
  const res = parseNumberListStrict('14, abc, 28, ৪২, --5, 70.5');
  assert.deepEqual(res.validNumbers, [14, 28, 42, 70.5]);
  assert.deepEqual(res.invalidTokens, ['abc', '--5']);
  assert.equal(res.totalTokens, 6);
});

test('convertUnicodeToBijoy and convertBijoyToUnicode round-trip Bengali vowels, pre-base kars, and conjuncts', () => {
  const sampleUnicode = 'আমার সোনার বাংলা, আমি তোমায় ভালোবাসি। ২০২৬';
  const bijoy = convertUnicodeToBijoy(sampleUnicode);
  // Pre-base 'ে' in সোনার should reorder before 'স' (m) -> †mvbvi
  assert.ok(bijoy.includes('Avgvi'));
  assert.ok(bijoy.includes('†mvbvi'));
  assert.ok(bijoy.includes('evsjv'));

  const backToUnicode = convertBijoyToUnicode(bijoy);
  assert.equal(backToUnicode, sampleUnicode);
});

test('numberToWordsEn and numberToWordsBn format Bangladeshi Lakh/Crore Taka amounts accurately', () => {
  assert.equal(
    numberToWordsEn(125500, true),
    'One Lakh Twenty-Five Thousand Five Hundred Taka Only'
  );
  assert.equal(
    numberToWordsBn(125500, true),
    'এক লক্ষ পঁচিশ হাজার পাঁচ শত টাকা মাত্র'
  );
});

test('calculateExactCalendarAge computes true calendar Y/M/D and BD 32-year govt job eligibility', () => {
  // Exact 30 years, 4 months, 15 days
  const age = calculateExactCalendarAge('1996-05-10', '2026-09-25', 32);
  assert.equal(age.valid, true);
  assert.equal(age.years, 30);
  assert.equal(age.months, 4);
  assert.equal(age.days, 15);
  assert.equal(age.jobEligibility.isEligible, true);

  // Applicant over 32 years
  const overAge = calculateExactCalendarAge('1993-01-01', '2026-06-01', 32);
  assert.equal(overAge.jobEligibility.isEligible, false);
  assert.equal(overAge.years, 33);
});

test('calculateBdBoardGpa enforces official 5.00 scale, 4th-subject bonus above 2.00, and compulsory F fail rule', () => {
  const passSubjects = [
    { id: '1', name: 'Bangla', grade: 'A' as const }, // 4.0
    { id: '2', name: 'English', grade: 'A' as const }, // 4.0
    { id: '3', name: 'Math', grade: 'A+' as const }, // 5.0
    { id: '4', name: 'Physics', grade: 'A' as const }, // 4.0
    { id: '5', name: 'Chemistry', grade: 'A' as const }, // 4.0
    { id: '6', name: 'ICT', grade: 'A+' as const }, // 5.0 -> total compulsory = 26.0 / 6 = 4.33
    { id: '7', name: 'Higher Math (4th)', grade: 'A+' as const, isOptional4th: true }, // 5.0 - 2.0 = +3.0 bonus -> 29.0 / 6 = 4.83
  ];

  const res = calculateBdBoardGpa(passSubjects);
  assert.equal(res.hasFailedCompulsory, false);
  assert.equal(res.optionalBonusAdded, 3.0);
  assert.equal(res.gpaWithoutOptional, 4.33);
  assert.equal(res.gpaWithOptional, 4.83);
  assert.equal(res.overallGrade, 'A');

  // If any compulsory subject is F, overall GPA must be 0.00 (F)
  const failCompulsory = [
    ...passSubjects.slice(0, 5),
    { id: '6', name: 'ICT', grade: 'F' as const },
    passSubjects[6],
  ];
  const failRes = calculateBdBoardGpa(failCompulsory);
  assert.equal(failRes.hasFailedCompulsory, true);
  assert.equal(failRes.gpaWithOptional, 0);
  assert.equal(failRes.overallGrade, 'F');
});

test('calculateUniversityCgpa computes 4.00 credit-weighted semester and cumulative CGPA', () => {
  const res = calculateUniversityCgpa(
    [
      { id: '1', name: 'Algorithms', credits: 3, gradePoint: 4.0 },
      { id: '2', name: 'Database Systems', credits: 3, gradePoint: 3.5 },
    ],
    30,
    3.6
  );
  assert.equal(res.semesterCredits, 6);
  assert.equal(res.semesterGpa, 3.75);
  assert.equal(res.totalCumulativeCredits, 36);
  assert.equal(res.cumulativeCgpa, 3.63);
});

test('convertBdLandArea and calculatePlotLandArea convert Shotok, Katha, Bigha, Acre, and Sq Ft accurately', () => {
  // 100 Shotok (Decimal) = 1 Acre = 43,560 sq ft = 60.5 Katha (at 720 sq ft/Katha)
  const oneAcre = convertBdLandArea(100, 'decimal', 720);
  assert.equal(oneAcre.totalSqFt, 43560);
  assert.equal(oneAcre.acre, 1);
  assert.equal(oneAcre.katha, 60.5);

  // 1 Bigha = 20 Katha = 14,400 sq ft = 33.0579 Decimal
  const oneBigha = convertBdLandArea(1, 'bigha', 720);
  assert.equal(oneBigha.katha, 20);
  assert.equal(oneBigha.totalSqFt, 14400);

  // Plot 60ft x 36ft = 2,160 sq ft = 3 Katha
  const plot = calculatePlotLandArea(60, 60, 36, 36, 720);
  assert.equal(plot.totalSqFt, 2160);
  assert.equal(plot.katha, 3);
});

test('calculateBdGovtSalary computes National Pay Scale 2015 Basic, House Rent, and Allowances', () => {
  // Grade 9 Entry (Step 1): Basic 22,000 BDT in Dhaka Metro -> 55% House Rent (12,100) + 1,500 Medical + 1,100 Special Incentive
  const g9 = calculateBdGovtSalary({
    grade: 9,
    stepNumber: 1,
    location: 'dhaka_metro',
    childrenCount: 0,
    include2023SpecialIncentive: true,
  });
  assert.equal(g9.basicPay, 22000);
  assert.equal(g9.houseRentAllowance, 12100);
  assert.equal(g9.medicalAllowance, 1500);
  assert.equal(g9.tiffinAllowance, 0);
  assert.equal(g9.specialIncentive2023, 1100);
  assert.equal(g9.grossMonthlySalary, 36700);
  assert.equal(g9.baishakhiAllowance, 4400);
});

test('validateToolRegistryIntegrity and resolveToolRouteOrAlias verify all 39 published tools and aliases', async () => {
  const { validateToolRegistryIntegrity, resolveToolRouteOrAlias } = await import(
    '../data/toolRegistry.ts'
  );
  const integrity = validateToolRegistryIntegrity();
  assert.equal(integrity.valid, true, `Registry errors: ${integrity.errors.join('; ')}`);
  assert.equal(integrity.publishedCount, 39);

  // Verify alias routes resolve to canonical tool paths
  const teletalk = resolveToolRouteOrAlias('images', 'teletalk-photo-resizer');
  assert.ok(teletalk);
  assert.equal(teletalk.isAlias, true);
  assert.equal(teletalk.canonicalPath, '/images/resize-image/');

  const bijoyAlias = resolveToolRouteOrAlias('converters', 'bijoy-to-unicode');
  assert.ok(bijoyAlias);
  assert.equal(bijoyAlias.isAlias, true);
  assert.equal(bijoyAlias.canonicalPath, '/text-tools/bijoy-to-unicode/');

  const cgpaAlias = resolveToolRouteOrAlias('calculators', 'cgpa-calculator');
  assert.ok(cgpaAlias);
  assert.equal(cgpaAlias.canonicalPath, '/calculators/gpa-calculator/');
});
