/**
 * VibeDesk — Bangladesh Government Service Engines
 *
 * Implements:
 * 1. GovernmentFeeEngine & DocumentChecklistEngine for e-Passport (DIP Bangladesh)
 * 2. Land Mutation (e-Mutation), Khatian (e-Porcha) & Mouza Map Cost & Timeline Planner
 * 3. UtilityTariffEngine for BERC Residential Electricity Bill & Connection Cost Estimator
 * 4. BRTA Smart Card Driving Licence & RJSC Company Registration Fee Engine
 * 5. VersionedRuleEngine & Eligibility / Readiness Evaluator (4-State Governed Outcome)
 * 6. DeadlineEngine for Bangladesh Working Days (Asia/Dhaka Sunday–Thursday calendar)
 */

import {
  GOVERNMENT_SOURCE_REGISTRY,
  GovernmentSourceRecord,
} from '../data/governmentServiceSources';

// ==========================================
// SHARED GOVERNANCE & ELIGIBILITY OUTCOME TYPES
// ==========================================

export type GovernmentEligibilityOutcome =
  | 'potentially_meets_published_conditions'
  | 'does_not_meet_specific_condition'
  | 'insufficient_information'
  | 'rule_unverified';

export interface FeeLineItem {
  id: string;
  label: string;
  labelBn: string;
  baseAmountBdt: number;
  vatAmountBdt: number;
  totalAmountBdt: number;
  paymentStage: string;
  isStatutoryGovernmentFee: boolean;
  note?: string;
}

export interface DocumentChecklistItem {
  id: string;
  title: string;
  titleBn: string;
  requirementLevel: 'mandatory' | 'conditional' | 'optional';
  conditionNote: string;
}

// ==========================================
// 1. BANGLADESH E-PASSPORT FEE & DOCUMENT PLANNER
// ==========================================

export type EPassportApplicantAgeBand = 'under_6' | 'age_6_to_17' | 'age_18_to_64' | 'age_65_plus';
export type EPassportPageCount = 48 | 64;
export type EPassportValidityYears = 5 | 10;
export type EPassportDeliveryType = 'regular' | 'express' | 'super_express';
export type EPassportApplicationType = 'new' | 'reissue' | 'lost_damaged';
export type EPassportProfessionCategory = 'general' | 'govt_autonomous' | 'student' | 'minor_child';

export interface EPassportInput {
  ageBand: EPassportApplicantAgeBand;
  pages: EPassportPageCount;
  validityYears: EPassportValidityYears;
  deliveryType: EPassportDeliveryType;
  applicationType: EPassportApplicationType;
  professionCategory: EPassportProfessionCategory;
  hasExactIdentityMatch: boolean;
}

export interface EPassportCalculationResult {
  status: 'ok' | 'invalid_combination' | 'rule_unverified';
  invalidReason?: string;
  recommendedAlternative?: {
    pages: EPassportPageCount;
    validityYears: EPassportValidityYears;
    totalBdt: number;
  };
  baseFeeBdt: number;
  vatAmountBdt: number;
  vatRatePercent: number;
  totalFeeBdt: number;
  deliveryTimelineText: string;
  deliveryWorkingDays: number;
  checklist: DocumentChecklistItem[];
  source: GovernmentSourceRecord;
}

// Official DIP Domestic VAT-Inclusive Fee Schedule (in BDT)
const DIP_DOMESTIC_FEE_TABLE: Record<
  EPassportPageCount,
  Record<EPassportValidityYears, Record<EPassportDeliveryType, number>>
> = {
  48: {
    5: {
      regular: 4025, // Base 3,500 + 15% VAT 525
      express: 6325, // Base 5,500 + 15% VAT 825
      super_express: 8625, // Base 7,500 + 15% VAT 1,125
    },
    10: {
      regular: 5750, // Base 5,000 + 15% VAT 750
      express: 8050, // Base 7,000 + 15% VAT 1,050
      super_express: 10350, // Base 9,000 + 15% VAT 1,350
    },
  },
  64: {
    5: {
      regular: 6325, // Base 5,500 + 15% VAT 825
      express: 8625, // Base 7,500 + 15% VAT 1,125
      super_express: 12075, // Base 10,500 + 15% VAT 1,575
    },
    10: {
      regular: 8050, // Base 7,000 + 15% VAT 1,050
      express: 10350, // Base 9,000 + 15% VAT 1,350
      super_express: 13800, // Base 12,000 + 15% VAT 1,800
    },
  },
};

export function calculateEPassportFeeAndChecklist(
  input: EPassportInput
): EPassportCalculationResult {
  const source = GOVERNMENT_SOURCE_REGISTRY['SRC-DIP-EPASSPORT-2023'];

  const deliveryMeta: Record<
    EPassportDeliveryType,
    { label: string; workingDays: number }
  > = {
    regular: {
      label: 'Regular Delivery (১৫ কর্মদিবস / ~21 calendar days from biometric enrollment)',
      workingDays: 15,
    },
    express: {
      label: 'Express Delivery (৭ কর্মদিবস / ~10 calendar days from biometric enrollment)',
      workingDays: 7,
    },
    super_express: {
      label: 'Super Express Delivery (২ কর্মদিবস — requires pre-verified record & collection from Agargaon)',
      workingDays: 2,
    },
  };

  // Official DIP Age Guardrail: Under-18 and Over-65 applicants are restricted to 48-page, 5-year validity inside Bangladesh
  const isAgeRestrictedTo5Yr48Pg =
    input.ageBand === 'under_6' ||
    input.ageBand === 'age_6_to_17' ||
    input.ageBand === 'age_65_plus';

  const checklist: DocumentChecklistItem[] = [
    {
      id: 'ep-summary',
      title: 'Printed Online Application Summary & Full Application Form (With Barcode)',
      titleBn: 'অনলাইন আবেদনের প্রিন্টেড সামারি ও বারকোডযুক্ত পূর্ণাঙ্গ ফরম',
      requirementLevel: 'mandatory',
      conditionNote: 'Required at Regional Passport Office (RPO) biometric appointment.',
    },
    {
      id: 'ep-payment',
      title: 'A-Challan / e-Challan or Online Bank Fee Payment Slip (15% VAT Included)',
      titleBn: 'এ-চালান বা ব্যাংকের ফি পরিশোধের রশিদ (১৫% ভ্যাটসহ)',
      requirementLevel: 'mandatory',
      conditionNote: 'Verified automatically via A-Challan system; carry printed slip as backup.',
    },
  ];

  // Identity Document by Age Band
  if (input.ageBand === 'under_6' || input.ageBand === 'age_6_to_17') {
    checklist.push({
      id: 'ep-brc',
      title: 'Online-Verified 17-Digit Birth Registration Certificate (BRC — English & Bangla)',
      titleBn: 'অনলাইন যাচাইকৃত ১৭-ডিজিটের জন্ম নিবন্ধন সনদ (BRC)',
      requirementLevel: 'mandatory',
      conditionNote: 'Mandatory for applicants under 18 years of age.',
    });
    checklist.push({
      id: 'ep-parents-nid',
      title: 'Parents’ National ID Cards (NID) Copies',
      titleBn: 'পিতা ও মাতার জাতীয় পরিচয়পত্রের (NID) কপি',
      requirementLevel: 'mandatory',
      conditionNote: 'Mandatory for all minor applicants under 18.',
    });
  } else {
    checklist.push({
      id: 'ep-nid',
      title: 'National ID Card (Smart NID / Election Commission Verified NID)',
      titleBn: 'জাতীয় পরিচয়পত্র (স্মার্ট কার্ড বা অনলাইন এনআইডি)',
      requirementLevel: 'mandatory',
      conditionNote: 'Mandatory for all adult citizens aged 18 and above.',
    });
  }

  // Under-6 3R photo requirement
  if (input.ageBand === 'under_6') {
    checklist.push({
      id: 'ep-child-photo',
      title: '3R Size (Lab Print, Gray Background) Photo of Child + Stamp-Size Parents’ Photos',
      titleBn: '৬ বছরের কম বয়সী শিশুর 3R সাইজের (ধূসর ব্যাকগ্রাউন্ড) ল্যাব প্রিন্ট ছবি',
      requirementLevel: 'mandatory',
      conditionNote: 'Required only for children under 6 years of age.',
    });
  }

  // Reissue / Lost requirements
  if (input.applicationType === 'reissue') {
    checklist.push({
      id: 'ep-prev-passport',
      title: 'Original Previous MRP / e-Passport + Bio-Page Photocopy',
      titleBn: 'পূর্ববর্তী মূল পাসপোর্ট ও তথ্য পাতার ফটোকপি',
      requirementLevel: 'mandatory',
      conditionNote: 'Original passport is inspected and returned after perforation.',
    });
  } else if (input.applicationType === 'lost_damaged') {
    checklist.push({
      id: 'ep-gd-copy',
      title: 'Original Police Station General Diary (GD) Copy + Previous Passport Copy',
      titleBn: 'পাসপোর্ট হারানোর জিডি (GD) এর মূল কপি ও পুরাতন পাসপোর্টের ফটোকপি',
      requirementLevel: 'mandatory',
      conditionNote: 'Mandatory when reissuing a lost or stolen passport.',
    });
  }

  // Profession-specific requirements
  if (input.professionCategory === 'govt_autonomous') {
    checklist.push({
      id: 'ep-go-noc',
      title: 'Official Government Order (GO) or No Objection Certificate (NOC) Uploaded on Issuing Authority Website',
      titleBn: 'সরকারি চাকরিজীবীদের ক্ষেত্রে দাপ্তরিক NOC বা GO সনদ',
      requirementLevel: 'mandatory',
      conditionNote: 'Grants Ordinary Official or NOC-backed passport processing privileges.',
    });
  } else if (input.professionCategory === 'student') {
    checklist.push({
      id: 'ep-student-id',
      title: 'Student ID Card or Institution Certificate / Academic Transcript',
      titleBn: 'শিক্ষার্থী পরিচয়পত্র বা শিক্ষা প্রতিষ্ঠানের প্রত্যয়নপত্র',
      requirementLevel: 'conditional',
      conditionNote: 'Required to record "Student" as profession on the passport.',
    });
  }

  if (!input.hasExactIdentityMatch) {
    checklist.push({
      id: 'ep-mismatch-warning',
      title: 'Prerequisite Correction: Align Name, Parents’ Names, and DOB Across NID, BRC & Previous Passport First',
      titleBn: 'সতর্কতা: আবেদন করার আগে NID, জন্ম নিবন্ধন ও পূর্ববর্তী পাসপোর্টে নাম ও জন্ম তারিখ একরকম করুন',
      requirementLevel: 'mandatory',
      conditionNote: 'DIP rejects or holds applications where NID/BRC spelling or DOB conflicts with previous passport.',
    });
  }

  if (isAgeRestrictedTo5Yr48Pg && (input.validityYears === 10 || input.pages === 64)) {
    const allowedTotal = DIP_DOMESTIC_FEE_TABLE[48][5][input.deliveryType];
    const allowedBase = Math.round(allowedTotal / 1.15);
    return {
      status: 'invalid_combination',
      invalidReason:
        input.ageBand === 'age_65_plus'
          ? 'Under official Department of Immigration & Passports (DIP) domestic rules, citizens aged 65+ are issued 48-page e-Passports with 5-year validity.'
          : 'Under official Department of Immigration & Passports (DIP) rules, applicants under 18 years of age are eligible only for a 48-page e-Passport with 5-year validity.',
      recommendedAlternative: {
        pages: 48,
        validityYears: 5,
        totalBdt: allowedTotal,
      },
      baseFeeBdt: allowedBase,
      vatAmountBdt: allowedTotal - allowedBase,
      vatRatePercent: 15,
      totalFeeBdt: allowedTotal,
      deliveryTimelineText: deliveryMeta[input.deliveryType].label,
      deliveryWorkingDays: deliveryMeta[input.deliveryType].workingDays,
      checklist,
      source,
    };
  }

  const totalFeeBdt = DIP_DOMESTIC_FEE_TABLE[input.pages]?.[input.validityYears]?.[input.deliveryType];
  if (!totalFeeBdt) {
    return {
      status: 'rule_unverified',
      invalidReason: 'Selected page count, validity, and delivery combination is not present in the verified DIP schedule.',
      baseFeeBdt: 0,
      vatAmountBdt: 0,
      vatRatePercent: 15,
      totalFeeBdt: 0,
      deliveryTimelineText: 'Unverified schedule',
      deliveryWorkingDays: 0,
      checklist,
      source,
    };
  }

  const baseFeeBdt = Math.round(totalFeeBdt / 1.15);
  const vatAmountBdt = totalFeeBdt - baseFeeBdt;

  return {
    status: 'ok',
    baseFeeBdt,
    vatAmountBdt,
    vatRatePercent: 15,
    totalFeeBdt,
    deliveryTimelineText: deliveryMeta[input.deliveryType].label,
    deliveryWorkingDays: deliveryMeta[input.deliveryType].workingDays,
    checklist,
    source,
  };
}

// ==========================================
// 2. LAND MUTATION (NAMJARI), KHATIAN & MOUZA MAP COST PLANNER
// ==========================================

export type LandAcquisitionBasis = 'deed_purchase' | 'inheritance_warish' | 'gift_heba' | 'court_decree';

export interface LandMutationKhatianInput {
  includeMutationApplication: boolean;
  mutationCaseCount: number;
  acquisitionBasis: LandAcquisitionBasis;
  extraCertifiedKhatianCount: number;
  mouzaMapSheetCount: number;
  includePostalCourierEstimate: boolean;
}

export interface LandMutationKhatianResult {
  statutoryTotalBdt: number;
  initialFilingPayableBdt: number;
  postApprovalDcrPayableBdt: number;
  khatianAndMapSubtotalBdt: number;
  optionalCourierEstimateBdt: number;
  grandTotalWithOptionalCourierBdt: number;
  standardTimelineWorkingDays: number;
  lineItems: FeeLineItem[];
  checklist: DocumentChecklistItem[];
  source: GovernmentSourceRecord;
}

export function calculateLandMutationAndKhatianCost(
  input: LandMutationKhatianInput
): LandMutationKhatianResult {
  const source = GOVERNMENT_SOURCE_REGISTRY['SRC-MOL-EMUTATION-2022'];
  const cases = input.includeMutationApplication
    ? Math.max(1, Math.min(20, Math.floor(input.mutationCaseCount || 1)))
    : 0;
  const khatianCopies = Math.max(0, Math.min(50, Math.floor(input.extraCertifiedKhatianCount || 0)));
  const mouzaSheets = Math.max(0, Math.min(50, Math.floor(input.mouzaMapSheetCount || 0)));

  const lineItems: FeeLineItem[] = [];
  let initialFilingPayableBdt = 0;
  let postApprovalDcrPayableBdt = 0;
  let khatianAndMapSubtotalBdt = 0;

  if (cases > 0) {
    const courtFee = 20 * cases;
    const noticeFee = 50 * cases;
    const recordCorrectionFee = 1000 * cases;
    const mutationKhatianCopyFee = 100 * cases;

    initialFilingPayableBdt = courtFee + noticeFee; // BDT 70 per case
    postApprovalDcrPayableBdt = recordCorrectionFee + mutationKhatianCopyFee; // BDT 1,100 per case

    lineItems.push(
      {
        id: 'mut-court-fee',
        label: `Application Court Fee (৳20 × ${cases} case${cases > 1 ? 's' : ''})`,
        labelBn: 'আবেদন কোর্ট ফি (২০ টাকা)',
        baseAmountBdt: courtFee,
        vatAmountBdt: 0,
        totalAmountBdt: courtFee,
        paymentStage: 'Stage 1: Payable Online at Application Submission',
        isStatutoryGovernmentFee: true,
      },
      {
        id: 'mut-notice-fee',
        label: `Notice Issuance Fee (৳50 × ${cases} case${cases > 1 ? 's' : ''})`,
        labelBn: 'নোটিশ জারি ফি (৫০ টাকা)',
        baseAmountBdt: noticeFee,
        vatAmountBdt: 0,
        totalAmountBdt: noticeFee,
        paymentStage: 'Stage 1: Payable Online at Application Submission',
        isStatutoryGovernmentFee: true,
      },
      {
        id: 'mut-record-fee',
        label: `Record Correction / Khatian Preparation Fee (৳1,000 × ${cases})`,
        labelBn: 'রেকর্ড সংশোধন বা হালকরণ ফি (১,০০০ টাকা)',
        baseAmountBdt: recordCorrectionFee,
        vatAmountBdt: 0,
        totalAmountBdt: recordCorrectionFee,
        paymentStage: 'Stage 2: DCR Fee Payable Online After AC (Land) Approval Order',
        isStatutoryGovernmentFee: true,
      },
      {
        id: 'mut-copy-fee',
        label: `Single Mutation Khatian (Porcha) Supply Fee (৳100 × ${cases})`,
        labelBn: 'মিউটেশন খতিয়ান সরবরাহ ফি (১০০ টাকা)',
        baseAmountBdt: mutationKhatianCopyFee,
        vatAmountBdt: 0,
        totalAmountBdt: mutationKhatianCopyFee,
        paymentStage: 'Stage 2: DCR Fee Payable Online After AC (Land) Approval Order',
        isStatutoryGovernmentFee: true,
      }
    );
  }

  if (khatianCopies > 0) {
    const khatianFee = 100 * khatianCopies;
    khatianAndMapSubtotalBdt += khatianFee;
    lineItems.push({
      id: 'eporcha-khatian',
      label: `e-Porcha Certified / Online Khatian Copy Fee (৳100 × ${khatianCopies})`,
      labelBn: 'ই-পর্চা খতিয়ান (সার্টিফাইড/অনলাইন) ফি (১০০ টাকা/খতিয়ান)',
      baseAmountBdt: khatianFee,
      vatAmountBdt: 0,
      totalAmountBdt: khatianFee,
      paymentStage: 'e-Porcha Portal Application Payment',
      isStatutoryGovernmentFee: true,
    });
  }

  if (mouzaSheets > 0) {
    const mapFee = 520 * mouzaSheets;
    khatianAndMapSubtotalBdt += mapFee;
    lineItems.push({
      id: 'eporcha-mouza-map',
      label: `Mouza Map Sheet Official Fee (৳520 × ${mouzaSheets})`,
      labelBn: 'মৌজা ম্যাপ (নকশা) সরকারি ফি (৫২০ টাকা/শিট)',
      baseAmountBdt: mapFee,
      vatAmountBdt: 0,
      totalAmountBdt: mapFee,
      paymentStage: 'e-Porcha Portal Application Payment',
      isStatutoryGovernmentFee: true,
    });
  }

  const statutoryTotalBdt =
    initialFilingPayableBdt + postApprovalDcrPayableBdt + khatianAndMapSubtotalBdt;

  const optionalCourierEstimateBdt =
    input.includePostalCourierEstimate && (khatianCopies > 0 || mouzaSheets > 0)
      ? 50 * (khatianCopies > 0 ? 1 : 0) + 110 * (mouzaSheets > 0 ? 1 : 0)
      : 0;

  if (optionalCourierEstimateBdt > 0) {
    lineItems.push({
      id: 'optional-postal-courier',
      label: 'Optional Bangladesh Post Courier Delivery Charge (Non-Tax Delivery Estimate)',
      labelBn: 'ডাকযোগে খতিয়ান/ম্যাপ ডেলিভারি চার্জ (ঐচ্ছিক ডাক মাশুল)',
      baseAmountBdt: optionalCourierEstimateBdt,
      vatAmountBdt: 0,
      totalAmountBdt: optionalCourierEstimateBdt,
      paymentStage: 'Optional Postal Home Delivery',
      isStatutoryGovernmentFee: false,
      note: 'Separately itemized delivery charge; not required for QR-verified digital downloads.',
    });
  }

  const checklist: DocumentChecklistItem[] = [
    {
      id: 'land-nid-photo',
      title: 'Applicant National ID (NID), Mobile Number & Passport-Size Digital Photo',
      titleBn: 'আবেদনকারীর জাতীয় পরিচয়পত্র (NID), সচল মোবাইল নম্বর ও পাসপোর্ট সাইজ ছবি',
      requirementLevel: 'mandatory',
      conditionNote: 'Verified via NID server on mutation.land.gov.bd.',
    },
    {
      id: 'land-khatian-copy',
      title: 'Latest Recorded Khatian Copy (RS / BS / City Jarip / Previous Mutation Khatian)',
      titleBn: 'সর্বশেষ খতিয়ানের কপি (আরএস / বিএস / সিটি জরিপ বা পূর্ববর্তী নামজারি খতিয়ান)',
      requirementLevel: 'mandatory',
      conditionNote: 'Must match the Dag (plot) and Khatian numbers claimed.',
    },
    {
      id: 'land-ld-tax',
      title: 'Up-to-Date Land Development Tax (ভূমি উন্নয়ন কর / দাখিলা) Receipt',
      titleBn: 'হালনাগাদ ভূমি উন্নয়ন কর পরিশোধের দাখিলা (রশিদ)',
      requirementLevel: 'mandatory',
      conditionNote: 'Issued via ldtax.gov.bd for the current Bangla fiscal year.',
    },
  ];

  if (input.acquisitionBasis === 'deed_purchase') {
    checklist.push({
      id: 'land-saf-kabala',
      title: 'Certified Copy of Registered Sale Deed (সাফ কবলা দলিল) & Via Deeds (ভায়া দলিল)',
      titleBn: 'রেজিস্ট্রিকৃত সাফ কবলা দলিল ও প্রযোজ্য ক্ষেত্রে ভায়া দলিলের সার্টিফাইড কপি',
      requirementLevel: 'mandatory',
      conditionNote: 'Chain of ownership must link the recorded seller to the current applicant.',
    });
  } else if (input.acquisitionBasis === 'inheritance_warish') {
    checklist.push({
      id: 'land-warish-cert',
      title: 'Online Succession / Legal Heir Certificate (ওয়ারিশ সনদ) Issued Within 3 Months',
      titleBn: 'ইউনিয়ন পরিষদ / পৌরসভা / সিটি কর্পোরেশনের ওয়ারিশ সনদ (অনধিক ৩ মাসের মধ্যে ইস্যুকৃত)',
      requirementLevel: 'mandatory',
      conditionNote: 'Required for inheritance mutation (ওয়ারিশ সূত্রে নামজারি).',
    });
  } else if (input.acquisitionBasis === 'gift_heba') {
    checklist.push({
      id: 'land-heba-deed',
      title: 'Registered Heba / Gift Declaration Deed (হেবা বা দানপত্র দলিল)',
      titleBn: 'রেজিস্ট্রিকৃত হেবা বা দানপত্র দলিলের কপি',
      requirementLevel: 'mandatory',
      conditionNote: 'Required for gift/Heba transfer between eligible family members.',
    });
  } else if (input.acquisitionBasis === 'court_decree') {
    checklist.push({
      id: 'land-court-decree',
      title: 'Certified Civil Court Judgment & Decree Copy',
      titleBn: 'বিজ্ঞ আদালতের রায় ও ডিক্রির সার্টিফাইড কপি',
      requirementLevel: 'mandatory',
      conditionNote: 'Verified with the Government Pleader (GP) opinion where applicable.',
    });
  }

  return {
    statutoryTotalBdt,
    initialFilingPayableBdt,
    postApprovalDcrPayableBdt,
    khatianAndMapSubtotalBdt,
    optionalCourierEstimateBdt,
    grandTotalWithOptionalCourierBdt: statutoryTotalBdt + optionalCourierEstimateBdt,
    standardTimelineWorkingDays: 28,
    lineItems,
    checklist,
    source,
  };
}

// ==========================================
// 3. BANGLADESH ELECTRICITY BILL & CONNECTION COST CALCULATOR
// ==========================================

export type BdElectricityDistributionUtility =
  | 'DESCO'
  | 'DPDC'
  | 'BPDB'
  | 'NESCO'
  | 'WZPDCL'
  | 'BREB_Palli_Bidyut';

export type BdMeterPhaseType = 'single_phase' | 'three_phase';

export interface ElectricitySlabBreakdownRow {
  slabLabel: string;
  unitsInSlabKwh: number;
  ratePerUnitBdt: number;
  slabChargeBdt: number;
}

export interface BdElectricityBillInput {
  utility: BdElectricityDistributionUtility;
  monthlyUnitsKwh: number;
  sanctionedLoadKw: number;
  phaseType: BdMeterPhaseType;
  meterRentBdt: number;
  estimateNewConnection: boolean;
}

export interface BdElectricityBillResult {
  monthlyUnitsKwh: number;
  isLifelineApplicable: boolean;
  slabBreakdown: ElectricitySlabBreakdownRow[];
  energyChargeBdt: number;
  demandChargeBdt: number;
  meterRentBdt: number;
  subtotalBeforeVatBdt: number;
  vatRatePercent: number;
  vatAmountBdt: number;
  totalEstimatedMonthlyBillBdt: number;
  averageCostPerUnitBdt: number;
  connectionEstimate: {
    phaseLabel: string;
    sanctionedLoadKw: number;
    securityDepositPerKwBdt: number;
    totalSecurityDepositBdt: number;
    applicationAndInspectionFeeBdt: number;
    totalOfficialUtilityDepositBdt: number;
    variableExclusionsNote: string;
  };
  source: GovernmentSourceRecord;
}

// BERC LT-A Residential Telescopic Slabs (Effective March 2024)
const BERC_LTA_TELESCOPIC_SLABS: Array<{
  minUnit: number;
  maxUnit: number;
  label: string;
  rateBdt: number;
}> = [
  { minUnit: 0, maxUnit: 75, label: '1st Slab (0 – 75 kWh)', rateBdt: 5.26 },
  { minUnit: 75, maxUnit: 200, label: '2nd Slab (76 – 200 kWh)', rateBdt: 7.2 },
  { minUnit: 200, maxUnit: 300, label: '3rd Slab (201 – 300 kWh)', rateBdt: 7.59 },
  { minUnit: 300, maxUnit: 400, label: '4th Slab (301 – 400 kWh)', rateBdt: 8.02 },
  { minUnit: 400, maxUnit: 600, label: '5th Slab (401 – 600 kWh)', rateBdt: 12.67 },
  { minUnit: 600, maxUnit: Infinity, label: '6th Slab (Above 600 kWh)', rateBdt: 14.61 },
];

const BERC_LIFELINE_RATE_BDT = 4.63; // Applicable strictly when total consumption <= 50 kWh
const BERC_LTA_DEMAND_CHARGE_PER_KW = 42; // BDT 42.00 / kW / month

export function calculateBdElectricityBill(
  input: BdElectricityBillInput
): BdElectricityBillResult {
  const source = GOVERNMENT_SOURCE_REGISTRY['SRC-BERC-ELECTRICITY-2024'];
  const units = Math.max(0, Number.isFinite(input.monthlyUnitsKwh) ? input.monthlyUnitsKwh : 0);
  const loadKw = Math.max(1, Math.min(50, Number.isFinite(input.sanctionedLoadKw) ? input.sanctionedLoadKw : 2));
  const meterRent = Math.max(0, Number.isFinite(input.meterRentBdt) ? input.meterRentBdt : 0);

  const isLifelineApplicable = units > 0 && units <= 50;
  const slabBreakdown: ElectricitySlabBreakdownRow[] = [];
  let energyChargeBdt = 0;

  if (isLifelineApplicable) {
    const charge = Number((units * BERC_LIFELINE_RATE_BDT).toFixed(2));
    slabBreakdown.push({
      slabLabel: 'Lifeline Slab (0 – 50 kWh · Total usage ≤ 50 kWh)',
      unitsInSlabKwh: units,
      ratePerUnitBdt: BERC_LIFELINE_RATE_BDT,
      slabChargeBdt: charge,
    });
    energyChargeBdt = charge;
  } else if (units > 0) {
    for (const slab of BERC_LTA_TELESCOPIC_SLABS) {
      if (units > slab.minUnit) {
        const unitsInSlab = Math.min(units, slab.maxUnit) - slab.minUnit;
        const charge = Number((unitsInSlab * slab.rateBdt).toFixed(2));
        slabBreakdown.push({
          slabLabel: slab.label,
          unitsInSlabKwh: Number(unitsInSlab.toFixed(2)),
          ratePerUnitBdt: slab.rateBdt,
          slabChargeBdt: charge,
        });
        energyChargeBdt += charge;
      }
    }
    energyChargeBdt = Number(energyChargeBdt.toFixed(2));
  }

  const demandChargeBdt = Number((loadKw * BERC_LTA_DEMAND_CHARGE_PER_KW).toFixed(2));
  const subtotalBeforeVatBdt = Number((energyChargeBdt + demandChargeBdt + meterRent).toFixed(2));
  const vatAmountBdt = Number((subtotalBeforeVatBdt * 0.05).toFixed(2));
  const totalEstimatedMonthlyBillBdt = Math.round(subtotalBeforeVatBdt + vatAmountBdt);
  const averageCostPerUnitBdt =
    units > 0 ? Number((totalEstimatedMonthlyBillBdt / units).toFixed(2)) : 0;

  // Official Residential Connection Security Deposit Estimate
  const securityDepositPerKwBdt = input.phaseType === 'single_phase' ? 600 : 1000;
  const totalSecurityDepositBdt = Math.round(loadKw * securityDepositPerKwBdt);
  const applicationAndInspectionFeeBdt = input.phaseType === 'single_phase' ? 250 : 500;

  return {
    monthlyUnitsKwh: units,
    isLifelineApplicable,
    slabBreakdown,
    energyChargeBdt,
    demandChargeBdt,
    meterRentBdt: meterRent,
    subtotalBeforeVatBdt,
    vatRatePercent: 5,
    vatAmountBdt,
    totalEstimatedMonthlyBillBdt,
    averageCostPerUnitBdt,
    connectionEstimate: {
      phaseLabel:
        input.phaseType === 'single_phase'
          ? 'LT-A Single-Phase (230V) Residential Connection'
          : 'LT-A Three-Phase (400V) Residential Connection',
      sanctionedLoadKw: loadKw,
      securityDepositPerKwBdt,
      totalSecurityDepositBdt,
      applicationAndInspectionFeeBdt,
      totalOfficialUtilityDepositBdt: totalSecurityDepositBdt + applicationAndInspectionFeeBdt,
      variableExclusionsNote:
        'Excludes customer-owned meter hardware cost (if prepaid/smart meter purchased separately), service cable beyond standard utility drop, and internal house earthing/wiring.',
    },
    source,
  };
}

// ==========================================
// 4. BRTA DRIVING LICENCE & RJSC REGISTRATION COST PLANNER
// ==========================================

export type BrtaLicenceServiceCategory =
  | 'learner_1_cat'
  | 'learner_2_cat'
  | 'smart_card_non_prof_10yr'
  | 'smart_card_prof_5yr'
  | 'renewal_non_prof_10yr'
  | 'renewal_prof_5yr';

export type RjscAuthorizedCapitalTier =
  | 'up_to_10_lakh'
  | 'above_10_lakh_to_30_lakh'
  | 'above_30_lakh_to_50_lakh'
  | 'above_50_lakh_to_1_crore'
  | 'above_1_crore_to_3_crore';

export interface BrtaCalculationResult {
  serviceLabel: string;
  serviceLabelBn: string;
  validityLabel: string;
  baseFeeBdt: number;
  vatRatePercent: number;
  vatAmountBdt: number;
  postalDeliveryFeeBdt: number;
  totalBrtaPortalPayableBdt: number;
  separateDopeTestHospitalFeeEstimateBdt: number;
  checklist: DocumentChecklistItem[];
  source: GovernmentSourceRecord;
}

export function calculateBrtaDrivingLicenceFee(
  category: BrtaLicenceServiceCategory,
  includeLearnerPrerequisite: boolean,
  includePostalSmartCardDelivery: boolean
): BrtaCalculationResult {
  const source = GOVERNMENT_SOURCE_REGISTRY['SRC-BRTA-DL-2023'];

  const schedule: Record<
    BrtaLicenceServiceCategory,
    {
      label: string;
      labelBn: string;
      validity: string;
      base: number;
      vat: number;
      total: number;
      requiresDopeTest: boolean;
      supportsSmartCardPostal: boolean;
    }
  > = {
    learner_1_cat: {
      label: 'Learner Driving Licence — 1 Category (Motorcycle OR Light Vehicle)',
      labelBn: 'লার্নার বা শিক্ষানবিশ ড্রাইভিং লাইসেন্স (১ ক্যাটাগরি)',
      validity: 'Learner Period prior to Driving Test',
      base: 450,
      vat: 68,
      total: 518,
      requiresDopeTest: false,
      supportsSmartCardPostal: false,
    },
    learner_2_cat: {
      label: 'Learner Driving Licence — 2 Categories (Motorcycle AND Light Vehicle)',
      labelBn: 'লার্নার বা শিক্ষানবিশ ড্রাইভিং লাইসেন্স (২ ক্যাটাগরি: মোটরসাইকেল + হালকা যান)',
      validity: 'Learner Period prior to Driving Test',
      base: 650,
      vat: 98,
      total: 748,
      requiresDopeTest: false,
      supportsSmartCardPostal: false,
    },
    smart_card_non_prof_10yr: {
      label: 'Smart Card Driving Licence — Non-Professional (অপেশাদার)',
      labelBn: 'স্মার্ট কার্ড ড্রাইভিং লাইসেন্স — অপেশাদার (১০ বছর মেয়াদী)',
      validity: '10 Years',
      base: 3950,
      vat: 592,
      total: 4542,
      requiresDopeTest: true,
      supportsSmartCardPostal: true,
    },
    smart_card_prof_5yr: {
      label: 'Smart Card Driving Licence — Professional (পেশাদার)',
      labelBn: 'স্মার্ট কার্ড ড্রাইভিং লাইসেন্স — পেশাদার (৫ বছর মেয়াদী)',
      validity: '5 Years',
      base: 2450,
      vat: 367,
      total: 2817,
      requiresDopeTest: true,
      supportsSmartCardPostal: true,
    },
    renewal_non_prof_10yr: {
      label: 'Non-Professional Driving Licence Renewal (১০ বছর নবায়ন)',
      labelBn: 'অপেশাদার ড্রাইভিং লাইসেন্স নবায়ন (১০ বছর)',
      validity: '10 Years (On-Time Renewal)',
      base: 3662,
      vat: 550,
      total: 4212,
      requiresDopeTest: true,
      supportsSmartCardPostal: true,
    },
    renewal_prof_5yr: {
      label: 'Professional Driving Licence Renewal (৫ বছর নবায়ন)',
      labelBn: 'পেশাদার ড্রাইভিং লাইসেন্স নবায়ন (৫ বছর)',
      validity: '5 Years (On-Time Renewal)',
      base: 2162,
      vat: 325,
      total: 2487,
      requiresDopeTest: true,
      supportsSmartCardPostal: true,
    },
  };

  const item = schedule[category];
  const learnerAddonBase =
    includeLearnerPrerequisite &&
    (category === 'smart_card_non_prof_10yr' || category === 'smart_card_prof_5yr')
      ? 650
      : 0;
  const learnerAddonVat =
    includeLearnerPrerequisite &&
    (category === 'smart_card_non_prof_10yr' || category === 'smart_card_prof_5yr')
      ? 98
      : 0;

  const postalDeliveryFeeBdt =
    includePostalSmartCardDelivery && item.supportsSmartCardPostal ? 60 : 0;

  const baseFeeBdt = item.base + learnerAddonBase;
  const vatAmountBdt = item.vat + learnerAddonVat;
  const totalBrtaPortalPayableBdt = baseFeeBdt + vatAmountBdt + postalDeliveryFeeBdt;

  const checklist: DocumentChecklistItem[] = [
    {
      id: 'brta-nid',
      title: 'Applicant National ID Card (NID) & Mobile Number Linked on BSP Portal',
      titleBn: 'আবেদনকারীর জাতীয় পরিচয়পত্র (NID) ও বিএসপি পোর্টালে নিবন্ধিত মোবাইল নম্বর',
      requirementLevel: 'mandatory',
      conditionNote: 'Minimum age: 18 years for Non-Professional; 21 years for Professional licence.',
    },
    {
      id: 'brta-medical',
      title: 'Registered Physician Medical Fitness Certificate & Blood Group Report (Uploaded PDF/JPG)',
      titleBn: 'রেজিস্টার্ড চিকিৎসকের মেডিক্যাল ফিটনেস সনদ ও রক্তের গ্রুপ রিপোর্ট',
      requirementLevel: 'mandatory',
      conditionNote: 'Official BRTA Medical Form is available in VibeDesk Forms (/forms/).',
    },
    {
      id: 'brta-edu',
      title: 'Minimum Class 8 / JSC / SSC Academic Certificate Copy',
      titleBn: 'ন্যূনতম ৮ম শ্রেণি / জেএসসি / এসএসসি পাসের সনদপত্র',
      requirementLevel: 'mandatory',
      conditionNote: 'Required by BRTA for new Learner and Smart Card applications.',
    },
  ];

  if (item.requiresDopeTest) {
    checklist.push({
      id: 'brta-dope-test',
      title: 'Negative Dope Test Certificate from BRTA-Designated Government Hospital',
      titleBn: 'নির্ধারিত সরকারি হাসপাতাল থেকে ডোপ টেস্ট (Dope Test) নেগেটিভ সনদ',
      requirementLevel: 'mandatory',
      conditionNote: 'Mandatory for Smart Card issue and renewal (hospital fee BDT 900 paid separately at hospital).',
    });
  }

  return {
    serviceLabel: item.label,
    serviceLabelBn: item.labelBn,
    validityLabel: item.validity,
    baseFeeBdt,
    vatRatePercent: 15,
    vatAmountBdt,
    postalDeliveryFeeBdt,
    totalBrtaPortalPayableBdt,
    separateDopeTestHospitalFeeEstimateBdt: item.requiresDopeTest ? 900 : 0,
    checklist,
    source,
  };
}

export interface RjscCostCalculationResult {
  capitalTierLabel: string;
  proposedNamesCount: number;
  nameClearanceBaseBdt: number;
  nameClearanceVatBdt: number;
  registrationAndFilingFeeBaseBdt: number;
  registrationAndFilingVatBdt: number;
  govtStampDutyBdt: number; // Stamp duty is VAT-exempt
  totalStatutoryRjscCostBdt: number;
  source: GovernmentSourceRecord;
}

export function calculateRjscRegistrationFee(
  capitalTier: RjscAuthorizedCapitalTier,
  proposedNamesCount: number
): RjscCostCalculationResult {
  const source = GOVERNMENT_SOURCE_REGISTRY['SRC-RJSC-COMPANY-2023'];
  const names = Math.max(1, Math.min(5, Math.floor(proposedNamesCount || 1)));

  const tierTable: Record<
    RjscAuthorizedCapitalTier,
    { label: string; regFilingBase: number; stampDuty: number }
  > = {
    up_to_10_lakh: {
      label: 'Authorized Capital up to BDT 10,00,000 (১০ লক্ষ টাকা পর্যন্ত)',
      regFilingBase: 3550, // Capital reg fee + 5 statutory forms (5 × 240) + digital cert
      stampDuty: 5000,
    },
    above_10_lakh_to_30_lakh: {
      label: 'Authorized Capital BDT 10,00,001 to 30,00,000 (৩০ লক্ষ টাকা পর্যন্ত)',
      regFilingBase: 5150,
      stampDuty: 10000,
    },
    above_30_lakh_to_50_lakh: {
      label: 'Authorized Capital BDT 30,00,001 to 50,00,000 (৫০ লক্ষ টাকা পর্যন্ত)',
      regFilingBase: 6750,
      stampDuty: 10000,
    },
    above_50_lakh_to_1_crore: {
      label: 'Authorized Capital BDT 50,00,001 to 1,00,00,000 (১ কোটি টাকা পর্যন্ত)',
      regFilingBase: 10750,
      stampDuty: 10000,
    },
    above_1_crore_to_3_crore: {
      label: 'Authorized Capital BDT 1,00,00,001 to 3,00,00,000 (৩ কোটি টাকা পর্যন্ত)',
      regFilingBase: 19250,
      stampDuty: 10000,
    },
  };

  const tier = tierTable[capitalTier];
  const nameClearanceBaseBdt = 600 * names;
  const nameClearanceVatBdt = Math.round(nameClearanceBaseBdt * 0.15);

  const registrationAndFilingFeeBaseBdt = tier.regFilingBase;
  const registrationAndFilingVatBdt = Math.round(registrationAndFilingFeeBaseBdt * 0.15);
  const govtStampDutyBdt = tier.stampDuty;

  const totalStatutoryRjscCostBdt =
    nameClearanceBaseBdt +
    nameClearanceVatBdt +
    registrationAndFilingFeeBaseBdt +
    registrationAndFilingVatBdt +
    govtStampDutyBdt;

  return {
    capitalTierLabel: tier.label,
    proposedNamesCount: names,
    nameClearanceBaseBdt,
    nameClearanceVatBdt,
    registrationAndFilingFeeBaseBdt,
    registrationAndFilingVatBdt,
    govtStampDutyBdt,
    totalStatutoryRjscCostBdt,
    source,
  };
}

// ==========================================
// 5. CITIZEN SERVICE READINESS, ATTESTATION & ELIGIBILITY CHECKER
// ==========================================

export type CitizenReadinessModuleId =
  | 'police_clearance'
  | 'bdris_correction'
  | 'old_age_allowance'
  | 'mofa_attestation_bmet'
  | 'fire_doe_business'
  | 'working_day_deadline';

export interface GovernedConditionCheck {
  id: string;
  conditionLabel: string;
  passed: boolean | null; // null = insufficient information
  detail: string;
}

export interface GovernedReadinessResult {
  outcome: GovernmentEligibilityOutcome;
  outcomeBadgeLabel: string;
  summaryExplanation: string;
  statutoryFeeBdt: number | null;
  challanOrPortalCode?: string;
  checkedConditions: GovernedConditionCheck[];
  requiredDocuments: DocumentChecklistItem[];
  source: GovernmentSourceRecord;
}

export interface PoliceClearanceReadinessInput {
  hasValidPassport: boolean;
  passportRemainingMonths: number;
  addressMatchesPoliceJurisdiction: boolean;
  applicantCurrentlyAbroad: boolean;
  hasEmbassyAttestedPassportCopy: boolean;
}

export function evaluatePoliceClearanceReadiness(
  input: PoliceClearanceReadinessInput
): GovernedReadinessResult {
  const source = GOVERNMENT_SOURCE_REGISTRY['SRC-POLICE-PCC-2024'];

  if (!Number.isFinite(input.passportRemainingMonths) || input.passportRemainingMonths < 0) {
    return {
      outcome: 'insufficient_information',
      outcomeBadgeLabel: 'Insufficient Information',
      summaryExplanation:
        'Please enter a valid remaining passport validity in months to evaluate Police Clearance application readiness.',
      statutoryFeeBdt: 500,
      challanOrPortalCode: '1-2201-0001-2681',
      checkedConditions: [],
      requiredDocuments: [],
      source,
    };
  }

  const condPassportValid = input.hasValidPassport && input.passportRemainingMonths >= 3;
  const condJurisdiction = input.addressMatchesPoliceJurisdiction;
  const condAbroadAttestation =
    !input.applicantCurrentlyAbroad || input.hasEmbassyAttestedPassportCopy;

  const checkedConditions: GovernedConditionCheck[] = [
    {
      id: 'pcc-passport-validity',
      conditionLabel: 'Valid Passport with at least 3 Months Remaining Validity',
      passed: condPassportValid,
      detail: condPassportValid
        ? `Passport has ${input.passportRemainingMonths} months remaining validity (meets ≥3 months rule).`
        : 'Bangladesh Police PCC portal requires a valid passport with at least 3 months remaining validity.',
    },
    {
      id: 'pcc-jurisdiction',
      conditionLabel: 'Present or Permanent Address Inside Verifying Police Thana Jurisdiction',
      passed: condJurisdiction,
      detail: condJurisdiction
        ? 'Address in passport/application matches the verifying Metropolitan or District Police jurisdiction.'
        : 'At least one address (Present or Permanent) must be verifiable by the selected Police Station (Thana).',
    },
    {
      id: 'pcc-abroad-attestation',
      conditionLabel: 'Passport Bio-Page Attestation (Bangladesh Embassy if Applying from Abroad)',
      passed: condAbroadAttestation,
      detail: input.applicantCurrentlyAbroad
        ? condAbroadAttestation
          ? 'Embassy/High Commission attested passport bio-page is ready for upload.'
          : 'Applicants residing abroad must upload a passport bio-page attested by the Bangladesh Embassy / High Commission.'
        : 'Local application inside Bangladesh (First-Class Gazette Officer attestation if requested).',
    },
  ];

  const allPassed = checkedConditions.every((c) => c.passed === true);
  const failedItem = checkedConditions.find((c) => c.passed === false);

  return {
    outcome: allPassed
      ? 'potentially_meets_published_conditions'
      : 'does_not_meet_specific_condition',
    outcomeBadgeLabel: allPassed
      ? 'Potentially Meets Published Conditions'
      : 'Does Not Meet Specific Published Condition',
    summaryExplanation: allPassed
      ? 'Your preliminary documents satisfy the published pcc.police.gov.bd application conditions. Final certificate issuance depends on Thana police record verification.'
      : `Prerequisite attention needed: ${failedItem?.detail}`,
    statutoryFeeBdt: 500,
    challanOrPortalCode: 'Treasury Challan Code: 1-2201-0001-2681 (BDT 500)',
    checkedConditions,
    requiredDocuments: [
      {
        id: 'pcc-doc-passport',
        title: 'Scanned Passport Bio-Data Page (JPG/PDF ≤ 200 KB)',
        titleBn: 'পাসপোর্টের তথ্য পাতার স্পষ্ট স্ক্যান কপি (অনধিক ২০০ কেবি)',
        requirementLevel: 'mandatory',
        conditionNote: 'Use VibeDesk Image Resizer (/images/resize-image/) to keep scan ≤ 200 KB.',
      },
      {
        id: 'pcc-doc-challan',
        title: 'BDT 500 Treasury Challan (Code 1-2201-0001-2681) Paid via Sonali Bank / e-Challan',
        titleBn: '১-২২০১-০০০১-২৬৮১ কোডে ৫০০ টাকার ট্রেজারি চালান / অনলাইন চালান কপি',
        requirementLevel: 'mandatory',
        conditionNote: 'Upload the verified Challan copy on pcc.police.gov.bd.',
      },
      {
        id: 'pcc-doc-nid',
        title: 'National ID Card (NID) or Birth Registration Certificate Copy',
        titleBn: 'জাতীয় পরিচয়পত্র (NID) বা জন্ম নিবন্ধন সনদের কপি',
        requirementLevel: 'conditional',
        conditionNote: 'Supporting proof of permanent/present address during Thana verification.',
      },
    ],
    source,
  };
}

export interface OldAgeAllowanceEligibilityInput {
  gender: 'male' | 'female' | 'unspecified';
  ageYears: number;
  annualPersonalIncomeBdt: number;
  isGovernmentPensioner: boolean;
  receivesOtherRecurringGovtCashAllowance: boolean;
}

export function evaluateOldAgeAllowanceEligibility(
  input: OldAgeAllowanceEligibilityInput
): GovernedReadinessResult {
  const source = GOVERNMENT_SOURCE_REGISTRY['SRC-DSS-OAA-2024'];

  if (
    input.gender === 'unspecified' ||
    !Number.isFinite(input.ageYears) ||
    input.ageYears <= 0 ||
    !Number.isFinite(input.annualPersonalIncomeBdt) ||
    input.annualPersonalIncomeBdt < 0
  ) {
    return {
      outcome: 'insufficient_information',
      outcomeBadgeLabel: 'Insufficient Information',
      summaryExplanation:
        'Please specify applicant gender, age in completed years, and approximate annual personal income to check published DSS Old Age Allowance criteria.',
      statutoryFeeBdt: 0,
      checkedConditions: [],
      requiredDocuments: [],
      source,
    };
  }

  const minAgeRequired = input.gender === 'female' ? 62 : 65;
  const agePassed = input.ageYears >= minAgeRequired;
  const incomePassed = input.annualPersonalIncomeBdt <= 10000;
  const notPensioner = !input.isGovernmentPensioner;
  const noDuplicateAllowance = !input.receivesOtherRecurringGovtCashAllowance;

  const checkedConditions: GovernedConditionCheck[] = [
    {
      id: 'oaa-age',
      conditionLabel: `Statutory Minimum Age (${minAgeRequired}+ Years for ${
        input.gender === 'female' ? 'Female' : 'Male'
      } Citizens)`,
      passed: agePassed,
      detail: agePassed
        ? `Applicant age (${input.ageYears} years) meets the statutory minimum of ${minAgeRequired} years.`
        : `Applicant age (${input.ageYears} years) is below the statutory minimum of ${minAgeRequired} years for ${input.gender} citizens.`,
    },
    {
      id: 'oaa-income',
      conditionLabel: 'Annual Personal Income Threshold (≤ BDT 10,000 / Year)',
      passed: incomePassed,
      detail: incomePassed
        ? `Reported annual personal income (BDT ${input.annualPersonalIncomeBdt.toLocaleString()}) is within the DSS manual threshold.`
        : `Reported annual personal income (BDT ${input.annualPersonalIncomeBdt.toLocaleString()}) exceeds the published BDT 10,000 annual limit.`,
    },
    {
      id: 'oaa-pension',
      conditionLabel: 'Not a Retired Government Pension Recipient',
      passed: notPensioner,
      detail: notPensioner
        ? 'Applicant is not a retired government employee receiving a pension.'
        : 'Retired government employees receiving a regular government pension are excluded under DSS guidelines.',
    },
    {
      id: 'oaa-duplicate',
      conditionLabel: 'Not Receiving Another Recurring Government Social Cash Allowance',
      passed: noDuplicateAllowance,
      detail: noDuplicateAllowance
        ? 'No conflicting recurring government social cash grant reported.'
        : 'Recipients of other regular government social security cash grants are excluded from dual enrollment.',
    },
  ];

  const allPassed = checkedConditions.every((c) => c.passed === true);
  const firstFailed = checkedConditions.find((c) => c.passed === false);

  return {
    outcome: allPassed
      ? 'potentially_meets_published_conditions'
      : 'does_not_meet_specific_condition',
    outcomeBadgeLabel: allPassed
      ? 'Potentially Meets Published Conditions'
      : 'Does Not Meet Specific Published Condition',
    summaryExplanation: allPassed
      ? 'The applicant potentially meets the published Department of Social Services (DSS) statutory criteria. Note: Final enrollment is determined by the Union/Municipality/Ward implementation committee based on age priority, physical vulnerability, and ward quota.'
      : `Does not meet statutory condition: ${firstFailed?.detail}`,
    statutoryFeeBdt: 0,
    challanOrPortalCode: 'Free Application via DSS MIS (mis.bhata.gov.bd) during open enrollment',
    checkedConditions,
    requiredDocuments: [
      {
        id: 'oaa-nid',
        title: 'National ID Card (NID) Verifying Date of Birth & Ward Address',
        titleBn: 'বয়স ও স্থায়ী ঠিকানা প্রমাণের জন্য জাতীয় পরিচয়পত্র (NID)',
        requirementLevel: 'mandatory',
        conditionNote: 'Age is calculated strictly from the Date of Birth printed on the NID.',
      },
      {
        id: 'oaa-mfs',
        title: 'Active Mobile Financial Service (Nagad / bKash) Account Registered in Applicant’s Own NID',
        titleBn: 'আবেদনকারীর নিজ এনআইডিতে নিবন্ধিত সচল মোবাইল ব্যাংকিং (নগদ/বিকাশ) হিসাব',
        requirementLevel: 'mandatory',
        conditionNote: 'Required for G2P (Government-to-Person) direct allowance disbursement.',
      },
    ],
    source,
  };
}

export interface BdrisCorrectionReadinessInput {
  is17DigitOnlineRecord: boolean;
  correctionTargets: {
    correctSelfOrParentName: boolean;
    correctDateOfBirth: boolean;
    correctAddressOrOther: boolean;
  };
  requestBilingualCertificateCopy: boolean;
}

export function evaluateBdrisCorrectionReadiness(
  input: BdrisCorrectionReadinessInput
): GovernedReadinessResult {
  const source = GOVERNMENT_SOURCE_REGISTRY['SRC-BDRIS-BIRTH-2024'];
  const { correctSelfOrParentName, correctDateOfBirth, correctAddressOrOther } =
    input.correctionTargets;

  if (!correctSelfOrParentName && !correctDateOfBirth && !correctAddressOrOther) {
    return {
      outcome: 'insufficient_information',
      outcomeBadgeLabel: 'Insufficient Information',
      summaryExplanation:
        'Select at least one correction field (Name, Date of Birth, or Address) to compute the official BDRIS correction fee and document list.',
      statutoryFeeBdt: null,
      checkedConditions: [],
      requiredDocuments: [],
      source,
    };
  }

  let statutoryFeeBdt = 0;
  if (correctDateOfBirth) statutoryFeeBdt += 100;
  if (correctSelfOrParentName || correctAddressOrOther) statutoryFeeBdt += 50;
  if (input.requestBilingualCertificateCopy) statutoryFeeBdt += 100;

  const checkedConditions: GovernedConditionCheck[] = [
    {
      id: 'bdris-17-digit',
      conditionLabel: '17-Digit Online BDRIS Birth Registration Number Available',
      passed: input.is17DigitOnlineRecord,
      detail: input.is17DigitOnlineRecord
        ? '17-digit online birth record can be looked up directly on bdris.gov.bd for correction.'
        : 'Handwritten or 16-digit legacy birth certificates must first be digitized into a 17-digit online BDRIS record at the Registrar office before online correction.',
    },
  ];

  const requiredDocuments: DocumentChecklistItem[] = [];
  if (correctDateOfBirth || correctSelfOrParentName) {
    requiredDocuments.push({
      id: 'bdris-jsc-ssc',
      title: 'JSC / SSC / Equivalent Academic Board Certificate or Primary School / EPI Card (For Children)',
      titleBn: 'জেএসসি / এসএসসি সনদ অথবা শিশুদের ক্ষেত্রে ইপিআই (টিকাদান) কার্ড বা বিদ্যালয়ের প্রত্যয়ন',
      requirementLevel: 'mandatory',
      conditionNote: 'Primary documentary evidence required by the Registrar for DOB or Name correction.',
    });
  }
  if (correctSelfOrParentName) {
    requiredDocuments.push({
      id: 'bdris-parents-brc-nid',
      title: 'Parents’ Online 17-Digit Birth Registration Certificates & NID Copies',
      titleBn: 'পিতা ও মাতার অনলাইন জন্ম নিবন্ধন সনদ ও জাতীয় পরিচয়পত্রের (NID) কপি',
      requirementLevel: 'mandatory',
      conditionNote: 'Parent names on the child’s certificate must match the parents’ own BDRIS/NID records.',
    });
  }
  if (correctAddressOrOther) {
    requiredDocuments.push({
      id: 'bdris-holding-tax',
      title: 'Holding Tax Receipt / Land Deed or Utility Bill Proving Permanent/Current Address',
      titleBn: 'হোল্ডিং ট্যাক্স রশিদ, জমির দলিল বা ইউটিলিটি বিলের কপি (ঠিকানা সংশোধনের জন্য)',
      requirementLevel: 'mandatory',
      conditionNote: 'Required when correcting permanent or birth address.',
    });
  }

  return {
    outcome: input.is17DigitOnlineRecord
      ? 'potentially_meets_published_conditions'
      : 'does_not_meet_specific_condition',
    outcomeBadgeLabel: input.is17DigitOnlineRecord
      ? 'Potentially Meets Published Conditions'
      : 'Digitization Required First (17-Digit BDRIS)',
    summaryExplanation: input.is17DigitOnlineRecord
      ? `Official BDRIS statutory fee is BDT ${statutoryFeeBdt} (DOB correction: BDT 100; Name/Address correction: BDT 50; Bilingual certificate reprint: BDT 100 if selected).`
      : 'Your birth record must first be converted to a 17-digit online BDRIS entry by your Union Parishad, Municipality, or City Corporation Zone office before submitting an online correction.',
    statutoryFeeBdt,
    challanOrPortalCode: 'Online Application Portal: bdris.gov.bd',
    checkedConditions,
    requiredDocuments,
    source,
  };
}

// ==========================================
// 6. BANGLADESH GOVERNMENT WORKING-DAY DEADLINE ENGINE (Asia/Dhaka)
// ==========================================

/**
 * Verified fixed & gazetted Bangladesh public holiday dates (YYYY-MM-DD) for 2026–2027
 * used for deterministic working-day calculation (Sunday–Thursday working week,
 * Friday & Saturday official weekend).
 */
export const BD_PUBLIC_HOLIDAYS_ISO: Record<string, string> = {
  '2026-02-21': 'Shaheed Day & International Mother Language Day',
  '2026-03-17': 'Birthday of Father of the Nation / National Children’s Day',
  '2026-03-20': 'Eid-ul-Fitr Holiday',
  '2026-03-21': 'Eid-ul-Fitr Day',
  '2026-03-22': 'Eid-ul-Fitr Holiday',
  '2026-03-26': 'Independence & National Day',
  '2026-04-14': 'Pahela Baishakh (Bangla New Year)',
  '2026-05-01': 'May Day (International Workers’ Day)',
  '2026-05-27': 'Eid-ul-Adha Holiday',
  '2026-05-28': 'Eid-ul-Adha Day',
  '2026-05-29': 'Eid-ul-Adha Holiday',
  '2026-06-26': 'Ashura',
  '2026-08-26': 'Eid-e-Miladunnabi',
  '2026-09-04': 'Janmashtami',
  '2026-10-21': 'Durga Puja (Bijoya Dashami)',
  '2026-12-16': 'Victory Day of Bangladesh',
  '2026-12-25': 'Christmas Day',
  '2027-02-21': 'Shaheed Day & International Mother Language Day',
  '2027-03-26': 'Independence & National Day',
  '2027-04-14': 'Pahela Baishakh (Bangla New Year)',
  '2027-05-01': 'May Day',
  '2027-12-16': 'Victory Day of Bangladesh',
  '2027-12-25': 'Christmas Day',
};

export interface BdWorkingDayDeadlineResult {
  valid: boolean;
  error?: string;
  submissionDateIso: string;
  workingDaysAdded: number;
  expectedCompletionDateIso: string;
  expectedCompletionDayName: string;
  totalCalendarDaysElapsed: number;
  weekendDaysSkipped: number; // Friday & Saturday
  publicHolidaysSkipped: Array<{ dateIso: string; title: string }>;
}

const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function calculateBdWorkingDayDeadline(
  submissionDateIso: string,
  workingDaysToAdd: number
): BdWorkingDayDeadlineResult {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(submissionDateIso.trim());
  if (!match) {
    return {
      valid: false,
      error: 'Please provide a valid submission date in YYYY-MM-DD format.',
      submissionDateIso,
      workingDaysAdded: 0,
      expectedCompletionDateIso: '',
      expectedCompletionDayName: '',
      totalCalendarDaysElapsed: 0,
      weekendDaysSkipped: 0,
      publicHolidaysSkipped: [],
    };
  }

  const targetWorkingDays = Math.max(0, Math.min(365, Math.floor(workingDaysToAdd || 0)));
  const cursor = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  );

  let remainingWorkingDays = targetWorkingDays;
  let totalCalendarDaysElapsed = 0;
  let weekendDaysSkipped = 0;
  const publicHolidaysSkipped: Array<{ dateIso: string; title: string }> = [];

  while (remainingWorkingDays > 0) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    totalCalendarDaysElapsed++;

    const dayOfWeek = cursor.getUTCDay(); // 0 = Sun ... 5 = Fri, 6 = Sat
    const iso = cursor.toISOString().slice(0, 10);

    // In Bangladesh government offices, Friday (5) and Saturday (6) are official weekend days
    if (dayOfWeek === 5 || dayOfWeek === 6) {
      weekendDaysSkipped++;
      continue;
    }

    const holidayTitle = BD_PUBLIC_HOLIDAYS_ISO[iso];
    if (holidayTitle) {
      publicHolidaysSkipped.push({ dateIso: iso, title: holidayTitle });
      continue;
    }

    remainingWorkingDays--;
  }

  const expectedCompletionDateIso = cursor.toISOString().slice(0, 10);
  const expectedCompletionDayName = WEEKDAY_NAMES[cursor.getUTCDay()];

  return {
    valid: true,
    submissionDateIso,
    workingDaysAdded: targetWorkingDays,
    expectedCompletionDateIso,
    expectedCompletionDayName,
    totalCalendarDaysElapsed,
    weekendDaysSkipped,
    publicHolidaysSkipped,
  };
}
