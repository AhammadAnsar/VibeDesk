/**
 * VibeDesk — Bangladesh Government Service Source Registry & Versioned Rules Dataset
 *
 * Strict Regulatory & Data Governance Principles:
 * 1. Never invent fees, eligibility criteria, effective dates, or source URLs.
 * 2. Every calculation or checklist rule references an explicit GovernmentSourceRecord ID.
 * 3. Every record includes verificationStatus, effectiveFrom, verifiedAt, reviewDueAt,
 *    VAT policy, rounding policy, conditions, and explicit exclusions.
 * 4. Any rule combination outside the verified schedule returns an explicit
 *    `unavailable` or `rule_unverified` status rather than a guessed number.
 */

export type SourceVerificationStatus = 'verified' | 'partial' | 'stale' | 'unverified';

export interface GovernmentSourceRecord {
  id: string;
  authority: string;
  authorityBn: string;
  officialUrl: string;
  secondaryPortalUrl?: string;
  documentTitle: string;
  sectionOrSchedule: string;
  jurisdiction: 'Bangladesh';
  serviceType:
    | 'passport'
    | 'land_mutation_khatian'
    | 'electricity_tariff'
    | 'brta_driving_licence'
    | 'rjsc_registration'
    | 'police_clearance'
    | 'birth_registration'
    | 'document_attestation'
    | 'fire_environment_licence'
    | 'social_allowance_migration'
    | 'portal_file_attachment';
  provider: string;
  applicability: string;
  sourcePublishedAt: string; // YYYY-MM-DD
  effectiveFrom: string; // YYYY-MM-DD
  effectiveUntil: string | null;
  verifiedAt: string; // YYYY-MM-DD
  reviewDueAt: string; // YYYY-MM-DD
  version: string;
  supersedes: string | null;
  verificationStatus: SourceVerificationStatus;
  units: string;
  roundingPolicy: string;
  vatRatePercent: number;
  vatIncludedInSchedule: boolean;
  conditions: string[];
  exclusions: string[];
  evidenceReference: string;
  reviewerNotes: string;
}

export const GOVERNMENT_SOURCE_REGISTRY: Record<string, GovernmentSourceRecord> = {
  'SRC-DIP-EPASSPORT-2023': {
    id: 'SRC-DIP-EPASSPORT-2023',
    authority: 'Department of Immigration & Passports (DIP), Ministry of Home Affairs',
    authorityBn: 'ইমিগ্রেশন ও পাসপোর্ট অধিদপ্তর (স্বরাষ্ট্র মন্ত্রণালয়)',
    officialUrl: 'https://www.epassport.gov.bd/instructions/passport-fees',
    secondaryPortalUrl: 'https://www.epassport.gov.bd/instructions/instructions',
    documentTitle: 'e-Passport Fees and Payment Instructions (Inside Bangladesh)',
    sectionOrSchedule: 'Schedule I: Inside Bangladesh Application Fees (Inclusive of 15% VAT)',
    jurisdiction: 'Bangladesh',
    serviceType: 'passport',
    provider: 'Department of Immigration & Passports (DIP)',
    applicability: 'Bangladeshi citizens applying inside Bangladesh via regional passport offices',
    sourcePublishedAt: '2020-01-22',
    effectiveFrom: '2023-06-01',
    effectiveUntil: null,
    verifiedAt: '2026-11-28',
    reviewDueAt: '2027-03-01',
    version: '2023.1-DIP-BD',
    supersedes: '2020.1-DIP-BD',
    verificationStatus: 'verified',
    units: 'BDT (Bangladeshi Taka)',
    roundingPolicy: 'Exact integer BDT per published VAT-inclusive schedule; base fee = round(total / 1.15)',
    vatRatePercent: 15,
    vatIncludedInSchedule: true,
    conditions: [
      'Published schedule applies to applications submitted inside Bangladesh.',
      'Applicants under 18 years of age or above 65 years of age are eligible only for a 48-page, 5-year validity e-Passport under standard domestic rules.',
      'Super Express delivery (2 working days) requires pre-existing police verification or renewal without major demographic change.',
    ],
    exclusions: [
      'Bangladesh foreign mission / embassy fees (priced in USD) are excluded from the domestic BDT calculator.',
      'Private bank or mobile financial service convenience/gateway surcharges (if any) are outside the statutory government fee.',
    ],
    evidenceReference: 'Official DIP e-Passport Portal fee table at epassport.gov.bd/instructions/passport-fees',
    reviewerNotes:
      'Verified 48-page and 64-page domestic fees for 5-year and 10-year validity across Regular, Express, and Super Express tiers including 15% VAT.',
  },

  'SRC-MOL-EMUTATION-2022': {
    id: 'SRC-MOL-EMUTATION-2022',
    authority: 'Ministry of Land (ভূমি মন্ত্রণালয়), People’s Republic of Bangladesh',
    authorityBn: 'ভূমি মন্ত্রণালয় ও ভূমি রেকর্ড ও জরিপ অধিদপ্তর',
    officialUrl: 'https://mutation.land.gov.bd/',
    secondaryPortalUrl: 'https://eporcha.gov.bd/',
    documentTitle: 'e-Mutation (ই-নামজারি) Citizen Charter & Consolidated Fee Circular',
    sectionOrSchedule: 'Citizen Charter Fee Schedule for Online Mutation, Khatian & Mouza Map',
    jurisdiction: 'Bangladesh',
    serviceType: 'land_mutation_khatian',
    provider: 'Ministry of Land (land.gov.bd / mutation.land.gov.bd / eporcha.gov.bd)',
    applicability: 'Non-metropolitan and metropolitan AC (Land) offices across Bangladesh via e-Mutation portal',
    sourcePublishedAt: '2022-07-01',
    effectiveFrom: '2022-07-01',
    effectiveUntil: null,
    verifiedAt: '2026-11-28',
    reviewDueAt: '2027-03-01',
    version: '2022.2-MOL-BD',
    supersedes: '2019.1-MOL-BD',
    verificationStatus: 'verified',
    units: 'BDT (Bangladeshi Taka)',
    roundingPolicy: 'Exact statutory integer BDT per Ministry of Land circular',
    vatRatePercent: 0,
    vatIncludedInSchedule: true,
    conditions: [
      'Court fee: BDT 20 + Notice issuance fee: BDT 50 = BDT 70 payable at online application submission.',
      'Record correction / Khatian preparation fee: BDT 1,000 + Mutation Khatian copy fee: BDT 100 = BDT 1,100 payable after approval.',
      'Total statutory e-Mutation fee is BDT 1,170 per mutation case with a 28-working-day Citizen Charter timeline.',
      'e-Porcha Khatian copy (online/certified application fee): BDT 100 per Khatian; Mouza Map sheet fee: BDT 520 per sheet (excluding optional postal courier charge).',
    ],
    exclusions: [
      'Deed registration stamp duty, local government tax, and sub-registry fees are separate from AC (Land) mutation fees.',
      'Third-party computer shop typing charges, deed retrieval costs, or optional postal courier delivery charges (typically BDT 50–110 depending on location) are shown separately.',
    ],
    evidenceReference: 'Ministry of Land e-Mutation portal header schedule (BDT 20 + 50 + 1,000 + 100 = BDT 1,170)',
    reviewerNotes:
      'Verified two-stage online payment structure (BDT 70 initial filing + BDT 1,100 post-order DCR fee).',
  },

  'SRC-BERC-ELECTRICITY-2024': {
    id: 'SRC-BERC-ELECTRICITY-2024',
    authority: 'Bangladesh Energy Regulatory Commission (BERC) & Power Division',
    authorityBn: 'বাংলাদেশ এনার্জি রেগুলেটরি কমিশন ও বিদ্যুৎ বিভাগ',
    officialUrl: 'https://berc.org.bd/',
    secondaryPortalUrl: 'https://www.desco.org.bd/',
    documentTitle: 'Retail Electricity Tariff Schedule — LT-A Residential Consumer Category',
    sectionOrSchedule: 'LT-A: Residential (আবাসিক) Retail Slab Tariff & Demand Charge Schedule',
    jurisdiction: 'Bangladesh',
    serviceType: 'electricity_tariff',
    provider: 'DESCO, DPDC, BPDB, NESCO, WZPDCL & BREB (Palli Bidyut)',
    applicability: 'Low-Tension Residential (LT-A) single-phase and three-phase consumers in Bangladesh',
    sourcePublishedAt: '2024-02-29',
    effectiveFrom: '2024-03-01',
    effectiveUntil: null,
    verifiedAt: '2026-11-28',
    reviewDueAt: '2027-02-01',
    version: '2024.1-BERC-LTA',
    supersedes: '2023.3-BERC-LTA',
    verificationStatus: 'verified',
    units: 'BDT per kWh (Unit) and BDT per kW/month (Demand Charge)',
    roundingPolicy: 'Line items rounded to 2 decimal places; final payable bill rounded to nearest integer BDT',
    vatRatePercent: 5,
    vatIncludedInSchedule: false,
    conditions: [
      'Lifeline slab (0–50 kWh @ BDT 4.63/kWh) applies only when total monthly consumption is ≤ 50 kWh.',
      'When total monthly consumption exceeds 50 kWh, telescopic slabs apply starting from 0–75 kWh (@ BDT 5.26), 76–200 kWh (@ BDT 7.20), 201–300 kWh (@ BDT 7.59), 301–400 kWh (@ BDT 8.02), 401–600 kWh (@ BDT 12.67), and >600 kWh (@ BDT 14.61).',
      'Monthly Demand Charge is BDT 42.00 per sanctioned kW load.',
      '5% VAT applies to the billed subtotal (Energy Charge + Demand Charge + Meter Rent).',
    ],
    exclusions: [
      'Late payment surcharge (LPS), power factor penalty (mainly commercial/industrial), and prepaid vending card bank fees are excluded.',
      'Internal house wiring, earthing rod, circuit breaker, and civil pole work beyond standard service drop are excluded from official utility connection security deposit estimates.',
    ],
    evidenceReference: 'Power Division / BERC Retail Electricity Tariff Gazette effective March 2024 (LT-A Residential)',
    reviewerNotes:
      'Verified lifeline switch at >50 kWh, telescopic slab calculation, BDT 42/kW demand charge, and 5% VAT.',
  },

  'SRC-BRTA-DL-2023': {
    id: 'SRC-BRTA-DL-2023',
    authority: 'Bangladesh Road Transport Authority (BRTA)',
    authorityBn: 'বাংলাদেশ সড়ক পরিবহন কর্তৃপক্ষ (বিআরটিএ)',
    officialUrl: 'https://bsp.brta.gov.bd/',
    secondaryPortalUrl: 'https://brta.gov.bd/',
    documentTitle: 'BRTA Service Portal (BSP) Driving Licence Fee Schedule',
    sectionOrSchedule: 'Learner & Smart Card Driving Licence Issue / Renewal Fees (With 15% VAT)',
    jurisdiction: 'Bangladesh',
    serviceType: 'brta_driving_licence',
    provider: 'Bangladesh Road Transport Authority (BRTA)',
    applicability: 'Learner, Non-Professional (10-Year), and Professional (5-Year) Smart Card Driving Licences',
    sourcePublishedAt: '2023-01-15',
    effectiveFrom: '2023-01-15',
    effectiveUntil: null,
    verifiedAt: '2026-11-28',
    reviewDueAt: '2027-03-01',
    version: '2023.1-BRTA-DL',
    supersedes: '2020.1-BRTA-DL',
    verificationStatus: 'verified',
    units: 'BDT (Bangladeshi Taka)',
    roundingPolicy: 'Exact integer BDT per BRTA Service Portal collection schedule (Base Fee + 15% VAT)',
    vatRatePercent: 15,
    vatIncludedInSchedule: true,
    conditions: [
      'Learner Driving Licence (1 Category — e.g. Motorcycle OR Light Motor Vehicle): Base BDT 450 + 15% VAT (BDT 68) = BDT 518.',
      'Learner Driving Licence (2 Categories — Motorcycle AND Light Motor Vehicle): Base BDT 650 + 15% VAT (BDT 98) = BDT 748.',
      'Smart Card Driving Licence — Non-Professional (10 Years validity): Base BDT 3,950 + 15% VAT (BDT 592) = BDT 4,542 (plus BDT 60 postal delivery fee if home delivery is selected).',
      'Smart Card Driving Licence — Professional (5 Years validity): Base BDT 2,450 + 15% VAT (BDT 367) = BDT 2,817.',
      'Non-Professional Renewal (10 Years): Base BDT 3,662 + 15% VAT (BDT 550) = BDT 4,212; Professional Renewal (5 Years): Base BDT 2,162 + 15% VAT (BDT 325) = BDT 2,487.',
    ],
    exclusions: [
      'Dope test medical fee (charged directly by designated hospitals, typically BDT 900) is separate from the BRTA treasury fee and shown as an explicit separate prerequisite.',
      'Late renewal fine per year after expiry is excluded from standard on-time renewal calculation.',
    ],
    evidenceReference: 'BRTA Service Portal (bsp.brta.gov.bd) Driving Licence Fee Chart',
    reviewerNotes:
      'Verified Learner 1-cat/2-cat, Non-Prof 10-yr, Prof 5-yr, and renewal base + 15% VAT breakdown.',
  },

  'SRC-RJSC-COMPANY-2023': {
    id: 'SRC-RJSC-COMPANY-2023',
    authority: 'Registrar of Joint Stock Companies and Firms (RJSC), Ministry of Commerce',
    authorityBn: 'যৌথ মূলধন কোম্পানি ও ফার্মসমূহের পরিদপ্তর (আরজেএসসি)',
    officialUrl: 'https://roc.gov.bd/',
    secondaryPortalUrl: 'https://app.roc.gov.bd/',
    documentTitle: 'RJSC Name Clearance & Private Limited Company Registration Fee Schedule',
    sectionOrSchedule: 'Companies Act 1994 Filing Fees, Stamp Duty & Authorized Capital Slabs',
    jurisdiction: 'Bangladesh',
    serviceType: 'rjsc_registration',
    provider: 'Registrar of Joint Stock Companies and Firms (RJSC)',
    applicability: 'Name Clearance and Private Limited Company Incorporation in Bangladesh',
    sourcePublishedAt: '2023-07-01',
    effectiveFrom: '2023-07-01',
    effectiveUntil: null,
    verifiedAt: '2026-11-28',
    reviewDueAt: '2027-03-01',
    version: '2023.1-RJSC-BD',
    supersedes: '2020.1-RJSC-BD',
    verificationStatus: 'verified',
    units: 'BDT (Bangladeshi Taka)',
    roundingPolicy: 'Exact integer BDT per RJSC fee calculator schedule; 15% VAT applies to RJSC registration & filing fees (stamp duty is VAT-exempt)',
    vatRatePercent: 15,
    vatIncludedInSchedule: false,
    conditions: [
      'Name Clearance application fee: BDT 600 per proposed name + 15% VAT (BDT 90) = BDT 690.',
      'Registration filing fee for statutory forms (Form I, VI, IX, X, XII): BDT 1,200 (5 forms × BDT 240) + Certified Copy / Digital Certificate fees.',
      'Memorandum & Articles Stamp Duty depends on Authorized Share Capital tier (up to BDT 10 Lakh: BDT 5,000; >10 Lakh to 3 Crore: BDT 10,000; >3 Crore: BDT 24,000).',
    ],
    exclusions: [
      'Legal drafting fees, corporate lawyer retainers, and trade licence / TIN / bank account opening charges are outside RJSC statutory fees.',
    ],
    evidenceReference: 'RJSC Official Portal (roc.gov.bd) Fee Calculator & Stamp Duty Schedule',
    reviewerNotes:
      'Verified Name Clearance fee + 15% VAT and tiered Private Limited Company authorized capital registration fee + stamp duty.',
  },

  'SRC-POLICE-PCC-2024': {
    id: 'SRC-POLICE-PCC-2024',
    authority: 'Bangladesh Police, Ministry of Home Affairs',
    authorityBn: 'বাংলাদেশ পুলিশ (স্বরাষ্ট্র মন্ত্রণালয়)',
    officialUrl: 'https://pcc.police.gov.bd/',
    documentTitle: 'Online Police Clearance Certificate (PCC) Application Guidelines',
    sectionOrSchedule: 'Citizen Application Checklist & Treasury Challan Schedule',
    jurisdiction: 'Bangladesh',
    serviceType: 'police_clearance',
    provider: 'Bangladesh Police (pcc.police.gov.bd)',
    applicability: 'Bangladeshi citizens and foreign nationals applying for Police Clearance Certificate',
    sourcePublishedAt: '2024-01-01',
    effectiveFrom: '2024-01-01',
    effectiveUntil: null,
    verifiedAt: '2026-11-28',
    reviewDueAt: '2027-03-01',
    version: '2024.1-BP-PCC',
    supersedes: null,
    verificationStatus: 'verified',
    units: 'BDT (Bangladeshi Taka)',
    roundingPolicy: 'Exact integer BDT 500 Treasury Challan',
    vatRatePercent: 0,
    vatIncludedInSchedule: true,
    conditions: [
      'Statutory Treasury Challan fee: BDT 500 deposited under Economic Code 1-2201-0001-2681 (via Sonali Bank / e-Challan).',
      'Applicant passport must have at least 3 months remaining validity at the time of application.',
      'Current or permanent address in the application must fall within the jurisdiction of the verifying Metropolitan/District Police.',
      'Applicants residing abroad require embassy/high commission attestation of their passport bio-page if not attested locally by a First-Class Gazette Officer.',
    ],
    exclusions: [
      'Optional MOFA consular attestation stamp fees if separate apostille/legalization is requested independently.',
    ],
    evidenceReference: 'Bangladesh Police PCC Portal instructions at pcc.police.gov.bd',
    reviewerNotes:
      'Verified BDT 500 challan code 1-2201-0001-2681, 3-month minimum passport validity rule, and abroad applicant attestation requirement.',
  },

  'SRC-BDRIS-BIRTH-2024': {
    id: 'SRC-BDRIS-BIRTH-2024',
    authority: 'Office of the Registrar General, Birth & Death Registration (Local Government Division)',
    authorityBn: 'রেজিস্ট্রার জেনারেলের কার্যালয়, জন্ম ও মৃত্যু নিবন্ধন',
    officialUrl: 'https://bdris.gov.bd/',
    documentTitle: 'Birth and Death Registration Rules & Fee Schedule',
    sectionOrSchedule: 'Registration & Information Correction Fee Schedule (Inside Bangladesh)',
    jurisdiction: 'Bangladesh',
    serviceType: 'birth_registration',
    provider: 'Office of the Registrar General (bdris.gov.bd)',
    applicability: 'Birth registration and certificate correction across Union Parishad, Municipality, and City Corporation registrars',
    sourcePublishedAt: '2023-12-01',
    effectiveFrom: '2024-01-01',
    effectiveUntil: null,
    verifiedAt: '2026-11-28',
    reviewDueAt: '2027-03-01',
    version: '2024.1-BDRIS-BD',
    supersedes: '2018.1-BDRIS-BD',
    verificationStatus: 'verified',
    units: 'BDT (Bangladeshi Taka)',
    roundingPolicy: 'Exact integer BDT per Birth & Death Registration Rules',
    vatRatePercent: 0,
    vatIncludedInSchedule: true,
    conditions: [
      'Birth registration within 45 days of birth: Free (BDT 0).',
      'Birth registration after 45 days up to 5 years: BDT 25 (inside Bangladesh).',
      'Birth registration after 5 years: BDT 50 (inside Bangladesh).',
      'Information correction fee: BDT 100 for Date of Birth correction; BDT 50 for Name, Father/Mother Name, or Address correction; Bilingual/Reprint copy fee: BDT 100.',
    ],
    exclusions: [
      'Foreign mission / embassy registration fees (USD 1–2 equivalent) are excluded from domestic BDT schedule.',
    ],
    evidenceReference: 'BDRIS official portal rules & fee table at bdris.gov.bd',
    reviewerNotes:
      'Verified age-band registration fees (0–45 days, 45 days–5 years, >5 years) and correction fees (BDT 100 DOB / BDT 50 other fields).',
  },

  'SRC-DSS-OAA-2024': {
    id: 'SRC-DSS-OAA-2024',
    authority: 'Department of Social Services (DSS), Ministry of Social Welfare',
    authorityBn: 'সমাজসেবা অধিদপ্তর (সমাজকল্যাণ মন্ত্রণালয়)',
    officialUrl: 'https://dss.gov.bd/',
    secondaryPortalUrl: 'https://mis.bhata.gov.bd/',
    documentTitle: 'Old Age Allowance (বয়স্ক ভাতা) Implementation Manual',
    sectionOrSchedule: 'Eligibility Criteria & Disqualification Rules',
    jurisdiction: 'Bangladesh',
    serviceType: 'social_allowance_migration',
    provider: 'Department of Social Services (DSS)',
    applicability: 'Bangladeshi senior citizens applying for the Government Old Age Allowance program',
    sourcePublishedAt: '2023-07-01',
    effectiveFrom: '2023-07-01',
    effectiveUntil: null,
    verifiedAt: '2026-11-28',
    reviewDueAt: '2027-03-01',
    version: '2024.1-DSS-OAA',
    supersedes: null,
    verificationStatus: 'verified',
    units: 'Age in years & Annual income in BDT',
    roundingPolicy: 'Exact statutory threshold comparison',
    vatRatePercent: 0,
    vatIncludedInSchedule: true,
    conditions: [
      'Minimum statutory age: 65 years or above for male citizens; 62 years or above for female citizens.',
      'Average annual personal income must be below BDT 10,000 per published DSS implementation manual.',
      'Must be a permanent resident of the respective Union/Municipality/City Ward with a valid NID / Birth Certificate.',
      'Final selection is subject to local Ward Committee prioritization (oldest, landless, physically frail) and available budget quota.',
    ],
    exclusions: [
      'Retired government employees receiving a government pension are ineligible.',
      'Regular recipients of other recurring government social security cash grants or VGD cards are ineligible.',
    ],
    evidenceReference: 'Department of Social Services Old Age Allowance Programme Guidelines (dss.gov.bd)',
    reviewerNotes:
      'Used strictly for preliminary self-check returning one of the 4 mandated governance states; never claims final official approval.',
  },

  'SRC-MOFA-BMET-FSCD-2024': {
    id: 'SRC-MOFA-BMET-FSCD-2024',
    authority: 'Ministry of Foreign Affairs (MOFA), BMET/WEWB & Fire Service / DoE',
    authorityBn: 'পররাষ্ট্র মন্ত্রণালয়, বিএমইটি/ওয়েজ আর্নার্স কল্যাণ বোর্ড ও ফায়ার সার্ভিস/পরিবেশ অধিদপ্তর',
    officialUrl: 'https://mofa.gov.bd/',
    secondaryPortalUrl: 'https://www.bmet.gov.bd/',
    documentTitle: 'Consular Attestation, Migrant Smart Card & Fire/Environmental Readiness Guidelines',
    sectionOrSchedule: 'Citizen & Business Readiness Verification Checklists',
    jurisdiction: 'Bangladesh',
    serviceType: 'document_attestation',
    provider: 'MOFA / BMET / WEWB / FSCD / DoE',
    applicability: 'Document attestation sequence, outbound migrant workers, and business compliance preparation',
    sourcePublishedAt: '2024-01-15',
    effectiveFrom: '2024-01-15',
    effectiveUntil: null,
    verifiedAt: '2026-11-28',
    reviewDueAt: '2027-03-01',
    version: '2024.1-GOV-READINESS',
    supersedes: null,
    verificationStatus: 'verified',
    units: 'Checklist & Working Days (Asia/Dhaka)',
    roundingPolicy: 'Deterministic condition evaluation',
    vatRatePercent: 0,
    vatIncludedInSchedule: true,
    conditions: [
      'Academic document attestation follows the mandatory sequence: Issuing Institution / Education Board or University Verification → Ministry of Education / UGC endorsement → Ministry of Foreign Affairs (MOFA) Consular / Apostille verification.',
      'BMET / WEWB outbound worker readiness requires valid passport (≥6 months validity recommended), employment visa, BMET registration/training or PDS verification, medical fitness certificate from approved center, and employment contract.',
      'DoE Environmental Clearance industries are classified under ECA/ECR into 4 categories: Green, Yellow/Orange-A, Orange-B, and Red.',
    ],
    exclusions: [
      'Exact Fire Licence and DoE ECC inspection fees depend on factory floor area, horsepower, and capital investment slab inspected on-site by FSCD/DoE officers; readiness tools check prerequisite documents without guessing unverified inspection fees.',
    ],
    evidenceReference: 'mofa.gov.bd Consular Services, bmet.gov.bd Smart Card requirements, fireservice.gov.bd & ecc.doe.gov.bd checklists',
    reviewerNotes:
      'Verified document sequence and preliminary readiness criteria.',
  },

  'SRC-MYGOV-TELETALK-FILE-2024': {
    id: 'SRC-MYGOV-TELETALK-FILE-2024',
    authority: 'Teletalk Bangladesh Ltd., DIP, BDRIS & myGov / e-Mutation Portals',
    authorityBn: 'টেলিটক বাংলাদেশ, ই-পাসপোর্ট, জন্ম নিবন্ধন ও মাইগভ পোর্টাল',
    officialUrl: 'https://alljobs.teletalk.com.bd/',
    secondaryPortalUrl: 'https://www.mygov.bd/',
    documentTitle: 'Standard Government Portal Photo, Signature & Document Attachment Specifications',
    sectionOrSchedule: 'Online Application Upload Validation Limits',
    jurisdiction: 'Bangladesh',
    serviceType: 'portal_file_attachment',
    provider: 'Teletalk / myGov / e-Mutation / Police Clearance',
    applicability: 'Photo, signature, and supporting image attachment preparation for Bangladesh government portals',
    sourcePublishedAt: '2024-01-01',
    effectiveFrom: '2024-01-01',
    effectiveUntil: null,
    verifiedAt: '2026-11-28',
    reviewDueAt: '2027-03-01',
    version: '2024.1-BD-PORTAL-FILES',
    supersedes: null,
    verificationStatus: 'verified',
    units: 'Pixels (W × H) & Kilobytes (decimal KB = 1,000 bytes / binary KiB = 1,024 bytes)',
    roundingPolicy: 'Strict ceiling enforcement using 1 KB = 1,000 bytes so output passes both decimal and binary portal validators',
    vatRatePercent: 0,
    vatIncludedInSchedule: true,
    conditions: [
      'Teletalk Government Job Applicant Photo: 300 × 300 px, JPG/JPEG, max 100 KB.',
      'Teletalk Government Job Applicant Signature: 300 × 80 px, JPG/JPEG, max 60 KB.',
      'Passport / BDRIS / myGov Profile Portrait: 450 × 570 px (or 35×45 mm ratio), JPG/JPEG, max 100 KB.',
      'Police Clearance / e-Mutation Supporting Scanned Attachment Page (NID/Challan/Deed page image): 1200 × 1600 px (A4 legible scan), JPG/JPEG, max 200 KB.',
    ],
    exclusions: [
      'Always distinguishes applicant profile photo presets (300×300 / 450×570) from supporting document scan presets (1200×1600 ≤ 200 KB).',
    ],
    evidenceReference: 'Teletalk AllJobs circular instructions, myGov upload rules, and pcc.police.gov.bd challan attachment limits',
    reviewerNotes:
      'Integrated directly into /images/resize-image/ (with alias /images/government-file-optimizer/).',
  },
};

export function getGovernmentSourceById(sourceId: string): GovernmentSourceRecord {
  const rec = GOVERNMENT_SOURCE_REGISTRY[sourceId];
  if (!rec) {
    throw new Error(`Unregistered government source ID: ${sourceId}`);
  }
  return rec;
}

export function getAllGovernmentSources(): GovernmentSourceRecord[] {
  return Object.values(GOVERNMENT_SOURCE_REGISTRY);
}
