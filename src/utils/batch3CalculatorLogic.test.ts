import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBangladeshPostRate,
  calculateBdIncomeTax,
  calculateBrtaCarRenewal,
  calculateBrtaMotorcycleRegistration,
  calculateDeedRegistrationFee,
  calculateDpsMaturity,
  calculateGovtPensionGratuity,
  calculateGpfBalance,
  calculateIbasTaDa,
  calculateInsurancePremiumEstimate,
  calculateLandDevelopmentTax,
  calculatePrlAndRetirement,
  calculateSanchaypatraProfit,
} from './batch3CalculatorLogic';

test('Deed registration fee computes itemized sale & family heba fees and rejects unsupported locality', () => {
  const sale = calculateDeedRegistrationFee({
    deedType: 'sale',
    locality: 'city-corp',
    deedValue: 1000000,
    includeMiscStatutoryFees: true,
  });
  assert.equal(sale.supported, true);
  // 1% reg (10000) + 1.5% stamp (15000) + 2% local (20000) + 4% gain (40000) + 900 misc = 85900
  assert.equal(sale.totalPayable, 85900);

  const heba = calculateDeedRegistrationFee({
    deedType: 'heba-family',
    locality: 'union-rural',
    deedValue: 1000000,
    includeMiscStatutoryFees: false,
  });
  assert.equal(heba.totalPayable, 300);

  const unsupported = calculateDeedRegistrationFee({
    deedType: 'sale',
    locality: 'unsupported-special',
    deedValue: 1000000,
  });
  assert.equal(unsupported.supported, false);
  assert.ok(unsupported.unsupportedMessageBn && unsupported.unsupportedMessageBn.length > 20);
});

test('Land Development Tax exempts <=25 Bigha agricultural land and taxes commercial plots accurately', () => {
  const exemptAgri = calculateLandDevelopmentTax({
    category: 'agriculture',
    zone: 'upazila-rural',
    areaShotok: 500,
    arrearYears: 0,
  });
  assert.equal(exemptAgri.exemptUnder25Bigha, true);
  assert.equal(exemptAgri.annualTax, 0);
  assert.equal(exemptAgri.totalEstimatedDue, 10);

  const comm = calculateLandDevelopmentTax({
    category: 'commercial',
    zone: 'dhaka-ctg-ngj-gazipur',
    areaShotok: 10,
    arrearYears: 2,
  });
  assert.equal(comm.annualTax, 3000);
  assert.equal(comm.arrearPrincipal, 6000);
  assert.ok(comm.totalEstimatedDue > 9000);
});

test('BRTA vehicle registration & car renewal add 15% VAT and AIT properly', () => {
  const bike = calculateBrtaMotorcycleRegistration({
    engineCc: '101-165',
    taxTokenTerm: '10-year',
  });
  assert.equal(bike.subtotalBeforeVat, 3000 + 10000 + 555 + 2260 + 450);
  assert.equal(bike.vat15Percent, Math.round(bike.subtotalBeforeVat * 0.15));

  const car = calculateBrtaCarRenewal({
    ccSlab: 'upto-1500',
    includeFitness: true,
    lateMonths: 0,
  });
  assert.equal(car.aitAmount, 25000);
  assert.equal(car.subtotalBeforeVat, 2500 + 1500 + 500);
});

test('Govt Pension & Gratuity uses 25yr=90% and 230x multiplier, and rejects <5yr service', () => {
  const p = calculateGovtPensionGratuity({
    lastBasicPay: 50000,
    qualifyingYears: 25,
    surrenderPercent: 50,
    medicalAllowance: 1500,
  });
  assert.equal(p.eligible, true);
  assert.equal(p.grossPension, 45000);
  assert.equal(p.surrenderedPension, 22500);
  assert.equal(p.lumpSumGratuity, 22500 * 230);
  assert.equal(p.totalMonthlyPensionWithMedical, 22500 + 1500);

  const inelig = calculateGovtPensionGratuity({
    lastBasicPay: 50000,
    qualifyingYears: 4,
    surrenderPercent: 50,
    medicalAllowance: 1500,
  });
  assert.equal(inelig.eligible, false);
});

test('PRL & Retirement date computes exact 59th birthday PRL start and 18-month lump grant cap', () => {
  const r = calculatePrlAndRetirement({
    dobIso: '1970-06-15',
    retirementAgeYears: 59,
    accumulatedFullPayLeaveDays: 600,
    lastBasicPay: 40000,
  });
  assert.equal(r.valid, true);
  assert.equal(r.lastWorkingDayIso, '2029-06-14');
  assert.equal(r.prlStartIso, '2029-06-15');
  assert.equal(r.finalRetirementIso, '2030-06-14');
  assert.equal(r.encashmentMonthsGranted, 18);
  assert.equal(r.estimatedLumpGrant, 720000);
});

test('GPF, Sanchaypatra, and DPS calculators compute profits and source taxes accurately', () => {
  const gpf = calculateGpfBalance({
    openingBalance: 500000,
    monthlySubscription: 5000,
    years: 3,
    rateMode: 'bd-tiered-13-12-11',
  });
  assert.equal(gpf.rows.length, 3);
  assert.ok(gpf.finalClosingBalance > 500000 + 5000 * 36);

  const pensionerLow = calculateSanchaypatraProfit({
    scheme: 'pensioner',
    investmentAmount: 500000,
  });
  assert.equal(pensionerLow.aitPercent, 0);

  const paribarHigh = calculateSanchaypatraProfit({
    scheme: 'paribar',
    investmentAmount: 1000000,
  });
  assert.equal(paribarHigh.aitPercent, 10);
  assert.ok(paribarHigh.netPerPayout < paribarHigh.grossPerPayout);

  const dps = calculateDpsMaturity({
    monthlyDeposit: 5000,
    tenureYears: 5,
    annualRatePercent: 9,
    tdsPercent: 10,
    estimatedExciseDuty: 150,
  });
  assert.equal(dps.totalDeposited, 300000);
  assert.ok(dps.netMaturityPayable > 300000);
});

test('BD Personal Income Tax applies 1/3rd exemption (max 4.5L), progressive slabs, rebate, and minimum tax floor', () => {
  const res = calculateBdIncomeTax({
    category: 'general',
    area: 'dhaka-ctg-city',
    grossAnnualIncome: 1200000,
    isSalariedIncome: true,
    allowableInvestment: 200000,
    taxPaidAtSource: 10000,
  });
  assert.equal(res.exemptedAmount, 400000);
  assert.equal(res.totalTaxableIncome, 800000);
  // Slabs: 3.5L @0% = 0, 1L @5% = 5000, 3.5L @10% = 35000 => gross tax 40000
  assert.equal(res.grossTaxBeforeRebate, 40000);
  // Rebate: min(3% of 800k = 24000, 15% of 200k = 30000, 1M) = 24000
  assert.equal(res.investmentRebate, 24000);
  assert.equal(res.netTaxLiability, 16000);
  assert.equal(res.balancePayableOrRefund, 6000);

  // Just above threshold triggers Dhaka minimum tax ৳5,000
  const minFloor = calculateBdIncomeTax({
    category: 'general',
    area: 'dhaka-ctg-city',
    grossAnnualIncome: 360000,
    isSalariedIncome: false,
    allowableInvestment: 100000,
    taxPaidAtSource: 0,
  });
  assert.equal(minFloor.netTaxLiability, 5000);
});

test('Postal rate, Insurance estimate, and iBAS TA/DA compute consistent results', () => {
  const post = calculateBangladeshPostRate({
    service: 'parcel',
    weightGrams: 1200,
    withAcknowledgmentDue: true,
  });
  // first 500g = 30, extra 2 slabs (700g) = 30 => base 60 + reg 15 + AD 10 = 85
  assert.equal(post.totalEstimatedCharge, 85);

  const ins = calculateInsurancePremiumEstimate({
    planType: 'endowment',
    ageYears: 30,
    sumAssured: 500000,
    termYears: 15,
    paymentFrequency: 'yearly',
  });
  assert.ok(ins.annualPremium > 30000);

  const tada = calculateIbasTaDa({
    payGrade: 9,
    oneWayDistanceKm: 150,
    roundTrip: true,
    mileageRatePerKm: 10,
    stayDays: 3,
    dailyAllowanceRate: 800,
    expensiveCityBonus33Percent: true,
    actualTicketFare: 1200,
  });
  assert.equal(tada.totalDistanceKm, 300);
  assert.equal(tada.mileageAllowance, 3000);
  assert.ok(tada.grandTotalClaim > 7000);
});
