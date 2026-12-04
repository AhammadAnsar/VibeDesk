import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NATIONAL_PAY_SCALE_2026_TABLE,
  MPO_DESIGNATION_PRESETS,
  fixBasicPay2015To2026,
  calculateHouseRent2026Gazette,
  calculateGovtSalary2026,
  calculateMpoSalary2026,
  generateRetirementSalaryTimeline,
  calculatePensionIncrease2026,
  formatShortGradeName,
  formatCompactGradeOption,
  formatCompactStepOption,
  formatCompactLocationOption,
  getCanonicalSalaryCalculatorUrl,
  buildSalaryShareCaption,
  buildFacebookShareUrl,
  deriveAgeAndRetirementFromDob,
} from './nationalPayScale2026Logic';

test('National Pay Scale 2026 Gazette Table: all 20 grades and 2 special posts have valid monotonic steps', () => {
  assert.equal(NATIONAL_PAY_SCALE_2026_TABLE.length, 22);

  for (const row of NATIONAL_PAY_SCALE_2026_TABLE) {
    assert.ok(row.steps2015.length >= 1, `Grade ${row.gradeId} must have 2015 steps`);
    assert.ok(row.steps2026.length >= 1, `Grade ${row.gradeId} must have 2026 steps`);

    for (let i = 1; i < row.steps2015.length; i++) {
      assert.ok(
        row.steps2015[i] > row.steps2015[i - 1],
        `2015 steps for Grade ${row.gradeId} must be strictly increasing at index ${i}`
      );
    }
    for (let i = 1; i < row.steps2026.length; i++) {
      assert.ok(
        row.steps2026[i] > row.steps2026[i - 1],
        `2026 steps for Grade ${row.gradeId} must be strictly increasing at index ${i}`
      );
    }
  }

  // Verify Grade 1 and Grade 20 initial and max steps per Gazette Pages 4 & 7
  const g1 = NATIONAL_PAY_SCALE_2026_TABLE.find((g) => g.gradeId === '1')!;
  assert.equal(g1.steps2015[0], 78000);
  assert.equal(g1.steps2026[0], 156000);

  const g20 = NATIONAL_PAY_SCALE_2026_TABLE.find((g) => g.gradeId === '20')!;
  assert.equal(g20.steps2015[0], 8250);
  assert.equal(g20.steps2015[g20.steps2015.length - 1], 20010);
  assert.equal(g20.steps2026[0], 20000);
  assert.equal(g20.steps2026[g20.steps2026.length - 1], 48400);
});

test('Gazette Clause 5 Pay Fixation: matches Official Example 1 (Grade 16 initial step) and Example 2 (Grade 11 step 3)', () => {
  // উদাহরণ ১ (পৃষ্ঠা ২৫১৯৯): ৩০ জুন ২০২৬ তারিখে গ্রেড ১৬ এর প্রারম্ভিক ধাপ ৯৩০০ টাকা -> ২০২৬ স্কেলে প্রারম্ভিক ধাপ ২১৯০০ টাকা
  const ex1 = fixBasicPay2015To2026('16', 1, false);
  assert.equal(ex1.basic2015On30June2026, 9300);
  assert.equal(ex1.clause5FixedBasic2026, 21900);
  assert.equal(ex1.clause5FixedStep2026, 1);

  // উদাহরণ ২ (পৃষ্ঠা ২৫২০০): ৩০ জুন ২০২৬ তারিখে গ্রেড ১১ এর ৩য় ধাপ ১৩৭৯০ টাকা
  // পার্থক্য: ১৩৭৯০ - ১২৫০০ = ১২৯০ টাকা; ২৫০০০ + ১২৯০ = ২৬২৯০ টাকা -> পরবর্তী উচ্চতর ধাপ ২৬৩০০ টাকা (ধাপ ২)
  const ex2WithoutJulyInc = fixBasicPay2015To2026('11', 3, false);
  assert.equal(ex2WithoutJulyInc.basic2015On30June2026, 13790);
  assert.equal(ex2WithoutJulyInc.diffFrom2015Initial, 1290);
  assert.equal(ex2WithoutJulyInc.rawTargetBasic2026, 26290);
  assert.equal(ex2WithoutJulyInc.clause5FixedBasic2026, 26300);
  assert.equal(ex2WithoutJulyInc.clause5FixedStep2026, 2);

  // অনুচ্ছেদ ৯(২) অনুযায়ী ১ জুলাই ২০২৬ তারিখে ১টি বার্ষিক বেতনবৃদ্ধি (increment) যোগ হইলে ধাপ ৩ (২৭,৬০০ টাকা)
  const ex2WithJulyInc = fixBasicPay2015To2026('11', 3, true);
  assert.equal(ex2WithJulyInc.clause5FixedBasic2026, 26300);
  assert.equal(ex2WithJulyInc.determinedStep2026On1July2026, 3);
  assert.equal(ex2WithJulyInc.determinedBasic2026On1July2026, 27600);
});

test('Gazette Clause 1(3) Phased Implementation: 40%/70% for Grades 1-9 and 50%/75% for Grades 10-20', () => {
  // Grade 9 Step 1 (2015: 22,000 -> 2026 Clause 5: 44,000, without July increment = 44,000, diff = 22,000)
  const g9 = fixBasicPay2015To2026('9', 1, false);
  assert.equal(g9.phase1RatioPercent, 40);
  assert.equal(g9.phase2RatioPercent, 70);
  assert.equal(g9.phase1PayableBasicJulDec2026, 22000 + Math.round(22000 * 0.4)); // 30,800
  assert.equal(g9.phase2PayableBasicJanJun2027, 22000 + Math.round(22000 * 0.7)); // 37,400

  // Grade 10 Step 1 (2015: 16,000 -> 2026 Clause 5: 32,000, without July increment = 32,000, diff = 16,000)
  const g10 = fixBasicPay2015To2026('10', 1, false);
  assert.equal(g10.phase1RatioPercent, 50);
  assert.equal(g10.phase2RatioPercent, 75);
  assert.equal(g10.phase1PayableBasicJulDec2026, 16000 + Math.round(16000 * 0.5)); // 24,000
  assert.equal(g10.phase2PayableBasicJanJun2027, 16000 + Math.round(16000 * 0.75)); // 28,000
});

test('Gazette Clause 15(6) House Rent Allowance Table: verifies all 12 grade-location cells', () => {
  // Grade 20-16: Dhaka 60%, Other City 50%, Other Places 45%
  assert.equal(calculateHouseRent2026Gazette(20000, 20, 'dhaka_city_corp').ratePercent, 60);
  assert.equal(calculateHouseRent2026Gazette(20000, 16, 'other_city_savar_coxs').ratePercent, 50);
  assert.equal(calculateHouseRent2026Gazette(20000, 18, 'other_places').ratePercent, 45);

  // Grade 15-10: Dhaka 50%, Other City 40%, Other Places 35%
  assert.equal(calculateHouseRent2026Gazette(32000, 10, 'dhaka_city_corp').ratePercent, 50);
  assert.equal(calculateHouseRent2026Gazette(32000, 15, 'other_city_savar_coxs').ratePercent, 40);
  assert.equal(calculateHouseRent2026Gazette(32000, 12, 'other_places').ratePercent, 35);

  // Grade 9-5: Dhaka 45%, Other City 35%, Other Places 30%
  assert.equal(calculateHouseRent2026Gazette(44000, 9, 'dhaka_city_corp').ratePercent, 45);
  assert.equal(calculateHouseRent2026Gazette(86000, 5, 'other_city_savar_coxs').ratePercent, 35);
  assert.equal(calculateHouseRent2026Gazette(44000, 7, 'other_places').ratePercent, 30);

  // Grade 4-1 & Above: Dhaka 40%, Other City 30%, Other Places 25%
  assert.equal(calculateHouseRent2026Gazette(100000, 4, 'dhaka_city_corp').ratePercent, 40);
  assert.equal(calculateHouseRent2026Gazette(156000, 1, 'other_city_savar_coxs').ratePercent, 30);
  assert.equal(calculateHouseRent2026Gazette(172000, 0, 'other_places').ratePercent, 25);
});

test('Govt Salary 2026 Full Calculation: verifies allowances (Medical 3000/4000, Mobile 150/500, Tiffin 500, Conveyance 600, Baishakhi 15%)', () => {
  const res = calculateGovtSalary2026({
    gradeId: '13',
    step2015OneBased: 1,
    hasSixMonthsServiceOnJul2026: false,
    location: 'dhaka_city_corp',
    currentAgeYears: 52, // > 50 yrs => Medical BDT 4,000
    retirementAgeYears: 59,
    childrenCount: 2, // BDT 1,000
    specialNeedsChildrenCount: 0,
    hasChargeAllowance: false,
    hasWashingAllowance: false,
    hasTrainingDeputation: false,
    specialPostingZone: 'none',
    livesInGovtQuarter: false,
    gpfSubscriptionPercent: 10,
  });

  // Grade 13 Step 1 in 2026 = 24,000
  assert.equal(res.full2026GazetteSnapshot.basicPay, 24000);
  // Dhaka City Corp Grade 13 House Rent = 50% of 24,000 = 12,000
  assert.equal(res.full2026GazetteSnapshot.houseRentAllowance, 12000);
  // Age 52 (> 50) Medical = 4,000
  assert.equal(res.full2026GazetteSnapshot.medicalAllowance, 4000);
  // 2 children Education = 1,000
  assert.equal(res.full2026GazetteSnapshot.educationAllowance, 1000);
  // Grade 13 Tiffin = 500, Conveyance in Dhaka City Corp = 600, Mobile (Grade 6-20) = 150
  assert.equal(res.full2026GazetteSnapshot.tiffinAllowance, 500);
  assert.equal(res.full2026GazetteSnapshot.conveyanceAllowance, 600);
  assert.equal(res.full2026GazetteSnapshot.mobileAllowance, 150);
  // Baishakhi = 15% of 24,000 = 3,600
  assert.equal(res.full2026GazetteSnapshot.baishakhiAllowance, 3600);
});

test('MPO Teacher & Employee Salary Calculator: computes verified 15% HR (min 2000), 500 Medical, 50% Festival, 10% deduction & accurate MPO timeline', () => {
  assert.ok(MPO_DESIGNATION_PRESETS.length >= 10);

  const mpo = calculateMpoSalary2026({
    presetId: 'mpo_lecturer',
    gradeId: '9',
    step2015OneBased: 1,
    hasSixMonthsServiceOnJul2026: false,
    allowanceMode: 'mpo_fixed_current',
    location: 'other_places',
    currentAgeYears: 32,
    retirementAgeYears: 60,
    childrenCount: 1,
    festivalBonusRatioPercent: 50,
  });

  // Grade 9 initial in 2026 = 44,000
  assert.equal(mpo.basic2026Full, 44000);
  assert.equal(mpo.houseRentAllowance, 6600); // 15% of 44,000 (above 2,000 floor)
  assert.equal(mpo.medicalAllowance, 500);
  assert.equal(mpo.terbbRetirementDeduction6Percent, 2640); // 6% of 44,000
  assert.equal(mpo.welfareTrustDeduction4Percent, 1760); // 4% of 44,000
  assert.equal(mpo.totalMandatoryDeduction10Percent, 4400); // 10% of 44,000
  // Gross = 44,000 + 6,600 + 500 = 51,100; Net Bank = 51,100 - 4,400 = 46,700
  assert.equal(mpo.grossMonthlySalary2026, 51100);
  assert.equal(mpo.netBankReceivableMonthly2026, 46700);
  assert.equal(mpo.festivalBonusEach, 22000); // 50% of 44,000
  assert.equal(mpo.baishakhiAllowance, 8800); // 20% of 44,000

  // Verify MPO retirement timeline does NOT falsely report monthly government pension
  const mpoTimeline = generateRetirementSalaryTimeline({
    gradeId: '9',
    initialStep2026OneBased: 1,
    currentAgeYears: 35,
    retirementAgeYears: 60,
    location: 'other_places',
    childrenCount: 1,
    isMpoMode: true,
    mpoAllowanceMode: 'mpo_fixed_current',
    mpoFestivalRatioPercent: 50,
  });
  assert.equal(mpoTimeline.isMpoMode, true);
  assert.equal(mpoTimeline.yearsUntilRetirement, 25);
  assert.equal(mpoTimeline.estimatedMonthlyNetPensionAtRetirement, 0);
  assert.equal(mpoTimeline.estimatedLumpSumGratuityAtRetirement, 0);
  assert.equal(mpoTimeline.rows[0].houseRentAllowance, 6600);
  assert.equal(mpoTimeline.rows[0].medicalAllowance, 500);
});

test('Retirement Salary Timeline & Clause 8 Pension Increase Calculator work accurately', () => {
  const timeline = generateRetirementSalaryTimeline({
    gradeId: '9',
    initialStep2026OneBased: 1,
    currentAgeYears: 50,
    retirementAgeYears: 59,
    location: 'dhaka_city_corp',
    childrenCount: 1,
  });

  assert.equal(timeline.yearsUntilRetirement, 9);
  assert.equal(timeline.rows.length, 10); // Age 50 through Age 59 inclusive
  assert.equal(timeline.rows[0].basicPay, 44000);
  assert.equal(timeline.rows[0].medicalAllowance, 3000); // Age 50 <= 50
  assert.equal(timeline.rows[1].medicalAllowance, 4000); // Age 51 > 50
  assert.ok(timeline.finalBasicAtRetirement > timeline.startingBasic2026);

  // Clause 8 Pension Increase Table: BDT 8,000 -> 100% increase = BDT 16,000
  const pen1 = calculatePensionIncrease2026(8000);
  assert.equal(pen1.increaseRatePercent, 100);
  assert.equal(pen1.determinedNetPension2026, 16000);

  // BDT 4,500 -> 100% increase is 9,000, clamped to minimum floor BDT 10,000
  const penFloor = calculatePensionIncrease2026(4500);
  assert.equal(penFloor.determinedNetPension2026, 10000);
});

test('Compact pure-language dropdown formatters & MPO short titles contain zero cross-language leakage', () => {
  const asciiLetterRegex = /[A-Za-z]/;
  // Match Bangla letters, vowel signs, and Bengali digits (excluding the Taka currency sign ৳ U+09F3)
  const banglaCharRegex = /[\u0981-\u09DF\u09E6-\u09EF]/;

  for (const row of NATIONAL_PAY_SCALE_2026_TABLE) {
    const shortBn = formatShortGradeName(row, 'bn');
    const shortEn = formatShortGradeName(row, 'en');
    const optBn = formatCompactGradeOption(row, 'bn');
    const optEn = formatCompactGradeOption(row, 'en');

    assert.equal(asciiLetterRegex.test(shortBn), false, `Bangla short grade leaked English: ${shortBn}`);
    assert.equal(asciiLetterRegex.test(optBn), false, `Bangla grade option leaked English: ${optBn}`);
    assert.equal(banglaCharRegex.test(shortEn), false, `English short grade leaked Bangla: ${shortEn}`);
    assert.equal(banglaCharRegex.test(optEn), false, `English grade option leaked Bangla: ${optEn}`);
  }

  const stepBn = formatCompactStepOption(3, 13790, 'bn');
  const stepEn = formatCompactStepOption(3, 13790, 'en');
  assert.equal(stepBn, 'ধাপ-৩ · ৳১৩,৭৯০');
  assert.equal(stepEn, 'Step 3 · ৳13,790');

  for (const tier of ['dhaka_city_corp', 'other_city_savar_coxs', 'other_places'] as const) {
    const locBn = formatCompactLocationOption(tier, 'bn');
    const locEn = formatCompactLocationOption(tier, 'en');
    assert.equal(asciiLetterRegex.test(locBn), false, `Bangla location leaked English: ${locBn}`);
    assert.equal(banglaCharRegex.test(locEn), false, `English location leaked Bangla: ${locEn}`);
  }

  for (const preset of MPO_DESIGNATION_PRESETS) {
    assert.equal(
      asciiLetterRegex.test(preset.shortTitleBn),
      false,
      `MPO Bangla shortTitle leaked English: ${preset.shortTitleBn}`
    );
    assert.equal(
      asciiLetterRegex.test(preset.titleBn),
      false,
      `MPO Bangla title leaked English: ${preset.titleBn}`
    );
    assert.equal(
      banglaCharRegex.test(preset.shortTitleEn),
      false,
      `MPO English shortTitle leaked Bangla: ${preset.shortTitleEn}`
    );
  }
});

test('buildFacebookShareUrl constructs valid Facebook sharer URL with encoded parameters', () => {
  const url = buildFacebookShareUrl(
    'https://vibedesk.si/calculators/salary-calculator/',
    'জাতীয় বেতনস্কেল ২০২৬ হিসাব'
  );
  assert.ok(url.startsWith('https://www.facebook.com/sharer/sharer.php?'));
  const parsed = new URL(url);
  assert.equal(parsed.searchParams.get('u'), 'https://vibedesk.si/calculators/salary-calculator/');
  assert.equal(parsed.searchParams.get('quote'), 'জাতীয় বেতনস্কেল ২০২৬ হিসাব');
});

test('getCanonicalSalaryCalculatorUrl and buildSalaryShareCaption return exact VibeDesk mode-specific captions and URLs', () => {
  const banglaCharRegex = /[\u0981-\u09DF\u09E6-\u09EF]/;

  assert.equal(
    getCanonicalSalaryCalculatorUrl('govt'),
    'https://vibedesk.si/calculators/salary-calculator/'
  );
  assert.equal(
    getCanonicalSalaryCalculatorUrl('mpo'),
    'https://vibedesk.si/calculators/mpo-salary-calculator/'
  );

  const mpoBn = buildSalaryShareCaption('mpo', 'bn');
  assert.equal(
    mpoBn,
    'আমি VibeDesk এমপিও বেতন ক্যালকুলেটর দিয়ে জাতীয় বেতন স্কেল অনুযায়ী বেতন কত হবে দেখে নিলাম। আপনিও ট্রাই করুন: https://vibedesk.si/calculators/mpo-salary-calculator/'
  );
  assert.ok(mpoBn.includes('VibeDesk'));
  assert.equal(mpoBn.includes('VideDesk'), false);

  const govtBn = buildSalaryShareCaption('govt', 'bn');
  assert.equal(
    govtBn,
    'আমি VibeDesk সরকারি বেতন ক্যালকুলেটর দিয়ে জাতীয় বেতন স্কেল অনুযায়ী বেতন কত হবে দেখে নিলাম। আপনিও ট্রাই করুন: https://vibedesk.si/calculators/salary-calculator/'
  );
  assert.ok(govtBn.includes('VibeDesk'));
  assert.equal(govtBn.includes('VideDesk'), false);

  const mpoEn = buildSalaryShareCaption('mpo', 'en');
  assert.equal(banglaCharRegex.test(mpoEn), false, `MPO EN caption leaked Bangla: ${mpoEn}`);
  assert.ok(mpoEn.includes('VibeDesk'));
  assert.ok(mpoEn.includes('MPO'));
  assert.ok(mpoEn.includes('https://vibedesk.si/calculators/mpo-salary-calculator/'));

  const govtEn = buildSalaryShareCaption('govt', 'en');
  assert.equal(banglaCharRegex.test(govtEn), false, `Govt EN caption leaked Bangla: ${govtEn}`);
  assert.ok(govtEn.includes('VibeDesk'));
  assert.ok(govtEn.includes('Government'));
  assert.ok(govtEn.includes('https://vibedesk.si/calculators/salary-calculator/'));

  const customUrlCaption = buildSalaryShareCaption('mpo', 'bn', 'https://vibedesk.si/custom');
  assert.ok(customUrlCaption.endsWith('https://vibedesk.si/custom'));
});

test('deriveAgeAndRetirementFromDob calculates exact age, 50yr+1day Clause 13 medical threshold, leap-year retirement & rejects invalid DOBs', () => {
  // Standard DOB: 1992-05-15 at reference 2026-07-01 => 34 yrs 1 mo, retires at 59 on 2051-05-15
  const std = deriveAgeAndRetirementFromDob('1992-05-15', 59, '2026-07-01');
  assert.equal(std.isValid, true);
  assert.equal(std.ageYears, 34);
  assert.equal(std.ageMonths, 1);
  assert.equal(std.isOverFiftyForMedical, false);
  assert.equal(std.retirementDateIso, '2051-05-15');
  assert.equal(std.retirementDateBn, '১৫ মে ২০৫১');
  assert.equal(std.retirementDateEn, '15 May 2051');

  // Exact 50th birthday (50 yrs 0 days) => Medical stays 3,000
  const exact50 = deriveAgeAndRetirementFromDob('1976-07-01', 59, '2026-07-01');
  assert.equal(exact50.isValid, true);
  assert.equal(exact50.ageYears, 50);
  assert.equal(exact50.isOverFiftyForMedical, false);

  // 50 years and 1 day => Medical steps up to 4,000 per Clause 13
  const fiftyPlusOneDay = deriveAgeAndRetirementFromDob('1976-06-30', 59, '2026-07-01');
  assert.equal(fiftyPlusOneDay.isValid, true);
  assert.equal(fiftyPlusOneDay.ageYears, 50);
  assert.equal(fiftyPlusOneDay.ageDays, 1);
  assert.equal(fiftyPlusOneDay.isOverFiftyForMedical, true);

  const govtWith50Plus1 = calculateGovtSalary2026({
    gradeId: '11',
    step2015OneBased: 1,
    hasSixMonthsServiceOnJul2026: false,
    location: 'dhaka_city_corp',
    currentAgeYears: fiftyPlusOneDay.ageYears,
    isOverFiftyForMedical: fiftyPlusOneDay.isOverFiftyForMedical,
    retirementAgeYears: 59,
    childrenCount: 0,
    specialNeedsChildrenCount: 0,
    hasChargeAllowance: false,
    hasWashingAllowance: false,
    hasTrainingDeputation: false,
    specialPostingZone: 'none',
    livesInGovtQuarter: false,
    gpfSubscriptionPercent: 0,
  });
  assert.equal(govtWith50Plus1.full2026GazetteSnapshot.medicalAllowance, 4000);

  // Leap year DOB: 1988-02-29 + 59 years => 2047-02-28
  const leap = deriveAgeAndRetirementFromDob('1988-02-29', 59, '2026-07-01');
  assert.equal(leap.isValid, true);
  assert.equal(leap.retirementDateIso, '2047-02-28');

  // Future & out-of-range dates rejected
  assert.equal(deriveAgeAndRetirementFromDob('2030-01-01', 59, '2026-07-01').isValid, false);
  assert.equal(deriveAgeAndRetirementFromDob('2015-01-01', 59, '2026-07-01').isValid, false);
  assert.equal(deriveAgeAndRetirementFromDob('invalid-date', 59, '2026-07-01').isValid, false);
});


