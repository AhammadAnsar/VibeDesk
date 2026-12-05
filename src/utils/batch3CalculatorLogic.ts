/**
 * Pure calculation engines for Batch 3: Bangladesh Public-Service & Financial Tools.
 * Every statutory/tariff rate is parameterized and transparent so users can verify or override
 * rates whenever a new Finance Act, SRO, or gazette circular takes effect.
 */

// ============================================================================
// 1. DEED REGISTRATION FEE & STAMP DUTY (REFERENCE SCREEN 2)
// ============================================================================

export type DeedType =
  | 'sale'
  | 'heba-family'
  | 'heba-other'
  | 'partition'
  | 'mortgage';

export type DeedLocality =
  | 'city-corp'
  | 'pourashava'
  | 'union-rural'
  | 'unsupported-special';

export interface DeedFeeInput {
  deedType: DeedType;
  locality: DeedLocality;
  deedValue: number;
  registrationPercent?: number;
  stampDutyPercent?: number;
  localGovtTaxPercent?: number;
  gainTaxPercent?: number;
  includeMiscStatutoryFees?: boolean;
}

export interface DeedFeeLedgerLine {
  id: string;
  labelBn: string;
  labelEn: string;
  basisBn: string;
  basisEn: string;
  amount: number;
}

export interface DeedFeeResult {
  supported: boolean;
  unsupportedMessageBn?: string;
  unsupportedMessageEn?: string;
  deedValue: number;
  lines: DeedFeeLedgerLine[];
  totalPayable: number;
  effectivePercentOfValue: number;
}

export function getDefaultDeedRates(
  deedType: DeedType,
  locality: DeedLocality
): {
  registrationPercent: number;
  stampDutyPercent: number;
  localGovtTaxPercent: number;
  gainTaxPercent: number;
} {
  if (deedType === 'heba-family') {
    return {
      registrationPercent: 0,
      stampDutyPercent: 0,
      localGovtTaxPercent: 0,
      gainTaxPercent: 0,
    };
  }

  if (deedType === 'partition') {
    return {
      registrationPercent: 0,
      stampDutyPercent: 0,
      localGovtTaxPercent: 0,
      gainTaxPercent: 0,
    };
  }

  if (deedType === 'mortgage') {
    return {
      registrationPercent: 1,
      stampDutyPercent: 0,
      localGovtTaxPercent: 0,
      gainTaxPercent: 0,
    };
  }

  // Sale (Saf-Kabala) & Non-family Gift (Danpatra)
  const localGovtTaxPercent = locality === 'union-rural' ? 3 : 2;
  const gainTaxPercent =
    deedType === 'heba-other'
      ? 0
      : locality === 'city-corp'
      ? 4
      : locality === 'pourashava'
      ? 3
      : 2;

  return {
    registrationPercent: 1,
    stampDutyPercent: 1.5,
    localGovtTaxPercent,
    gainTaxPercent,
  };
}

export function calculateDeedRegistrationFee(input: DeedFeeInput): DeedFeeResult {
  if (input.locality === 'unsupported-special') {
    return {
      supported: false,
      unsupportedMessageBn:
        'বিশেষ অর্থনৈতিক অঞ্চল, ক্যান্টনমেন্ট বোর্ডের বিশেষ মৌজা বা রাজউক/সিডিএ/কেডিএ-র মৌজাভিত্তিক নির্দিষ্ট কাঠা/শতক উৎসে কর এই সাধারণ হার থেকে আলাদা হতে পারে। অনুগ্রহ করে সংশ্লিষ্ট সাব-রেজিস্ট্রি অফিস বা নিবন্ধন অধিদপ্তরের তালিকা যাচাই করুন।',
      unsupportedMessageEn:
        'Special economic zones, specific cantonment mouzas, or fixed per-katha/decimal gain-tax schedules under RAJUK/CDA/KDA differ from standard percentage slabs. Verify directly with your Sub-Registry Office.',
      deedValue: Math.max(0, input.deedValue),
      lines: [],
      totalPayable: 0,
      effectivePercentOfValue: 0,
    };
  }

  const value = Math.max(0, input.deedValue);
  const defaults = getDefaultDeedRates(input.deedType, input.locality);
  const regPct = input.registrationPercent ?? defaults.registrationPercent;
  const stampPct = input.stampDutyPercent ?? defaults.stampDutyPercent;
  const localPct = input.localGovtTaxPercent ?? defaults.localGovtTaxPercent;
  const gainPct = input.gainTaxPercent ?? defaults.gainTaxPercent;

  const lines: DeedFeeLedgerLine[] = [];

  if (input.deedType === 'heba-family') {
    lines.push(
      {
        id: 'reg-fee',
        labelBn: 'রেজিস্ট্রেশন ফি (পরিবারের মধ্যে হেবা)',
        labelEn: 'Registration Fee (Family Heba)',
        basisBn: 'নির্ধারিত স্থির ফি',
        basisEn: 'Statutory fixed fee',
        amount: 100,
      },
      {
        id: 'stamp-duty',
        labelBn: 'স্ট্যাম্প শুল্ক (হেবা ঘোষণা)',
        labelEn: 'Stamp Duty (Heba Declaration)',
        basisBn: 'নির্ধারিত স্ট্যাম্প',
        basisEn: 'Fixed declaration stamp',
        amount: 200,
      }
    );
  } else if (input.deedType === 'partition') {
    let regFee = 500;
    if (value > 5000000) regFee = 2000;
    else if (value > 3000000) regFee = 1500;
    else if (value > 1000000) regFee = 1200;
    else if (value > 300000) regFee = 700;

    lines.push(
      {
        id: 'reg-fee',
        labelBn: 'বণ্টননামা রেজিস্ট্রেশন ফি',
        labelEn: 'Partition Deed Registration Fee',
        basisBn: 'মূল্যস্ল্যাব ভিত্তিক (৳৫০০–৳২,০০০)',
        basisEn: 'Value-slab fixed fee (BDT 500–2,000)',
        amount: regFee,
      },
      {
        id: 'stamp-duty',
        labelBn: 'বণ্টননামা স্ট্যাম্প শুল্ক',
        labelEn: 'Partition Stamp Duty',
        basisBn: 'নির্ধারিত স্ট্যাম্প (৳১০০)',
        basisEn: 'Fixed stamp duty',
        amount: 100,
      }
    );
  } else if (input.deedType === 'mortgage') {
    const regFee = Math.min(40000, Math.max(200, Math.round((value * regPct) / 100)));
    const stampFee = value <= 2000000 ? 2000 : value <= 10000000 ? 5000 : 10000;
    lines.push(
      {
        id: 'reg-fee',
        labelBn: 'বন্ধক দলিল রেজিস্ট্রেশন ফি',
        labelEn: 'Mortgage Registration Fee',
        basisBn: `${regPct}% (সর্বনিম্ন ৳২০০, সর্বোচ্চ ৳৪০,০০০)`,
        basisEn: `${regPct}% (min BDT 200, cap BDT 40,000)`,
        amount: regFee,
      },
      {
        id: 'stamp-duty',
        labelBn: 'বন্ধক স্ট্যাম্প শুল্ক',
        labelEn: 'Mortgage Stamp Duty',
        basisBn: 'ঋণের অঙ্কভিত্তিক স্ল্যাব',
        basisEn: 'Loan-amount slab',
        amount: stampFee,
      }
    );
  } else {
    // Sale or Non-Family Gift
    const regFee = Math.round((value * regPct) / 100);
    const stampFee = Math.round((value * stampPct) / 100);
    const localTax = Math.round((value * localPct) / 100);
    const gainTax = Math.round((value * gainPct) / 100);

    lines.push(
      {
        id: 'reg-fee',
        labelBn: 'রেজিস্ট্রেশন ফি',
        labelEn: 'Registration Fee',
        basisBn: `দলিল মূল্যের ${regPct}%`,
        basisEn: `${regPct}% of deed value`,
        amount: regFee,
      },
      {
        id: 'stamp-duty',
        labelBn: 'স্ট্যাম্প শুল্ক',
        labelEn: 'Stamp Duty',
        basisBn: `দলিল মূল্যের ${stampPct}%`,
        basisEn: `${stampPct}% of deed value`,
        amount: stampFee,
      },
      {
        id: 'local-tax',
        labelBn: 'স্থানীয় সরকার কর',
        labelEn: 'Local Government Tax',
        basisBn: `${localPct}% (${
          input.locality === 'union-rural' ? 'ইউনিয়ন/গ্রামীণ' : 'সিটি/পৌরসভা'
        })`,
        basisEn: `${localPct}% (${input.locality === 'union-rural' ? 'Rural/Union' : 'City/Municipality'})`,
        amount: localTax,
      }
    );

    if (gainPct > 0) {
      lines.push({
        id: 'gain-tax',
        labelBn: 'উৎস কর / গেইন ট্যাক্স (সম্পাদনাযোগ্য)',
        labelEn: 'Source / Gain Tax (Editable)',
        basisBn: `দলিল মূল্যের ${gainPct}% (মৌজাভেদে ভিন্ন হতে পারে)`,
        basisEn: `${gainPct}% of deed value (varies by mouza)`,
        amount: gainTax,
      });
    }
  }

  if (input.includeMiscStatutoryFees !== false && value > 0) {
    lines.push({
      id: 'misc-fees',
      labelBn: 'ই-ফি, এন-ফি, হলফনামা ও কোর্ট ফি (আনুমানিক)',
      labelEn: 'E-Fee, N-Fee, Affidavit & Court Fee (Est.)',
      basisBn: 'ই-ফি ৳১০০ + হলফনামা ৳৩০০ + এন-ফি/নকলনবিশ ~৳৫০০',
      basisEn: 'E-fee 100 + Affidavit 300 + N-fee ~500',
      amount: 900,
    });
  }

  const totalPayable = lines.reduce((sum, l) => sum + l.amount, 0);
  const effectivePercentOfValue =
    value > 0 ? Math.round(((totalPayable / value) * 100) * 100) / 100 : 0;

  return {
    supported: true,
    deedValue: value,
    lines,
    totalPayable,
    effectivePercentOfValue,
  };
}

// ============================================================================
// 2. LAND DEVELOPMENT TAX (খাজনা / ভূমি উন্নয়ন কর)
// ============================================================================

export type LandTaxCategory =
  | 'agriculture'
  | 'residential'
  | 'commercial'
  | 'industrial';

export type LandTaxZone =
  | 'dhaka-ctg-ngj-gazipur'
  | 'other-city-corp'
  | 'district-pourashava'
  | 'upazila-rural';

export interface LandTaxInput {
  category: LandTaxCategory;
  zone: LandTaxZone;
  areaShotok: number;
  arrearYears: number;
  customRatePerShotok?: number;
}

export interface LandTaxResult {
  areaShotok: number;
  areaBigha: number;
  exemptUnder25Bigha: boolean;
  ratePerShotok: number;
  annualTax: number;
  arrearPrincipal: number;
  estimatedArrearInterest: number;
  totalEstimatedDue: number;
}

export function getDefaultLandTaxRate(
  category: LandTaxCategory,
  zone: LandTaxZone,
  areaShotok: number
): number {
  if (category === 'agriculture') {
    if (areaShotok <= 825) return 0; // Up to 25 Bigha (825 shotok) exempt under BD law
    if (areaShotok <= 1000) return 2; // 25 bigha to 10 acre
    return 4; // Above 10 acre
  }

  const matrix: Record<Exclude<LandTaxCategory, 'agriculture'>, Record<LandTaxZone, number>> = {
    residential: {
      'dhaka-ctg-ngj-gazipur': 60,
      'other-city-corp': 40,
      'district-pourashava': 20,
      'upazila-rural': 10,
    },
    commercial: {
      'dhaka-ctg-ngj-gazipur': 300,
      'other-city-corp': 200,
      'district-pourashava': 100,
      'upazila-rural': 40,
    },
    industrial: {
      'dhaka-ctg-ngj-gazipur': 150,
      'other-city-corp': 125,
      'district-pourashava': 75,
      'upazila-rural': 40,
    },
  };

  return matrix[category][zone];
}

export function calculateLandDevelopmentTax(input: LandTaxInput): LandTaxResult {
  const areaShotok = Math.max(0, input.areaShotok);
  const areaBigha = Math.round((areaShotok / 33) * 1000) / 1000;
  const arrearYears = Math.max(0, Math.floor(input.arrearYears));

  const exemptUnder25Bigha = input.category === 'agriculture' && areaShotok <= 825 && input.customRatePerShotok === undefined;
  const defaultRate = getDefaultLandTaxRate(input.category, input.zone, areaShotok);
  const ratePerShotok =
    input.customRatePerShotok !== undefined && input.customRatePerShotok >= 0
      ? input.customRatePerShotok
      : defaultRate;

  const annualTax = exemptUnder25Bigha ? 0 : Math.round(areaShotok * ratePerShotok);
  const arrearPrincipal = annualTax * arrearYears;
  // Simple statutory 6.25% annual interest on unpaid years: sum(1..n) * 6.25%
  const avgInterestFactor = arrearYears > 0 ? ((arrearYears + 1) / 2) * 0.0625 : 0;
  const estimatedArrearInterest = Math.round(arrearPrincipal * avgInterestFactor);

  // Current year + arrears + interest (note: exempt agriculture pays ৳10 Dakhila fee per holding)
  const totalEstimatedDue = exemptUnder25Bigha
    ? areaShotok > 0
      ? 10
      : 0
    : annualTax + arrearPrincipal + estimatedArrearInterest;

  return {
    areaShotok,
    areaBigha,
    exemptUnder25Bigha,
    ratePerShotok,
    annualTax,
    arrearPrincipal,
    estimatedArrearInterest,
    totalEstimatedDue,
  };
}

// ============================================================================
// 3. BRTA VEHICLE REGISTRATION & TAX TOKEN RENEWAL
// ============================================================================

export type BrtaVehicleMode = 'motorcycle-reg' | 'car-tax-token' | 'late-renewal';

export interface BrtaMotorcycleRegInput {
  engineCc: 'upto-100' | '101-165' | 'above-165';
  taxTokenTerm: '2-year' | '10-year';
}

export interface BrtaFeeBreakdownLine {
  id: string;
  labelBn: string;
  labelEn: string;
  amount: number;
}

export interface BrtaVehicleFeeResult {
  lines: BrtaFeeBreakdownLine[];
  subtotalBeforeVat: number;
  vat15Percent: number;
  aitAmount: number;
  grandTotal: number;
}

export function calculateBrtaMotorcycleRegistration(
  input: BrtaMotorcycleRegInput
): BrtaVehicleFeeResult {
  const regFee = input.engineCc === 'upto-100' ? 2000 : input.engineCc === '101-165' ? 3000 : 4000;
  const taxToken =
    input.taxTokenTerm === '10-year'
      ? input.engineCc === 'upto-100'
        ? 5000
        : 10000
      : input.engineCc === 'upto-100'
      ? 1000
      : 2000;
  const digitalCert = 555;
  const numberPlate = 2260;
  const inspection = 450;

  const lines: BrtaFeeBreakdownLine[] = [
    { id: 'reg', labelBn: 'রেজিস্ট্রেশন ফি', labelEn: 'Registration Fee', amount: regFee },
    {
      id: 'tax-token',
      labelBn: input.taxTokenTerm === '10-year' ? 'ট্যাক্স টোকেন (১০ বছর)' : 'ট্যাক্স টোকেন (২ বছর)',
      labelEn: input.taxTokenTerm === '10-year' ? 'Tax Token (10 Years)' : 'Tax Token (2 Years)',
      amount: taxToken,
    },
    { id: 'drc', labelBn: 'ডিজিটাল রেজিস্ট্রেশন সার্টিফিকেট (DRC)', labelEn: 'Digital Registration Certificate', amount: digitalCert },
    { id: 'plate', labelBn: 'রেট্রো-রিফ্লেক্টিভ নম্বর প্লেট', labelEn: 'Retro-Reflective Number Plate', amount: numberPlate },
    { id: 'insp', labelBn: 'যানবাহন পরিদর্শন ফি', labelEn: 'Inspection Fee', amount: inspection },
  ];

  const subtotalBeforeVat = lines.reduce((s, l) => s + l.amount, 0);
  const vat15Percent = Math.round(subtotalBeforeVat * 0.15);

  return {
    lines,
    subtotalBeforeVat,
    vat15Percent,
    aitAmount: 0,
    grandTotal: subtotalBeforeVat + vat15Percent,
  };
}

export type CarCcSlab = 'upto-1500' | '1501-2000' | '2001-2500' | '2501-3000' | 'above-3000';

export interface BrtaCarRenewalInput {
  ccSlab: CarCcSlab;
  includeFitness: boolean;
  lateMonths: number;
  hasSecondCarSurcharge?: boolean;
}

export function calculateBrtaCarRenewal(input: BrtaCarRenewalInput): BrtaVehicleFeeResult {
  // Reference BD Private Car annual Tax Token + AIT slabs (Finance Act)
  const taxTokenMap: Record<CarCcSlab, number> = {
    'upto-1500': 2500,
    '1501-2000': 5000,
    '2001-2500': 7500,
    '2501-3000': 10000,
    'above-3000': 15000,
  };
  const aitMap: Record<CarCcSlab, number> = {
    'upto-1500': 25000,
    '1501-2000': 50000,
    '2001-2500': 75000,
    '2501-3000': 125000,
    'above-3000': 200000,
  };

  const baseTaxToken = taxTokenMap[input.ccSlab];
  const fitnessFee = input.includeFitness ? 1500 : 0;
  const labelFee = 500;
  // Late fine on tax token: 10% within 3 months, 20% 3-6 months, 30% beyond 6 months
  const lateMonths = Math.max(0, Math.floor(input.lateMonths));
  const lateRate = lateMonths === 0 ? 0 : lateMonths <= 3 ? 0.1 : lateMonths <= 6 ? 0.2 : 0.3;
  const latePenalty = Math.round(baseTaxToken * lateRate);

  const lines: BrtaFeeBreakdownLine[] = [
    { id: 'tax-token', labelBn: 'বার্ষিক ট্যাক্স টোকেন ফি', labelEn: 'Annual Tax Token Fee', amount: baseTaxToken },
  ];
  if (fitnessFee > 0) {
    lines.push({ id: 'fitness', labelBn: 'ফিটনেস নবায়ন ফি', labelEn: 'Fitness Renewal Fee', amount: fitnessFee });
  }
  lines.push({ id: 'label', labelBn: 'সিলিন্ডার/বিআরটিএ সার্ভিস ও লেবেল', labelEn: 'BRTA Service / Label Fee', amount: labelFee });
  if (latePenalty > 0) {
    lines.push({
      id: 'late',
      labelBn: `বিলম্ব জরিমানা (${Math.round(lateRate * 100)}%)`,
      labelEn: `Late Renewal Fine (${Math.round(lateRate * 100)}%)`,
      amount: latePenalty,
    });
  }

  const subtotalBeforeVat = lines.reduce((s, l) => s + l.amount, 0);
  const vat15Percent = Math.round(subtotalBeforeVat * 0.15);
  const baseAit = aitMap[input.ccSlab];
  const aitAmount = input.hasSecondCarSurcharge ? Math.round(baseAit * 1.5) : baseAit;

  return {
    lines,
    subtotalBeforeVat,
    vat15Percent,
    aitAmount,
    grandTotal: subtotalBeforeVat + vat15Percent + aitAmount,
  };
}

// ============================================================================
// 4. GOVT PENSION & GRATUITY CALCULATOR (BD PENSION RULES)
// ============================================================================

const BD_PENSION_RATE_TABLE: Record<number, number> = {
  5: 21,
  6: 24,
  7: 27,
  8: 30,
  9: 33,
  10: 36,
  11: 39,
  12: 43,
  13: 47,
  14: 51,
  15: 54,
  16: 57,
  17: 63,
  18: 65,
  19: 69,
  20: 72,
  21: 75,
  22: 79,
  23: 82,
  24: 87,
  25: 90,
};

export interface PensionInput {
  lastBasicPay: number;
  qualifyingYears: number;
  surrenderPercent: number; // default 50% mandatory in BD
  medicalAllowance: number; // 1500 (<65) or 2500 (>=65) or custom
}

export interface PensionResult {
  eligible: boolean;
  pensionRatePercent: number;
  gratuityMultiplier: number;
  grossPension: number;
  surrenderedPension: number;
  lumpSumGratuity: number;
  netMonthlyPensionBeforeMedical: number;
  totalMonthlyPensionWithMedical: number;
  annualFestivalBonusTotal: number;
  annualBaishakhiBonus: number;
}

export function calculateGovtPensionGratuity(input: PensionInput): PensionResult {
  const basic = Math.max(0, input.lastBasicPay);
  const years = Math.max(0, Math.floor(input.qualifyingYears));
  if (years < 5 || basic <= 0) {
    return {
      eligible: false,
      pensionRatePercent: 0,
      gratuityMultiplier: 0,
      grossPension: 0,
      surrenderedPension: 0,
      lumpSumGratuity: 0,
      netMonthlyPensionBeforeMedical: 0,
      totalMonthlyPensionWithMedical: 0,
      annualFestivalBonusTotal: 0,
      annualBaishakhiBonus: 0,
    };
  }

  const cappedYears = Math.min(25, years);
  const pensionRatePercent = BD_PENSION_RATE_TABLE[cappedYears] ?? 90;
  const gratuityMultiplier = years < 10 ? 265 : years < 15 ? 260 : years < 20 ? 245 : 230;
  const surrenderPct = Math.min(100, Math.max(0, input.surrenderPercent));

  const grossPension = Math.round((basic * pensionRatePercent) / 100);
  const surrenderedPension = Math.round((grossPension * surrenderPct) / 100);
  const lumpSumGratuity = surrenderedPension * gratuityMultiplier;
  const netMonthlyPensionBeforeMedical = grossPension - surrenderedPension;
  const medical = Math.max(0, input.medicalAllowance);
  const totalMonthlyPensionWithMedical = netMonthlyPensionBeforeMedical + medical;
  const annualFestivalBonusTotal = netMonthlyPensionBeforeMedical * 2;
  const annualBaishakhiBonus = Math.round(netMonthlyPensionBeforeMedical * 0.2);

  return {
    eligible: true,
    pensionRatePercent,
    gratuityMultiplier,
    grossPension,
    surrenderedPension,
    lumpSumGratuity,
    netMonthlyPensionBeforeMedical,
    totalMonthlyPensionWithMedical,
    annualFestivalBonusTotal,
    annualBaishakhiBonus,
  };
}

// ============================================================================
// 5. EARNED LEAVE, PRL & RETIREMENT DATE CALCULATOR
// ============================================================================

export interface PrlRetirementInput {
  dobIso: string; // YYYY-MM-DD
  retirementAgeYears: number; // 59 general, 60 FF, 65 university/judiciary
  accumulatedFullPayLeaveDays: number;
  lastBasicPay: number;
}

export interface PrlRetirementResult {
  valid: boolean;
  lastWorkingDayIso: string;
  prlStartIso: string;
  finalRetirementIso: string;
  prlMonthsGranted: number;
  encashmentMonthsGranted: number;
  estimatedLumpGrant: number;
}

function parseIsoParts(iso: string): { y: number; m: number; d: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return { y, m: mo, d };
}

function formatUtcIso(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculatePrlAndRetirement(input: PrlRetirementInput): PrlRetirementResult {
  const parsed = parseIsoParts(input.dobIso);
  if (!parsed) {
    return {
      valid: false,
      lastWorkingDayIso: '',
      prlStartIso: '',
      finalRetirementIso: '',
      prlMonthsGranted: 0,
      encashmentMonthsGranted: 0,
      estimatedLumpGrant: 0,
    };
  }

  const ageYears = Math.max(50, Math.min(75, Math.floor(input.retirementAgeYears)));
  // Handle Feb 29 DOB gracefully on non-leap target year -> Feb 28
  const targetYear = parsed.y + ageYears;
  const isLeap = (targetYear % 4 === 0 && targetYear % 100 !== 0) || targetYear % 400 === 0;
  const targetDay = parsed.m === 2 && parsed.d === 29 && !isLeap ? 28 : parsed.d;

  // Under Public Servants Retirement Act: last working day is day before Nth birthday; PRL starts on Nth birthday
  const birthdayUtc = new Date(Date.UTC(targetYear, parsed.m - 1, targetDay));
  const lastWorkingUtc = new Date(birthdayUtc.getTime() - 86400000);

  const leaveDays = Math.max(0, input.accumulatedFullPayLeaveDays);
  // Up to 12 months PRL (365 days) if enough leave accumulated, plus up to 18 months (540 days) lump grant encashment
  const prlMonthsGranted = Math.min(12, Math.floor(leaveDays / 30));
  const encashmentMonthsGranted = Math.min(18, Math.floor(leaveDays / 30));

  const finalRetirementUtc = new Date(
    Date.UTC(
      birthdayUtc.getUTCFullYear() + (prlMonthsGranted >= 12 ? 1 : 0),
      birthdayUtc.getUTCMonth() + (prlMonthsGranted < 12 ? prlMonthsGranted : 0),
      birthdayUtc.getUTCDate() - 1
    )
  );

  const estimatedLumpGrant = Math.round(Math.max(0, input.lastBasicPay) * encashmentMonthsGranted);

  return {
    valid: true,
    lastWorkingDayIso: formatUtcIso(lastWorkingUtc),
    prlStartIso: formatUtcIso(birthdayUtc),
    finalRetirementIso: formatUtcIso(finalRetirementUtc),
    prlMonthsGranted,
    encashmentMonthsGranted,
    estimatedLumpGrant,
  };
}

// ============================================================================
// 6. GPF (GENERAL PROVIDENT FUND) CALCULATOR
// ============================================================================

export interface GpfInput {
  openingBalance: number;
  monthlySubscription: number;
  years: number;
  rateMode: 'bd-tiered-13-12-11' | 'custom';
  customAnnualRatePercent?: number;
}

export interface GpfYearRow {
  year: number;
  openingBalance: number;
  annualSubscription: number;
  appliedRatePercent: number;
  annualProfit: number;
  closingBalance: number;
}

export interface GpfResult {
  rows: GpfYearRow[];
  totalContributed: number;
  totalProfitEarned: number;
  finalClosingBalance: number;
}

function getTieredGpfAnnualProfit(balanceForRate: number, weightedBase: number): {
  profit: number;
  effectiveRate: number;
} {
  // Finance Division tiered GPF profit slabs: <=15L: 13%, 15L-30L: 12%, >30L: 11%
  const slab1 = Math.min(weightedBase, 1500000);
  const slab2 = Math.min(Math.max(0, weightedBase - 1500000), 1500000);
  const slab3 = Math.max(0, weightedBase - 3000000);
  const profit = slab1 * 0.13 + slab2 * 0.12 + slab3 * 0.11;
  const effectiveRate = balanceForRate > 0 ? Math.round(((profit / weightedBase) * 100) * 100) / 100 : 13;
  return { profit, effectiveRate: Number.isFinite(effectiveRate) ? effectiveRate : 13 };
}

export function calculateGpfBalance(input: GpfInput): GpfResult {
  let balance = Math.max(0, input.openingBalance);
  const monthlySub = Math.max(0, input.monthlySubscription);
  const years = Math.max(1, Math.min(40, Math.floor(input.years)));
  const customRate = Math.max(0, input.customAnnualRatePercent ?? 13);

  const rows: GpfYearRow[] = [];
  let totalContributed = balance;
  let totalProfitEarned = 0;

  for (let y = 1; y <= years; y++) {
    const opening = balance;
    const annualSub = monthlySub * 12;
    // Monthly progressive deposit average weight = 6.5/12 of annual subscription
    const weightedBase = opening + monthlySub * 6.5;

    let annualProfit = 0;
    let appliedRatePercent = customRate;

    if (input.rateMode === 'bd-tiered-13-12-11') {
      const tiered = getTieredGpfAnnualProfit(opening + annualSub, weightedBase);
      annualProfit = Math.round(tiered.profit);
      appliedRatePercent = tiered.effectiveRate;
    } else {
      annualProfit = Math.round((weightedBase * customRate) / 100);
    }

    const closing = opening + annualSub + annualProfit;
    rows.push({
      year: y,
      openingBalance: opening,
      annualSubscription: annualSub,
      appliedRatePercent,
      annualProfit,
      closingBalance: closing,
    });

    totalContributed += annualSub;
    totalProfitEarned += annualProfit;
    balance = closing;
  }

  return {
    rows,
    totalContributed,
    totalProfitEarned,
    finalClosingBalance: balance,
  };
}

// ============================================================================
// 7. SANCHAYPATRA PROFIT & SOURCE TAX CALCULATOR
// ============================================================================

export type SanchaypatraScheme =
  | 'paribar'
  | 'pensioner'
  | 'three-monthly'
  | 'five-year-bd';

export interface SanchaypatraInput {
  scheme: SanchaypatraScheme;
  investmentAmount: number;
  customAnnualRatePercent?: number;
  customAitPercent?: number;
}

export interface SanchaypatraResult {
  annualRatePercent: number;
  aitPercent: number;
  payoutFrequency: 'monthly' | 'quarterly' | 'yearly';
  tenureYears: number;
  grossPerPayout: number;
  aitPerPayout: number;
  netPerPayout: number;
  totalGrossOverTenure: number;
  totalAitOverTenure: number;
  totalNetOverTenure: number;
}

export function getSanchaypatraDefaults(
  scheme: SanchaypatraScheme,
  investmentAmount: number
): { annualRatePercent: number; aitPercent: number; payoutFrequency: 'monthly' | 'quarterly' | 'yearly'; tenureYears: number } {
  // Reference NSD tiered rates (<=7.5 lakh vs >7.5 lakh) — editable by user
  const lowerTier = investmentAmount <= 750000;
  const aitPercent =
    scheme === 'pensioner'
      ? investmentAmount <= 500000
        ? 0
        : 10
      : investmentAmount <= 500000
      ? 5
      : 10;

  switch (scheme) {
    case 'paribar':
      return { annualRatePercent: lowerTier ? 12.5 : 12.37, aitPercent, payoutFrequency: 'monthly', tenureYears: 5 };
    case 'pensioner':
      return { annualRatePercent: lowerTier ? 12.55 : 12.37, aitPercent, payoutFrequency: 'monthly', tenureYears: 5 };
    case 'three-monthly':
      return { annualRatePercent: lowerTier ? 12.3 : 12.25, aitPercent, payoutFrequency: 'quarterly', tenureYears: 3 };
    case 'five-year-bd':
      return { annualRatePercent: lowerTier ? 12.4 : 12.37, aitPercent, payoutFrequency: 'yearly', tenureYears: 5 };
  }
}

export function calculateSanchaypatraProfit(input: SanchaypatraInput): SanchaypatraResult {
  const principal = Math.max(0, input.investmentAmount);
  const defaults = getSanchaypatraDefaults(input.scheme, principal);
  const annualRatePercent = input.customAnnualRatePercent ?? defaults.annualRatePercent;
  const aitPercent = input.customAitPercent ?? defaults.aitPercent;

  const payoutsPerYear =
    defaults.payoutFrequency === 'monthly' ? 12 : defaults.payoutFrequency === 'quarterly' ? 4 : 1;

  const annualGross = (principal * annualRatePercent) / 100;
  const grossPerPayout = Math.round(annualGross / payoutsPerYear);
  const aitPerPayout = Math.round((grossPerPayout * aitPercent) / 100);
  const netPerPayout = grossPerPayout - aitPerPayout;

  const totalPayouts = payoutsPerYear * defaults.tenureYears;

  return {
    annualRatePercent,
    aitPercent,
    payoutFrequency: defaults.payoutFrequency,
    tenureYears: defaults.tenureYears,
    grossPerPayout,
    aitPerPayout,
    netPerPayout,
    totalGrossOverTenure: grossPerPayout * totalPayouts,
    totalAitOverTenure: aitPerPayout * totalPayouts,
    totalNetOverTenure: netPerPayout * totalPayouts,
  };
}

// ============================================================================
// 8. BANK DPS MATURITY CALCULATOR
// ============================================================================

export interface DpsInput {
  monthlyDeposit: number;
  tenureYears: number;
  annualRatePercent: number;
  tdsPercent: number; // 10% with TIN, 15% without TIN, 0% exempt
  estimatedExciseDuty: number;
}

export interface DpsResult {
  totalDeposited: number;
  grossMaturityValue: number;
  grossProfit: number;
  tdsDeducted: number;
  exciseDuty: number;
  netMaturityPayable: number;
}

export function calculateDpsMaturity(input: DpsInput): DpsResult {
  const m = Math.max(0, input.monthlyDeposit);
  const years = Math.max(1, Math.min(30, input.tenureYears));
  const months = Math.round(years * 12);
  const r = Math.max(0, input.annualRatePercent) / 100 / 12;

  const totalDeposited = Math.round(m * months);
  let grossBalance = 0;

  if (r === 0) {
    grossBalance = totalDeposited;
  } else {
    // Ordinary recurring deposit compounded monthly (deposit at start of each month)
    grossBalance = m * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
  }

  const grossMaturityValue = Math.round(grossBalance);
  const grossProfit = Math.max(0, grossMaturityValue - totalDeposited);
  const tdsDeducted = Math.round((grossProfit * Math.max(0, input.tdsPercent)) / 100);
  const exciseDuty = Math.max(0, Math.round(input.estimatedExciseDuty));
  const netMaturityPayable = Math.max(0, grossMaturityValue - tdsDeducted - exciseDuty);

  return {
    totalDeposited,
    grossMaturityValue,
    grossProfit,
    tdsDeducted,
    exciseDuty,
    netMaturityPayable,
  };
}

// ============================================================================
// 9. PERSONAL INCOME TAX CALCULATOR (BANGLADESH NBR)
// ============================================================================

export type TaxpayerCategory = 'general' | 'female-senior' | 'disabled-third-gender' | 'freedom-fighter';
export type TaxpayerArea = 'dhaka-ctg-city' | 'other-city' | 'outside-city';

export interface IncomeTaxInput {
  category: TaxpayerCategory;
  area: TaxpayerArea;
  grossAnnualIncome: number;
  isSalariedIncome: boolean; // If true, 1/3rd capped at 4,50,000 exempted per Income Tax Act 2023
  allowableInvestment: number;
  taxPaidAtSource: number;
  customTaxFreeThreshold?: number;
}

export interface TaxSlabLine {
  labelBn: string;
  labelEn: string;
  ratePercent: number;
  taxableAmount: number;
  taxAmount: number;
}

export interface IncomeTaxResult {
  grossAnnualIncome: number;
  exemptedAmount: number;
  totalTaxableIncome: number;
  taxFreeThreshold: number;
  slabs: TaxSlabLine[];
  grossTaxBeforeRebate: number;
  investmentRebate: number;
  minimumTaxFloor: number;
  netTaxLiability: number;
  balancePayableOrRefund: number;
}

export function getTaxFreeThreshold(category: TaxpayerCategory): number {
  switch (category) {
    case 'female-senior':
      return 400000;
    case 'disabled-third-gender':
      return 475000;
    case 'freedom-fighter':
      return 500000;
    default:
      return 350000;
  }
}

export function calculateBdIncomeTax(input: IncomeTaxInput): IncomeTaxResult {
  const gross = Math.max(0, input.grossAnnualIncome);
  const exemptedAmount = input.isSalariedIncome ? Math.min(Math.round(gross / 3), 450000) : 0;
  const totalTaxableIncome = Math.max(0, gross - exemptedAmount);
  const taxFreeThreshold = input.customTaxFreeThreshold ?? getTaxFreeThreshold(input.category);

  const slabConfig: Array<{ size: number; rate: number; labelBn: string; labelEn: string }> = [
    { size: taxFreeThreshold, rate: 0, labelBn: 'করমুক্ত সীমা', labelEn: 'Tax-Free Threshold' },
    { size: 100000, rate: 5, labelBn: 'পরবর্তী ৳১,০০,০০০', labelEn: 'Next BDT 1,00,000' },
    { size: 400000, rate: 10, labelBn: 'পরবর্তী ৳৪,০০,০০০', labelEn: 'Next BDT 4,00,000' },
    { size: 500000, rate: 15, labelBn: 'পরবর্তী ৳৫,০০,০০০', labelEn: 'Next BDT 5,00,000' },
    { size: 500000, rate: 20, labelBn: 'পরবর্তী ৳৫,০০,০০০', labelEn: 'Next BDT 5,00,000' },
    { size: Infinity, rate: 25, labelBn: 'অবশিষ্ট আয়', labelEn: 'Remaining Income' },
  ];

  let remaining = totalTaxableIncome;
  const slabs: TaxSlabLine[] = [];
  let grossTaxBeforeRebate = 0;

  for (const sc of slabConfig) {
    if (remaining <= 0) break;
    const chunk = Math.min(remaining, sc.size);
    const tax = Math.round((chunk * sc.rate) / 100);
    slabs.push({
      labelBn: sc.labelBn,
      labelEn: sc.labelEn,
      ratePercent: sc.rate,
      taxableAmount: chunk,
      taxAmount: tax,
    });
    grossTaxBeforeRebate += tax;
    remaining -= chunk;
  }

  // Investment Tax Rebate under Income Tax Act 2023: min(3% of taxable income, 15% of investment, 10,00,000)
  const allowableInv = Math.max(0, input.allowableInvestment);
  const rawRebate = Math.min(
    Math.round(totalTaxableIncome * 0.03),
    Math.round(allowableInv * 0.15),
    1000000
  );
  const investmentRebate = Math.min(grossTaxBeforeRebate, rawRebate);

  const minimumTaxFloor =
    input.area === 'dhaka-ctg-city' ? 5000 : input.area === 'other-city' ? 4000 : 3000;

  let netTaxLiability = 0;
  if (totalTaxableIncome > taxFreeThreshold) {
    netTaxLiability = Math.max(minimumTaxFloor, grossTaxBeforeRebate - investmentRebate);
  }

  const balancePayableOrRefund = netTaxLiability - Math.max(0, input.taxPaidAtSource);

  return {
    grossAnnualIncome: gross,
    exemptedAmount,
    totalTaxableIncome,
    taxFreeThreshold,
    slabs,
    grossTaxBeforeRebate,
    investmentRebate,
    minimumTaxFloor,
    netTaxLiability,
    balancePayableOrRefund,
  };
}

// ============================================================================
// 10. BANGLADESH POST DOMESTIC POSTAL & PARCEL RATE CALCULATOR
// ============================================================================

export type PostalServiceType = 'ordinary-letter' | 'registered-letter' | 'gep' | 'parcel' | 'ems-domestic';

export interface PostalRateInput {
  service: PostalServiceType;
  weightGrams: number;
  withAcknowledgmentDue: boolean;
}

export interface PostalRateResult {
  basePostage: number;
  registrationOrExpressFee: number;
  adFee: number;
  totalEstimatedCharge: number;
}

export function calculateBangladeshPostRate(input: PostalRateInput): PostalRateResult {
  const g = Math.max(1, input.weightGrams);
  let basePostage = 0;
  let registrationOrExpressFee = 0;

  switch (input.service) {
    case 'ordinary-letter': {
      // First 20g = 5 BDT, each additional 20g = 3 BDT
      const extraSlabs = Math.max(0, Math.ceil((g - 20) / 20));
      basePostage = 5 + extraSlabs * 3;
      break;
    }
    case 'registered-letter': {
      const extraSlabs = Math.max(0, Math.ceil((g - 20) / 20));
      basePostage = 5 + extraSlabs * 3;
      registrationOrExpressFee = 15;
      break;
    }
    case 'gep': {
      // Domestic Guaranteed Express Post: up to 50g = 15 BDT, extra per 50g = 5 BDT
      const extraSlabs = Math.max(0, Math.ceil((g - 50) / 50));
      basePostage = 15 + extraSlabs * 5;
      registrationOrExpressFee = 10;
      break;
    }
    case 'parcel': {
      // Domestic parcel: first 500g = 30 BDT, each additional 500g = 15 BDT
      const extraSlabs = Math.max(0, Math.ceil((g - 500) / 500));
      basePostage = 30 + extraSlabs * 15;
      registrationOrExpressFee = 15;
      break;
    }
    case 'ems-domestic': {
      // Domestic Speed/EMS reference: first 250g = 40 BDT, each additional 250g = 15 BDT
      const extraSlabs = Math.max(0, Math.ceil((g - 250) / 250));
      basePostage = 40 + extraSlabs * 15;
      registrationOrExpressFee = 15;
      break;
    }
  }

  const adFee = input.withAcknowledgmentDue ? 10 : 0;

  return {
    basePostage,
    registrationOrExpressFee,
    adFee,
    totalEstimatedCharge: basePostage + registrationOrExpressFee + adFee,
  };
}

// ============================================================================
// 11. ILLUSTRATIVE INSURANCE PREMIUM ESTIMATOR
// ============================================================================

export type InsurancePlanType = 'endowment' | 'term-life' | 'child-education';
export type PaymentFrequency = 'yearly' | 'half-yearly' | 'quarterly' | 'monthly';

export interface InsurancePremiumInput {
  planType: InsurancePlanType;
  ageYears: number;
  sumAssured: number;
  termYears: number;
  paymentFrequency: PaymentFrequency;
  customRatePerThousand?: number;
}

export interface InsurancePremiumResult {
  illustrativeRatePerThousand: number;
  annualPremium: number;
  installmentPremium: number;
  installmentsPerYear: number;
  totalEstimatedPremiumPaid: number;
}

export function getIllustrativeInsuranceRatePerThousand(
  planType: InsurancePlanType,
  ageYears: number,
  termYears: number
): number {
  const age = Math.max(18, Math.min(60, ageYears));
  const term = Math.max(5, Math.min(35, termYears));

  if (planType === 'term-life') {
    return Math.round((4.5 + Math.max(0, age - 25) * 0.35 + term * 0.08) * 10) / 10;
  }
  if (planType === 'child-education') {
    return Math.round((1000 / term + 6 + Math.max(0, age - 28) * 0.35) * 10) / 10;
  }
  // Endowment
  return Math.round((1000 / term + 4.5 + Math.max(0, age - 25) * 0.3) * 10) / 10;
}

export function calculateInsurancePremiumEstimate(
  input: InsurancePremiumInput
): InsurancePremiumResult {
  const sumAssured = Math.max(0, input.sumAssured);
  const term = Math.max(5, Math.min(40, Math.floor(input.termYears)));
  const rate =
    input.customRatePerThousand !== undefined && input.customRatePerThousand > 0
      ? input.customRatePerThousand
      : getIllustrativeInsuranceRatePerThousand(input.planType, input.ageYears, term);

  const annualPremium = Math.round((sumAssured / 1000) * rate);
  const modeFactors: Record<PaymentFrequency, { count: number; factor: number }> = {
    yearly: { count: 1, factor: 1 },
    'half-yearly': { count: 2, factor: 0.52 },
    quarterly: { count: 4, factor: 0.265 },
    monthly: { count: 12, factor: 0.09 },
  };
  const mode = modeFactors[input.paymentFrequency];
  const installmentPremium = Math.round(annualPremium * mode.factor);
  const totalEstimatedPremiumPaid = installmentPremium * mode.count * term;

  return {
    illustrativeRatePerThousand: rate,
    annualPremium,
    installmentPremium,
    installmentsPerYear: mode.count,
    totalEstimatedPremiumPaid,
  };
}

// ============================================================================
// 12. iBAS++ GOVT TA/DA & DISTANCE ALLOWANCE CALCULATOR
// ============================================================================

export interface IbasTaDaInput {
  payGrade: number; // 1 to 20
  oneWayDistanceKm: number;
  roundTrip: boolean;
  mileageRatePerKm: number;
  stayDays: number;
  dailyAllowanceRate: number;
  expensiveCityBonus33Percent: boolean;
  actualTicketFare: number;
}

export interface IbasTaDaResult {
  totalDistanceKm: number;
  mileageAllowance: number;
  effectiveDailyAllowanceRate: number;
  totalDailyAllowance: number;
  actualTicketFare: number;
  grandTotalClaim: number;
}

export function getSuggestedDaByGrade(grade: number): number {
  if (grade <= 5) return 1000;
  if (grade <= 9) return 800;
  if (grade <= 13) return 600;
  return 450;
}

export function calculateIbasTaDa(input: IbasTaDaInput): IbasTaDaResult {
  const oneWay = Math.max(0, input.oneWayDistanceKm);
  const totalDistanceKm = input.roundTrip ? oneWay * 2 : oneWay;
  const mileageAllowance = Math.round(totalDistanceKm * Math.max(0, input.mileageRatePerKm));

  const baseDa = Math.max(0, input.dailyAllowanceRate);
  const effectiveDailyAllowanceRate = input.expensiveCityBonus33Percent
    ? Math.round(baseDa * 1.3333)
    : baseDa;
  const totalDailyAllowance = Math.round(effectiveDailyAllowanceRate * Math.max(0, input.stayDays));
  const actualTicketFare = Math.max(0, Math.round(input.actualTicketFare));

  return {
    totalDistanceKm,
    mileageAllowance,
    effectiveDailyAllowanceRate,
    totalDailyAllowance,
    actualTicketFare,
    grandTotalClaim: mileageAllowance + totalDailyAllowance + actualTicketFare,
  };
}
