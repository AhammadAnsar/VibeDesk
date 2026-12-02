import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GOVERNMENT_SOURCE_REGISTRY,
  getAllGovernmentSources,
} from '../data/governmentServiceSources';
import {
  calculateEPassportFeeAndChecklist,
  calculateLandMutationAndKhatianCost,
  calculateBdElectricityBill,
  calculateBrtaDrivingLicenceFee,
  calculateRjscRegistrationFee,
  evaluatePoliceClearanceReadiness,
  evaluateOldAgeAllowanceEligibility,
  evaluateBdrisCorrectionReadiness,
  calculateBdWorkingDayDeadline,
} from './governmentServiceLogic';

test('GovernmentSourceRegistry: every source record has verified metadata, effective dates, and official URLs', () => {
  const sources = getAllGovernmentSources();
  assert.ok(sources.length >= 9, 'Expected at least 9 registered government sources');
  for (const src of sources) {
    assert.ok(src.id.startsWith('SRC-'), `Invalid source id ${src.id}`);
    assert.ok(src.officialUrl.startsWith('https://'), `Source ${src.id} must have HTTPS officialUrl`);
    assert.equal(src.jurisdiction, 'Bangladesh');
    assert.equal(src.verificationStatus, 'verified');
    assert.ok(src.effectiveFrom.length === 10);
    assert.ok(src.verifiedAt.length === 10);
    assert.ok(src.conditions.length >= 1);
    assert.ok(src.exclusions.length >= 1);
  }
});

test('e-Passport Fee Engine: calculates official DIP domestic schedule (Base + 15% VAT) for adult 18–64', () => {
  // 48 pages, 5 years, Regular = BDT 4,025 (Base 3,500 + 15% VAT 525)
  const reg48_5 = calculateEPassportFeeAndChecklist({
    ageBand: 'age_18_to_64',
    pages: 48,
    validityYears: 5,
    deliveryType: 'regular',
    applicationType: 'new',
    professionCategory: 'general',
    hasExactIdentityMatch: true,
  });
  assert.equal(reg48_5.status, 'ok');
  assert.equal(reg48_5.totalFeeBdt, 4025);
  assert.equal(reg48_5.baseFeeBdt, 3500);
  assert.equal(reg48_5.vatAmountBdt, 525);
  assert.equal(reg48_5.deliveryWorkingDays, 15);

  // 48 pages, 10 years, Express = BDT 8,050 (Base 7,000 + 15% VAT 1,050)
  const exp48_10 = calculateEPassportFeeAndChecklist({
    ageBand: 'age_18_to_64',
    pages: 48,
    validityYears: 10,
    deliveryType: 'express',
    applicationType: 'reissue',
    professionCategory: 'govt_autonomous',
    hasExactIdentityMatch: true,
  });
  assert.equal(exp48_10.status, 'ok');
  assert.equal(exp48_10.totalFeeBdt, 8050);
  assert.equal(exp48_10.baseFeeBdt, 7000);
  assert.equal(exp48_10.vatAmountBdt, 1050);
  assert.ok(exp48_10.checklist.some((c) => c.id === 'ep-go-noc'));

  // 64 pages, 10 years, Super Express = BDT 13,800 (Base 12,000 + 15% VAT 1,800)
  const sup64_10 = calculateEPassportFeeAndChecklist({
    ageBand: 'age_18_to_64',
    pages: 64,
    validityYears: 10,
    deliveryType: 'super_express',
    applicationType: 'new',
    professionCategory: 'general',
    hasExactIdentityMatch: true,
  });
  assert.equal(sup64_10.status, 'ok');
  assert.equal(sup64_10.totalFeeBdt, 13800);
  assert.equal(sup64_10.baseFeeBdt, 12000);
  assert.equal(sup64_10.vatAmountBdt, 1800);
});

test('e-Passport Fee Engine: rejects 10-year or 64-page selection for applicants under 18 or over 65', () => {
  const minor10Yr = calculateEPassportFeeAndChecklist({
    ageBand: 'age_6_to_17',
    pages: 48,
    validityYears: 10,
    deliveryType: 'regular',
    applicationType: 'new',
    professionCategory: 'minor_child',
    hasExactIdentityMatch: true,
  });
  assert.equal(minor10Yr.status, 'invalid_combination');
  assert.ok(minor10Yr.invalidReason?.includes('under 18'));
  assert.equal(minor10Yr.recommendedAlternative?.pages, 48);
  assert.equal(minor10Yr.recommendedAlternative?.validityYears, 5);
  assert.equal(minor10Yr.recommendedAlternative?.totalBdt, 4025);

  const senior64Pg = calculateEPassportFeeAndChecklist({
    ageBand: 'age_65_plus',
    pages: 64,
    validityYears: 5,
    deliveryType: 'express',
    applicationType: 'reissue',
    professionCategory: 'general',
    hasExactIdentityMatch: true,
  });
  assert.equal(senior64Pg.status, 'invalid_combination');
  assert.ok(senior64Pg.invalidReason?.includes('65+'));
  assert.equal(senior64Pg.recommendedAlternative?.totalBdt, 6325);
});

test('Land Mutation, Khatian & Mouza Map Cost Planner: computes BDT 1,170 official e-Mutation fee & two-stage breakdown', () => {
  const res = calculateLandMutationAndKhatianCost({
    includeMutationApplication: true,
    mutationCaseCount: 1,
    acquisitionBasis: 'deed_purchase',
    extraCertifiedKhatianCount: 2,
    mouzaMapSheetCount: 1,
    includePostalCourierEstimate: false,
  });

  // 1 Mutation case = BDT 70 initial + BDT 1,100 post-approval DCR = BDT 1,170
  assert.equal(res.initialFilingPayableBdt, 70);
  assert.equal(res.postApprovalDcrPayableBdt, 1100);
  // 2 Khatian copies (2 * 100 = 200) + 1 Mouza Map (520) = 720
  assert.equal(res.khatianAndMapSubtotalBdt, 720);
  assert.equal(res.statutoryTotalBdt, 1170 + 720);
  assert.equal(res.standardTimelineWorkingDays, 28);
});

test('BERC Electricity Bill Calculator: handles Lifeline (≤50 kWh) vs Telescopic slabs (>50 kWh) + Demand Charge + 5% VAT', () => {
  // Lifeline case: 45 kWh @ 4.63 = 208.35 + Demand Charge (1 kW * 42 = 42) = 250.35 + 5% VAT (12.52) = 263 BDT
  const lifeline = calculateBdElectricityBill({
    utility: 'DESCO',
    monthlyUnitsKwh: 45,
    sanctionedLoadKw: 1,
    phaseType: 'single_phase',
    meterRentBdt: 0,
    estimateNewConnection: false,
  });
  assert.equal(lifeline.isLifelineApplicable, true);
  assert.equal(lifeline.slabBreakdown.length, 1);
  assert.equal(lifeline.energyChargeBdt, 208.35);
  assert.equal(lifeline.demandChargeBdt, 42);
  assert.equal(lifeline.totalEstimatedMonthlyBillBdt, 263);

  // Telescopic case: 250 kWh, 2 kW load
  // 0–75: 75 * 5.26 = 394.50
  // 76–200: 125 * 7.20 = 900.00
  // 201–250: 50 * 7.59 = 379.50
  // Energy Charge = 1674.00; Demand Charge = 2 * 42 = 84.00; Subtotal = 1758.00; 5% VAT = 87.90; Total = 1846
  const telescopic = calculateBdElectricityBill({
    utility: 'DPDC',
    monthlyUnitsKwh: 250,
    sanctionedLoadKw: 2,
    phaseType: 'single_phase',
    meterRentBdt: 0,
    estimateNewConnection: true,
  });
  assert.equal(telescopic.isLifelineApplicable, false);
  assert.equal(telescopic.slabBreakdown.length, 3);
  assert.equal(telescopic.energyChargeBdt, 1674);
  assert.equal(telescopic.demandChargeBdt, 84);
  assert.equal(telescopic.vatAmountBdt, 87.9);
  assert.equal(telescopic.totalEstimatedMonthlyBillBdt, 1846);
});

test('BRTA Driving Licence & RJSC Cost Calculators: exact Base + 15% VAT breakdown', () => {
  const nonProf = calculateBrtaDrivingLicenceFee('smart_card_non_prof_10yr', false, false);
  assert.equal(nonProf.baseFeeBdt, 3950);
  assert.equal(nonProf.vatAmountBdt, 592);
  assert.equal(nonProf.totalBrtaPortalPayableBdt, 4542);
  assert.equal(nonProf.separateDopeTestHospitalFeeEstimateBdt, 900);

  const rjsc = calculateRjscRegistrationFee('up_to_10_lakh', 1);
  assert.equal(rjsc.nameClearanceBaseBdt, 600);
  assert.equal(rjsc.nameClearanceVatBdt, 90);
  assert.equal(rjsc.govtStampDutyBdt, 5000);
  assert.ok(rjsc.totalStatutoryRjscCostBdt > 9000);
});

test('Governed Eligibility & Readiness Evaluators: return required 4-state outcomes accurately', () => {
  // 1. Police Clearance passing all conditions
  const pccOk = evaluatePoliceClearanceReadiness({
    hasValidPassport: true,
    passportRemainingMonths: 18,
    addressMatchesPoliceJurisdiction: true,
    applicantCurrentlyAbroad: false,
    hasEmbassyAttestedPassportCopy: false,
  });
  assert.equal(pccOk.outcome, 'potentially_meets_published_conditions');
  assert.equal(pccOk.statutoryFeeBdt, 500);

  // 2. Police Clearance failing 3-month passport validity rule
  const pccFail = evaluatePoliceClearanceReadiness({
    hasValidPassport: true,
    passportRemainingMonths: 2,
    addressMatchesPoliceJurisdiction: true,
    applicantCurrentlyAbroad: false,
    hasEmbassyAttestedPassportCopy: false,
  });
  assert.equal(pccFail.outcome, 'does_not_meet_specific_condition');

  // 3. Old Age Allowance gender-specific statutory age check (Female >= 62, Male >= 65)
  const female63 = evaluateOldAgeAllowanceEligibility({
    gender: 'female',
    ageYears: 63,
    annualPersonalIncomeBdt: 6000,
    isGovernmentPensioner: false,
    receivesOtherRecurringGovtCashAllowance: false,
  });
  assert.equal(female63.outcome, 'potentially_meets_published_conditions');

  const male63 = evaluateOldAgeAllowanceEligibility({
    gender: 'male',
    ageYears: 63,
    annualPersonalIncomeBdt: 6000,
    isGovernmentPensioner: false,
    receivesOtherRecurringGovtCashAllowance: false,
  });
  assert.equal(male63.outcome, 'does_not_meet_specific_condition');

  const insufficientOaa = evaluateOldAgeAllowanceEligibility({
    gender: 'unspecified',
    ageYears: 0,
    annualPersonalIncomeBdt: 0,
    isGovernmentPensioner: false,
    receivesOtherRecurringGovtCashAllowance: false,
  });
  assert.equal(insufficientOaa.outcome, 'insufficient_information');

  // 4. BDRIS Correction Fee (DOB 100 + Name 50 + Bilingual copy 100 = 250 BDT)
  const bdris = evaluateBdrisCorrectionReadiness({
    is17DigitOnlineRecord: true,
    correctionTargets: {
      correctSelfOrParentName: true,
      correctDateOfBirth: true,
      correctAddressOrOther: false,
    },
    requestBilingualCertificateCopy: true,
  });
  assert.equal(bdris.outcome, 'potentially_meets_published_conditions');
  assert.equal(bdris.statutoryFeeBdt, 250);
});

test('Bangladesh Working-Day Deadline Calculator: skips Friday–Saturday weekend and gazetted holidays', () => {
  // Thursday 2026-12-10 + 5 working days:
  // Fri Dec 11 (weekend), Sat Dec 12 (weekend),
  // Sun Dec 13 (Day 1), Mon Dec 14 (Day 2), Tue Dec 15 (Day 3),
  // Wed Dec 16 (Victory Day Holiday - skipped!),
  // Thu Dec 17 (Day 4),
  // Fri Dec 18 (weekend), Sat Dec 19 (weekend),
  // Sun Dec 20 (Day 5)
  const dl = calculateBdWorkingDayDeadline('2026-12-10', 5);
  assert.equal(dl.valid, true);
  assert.equal(dl.expectedCompletionDateIso, '2026-12-20');
  assert.equal(dl.expectedCompletionDayName, 'Sunday');
  assert.equal(dl.weekendDaysSkipped, 4);
  assert.equal(dl.publicHolidaysSkipped.length, 1);
  assert.equal(dl.publicHolidaysSkipped[0].dateIso, '2026-12-16');
  assert.equal(dl.totalCalendarDaysElapsed, 10);
});
