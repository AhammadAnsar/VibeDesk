/**
 * VibeDesk Student Admission & Registration Form Schema (5-Page Multipurpose Form)
 * Binding reference: 5-page Bengali Admission, eSIF, HSP-MIS Stipend, UID Supplementary,
 * Admit Card & Admission Confirmation PDF (595.44 × 841.68 pt).
 *
 * Privacy invariant:
 * - Student data is NEVER auto-persisted by default.
 * - Only the optional School Profile ("এই ডিভাইসে প্রতিষ্ঠানের তথ্য মনে রাখুন")
 *   is stored in localStorage when explicitly opted in by the user.
 */

import { getDhakaToday } from '../utils/dhakaTime';
import { createStableDraftId } from '../utils/formNumberAllocator';
import {
  type HouseholdMetaMap,
  type HouseholdPresetContext,
  createInitialHouseholdMeta,
  getPresetSuggestions,
} from './admissionHouseholdRules';
import {
  validateAccountNumber,
  validateBanglaName,
  validateBirthRegNo,
  validateDatePartsField,
  validateEnglishName,
  validateParentNid,
} from '../components/forms/SharedFormControls';
import { validateBeftnRoutingNumber } from '../utils/bangladeshBankService';

export interface SchoolProfile {
  schoolNameBn: string;
  schoolNameEn?: string;
  postOffice: string;
  postOfficeId?: string;
  upazilaThana: string;
  upazilaId?: string;
  district: string;
  districtId?: string;
  division?: string;
  divisionId?: string;
  eiin: string;
  instituteCode: string;
  mobile: string;
  email: string;
  website: string;
  logoDataUrl: string;
}

export interface DateParts {
  day: string;
  month: string;
  year: string;
}

export interface AddressFields {
  houseHolding: string;
  villageRoad: string;
  ward: string;
  postOfficeCode: string;
  postOfficeId?: string;
  unionMunicipality: string;
  unitId?: string;
  upazilaThana: string;
  upazilaId?: string;
  district: string;
  districtId?: string;
  division: string;
  divisionId?: string;
}

export interface ParentDetails {
  nameBn: string;
  nameEn: string;
  nid: string;
  dob: DateParts;
  mobile: string; // Full 11 digits (01XXXXXXXXX) or 9 trailing digits; engine handles printed 01 once
  education: '' | 'illiterate' | 'primary' | 'secondary' | 'hsc' | 'graduate_plus';
  occupation: string;
  workplaceMode: '' | 'local' | 'abroad' | 'homemaker' | 'working';
  monthlyIncome: string;
}

export interface SiblingRow {
  serial: string;
  name: string;
  className: string;
  group: string;
  section: string;
  roll: string;
}

export interface PriorExamRow {
  examLabel: string;
  roll: string;
  schoolName: string;
  eiin: string;
  board: string;
  gpa: string;
  passYear: string;
}

export interface SubjectMarkRow {
  subjectName: string;
  marks: string;
  gradePoint: string;
}

export type VerificationStatus = '' | 'matched' | 'mismatched' | 'unverified';
export type YesNoChoice = '' | 'yes' | 'no';
export type AchievementLevel =
  | ''
  | 'own_school'
  | 'upazila'
  | 'district'
  | 'division'
  | 'national'
  | 'international';

export type GradeId = '' | '6' | '7' | '8' | '9';
export type ShiftOption = '' | 'single' | 'morning' | 'day';
export type ParentsVitalStatus = '' | 'both_alive' | 'father_only' | 'mother_only' | 'none_alive';
export type GuardianSelection = '' | 'father' | 'mother' | 'other';

export const GRADE_OPTIONS: Array<{ id: Exclude<GradeId, ''>; labelBn: string; labelEn: string }> = [
  { id: '6', labelBn: 'ষষ্ঠ', labelEn: 'Class 6 (Six)' },
  { id: '7', labelBn: 'সপ্তম', labelEn: 'Class 7 (Seven)' },
  { id: '8', labelBn: 'অষ্টম', labelEn: 'Class 8 (Eight)' },
  { id: '9', labelBn: 'নবম', labelEn: 'Class 9 (Nine)' },
];

export const SECTION_PRESET_OPTIONS = ['ক', 'খ', 'গ', 'ঘ', 'প্রযোজ্য নয়'] as const;
export const SECTION_PRESET_OPTIONS_EN = ['A', 'B', 'C', 'D', 'Not Applicable'] as const;

export function getGradeLabel(gradeId: GradeId, locale: 'bn' | 'en' = 'bn'): string {
  const found = GRADE_OPTIONS.find((g) => g.id === gradeId);
  if (!found) return '';
  return locale === 'en' ? found.labelEn : found.labelBn;
}

export const formatGradeForLocale = getGradeLabel;

export function normalizeShiftOption(raw: string): ShiftOption {
  const norm = (raw || '').trim();
  if (norm === 'morning' || norm === 'day' || norm === 'single') return norm;
  if (norm === 'na' || norm === 'প্রযোজ্য নয়' || norm.toLowerCase() === 'not applicable') return 'single';
  return '';
}

export interface AdmissionFormData {
  // Stable per-application draft identity & auto/manual numbering mode
  draftId: string;
  formNoMode: 'auto' | 'manual';

  // Page 1: School Profile (reusable locally)
  school: SchoolProfile;

  // Page 1: Application metadata
  studentPhotoDataUrl: string;
  photoSpecMm: { widthMm: number; heightMm: number };
  formNo: string;
  academicYear: string; // e.g. "2026" (rendered after preprinted ২০)
  gradeId: GradeId; // Stable grade ID '6' | '7' | '8' | '9'
  requestedClass: string; // Localized display label derived from gradeId or custom
  applicationDate: DateParts;
  shift: ShiftOption;
  version: '' | 'bangla' | 'english';
  applicationSection: string;
  applicationRoll: string;

  // Page 1: Section 1 — Student Information
  studentNameBn: string;
  studentNameEn: string;
  birthRegNo: string; // 17 ASCII digits string (leading zeros preserved)
  studentDob: DateParts;
  gender: '' | 'male' | 'female' | 'third';
  religion: '' | 'islam' | 'hindu' | 'buddhist' | 'christian';
  nationality: '' | 'bangladeshi' | 'other';
  nationalityOther: string;
  maritalStatus: '' | 'unmarried' | 'married';
  bloodGroup: string;
  specialCategories: string[]; // working, landless, ff_ward, orphan_onath, orphan_etim
  disabilityStatus: '' | 'none' | 'yes';
  disabilityType: string;
  hasSubarnaCard: boolean;
  ethnicMinorityChecked: boolean;
  ethnicMinorityName: string;
  quotaFreedomFighter: boolean;
  quotaJulyFighter: boolean;

  // Page 1: Section 2 — Parents & Legal Guardian
  father: ParentDetails;
  mother: ParentDetails;
  parentsVitalStatus: ParentsVitalStatus;
  deceasedYear: string;
  deceasedCause: '' | 'natural' | 'accident';
  guardianSelection: GuardianSelection;
  guardianManuallySelected: boolean;
  otherGuardianName: string;
  otherGuardianRelation: string;
  otherGuardianNid: string;
  otherGuardianDob: DateParts;
  otherGuardianMobile: string;

  // Page 2: Section 3 — Permanent & Present Address
  permanentAddress: AddressFields;
  presentSameAsPermanent: boolean;
  presentAddress: AddressFields;

  // Page 2: Section 4 — Previous Education & Siblings
  prevSchoolName: string;
  prevBoardType: '' | 'dpe' | 'board';
  prevBoardName: string;
  passedClass: string;
  passedYear: string; // rendered after preprinted ২০
  previousExamRoll: string; // Distinct from admissionExamRoll and classRoll
  prevRegNo: string;
  tcCertNo: string;
  hasSiblingInSchool: YesNoChoice;
  siblings: [SiblingRow, SiblingRow, SiblingRow];

  // Page 2: Section 5 — Stipend & Financial Assistance (HSP-MIS)
  specialAssistance: string[]; // none, hsp, free_studentship, half_fee, poor_fund
  stipendTouched: boolean; // True once user explicitly edits stipend selection
  accountOwner: '' | 'father' | 'mother' | 'student';
  financialServiceType: '' | 'online_bank' | 'agent_bank' | 'mobile_banking';
  bankId: string; // Verified bank/MFS ID from bd-banks shard
  bankOrMfsName: string;
  bankBranch: string; // Servicing bank branch
  agentOutletName: string; // Distinct from servicing bank branch when financialServiceType === 'agent_bank'
  bankRoutingNo: string; // Optional 9-digit BEFTN routing number (filler data when sheet has no slot)
  accountHolderName: string; // English name — follows owner's English name, editable override
  accountHolderManuallyEdited: boolean;
  accountNumber: string; // 11–17 ASCII digits string preserving zeroes

  // Page 2: Section 6 — Household Socioeconomic Assessment (8 rows)
  householdPreset: HouseholdPresetContext;
  householdMeta: HouseholdMetaMap;
  hhTotalMembers: string;
  hhEarningMembers: '' | '1' | '2' | '3_plus';
  hhStudyingSiblings: '' | 'none' | '1' | '2' | '2_plus';
  hhOtherScholarship: YesNoChoice;
  hhAnnualIncomeBand: '' | 'under_1l' | '1_2l' | '2_3l' | '3l_plus';
  hhAnnualExpense: string;
  hhLandBand: '' | 'landless' | '1_5' | '6_10' | '10_plus';
  hhMicrocredit: YesNoChoice;
  hhHouseType: '' | 'pucca' | 'semi_pucca' | 'tin' | 'kacha';
  hhRoomCount: string;
  hhToiletType: '' | 'pucca' | 'semi_pucca' | 'kacha';
  hhWaterSource: '' | 'tubewell' | 'supply' | 'other';
  hhElectronics: string[]; // tv, fridge, computer, none
  hhGeoArea: '' | 'plain' | 'hill' | 'haor' | 'char' | 'coastal';
  hhChronicDisease: YesNoChoice;
  hhSafetyNetCards: string[]; // vgd, vgf, old_widow, family_tcb, farmer, none

  // Page 3: Section 7 — Admission Fees
  feeFormAmount: string;
  feeAdmissionAmount: string;
  feeMiscAmount: string;
  feeTotalAmount: string;
  feePaidAmount: string;
  feePaymentMethod: '' | 'cash' | 'bank' | 'mobile_banking';
  feeReceiptNo: string;

  // Page 3: Section 8 — Subjects (all 40 subject checkboxes independently editable)
  compulsorySubjects: string[]; // bangla_101, english_107, math_109, ict_154, science_127, bgs_150
  religionSubject: '' | 'islam_111' | 'hindu_112' | 'buddhist_113' | 'christian_114';
  class9Group: '' | 'science' | 'humanities' | 'business';
  groupElectiveSubjects: string[];
  continuousSubjects: string[];
  optionalFourthSubjects: string[];
  subjectOverrides: Record<string, boolean>;
  religionSubjectManualOverride?: '' | 'islam_111' | 'hindu_112' | 'buddhist_113' | 'christian_114';

  // Page 3: Attachments, Document Verification & Office Use
  attachments: string[]; // brn_cert, father_nid, mother_nid, tc_cert, passport_photos
  verifyBrnBilingual: VerificationStatus;
  verifyFatherNidMatch: VerificationStatus;
  verifyMotherNidMatch: VerificationStatus;
  admissionTestRoll: string; // Office exam/lottery roll (distinct from classRoll)
  admissionTestMarks: string;
  admissionMeritPosition: string;
  admissionTestRemark: string;
  committeeDecision: '' | 'eligible' | 'ineligible';
  assignedClassRoll: string; // Distinct from admissionTestRoll
  approvalAcademicYear: string;
  admittedClass: string; // Distinct from requestedClass!
  admittedGroup: string;
  admittedSection: string;

  // Page 4: UID Supplementary Information (BANBEIS IEIMS)
  uidFirstAdmissionClass: string;
  uidFirstAdmissionDate: DateParts;
  uidTransferIn: YesNoChoice;
  uidRepeater: YesNoChoice;
  uidMeritScholarship: YesNoChoice;
  uidOtherScholarship: YesNoChoice;
  uidEveningShift: boolean;
  uidExtraGroup: '' | 'vocational' | 'general' | 'hifzul_quran' | 'mujabbbid';
  uidPriorExams: [PriorExamRow, PriorExamRow, PriorExamRow, PriorExamRow, PriorExamRow];
  uidSubjectMarks: SubjectMarkRow[]; // 10 rows (1..10)
  uidCocurricular: string[];
  uidHobbies: string[];
  uidLitCultureLevel: AchievementLevel;
  uidLitCultureAward: YesNoChoice;
  uidSportsCreativeLevel: AchievementLevel;
  uidSportsCreativeAward: YesNoChoice;

  // Page 5: Admit Card & Admission Confirmation (specific fields; shared fields auto-linked)
  admitExamDateDay: string;
  admitExamTime: string;
  admitExamCentreRoom: string;
  admitMobileOverride: string; // defaults to father/mother/other guardian mobile if blank
  confirmStudentId: string;
  confirmEsifNo: string;
  confirmShiftVersionOverride: string;
  confirmPaidFeeOverride: string; // defaults to feePaidAmount when blank
  confirmReceiptOverride: string; // defaults to feeReceiptNo when blank

  // Footer mode: 'accurate' renders পাতা: ০৫ এর ০১..০৫ / Page 1..5 of 5; 'reference-literal' for exact diff QA
  footerPageMode: 'accurate' | 'reference-literal';
}

export const ORIGINAL_PAGE3_DEFAULT_COMPULSORY = [
  'bangla_101',
  'english_107',
  'math_109',
  'ict_154',
  'science_127',
  'bgs_150',
];

export const ORIGINAL_PAGE3_DEFAULT_CONTINUOUS = [
  'work_155',
  'arts_148',
  'agri',
  'home_sci',
  'music',
  'arabic',
  'pali',
];

export const ORIGINAL_PAGE3_DEFAULT_OPTIONAL = [
  'opt_agri',
  'opt_home_sci',
  'opt_higher_math',
  'opt_accounting',
  'opt_biology',
];

export const EMPTY_SCHOOL_PROFILE: SchoolProfile = {
  schoolNameBn: '',
  schoolNameEn: '',
  postOffice: '',
  upazilaThana: '',
  district: '',
  division: '',
  eiin: '',
  instituteCode: '',
  mobile: '',
  email: '',
  website: '',
  logoDataUrl: '',
};

export const EMPTY_ADDRESS: AddressFields = {
  houseHolding: '',
  villageRoad: '',
  ward: '',
  postOfficeCode: '',
  unionMunicipality: '',
  upazilaThana: '',
  district: '',
  division: '',
};

export const EMPTY_PARENT: ParentDetails = {
  nameBn: '',
  nameEn: '',
  nid: '',
  dob: { day: '', month: '', year: '' },
  mobile: '',
  education: '',
  occupation: '',
  workplaceMode: '',
  monthlyIncome: '',
};

/**
 * Pure blank form baseline — used for Blank PDF download and clean baseline diffs.
 */
export function createEmptyAdmissionData(school: SchoolProfile = EMPTY_SCHOOL_PROFILE): AdmissionFormData {
  return {
    draftId: createStableDraftId(),
    formNoMode: 'auto',
    school: { ...EMPTY_SCHOOL_PROFILE, ...school },
    studentPhotoDataUrl: '',
    photoSpecMm: { widthMm: 35, heightMm: 45 },
    formNo: '',
    academicYear: '',
    gradeId: '',
    requestedClass: '',
    applicationDate: { day: '', month: '', year: '' },
    shift: '',
    version: '',
    applicationSection: '',
    applicationRoll: '',

    studentNameBn: '',
    studentNameEn: '',
    birthRegNo: '',
    studentDob: { day: '', month: '', year: '' },
    gender: '',
    religion: '',
    nationality: '',
    nationalityOther: '',
    maritalStatus: '',
    bloodGroup: '',
    specialCategories: [],
    disabilityStatus: '',
    disabilityType: '',
    hasSubarnaCard: false,
    ethnicMinorityChecked: false,
    ethnicMinorityName: '',
    quotaFreedomFighter: false,
    quotaJulyFighter: false,

    father: { ...EMPTY_PARENT, dob: { day: '', month: '', year: '' } },
    mother: { ...EMPTY_PARENT, dob: { day: '', month: '', year: '' } },
    parentsVitalStatus: '',
    deceasedYear: '',
    deceasedCause: '',
    guardianSelection: '',
    guardianManuallySelected: false,
    otherGuardianName: '',
    otherGuardianRelation: '',
    otherGuardianNid: '',
    otherGuardianDob: { day: '', month: '', year: '' },
    otherGuardianMobile: '',

    permanentAddress: { ...EMPTY_ADDRESS },
    presentSameAsPermanent: false,
    presentAddress: { ...EMPTY_ADDRESS },

    prevSchoolName: '',
    prevBoardType: '',
    prevBoardName: '',
    passedClass: '',
    passedYear: '',
    previousExamRoll: '',
    prevRegNo: '',
    tcCertNo: '',
    hasSiblingInSchool: '',
    siblings: [
      { serial: '', name: '', className: '', group: '', section: '', roll: '' },
      { serial: '', name: '', className: '', group: '', section: '', roll: '' },
      { serial: '', name: '', className: '', group: '', section: '', roll: '' },
    ],

    specialAssistance: [],
    stipendTouched: false,
    accountOwner: '',
    financialServiceType: '',
    bankId: '',
    bankOrMfsName: '',
    bankBranch: '',
    agentOutletName: '',
    bankRoutingNo: '',
    accountHolderName: '',
    accountHolderManuallyEdited: false,
    accountNumber: '',

    householdPreset: 'rural',
    householdMeta: createInitialHouseholdMeta(),
    hhTotalMembers: '',
    hhEarningMembers: '',
    hhStudyingSiblings: '',
    hhOtherScholarship: '',
    hhAnnualIncomeBand: '',
    hhAnnualExpense: '',
    hhLandBand: '',
    hhMicrocredit: '',
    hhHouseType: '',
    hhRoomCount: '',
    hhToiletType: '',
    hhWaterSource: '',
    hhElectronics: [],
    hhGeoArea: '',
    hhChronicDisease: '',
    hhSafetyNetCards: [],

    feeFormAmount: '',
    feeAdmissionAmount: '',
    feeMiscAmount: '',
    feeTotalAmount: '',
    feePaidAmount: '',
    feePaymentMethod: '',
    feeReceiptNo: '',

    compulsorySubjects: [...ORIGINAL_PAGE3_DEFAULT_COMPULSORY],
    religionSubject: '',
    class9Group: '',
    groupElectiveSubjects: [],
    continuousSubjects: [...ORIGINAL_PAGE3_DEFAULT_CONTINUOUS],
    optionalFourthSubjects: [...ORIGINAL_PAGE3_DEFAULT_OPTIONAL],
    subjectOverrides: {},

    attachments: [],
    verifyBrnBilingual: '',
    verifyFatherNidMatch: '',
    verifyMotherNidMatch: '',
    admissionTestRoll: '',
    admissionTestMarks: '',
    admissionMeritPosition: '',
    admissionTestRemark: '',
    committeeDecision: '',
    assignedClassRoll: '',
    approvalAcademicYear: '',
    admittedClass: '',
    admittedGroup: '',
    admittedSection: '',

    uidFirstAdmissionClass: '',
    uidFirstAdmissionDate: { day: '', month: '', year: '' },
    uidTransferIn: '',
    uidRepeater: '',
    uidMeritScholarship: '',
    uidOtherScholarship: '',
    uidEveningShift: false,
    uidExtraGroup: '',
    uidPriorExams: [
      { examLabel: 'পিইসি/সমমান', roll: '', schoolName: '', eiin: '', board: '', gpa: '', passYear: '' },
      { examLabel: '৬ষ্ঠ শ্রেণি', roll: '', schoolName: '', eiin: '', board: '', gpa: '', passYear: '' },
      { examLabel: '৭ম শ্রেণি', roll: '', schoolName: '', eiin: '', board: '', gpa: '', passYear: '' },
      { examLabel: 'জেএসসি/সমমান', roll: '', schoolName: '', eiin: '', board: '', gpa: '', passYear: '' },
      { examLabel: '৯ম / ৯ম ভোক.', roll: '', schoolName: '', eiin: '', board: '', gpa: '', passYear: '' },
    ],
    uidSubjectMarks: Array.from({ length: 10 }, () => ({
      subjectName: '',
      marks: '',
      gradePoint: '',
    })),
    uidCocurricular: [],
    uidHobbies: [],
    uidLitCultureLevel: '',
    uidLitCultureAward: '',
    uidSportsCreativeLevel: '',
    uidSportsCreativeAward: '',

    admitExamDateDay: '',
    admitExamTime: '',
    admitExamCentreRoom: '',
    admitMobileOverride: '',
    confirmStudentId: '',
    confirmEsifNo: '',
    confirmShiftVersionOverride: '',
    confirmPaidFeeOverride: '',
    confirmReceiptOverride: '',

    footerPageMode: 'accurate',
  };
}

/**
 * Interactive new-student form initialized with all verified Bangladesh school defaults:
 * - Asia/Dhaka today date & current academic year
 * - Shift: 'single' (একক), Version: 'bangla' (বাংলা), Section: 'প্রযোজ্য নয়'
 * - Nationality: 'bangladeshi', Marital Status: 'unmarried', Disability: 'none'
 * - Mother workplaceMode: 'homemaker' (গৃহিণী), Parents vital status: 'both_alive', Guardian: 'father'
 * - Household Rural preset suggestions marked unconfirmed (`preset_suggestion` -> never printed unconfirmed!)
 * - Student DOB initially empty
 */
export function createInteractiveAdmissionData(
  school: SchoolProfile = EMPTY_SCHOOL_PROFILE,
  now: Date = new Date()
): AdmissionFormData {
  const dhaka = getDhakaToday(now);
  const base = createEmptyAdmissionData(school);
  const ruralSuggestions = getPresetSuggestions('rural');

  return {
    ...base,
    draftId: createStableDraftId(),
    formNoMode: 'auto',
    academicYear: String(dhaka.year),
    applicationDate: { ...dhaka.parts },
    shift: 'single',
    version: 'bangla',
    applicationSection: 'প্রযোজ্য নয়',

    nationality: 'bangladeshi',
    maritalStatus: 'unmarried',
    disabilityStatus: 'none',

    mother: {
      ...base.mother,
      occupation: 'গৃহিণী',
      workplaceMode: 'homemaker',
    },
    parentsVitalStatus: 'both_alive',
    guardianSelection: 'father',
    guardianManuallySelected: false,

    householdPreset: 'rural',
    householdMeta: createInitialHouseholdMeta(),
    hhHouseType: ruralSuggestions.hhHouseType || '',
    hhToiletType: ruralSuggestions.hhToiletType || '',
    hhWaterSource: ruralSuggestions.hhWaterSource || '',
    hhGeoArea: ruralSuggestions.hhGeoArea || '',

    // Start subjects cleanly without silently pre-ticking Class 9 optional subjects for an unselected class
    compulsorySubjects: ['bangla_101', 'english_107', 'math_109', 'ict_154'],
    continuousSubjects: [],
    optionalFourthSubjects: [],
    subjectOverrides: {},
  };
}

/**
 * Explicit Reference School Profile — NEVER loaded by default.
 * Only used for restored-reference comparison QA or if explicitly requested.
 */
export const REFERENCE_SCHOOL_PROFILE: SchoolProfile = {
  schoolNameBn: 'আজিয়ারা উচ্চ বিদ্যালয়',
  schoolNameEn: 'Aziyara High School',
  postOffice: 'আজিয়ারা',
  upazilaThana: 'নাঙ্গলকোট',
  district: 'কুমিল্লা',
  division: 'চট্টগ্রাম',
  eiin: '106103',
  instituteCode: '8209',
  mobile: '01309106103',
  email: 'azhs106103@gmail.com',
  website: 'azhs.edu.bd',
  logoDataUrl: '',
};

/**
 * Creates a fresh interactive student form preserving ONLY the remembered school profile
 * and resetting every student, parent, address, payment, verification, photo, and office field.
 */
export function createNextStudentForm(
  schoolProfile: SchoolProfile,
  now: Date = new Date()
): AdmissionFormData {
  return createInteractiveAdmissionData(schoolProfile, now);
}

// ---------- Parental Vital Status -> Guardian Derivation Rules ----------

export function deriveDefaultGuardianSelection(vitalStatus: ParentsVitalStatus): GuardianSelection {
  switch (vitalStatus) {
    case 'both_alive':
    case 'father_only':
      return 'father';
    case 'mother_only':
      return 'mother';
    case 'none_alive':
      return 'other';
    default:
      return '';
  }
}

export function isGuardianEligibleForVitalStatus(
  guardian: GuardianSelection,
  vitalStatus: ParentsVitalStatus
): boolean {
  if (!guardian) return true;
  if (vitalStatus === 'mother_only' && guardian === 'father') return false;
  if (vitalStatus === 'father_only' && guardian === 'mother') return false;
  if (vitalStatus === 'none_alive' && (guardian === 'father' || guardian === 'mother')) return false;
  return true;
}

export interface GuardianRecomputeResult {
  guardianSelection: GuardianSelection;
  guardianManuallySelected: boolean;
  clearedIneligible: boolean;
  noticeEn?: string;
  noticeBn?: string;
}

export function recomputeGuardianOnVitalStatusChange(
  currentGuardian: GuardianSelection,
  guardianManuallySelected: boolean,
  nextVitalStatus: ParentsVitalStatus
): GuardianRecomputeResult {
  const defaultNext = deriveDefaultGuardianSelection(nextVitalStatus);

  // If user never manually overrode guardian, always follow the new default
  if (!guardianManuallySelected) {
    return {
      guardianSelection: defaultNext,
      guardianManuallySelected: false,
      clearedIneligible: false,
    };
  }

  // If user chose an explicit guardian that is STILL valid (e.g. 'mother' or 'other' when both alive), preserve it!
  if (isGuardianEligibleForVitalStatus(currentGuardian, nextVitalStatus)) {
    return {
      guardianSelection: currentGuardian,
      guardianManuallySelected: true,
      clearedIneligible: false,
    };
  }

  // Otherwise the previously chosen guardian is now ineligible (deceased) -> replace immediately and flag
  return {
    guardianSelection: defaultNext,
    guardianManuallySelected: false,
    clearedIneligible: true,
    noticeEn: 'Previous guardian choice is no longer eligible based on parental vital status; updated automatically. Please verify legal guardian details.',
    noticeBn: 'পিতা-মাতার জীবিত/মৃত অবস্থার পরিবর্তনের কারণে পূর্বের অভিভাবক নির্বাচন অযোগ্য হয়েছে; স্বয়ংক্রিয়ভাবে হালনাগাদ করা হয়েছে।',
  };
}

// ---------- Gender -> Female Stipend Default & Opt-Out ----------

export function applyGenderStipendDefault(
  currentAssistance: string[],
  stipendTouched: boolean,
  nextGender: AdmissionFormData['gender']
): string[] {
  if (stipendTouched) return currentAssistance;
  const cleaned = currentAssistance.filter((x) => x !== 'none');
  if (nextGender === 'female') {
    return cleaned.includes('hsp') ? cleaned : [...cleaned, 'hsp'];
  }
  return cleaned.filter((x) => x !== 'hsp');
}

// ---------- Account Owner -> English Holder Name Resolution (Zero Silent Transliteration) ----------

export function resolveAccountOwnerEnglishName(
  data: Pick<AdmissionFormData, 'studentNameEn' | 'father' | 'mother'>,
  owner: AdmissionFormData['accountOwner']
): string {
  if (owner === 'father') return (data.father.nameEn || '').trim().toUpperCase();
  if (owner === 'mother') return (data.mother.nameEn || '').trim().toUpperCase();
  if (owner === 'student') return (data.studentNameEn || '').trim().toUpperCase();
  return '';
}

// ---------- Digit & Identifier Utilities ----------

const BN_DIGIT_MAP: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

const LATIN_TO_BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toAsciiDigits(raw: string): string {
  return (raw || '')
    .split('')
    .map((ch) => BN_DIGIT_MAP[ch] ?? ch)
    .join('')
    .replace(/[^\d]/g, '');
}

export function toBengaliDigits(raw: string | number): string {
  return String(raw ?? '')
    .split('')
    .map((ch) => (ch >= '0' && ch <= '9' ? LATIN_TO_BN_DIGITS[Number(ch)] : ch))
    .join('');
}

/**
 * Handles the preprinted "01" prefix on Bangladesh mobile fields exactly once.
 */
export function extractMobileSuffixAfter01(raw: string): string {
  const digits = toAsciiDigits(raw);
  if (!digits) return '';
  if (digits.startsWith('8801') && digits.length >= 13) {
    return digits.slice(4, 13);
  }
  if (digits.startsWith('01')) {
    return digits.slice(2, 11);
  }
  return digits.slice(0, 9);
}

/**
 * Strips a leading "20" or "২০" when rendering into fields that already print "২০" on the sheet.
 */
export function extractYearSuffixAfter20(raw: string, locale: 'bn' | 'en' = 'bn'): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  const ascii = toAsciiDigits(trimmed);
  const suffix = ascii.length === 4 && ascii.startsWith('20') ? ascii.slice(2) : ascii.slice(0, 4);
  return locale === 'en' ? suffix : toBengaliDigits(suffix);
}

export interface ValidationIssue {
  fieldId: string;
  domId?: string;
  sectionIndex: number;
  severity: 'error' | 'warning';
  messageEn: string;
  messageBn: string;
}

export function validateAdmissionForm(
  data: AdmissionFormData,
  options?: { now?: Date }
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  // Script-aware Student names
  const sBn = validateBanglaName(data.studentNameBn);
  if (!sBn.valid) {
    issues.push({
      fieldId: 'studentNameBn',
      domId: 'field-studentNameBn',
      sectionIndex: 1,
      severity: 'error',
      messageEn: sBn.messageEn!,
      messageBn: sBn.messageBn!,
    });
  }
  const sEn = validateEnglishName(data.studentNameEn);
  if (!sEn.valid) {
    issues.push({
      fieldId: 'studentNameEn',
      domId: 'field-studentNameEn',
      sectionIndex: 1,
      severity: 'error',
      messageEn: sEn.messageEn!,
      messageBn: sEn.messageBn!,
    });
  }

  // Online Birth Registration Number: strictly 17 ASCII digits if entered
  const brnCheck = validateBirthRegNo(data.birthRegNo);
  if (!brnCheck.valid) {
    issues.push({
      fieldId: 'birthRegNo',
      domId: 'field-birthRegNo',
      sectionIndex: 1,
      severity: 'error',
      messageEn: brnCheck.messageEn!,
      messageBn: brnCheck.messageBn!,
    });
  }

  // Student DOB: valid calendar date, no future date
  const dobCheck = validateDatePartsField(data.studentDob, {
    disallowFuture: true,
    now: options?.now,
  });
  if (!dobCheck.valid) {
    issues.push({
      fieldId: 'studentDob',
      domId: 'field-studentDob-day',
      sectionIndex: 1,
      severity: 'error',
      messageEn: dobCheck.messageEn!,
      messageBn: dobCheck.messageBn!,
    });
  }

  // Father & Mother names
  const fBn = validateBanglaName(data.father.nameBn);
  if (!fBn.valid) {
    issues.push({
      fieldId: 'father.nameBn',
      domId: 'field-father-nameBn',
      sectionIndex: 2,
      severity: 'error',
      messageEn: `Father's Bengali name: ${fBn.messageEn}`,
      messageBn: `পিতার বাংলা নাম: ${fBn.messageBn}`,
    });
  }
  const fEn = validateEnglishName(data.father.nameEn);
  if (!fEn.valid) {
    issues.push({
      fieldId: 'father.nameEn',
      domId: 'field-father-nameEn',
      sectionIndex: 2,
      severity: 'error',
      messageEn: `Father's English name: ${fEn.messageEn}`,
      messageBn: `পিতার ইংরেজি নাম: ${fEn.messageBn}`,
    });
  }
  const mBn = validateBanglaName(data.mother.nameBn);
  if (!mBn.valid) {
    issues.push({
      fieldId: 'mother.nameBn',
      domId: 'field-mother-nameBn',
      sectionIndex: 2,
      severity: 'error',
      messageEn: `Mother's Bengali name: ${mBn.messageEn}`,
      messageBn: `মাতার বাংলা নাম: ${mBn.messageBn}`,
    });
  }
  const mEn = validateEnglishName(data.mother.nameEn);
  if (!mEn.valid) {
    issues.push({
      fieldId: 'mother.nameEn',
      domId: 'field-mother-nameEn',
      sectionIndex: 2,
      severity: 'error',
      messageEn: `Mother's English name: ${mEn.messageEn}`,
      messageBn: `মাতার ইংরেজি নাম: ${mEn.messageBn}`,
    });
  }

  // Father, Mother & Other Guardian NID: 10 or 17 ASCII digits
  const fNid = validateParentNid(data.father.nid);
  if (!fNid.valid) {
    issues.push({
      fieldId: 'father.nid',
      domId: 'field-father-nid',
      sectionIndex: 2,
      severity: 'error',
      messageEn: `Father's NID: ${fNid.messageEn}`,
      messageBn: `পিতার এনআইডি: ${fNid.messageBn}`,
    });
  }
  const mNid = validateParentNid(data.mother.nid);
  if (!mNid.valid) {
    issues.push({
      fieldId: 'mother.nid',
      domId: 'field-mother-nid',
      sectionIndex: 2,
      severity: 'error',
      messageEn: `Mother's NID: ${mNid.messageEn}`,
      messageBn: `মাতার এনআইডি: ${mNid.messageBn}`,
    });
  }
  if (data.guardianSelection === 'other' && data.otherGuardianNid.trim()) {
    const gNid = validateParentNid(data.otherGuardianNid);
    if (!gNid.valid) {
      issues.push({
        fieldId: 'otherGuardianNid',
        domId: 'field-otherGuardian-nid',
        sectionIndex: 2,
        severity: 'error',
        messageEn: `Other Guardian NID: ${gNid.messageEn}`,
        messageBn: `অন্য অভিভাবকের এনআইডি: ${gNid.messageBn}`,
      });
    }
  }

  // Father & Mother DOB no future
  const fDob = validateDatePartsField(data.father.dob, { disallowFuture: true, now: options?.now });
  if (!fDob.valid) {
    issues.push({
      fieldId: 'father.dob',
      domId: 'field-father-dob-day',
      sectionIndex: 2,
      severity: 'error',
      messageEn: `Father's DOB: ${fDob.messageEn}`,
      messageBn: `পিতার জন্ম তারিখ: ${fDob.messageBn}`,
    });
  }
  const mDob = validateDatePartsField(data.mother.dob, { disallowFuture: true, now: options?.now });
  if (!mDob.valid) {
    issues.push({
      fieldId: 'mother.dob',
      domId: 'field-mother-dob-day',
      sectionIndex: 2,
      severity: 'error',
      messageEn: `Mother's DOB: ${mDob.messageEn}`,
      messageBn: `মাতার জন্ম তারিখ: ${mDob.messageBn}`,
    });
  }

  // Father & Mother mobile warnings
  const fMob = extractMobileSuffixAfter01(data.father.mobile);
  if (toAsciiDigits(data.father.mobile).length > 0 && fMob.length !== 9) {
    issues.push({
      fieldId: 'father.mobile',
      domId: 'field-father-mobile',
      sectionIndex: 2,
      severity: 'warning',
      messageEn: `Father's mobile should have 11 digits starting with 01.`,
      messageBn: `পিতার মোবাইল নম্বর ০১ সহ ১১ ডিজিটের হওয়া উচিত।`,
    });
  }
  const mMob = extractMobileSuffixAfter01(data.mother.mobile);
  if (toAsciiDigits(data.mother.mobile).length > 0 && mMob.length !== 9) {
    issues.push({
      fieldId: 'mother.mobile',
      domId: 'field-mother-mobile',
      sectionIndex: 2,
      severity: 'warning',
      messageEn: `Mother's mobile should have 11 digits starting with 01.`,
      messageBn: `মাতার মোবাইল নম্বর ০১ সহ ১১ ডিজিটের হওয়া উচিত।`,
    });
  }

  // Stipend Account Holder English Name, Account Number & Optional 9-digit BEFTN Routing Number
  if (data.accountHolderName.trim()) {
    const holderEn = validateEnglishName(data.accountHolderName);
    if (!holderEn.valid) {
      issues.push({
        fieldId: 'accountHolderName',
        domId: 'field-accountHolderName',
        sectionIndex: 5,
        severity: 'error',
        messageEn: `Account Holder Name must be in English: ${holderEn.messageEn}`,
        messageBn: `হিসাবধারীর নাম ইংরেজিতে হতে হবে: ${holderEn.messageBn}`,
      });
    }
  }
  const accCheck = validateAccountNumber(data.accountNumber);
  if (!accCheck.valid) {
    issues.push({
      fieldId: 'accountNumber',
      domId: 'field-accountNumber',
      sectionIndex: 5,
      severity: 'error',
      messageEn: accCheck.messageEn!,
      messageBn: accCheck.messageBn!,
    });
  }
  if (data.bankRoutingNo.trim()) {
    const routingCheck = validateBeftnRoutingNumber(data.bankRoutingNo);
    if (!routingCheck.valid) {
      issues.push({
        fieldId: 'bankRoutingNo',
        domId: 'field-bankRoutingNo',
        sectionIndex: 5,
        severity: 'error',
        messageEn: routingCheck.messageEn!,
        messageBn: routingCheck.messageBn!,
      });
    }
  }

  return issues;
}

// ---------- Local School Profile Persistence (Opt-in ONLY) ----------

export const SCHOOL_PROFILE_STORAGE_KEY = 'vibedesk_admission_school_profile_v1';

export interface StorageResult<T> {
  ok: boolean;
  data?: T;
  errorEn?: string;
  errorBn?: string;
}

export function loadSavedSchoolProfile(): StorageResult<SchoolProfile | null> {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ok: true, data: null };
    }
    const raw = window.localStorage.getItem(SCHOOL_PROFILE_STORAGE_KEY);
    if (!raw) return { ok: true, data: null };
    const parsed = JSON.parse(raw) as Partial<SchoolProfile>;
    return {
      ok: true,
      data: { ...EMPTY_SCHOOL_PROFILE, ...parsed },
    };
  } catch {
    return {
      ok: false,
      data: null,
      errorEn: 'Could not read saved school profile from browser storage.',
      errorBn: 'ব্রাউজার স্টোরেজ থেকে সংরক্ষিত প্রতিষ্ঠানের তথ্য পড়া যায়নি।',
    };
  }
}

export function saveSchoolProfile(profile: SchoolProfile): StorageResult<SchoolProfile> {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return {
        ok: false,
        errorEn: 'Browser storage is unavailable in this environment.',
        errorBn: 'এই ব্রাউজারে লোকাল স্টোরেজ পাওয়া যায়নি।',
      };
    }
    window.localStorage.setItem(SCHOOL_PROFILE_STORAGE_KEY, JSON.stringify(profile));
    return { ok: true, data: profile };
  } catch {
    return {
      ok: false,
      errorEn: 'Could not save school profile (storage may be full or blocked). Your current form remains intact.',
      errorBn: 'প্রতিষ্ঠানের তথ্য সংরক্ষণ করা যায়নি (স্টোরেজ পূর্ণ বা বন্ধ থাকতে পারে)। আপনার বর্তমান ফরমের তথ্য অক্ষুণ্ণ আছে।',
    };
  }
}

export function deleteSavedSchoolProfile(): StorageResult<null> {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(SCHOOL_PROFILE_STORAGE_KEY);
    }
    return { ok: true, data: null };
  } catch {
    return {
      ok: false,
      errorEn: 'Could not remove saved school profile from browser storage.',
      errorBn: 'সংরক্ষিত প্রতিষ্ঠানের তথ্য মুছে ফেলা যায়নি।',
    };
  }
}

export function hasUnsavedStudentWork(data: AdmissionFormData): boolean {
  return Boolean(
    data.studentNameBn.trim() ||
      data.studentNameEn.trim() ||
      data.birthRegNo.trim() ||
      data.father.nameBn.trim() ||
      data.mother.nameBn.trim() ||
      data.studentPhotoDataUrl ||
      data.permanentAddress.villageRoad.trim() ||
      data.presentAddress.villageRoad.trim() ||
      data.prevSchoolName.trim() ||
      data.feePaidAmount.trim() ||
      data.admissionTestRoll.trim()
  );
}
