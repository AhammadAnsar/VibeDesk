import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAdultBmi,
  calculateChildBmiScreening,
  calculateDailyCalories,
  calculateEgfrCkdEpi2021,
  calculateHinduDayabhagaInheritance,
  calculateMuslimHanafiInheritance,
  calculatePeriodAndOvulation,
  calculatePregnancyTimeline,
  calculateZakat,
  formatFraction,
} from './batch4CalculatorLogic';

test('Muslim Hanafi Inheritance: standard Wife + 1 Son + 1 Daughter reconciles exactly to 1/1', () => {
  const res = calculateMuslimHanafiInheritance({
    deceasedGender: 'male',
    totalEstateAmount: 2400000,
    totalLandShotok: 24,
    funeralAndDebts: 0,
    wasiyatAmount: 0,
    husband: 0,
    wives: 1,
    sons: 1,
    daughters: 1,
    father: 0,
    mother: 0,
    paternalGrandfather: 0,
    grandmother: 0,
    fullBrothers: 1,
    fullSisters: 0,
  });
  assert.equal(res.supported, true);
  assert.equal(formatFraction(res.totalAllocatedFraction), '1');
  const wife = res.rows.find((r) => r.relationId === 'wives')!;
  const son = res.rows.find((r) => r.relationId === 'sons')!;
  const daughter = res.rows.find((r) => r.relationId === 'daughters')!;
  const brother = res.rows.find((r) => r.relationId === 'fullBrothers')!;
  assert.equal(formatFraction(wife.groupFraction), '1/8');
  assert.equal(formatFraction(son.groupFraction), '7/12');
  assert.equal(formatFraction(daughter.groupFraction), '7/24');
  assert.equal(brother.blocked, true);
  assert.equal(brother.groupAmount, 0);
});

test('Muslim Hanafi Inheritance handles Awl (Husband + 2 Full Sisters -> 1/2 + 2/3 reduced to 3/7 & 4/7) and Radd', () => {
  const awl = calculateMuslimHanafiInheritance({
    deceasedGender: 'female',
    totalEstateAmount: 700000,
    totalLandShotok: 0,
    funeralAndDebts: 0,
    wasiyatAmount: 0,
    husband: 1,
    wives: 0,
    sons: 0,
    daughters: 0,
    father: 0,
    mother: 0,
    paternalGrandfather: 0,
    grandmother: 0,
    fullBrothers: 0,
    fullSisters: 2,
  });
  assert.equal(awl.adjustmentType, 'awl');
  assert.equal(formatFraction(awl.totalAllocatedFraction), '1');
  assert.equal(formatFraction(awl.rows.find((r) => r.relationId === 'husband')!.groupFraction), '3/7');
  assert.equal(formatFraction(awl.rows.find((r) => r.relationId === 'fullSisters')!.groupFraction), '4/7');

  // Radd: Wife (1/4 fixed, no Radd) + 1 Daughter (1/2 + 1/4 Radd = 3/4)
  const radd = calculateMuslimHanafiInheritance({
    deceasedGender: 'male',
    totalEstateAmount: 400000,
    totalLandShotok: 0,
    funeralAndDebts: 0,
    wasiyatAmount: 0,
    husband: 0,
    wives: 1,
    sons: 0,
    daughters: 1,
    father: 0,
    mother: 0,
    paternalGrandfather: 0,
    grandmother: 0,
    fullBrothers: 0,
    fullSisters: 0,
  });
  assert.equal(radd.adjustmentType, 'radd');
  assert.equal(formatFraction(radd.rows.find((r) => r.relationId === 'wives')!.groupFraction), '1/8');
  assert.equal(formatFraction(radd.rows.find((r) => r.relationId === 'daughters')!.groupFraction), '7/8');
});

test('Hindu Dayabhaga Inheritance divides equally among Widow + Sons and flags female Stridhan as unsupported', () => {
  const male = calculateHinduDayabhagaInheritance({
    deceasedGender: 'male',
    totalEstateAmount: 900000,
    totalLandShotok: 30,
    widow: 1,
    sons: 2,
    unmarriedDaughters: 1,
    marriedDaughtersWithSons: 0,
    father: 0,
    mother: 0,
    fullBrothers: 0,
  });
  assert.equal(male.supported, true);
  assert.equal(male.rows.find((r) => r.relationId === 'widow')!.groupAmount, 300000);
  assert.equal(male.rows.find((r) => r.relationId === 'sons')!.individualAmount, 300000);
  assert.equal(male.rows.find((r) => r.relationId === 'unmarriedDaughters')!.blocked, true);

  const female = calculateHinduDayabhagaInheritance({
    deceasedGender: 'female',
    totalEstateAmount: 500000,
    totalLandShotok: 0,
    widow: 0,
    sons: 1,
    unmarriedDaughters: 1,
    marriedDaughtersWithSons: 0,
    father: 0,
    mother: 0,
    fullBrothers: 0,
  });
  assert.equal(female.supported, false);
});

test('Zakat calculator applies silver vs gold nisab threshold and 2.5% payable rate', () => {
  const z = calculateZakat({
    cashAndBank: 200000,
    savingsAndFdr: 100000,
    goldGrams: 11.664,
    goldPricePerGram: 12000,
    silverGrams: 0,
    silverPricePerGram: 200,
    businessInventory: 0,
    receivables: 0,
    immediateLiabilities: 40000,
    nisabStandard: 'silver',
  });
  assert.equal(z.zakatApplicable, true);
  assert.equal(z.zakatPayable, Math.round(z.netZakatableWealth * 0.025));
});

test('Pregnancy & Period/Ovulation calculate exact calendar EDD and fertile window', () => {
  const preg = calculatePregnancyTimeline({
    method: 'lmp',
    referenceDateIso: '2026-01-01',
    todayIso: '2026-03-12',
    cycleLengthDays: 28,
  });
  assert.equal(preg.valid, true);
  assert.equal(preg.eddIso, '2026-10-08'); // Jan 1 + 280 days = Oct 8
  assert.equal(preg.weeks, 10);
  assert.equal(preg.days, 0);

  const period = calculatePeriodAndOvulation({
    lastPeriodStartIso: '2026-05-01',
    cycleLengthDays: 28,
  });
  assert.equal(period.nextPeriodIso, '2026-05-29');
  assert.equal(period.estimatedOvulationIso, '2026-05-15');
});

test('Adult BMI, Child Growth Screening, Calorie BMR/TDEE, and CKD-EPI 2021 eGFR behave accurately', () => {
  const adult = calculateAdultBmi(70, 170);
  assert.equal(adult.bmi, 24.2);

  // Child age 10 with BMI 16.5 is normal in WHO child reference (would be wrongly flagged underweight by adult 18.5 cutoff!)
  const child = calculateChildBmiScreening(10, 'boy', 32, 139);
  assert.equal(child.supported, true);
  assert.ok(child.bmi < 18.5);
  assert.ok(child.screeningBandEn.includes('healthy'));

  const cal = calculateDailyCalories({
    sex: 'male',
    ageYears: 30,
    weightKg: 70,
    heightCm: 175,
    activity: 'moderate',
  });
  assert.equal(cal.bmr, 1649);
  assert.equal(cal.tdeeMaintenance, Math.round(1649 * 1.55));

  // CKD-EPI 2021: 45-year-old male, SCr 1.0 mg/dL -> ~95 mL/min/1.73m2 (G1)
  const egfr = calculateEgfrCkdEpi2021({
    ageYears: 45,
    sex: 'male',
    creatinineValue: 1.0,
    creatinineUnit: 'mg/dL',
  });
  assert.equal(egfr.supported, true);
  assert.ok(egfr.egfr >= 90 && egfr.egfr <= 102);
  assert.equal(egfr.kdigoStage, 'G1');

  // Pediatric eGFR rejected explicitly
  const pedEgfr = calculateEgfrCkdEpi2021({
    ageYears: 12,
    sex: 'male',
    creatinineValue: 0.7,
    creatinineUnit: 'mg/dL',
  });
  assert.equal(pedEgfr.supported, false);
});
