/**
 * Pure schema, field definitions, sample data, validation helpers,
 * and normalized coordinate maps for the 5-page HSP-MIS Upobritti Form.
 * Zero DOM dependencies so it can be unit-tested directly under Node.js.
 */

export interface UpobrittiFormData {
  // Page 1: Student Personal Info
  session: string;
  boardRegNo: string;
  currentClass: string;
  birthCertNo: string;
  studentDob: string;
  studentNameBn: string;
  studentNameEn: string;
  gender: '' | 'male' | 'female' | 'third';
  birthPlace: string;
  nationality: string;
  religion: string;
  occupation: string;

  // Page 1: Father Info
  fatherNid: string;
  fatherDob: string;
  fatherNameBn: string;
  fatherNameEn: string;

  // Page 1: Mother Info
  motherNid: string;
  motherDob: string;
  motherNameBn: string;
  motherNameEn: string;

  // Page 1: Guardian Selection
  guardianType: '' | 'father' | 'mother' | 'other';

  // Page 2: Selected Guardian & Payment Info
  guardianNid: string;
  guardianDob: string;
  guardianNameBn: string;
  guardianNameEn: string;
  guardianMobile: string;
  guardianOccupation: string;
  accountHolderType: '' | 'father' | 'mother' | 'student_school_bank';
  financialServiceType: '' | 'bank' | 'agent_bank' | 'mobile_bank';

  // Bank / School Bank
  bankName: string;
  bankBranch: string;
  bankAccountHolder: string;
  bankAccountNumber: string;

  // Agent Banking
  agentBankName: string;
  agentBranchName: string;
  agentAccountHolder: string;
  agentAccountNumber: string;

  // Mobile Banking
  mobileBankName: string;
  mobileBankNumber: string;
  mobileAccountHolder: string;

  // Page 3: Permanent Address
  permDivision: string;
  permDistrict: string;
  permUpazila: string;
  permUnion: string;
  permWard: string;
  permVillage: string;

  // Page 3: Present Address
  presDivision: string;
  presDistrict: string;
  presUpazila: string;
  presUnion: string;
  presWard: string;
  presVillage: string;

  // Page 3: Academic Info
  eduDivision: string;
  eduDistrict: string;
  eduUpazila: string;
  institutionName: string;
  eduGroup: string;
  eduSection: string;
  eduRoll: string;

  // Page 3 & 4: Socioeconomic Survey (Q01 - Q30)
  q01: string;
  q02: string;
  q03: string;
  q04: string;
  q05: string;
  q06: string;
  q07: string;
  q08: string;
  q09: string;
  q10: string;
  q11: string;
  q12: string;
  q13: string;
  q14: string;
  q15: string;
  q16: string;
  q17: string;
  q18: string;
  q19: string;
  q19EthnicName: string;
  q20: string;
  q21: string;
  q22: string;
  q23: string;
  q24: string;
  q25: string;
  q26: string;
  q27: string;
  q28: string;
  q29: string;
  q30: string;

  // Page 4: Institution Office Use (blank by default when student fills the form)
  includeInstitutionOfficeSection: boolean;
  schoolOfficeName: string;
  schoolEiin: string;
  committeeRecommendation: '' | 'eligible' | 'ineligible';

  // Media Attachments (Data URLs stored locally)
  studentPhotoDataUrl: string;
  guardianSignatureDataUrl: string;
  studentSignatureDataUrl: string;

  // Optional Micro-Alignment Nudge (in percentage points, e.g. -0.01 to +0.01)
  offsetXPct: number;
  offsetYPct: number;
}

export const EMPTY_UPOBRITTI_DATA: UpobrittiFormData = {
  session: '',
  boardRegNo: '',
  currentClass: '',
  birthCertNo: '',
  studentDob: '',
  studentNameBn: '',
  studentNameEn: '',
  gender: '',
  birthPlace: '',
  nationality: 'বাংলাদেশী',
  religion: '',
  occupation: 'শিক্ষার্থী',

  fatherNid: '',
  fatherDob: '',
  fatherNameBn: '',
  fatherNameEn: '',

  motherNid: '',
  motherDob: '',
  motherNameBn: '',
  motherNameEn: '',

  guardianType: '',

  guardianNid: '',
  guardianDob: '',
  guardianNameBn: '',
  guardianNameEn: '',
  guardianMobile: '',
  guardianOccupation: '',
  accountHolderType: '',
  financialServiceType: '',

  bankName: '',
  bankBranch: '',
  bankAccountHolder: '',
  bankAccountNumber: '',

  agentBankName: '',
  agentBranchName: stringEmpty(),
  agentAccountHolder: '',
  agentAccountNumber: '',

  mobileBankName: '',
  mobileBankNumber: '',
  mobileAccountHolder: '',

  permDivision: '',
  permDistrict: '',
  permUpazila: '',
  permUnion: '',
  permWard: '',
  permVillage: '',

  presDivision: '',
  presDistrict: '',
  presUpazila: '',
  presUnion: '',
  presWard: '',
  presVillage: '',

  eduDivision: '',
  eduDistrict: '',
  eduUpazila: '',
  institutionName: '',
  eduGroup: '',
  eduSection: '',
  eduRoll: '',

  q01: '',
  q02: '',
  q03: '',
  q04: '',
  q05: '',
  q06: '',
  q07: '',
  q08: '',
  q09: '',
  q10: '',
  q11: '',
  q12: '',
  q13: '',
  q14: '',
  q15: '',
  q16: '',
  q17: '',
  q18: '',
  q19: '',
  q19EthnicName: '',
  q20: '',
  q21: '',
  q22: '',
  q23: '',
  q24: '',
  q25: '',
  q26: '',
  q27: '',
  q28: '',
  q29: '',
  q30: '',

  includeInstitutionOfficeSection: false,
  schoolOfficeName: '',
  schoolEiin: '',
  committeeRecommendation: '',

  studentPhotoDataUrl: '',
  guardianSignatureDataUrl: '',
  studentSignatureDataUrl: '',

  offsetXPct: 0,
  offsetYPct: 0,
};

function stringEmpty(): string {
  return '';
}

export const SAMPLE_UPOBRITTI_DATA: UpobrittiFormData = {
  ...EMPTY_UPOBRITTI_DATA,
  session: '২০২৬-২০২৭',
  boardRegNo: '1910482510',
  currentClass: 'নবম (৯ম)',
  birthCertNo: '20112694012045812',
  studentDob: '15/03/2011',
  studentNameBn: 'তাসনিম তাবাসসুম',
  studentNameEn: 'TASNIM TABASSUM',
  gender: 'female',
  birthPlace: 'কুমিল্লা',
  nationality: 'বাংলাদেশী',
  religion: 'ইসলাম',
  occupation: 'শিক্ষার্থী',

  fatherNid: '19781910421000452',
  fatherDob: '10/05/1978',
  fatherNameBn: 'মোঃ কামাল উদ্দিন',
  fatherNameEn: 'MD KAMAL UDDIN',

  motherNid: '19841910421000819',
  motherDob: '22/08/1984',
  motherNameBn: 'সালমা বেগম',
  motherNameEn: 'SALMA BEGUM',

  guardianType: 'father',

  guardianNid: '19781910421000452',
  guardianDob: '10/05/1978',
  guardianNameBn: 'মোঃ কামাল উদ্দিন',
  guardianNameEn: 'MD KAMAL UDDIN',
  guardianMobile: '01712345678',
  guardianOccupation: 'কৃষি',
  accountHolderType: 'father',
  financialServiceType: 'mobile_bank',

  mobileBankName: 'বিকাশ (bKash)',
  mobileBankNumber: '01712345678',
  mobileAccountHolder: 'মোঃ কামাল উদ্দিন',

  permDivision: 'চট্টগ্রাম',
  permDistrict: 'কুমিল্লা',
  permUpazila: 'দেবিদ্বার',
  permUnion: 'রসুলপুর',
  permWard: '০৪',
  permVillage: 'রসুলপুর পূর্বপাড়া',

  presDivision: 'চট্টগ্রাম',
  presDistrict: 'কুমিল্লা',
  presUpazila: 'দেবিদ্বার',
  presUnion: 'রসুলপুর',
  presWard: '০৪',
  presVillage: 'রসুলপুর পূর্বপাড়া',

  eduDivision: 'চট্টগ্রাম',
  eduDistrict: 'কুমিল্লা',
  eduUpazila: 'দেবিদ্বার',
  institutionName: 'রসুলপুর উচ্চ বিদ্যালয়',
  eduGroup: 'বিজ্ঞান',
  eduSection: 'ক',
  eduRoll: '১২',

  q01: 'পিতা',
  q02: 'দুই জনই জীবিত',
  q03: 'মাধ্যমিক',
  q04: 'প্রাথমিক',
  q05: '১ জন',
  q06: 'না',
  q07: 'না',
  q08: 'না',
  q09: 'না',
  q10: 'না',
  q11: 'না',
  q12: 'কৃষি',
  q13: 'না',
  q14: 'গ্রামে',
  q15: '১ লক্ষ থেকে ২ লক্ষ',
  q16: '০১ জন',
  q17: '৪ জন',
  q18: 'সমতল',
  q19: 'না',
  q20: 'দুইটি',
  q21: 'টিন',
  q22: 'সেমি পাকা',
  q23: 'কোনটি না',
  q24: 'টিউবওয়েল',
  q25: '১ লক্ষ থেকে ২ লক্ষ',
  q26: '১-৫ শতাংশ',
  q27: 'না',
  q28: 'কোনো কার্ড নেই',
  q29: 'না',
  q30: 'না',

  includeInstitutionOfficeSection: false,
  schoolOfficeName: 'রসুলপুর উচ্চ বিদ্যালয়',
  schoolEiin: '105421',
  committeeRecommendation: 'eligible',
};

export interface TextOverlayTarget {
  field: keyof UpobrittiFormData;
  pageIndex: number; // 0-indexed (0..4)
  xPct: number;
  yPct: number;
  maxWPct: number;
  fontSizePct?: number; // relative to page height, default ~0.0115
  mono?: boolean;
  align?: 'left' | 'center';
  skipIfEquals?: string;
}

export interface CheckboxOverlayTarget {
  field: keyof UpobrittiFormData;
  expectedValue: string;
  pageIndex: number;
  xPct: number;
  yPct: number;
}

export interface SurveyQuestionOption {
  value: string;
  label: string;
  xPct: number;
  yPct: number;
  wPct: number;
}

export interface SurveyQuestionDef {
  key: keyof UpobrittiFormData;
  number: string;
  pageIndex: number;
  question: string;
  options: SurveyQuestionOption[];
}

export const UPOBRITTI_TEXT_COORDS: TextOverlayTarget[] = [
  // PAGE 1 (pageIndex: 0)
  { field: 'session', pageIndex: 0, xPct: 0.290, yPct: 0.197, maxWPct: 0.22 },
  { field: 'boardRegNo', pageIndex: 0, xPct: 0.355, yPct: 0.255, maxWPct: 0.45, mono: true },
  { field: 'currentClass', pageIndex: 0, xPct: 0.295, yPct: 0.285, maxWPct: 0.14 },
  { field: 'birthCertNo', pageIndex: 0, xPct: 0.270, yPct: 0.324, maxWPct: 0.31, mono: true },
  { field: 'studentDob', pageIndex: 0, xPct: 0.688, yPct: 0.324, maxWPct: 0.13, mono: true },
  { field: 'studentNameBn', pageIndex: 0, xPct: 0.238, yPct: 0.375, maxWPct: 0.24 },
  { field: 'studentNameEn', pageIndex: 0, xPct: 0.592, yPct: 0.375, maxWPct: 0.22, mono: false },
  { field: 'birthPlace', pageIndex: 0, xPct: 0.268, yPct: 0.480, maxWPct: 0.17 },
  { field: 'nationality', pageIndex: 0, xPct: 0.590, yPct: 0.478, maxWPct: 0.18, skipIfEquals: 'বাংলাদেশী' },
  { field: 'religion', pageIndex: 0, xPct: 0.238, yPct: 0.522, maxWPct: 0.17 },
  { field: 'occupation', pageIndex: 0, xPct: 0.590, yPct: 0.520, maxWPct: 0.17, skipIfEquals: 'শিক্ষার্থী' },

  { field: 'fatherNid', pageIndex: 0, xPct: 0.262, yPct: 0.592, maxWPct: 0.31, mono: true },
  { field: 'fatherDob', pageIndex: 0, xPct: 0.678, yPct: 0.592, maxWPct: 0.13, mono: true },
  { field: 'fatherNameBn', pageIndex: 0, xPct: 0.225, yPct: 0.638, maxWPct: 0.24 },
  { field: 'fatherNameEn', pageIndex: 0, xPct: 0.580, yPct: 0.638, maxWPct: 0.23 },

  { field: 'motherNid', pageIndex: 0, xPct: 0.262, yPct: 0.713, maxWPct: 0.31, mono: true },
  { field: 'motherDob', pageIndex: 0, xPct: 0.678, yPct: 0.713, maxWPct: 0.13, mono: true },
  { field: 'motherNameBn', pageIndex: 0, xPct: 0.225, yPct: 0.762, maxWPct: 0.24 },
  { field: 'motherNameEn', pageIndex: 0, xPct: 0.578, yPct: 0.762, maxWPct: 0.23 },

  // PAGE 2 (pageIndex: 1)
  { field: 'guardianNid', pageIndex: 1, xPct: 0.340, yPct: 0.105, maxWPct: 0.27, mono: true },
  { field: 'guardianDob', pageIndex: 1, xPct: 0.692, yPct: 0.105, maxWPct: 0.13, mono: true },
  { field: 'guardianNameBn', pageIndex: 1, xPct: 0.340, yPct: 0.138, maxWPct: 0.45 },
  { field: 'guardianNameEn', pageIndex: 1, xPct: 0.340, yPct: 0.172, maxWPct: 0.45 },
  { field: 'guardianMobile', pageIndex: 1, xPct: 0.340, yPct: 0.208, maxWPct: 0.27, mono: true },
  { field: 'guardianOccupation', pageIndex: 1, xPct: 0.692, yPct: 0.208, maxWPct: 0.13 },

  { field: 'bankName', pageIndex: 1, xPct: 0.495, yPct: 0.398, maxWPct: 0.32 },
  { field: 'bankBranch', pageIndex: 1, xPct: 0.495, yPct: 0.434, maxWPct: 0.32 },
  { field: 'bankAccountHolder', pageIndex: 1, xPct: 0.495, yPct: 0.469, maxWPct: 0.32 },
  { field: 'bankAccountNumber', pageIndex: 1, xPct: 0.495, yPct: 0.505, maxWPct: 0.32, mono: true },

  { field: 'agentBankName', pageIndex: 1, xPct: 0.495, yPct: 0.590, maxWPct: 0.32 },
  { field: 'agentBranchName', pageIndex: 1, xPct: 0.495, yPct: 0.625, maxWPct: 0.32 },
  { field: 'agentAccountHolder', pageIndex: 1, xPct: 0.495, yPct: 0.659, maxWPct: 0.32 },
  { field: 'agentAccountNumber', pageIndex: 1, xPct: 0.495, yPct: 0.695, maxWPct: 0.32, mono: true },

  { field: 'mobileBankName', pageIndex: 1, xPct: 0.480, yPct: 0.785, maxWPct: 0.33 },
  { field: 'mobileBankNumber', pageIndex: 1, xPct: 0.480, yPct: 0.824, maxWPct: 0.33, mono: true },
  { field: 'mobileAccountHolder', pageIndex: 1, xPct: 0.480, yPct: 0.863, maxWPct: 0.33 },

  // PAGE 3 (pageIndex: 2)
  { field: 'permDivision', pageIndex: 2, xPct: 0.275, yPct: 0.097, maxWPct: 0.19 },
  { field: 'permDistrict', pageIndex: 2, xPct: 0.275, yPct: 0.142, maxWPct: 0.19 },
  { field: 'permUpazila', pageIndex: 2, xPct: 0.275, yPct: 0.187, maxWPct: 0.19 },
  { field: 'permUnion', pageIndex: 2, xPct: 0.615, yPct: 0.097, maxWPct: 0.20 },
  { field: 'permWard', pageIndex: 2, xPct: 0.615, yPct: 0.142, maxWPct: 0.20 },
  { field: 'permVillage', pageIndex: 2, xPct: 0.615, yPct: 0.187, maxWPct: 0.20 },

  { field: 'presDivision', pageIndex: 2, xPct: 0.275, yPct: 0.262, maxWPct: 0.19 },
  { field: 'presDistrict', pageIndex: 2, xPct: 0.275, yPct: 0.301, maxWPct: 0.19 },
  { field: 'presUpazila', pageIndex: 2, xPct: 0.275, yPct: 0.338, maxWPct: 0.19 },
  { field: 'presUnion', pageIndex: 2, xPct: 0.615, yPct: 0.262, maxWPct: 0.20 },
  { field: 'presWard', pageIndex: 2, xPct: 0.615, yPct: 0.301, maxWPct: 0.20 },
  { field: 'presVillage', pageIndex: 2, xPct: 0.615, yPct: 0.338, maxWPct: 0.20 },

  { field: 'eduDivision', pageIndex: 2, xPct: 0.275, yPct: 0.417, maxWPct: 0.19 },
  { field: 'eduDistrict', pageIndex: 2, xPct: 0.275, yPct: 0.451, maxWPct: 0.19 },
  { field: 'eduUpazila', pageIndex: 2, xPct: 0.275, yPct: 0.485, maxWPct: 0.19 },
  { field: 'institutionName', pageIndex: 2, xPct: 0.275, yPct: 0.522, maxWPct: 0.54 },
  { field: 'eduGroup', pageIndex: 2, xPct: 0.655, yPct: 0.417, maxWPct: 0.16 },
  { field: 'eduSection', pageIndex: 2, xPct: 0.655, yPct: 0.451, maxWPct: 0.16 },
  { field: 'eduRoll', pageIndex: 2, xPct: 0.655, yPct: 0.485, maxWPct: 0.16, mono: true },

  // PAGE 4 (pageIndex: 3)
  { field: 'q19EthnicName', pageIndex: 3, xPct: 0.762, yPct: 0.266, maxWPct: 0.095 },
  { field: 'schoolOfficeName', pageIndex: 3, xPct: 0.320, yPct: 0.705, maxWPct: 0.48 },
  { field: 'schoolEiin', pageIndex: 3, xPct: 0.320, yPct: 0.740, maxWPct: 0.48, mono: true },
];

export const UPOBRITTI_CHECKBOX_COORDS: CheckboxOverlayTarget[] = [
  // Page 1: Gender
  { field: 'gender', expectedValue: 'male', pageIndex: 0, xPct: 0.200, yPct: 0.442 },
  { field: 'gender', expectedValue: 'female', pageIndex: 0, xPct: 0.317, yPct: 0.442 },
  { field: 'gender', expectedValue: 'third', pageIndex: 0, xPct: 0.451, yPct: 0.442 },

  // Page 1: Guardian
  { field: 'guardianType', expectedValue: 'father', pageIndex: 0, xPct: 0.191, yPct: 0.844 },
  { field: 'guardianType', expectedValue: 'mother', pageIndex: 0, xPct: 0.294, yPct: 0.844 },
  { field: 'guardianType', expectedValue: 'other', pageIndex: 0, xPct: 0.506, yPct: 0.844 },

  // Page 2: Account Holder Type
  { field: 'accountHolderType', expectedValue: 'father', pageIndex: 1, xPct: 0.304, yPct: 0.292 },
  { field: 'accountHolderType', expectedValue: 'mother', pageIndex: 1, xPct: 0.481, yPct: 0.292 },
  { field: 'accountHolderType', expectedValue: 'student_school_bank', pageIndex: 1, xPct: 0.723, yPct: 0.292 },

  // Page 2: Financial Service Type
  { field: 'financialServiceType', expectedValue: 'bank', pageIndex: 1, xPct: 0.405, yPct: 0.348 },
  { field: 'financialServiceType', expectedValue: 'agent_bank', pageIndex: 1, xPct: 0.600, yPct: 0.348 },
  { field: 'financialServiceType', expectedValue: 'mobile_bank', pageIndex: 1, xPct: 0.808, yPct: 0.348 },

  // Page 4: Committee Recommendation
  { field: 'committeeRecommendation', expectedValue: 'eligible', pageIndex: 3, xPct: 0.506, yPct: 0.805 },
  { field: 'committeeRecommendation', expectedValue: 'ineligible', pageIndex: 3, xPct: 0.506, yPct: 0.834 },
];

export const SOCIOECONOMIC_QUESTIONS: SurveyQuestionDef[] = [
  // PAGE 3: Questions 01 - 10
  {
    key: 'q01',
    number: '০১',
    pageIndex: 2,
    question: 'আবেদনকারীর পড়ালেখার খরচ কে বহন করে?',
    options: [
      { value: 'পিতা', label: 'পিতা', xPct: 0.466, yPct: 0.583, wPct: 0.028 },
      { value: 'মাতা', label: 'মাতা', xPct: 0.500, yPct: 0.583, wPct: 0.028 },
      { value: 'অন্যান্য অভিভাবক', label: 'অন্যান্য অভিভাবক', xPct: 0.562, yPct: 0.583, wPct: 0.088 },
    ],
  },
  {
    key: 'q02',
    number: '০২',
    pageIndex: 2,
    question: 'আবেদনকারীর পিতা-মাতা কি জীবিত?',
    options: [
      { value: 'দুই জনই জীবিত', label: 'দুই জনই জীবিত', xPct: 0.458, yPct: 0.623, wPct: 0.082 },
      { value: 'শুধু মা জীবিত', label: 'শুধু মা জীবিত', xPct: 0.546, yPct: 0.623, wPct: 0.080 },
      { value: 'শুধু বাবা জীবিত', label: 'শুধু বাবা জীবিত', xPct: 0.635, yPct: 0.623, wPct: 0.082 },
      { value: 'কেউ জীবিত নেই', label: 'কেউ জীবিত নেই', xPct: 0.732, yPct: 0.623, wPct: 0.088 },
    ],
  },
  {
    key: 'q03',
    number: '০৩',
    pageIndex: 2,
    question: 'আবেদনকারীর পিতার শিক্ষাগত যোগ্যতা:',
    options: [
      { value: 'নিরক্ষর', label: 'নিরক্ষর', xPct: 0.444, yPct: 0.662, wPct: 0.044 },
      { value: 'প্রাথমিক', label: 'প্রাথমিক', xPct: 0.500, yPct: 0.662, wPct: 0.050 },
      { value: 'মাধ্যমিক', label: 'মাধ্যমিক', xPct: 0.556, yPct: 0.662, wPct: 0.050 },
      { value: 'উচ্চ মাধ্যমিক', label: 'উচ্চ মাধ্যমিক', xPct: 0.628, yPct: 0.662, wPct: 0.072 },
      { value: 'স্নাতক ও তদূর্ধ্ব', label: 'স্নাতক ও তদূর্ধ্ব', xPct: 0.722, yPct: 0.662, wPct: 0.086 },
    ],
  },
  {
    key: 'q04',
    number: '০৪',
    pageIndex: 2,
    question: 'আবেদনকারীর মাতার শিক্ষাগত যোগ্যতা:',
    options: [
      { value: 'নিরক্ষর', label: 'নিরক্ষর', xPct: 0.444, yPct: 0.702, wPct: 0.044 },
      { value: 'প্রাথমিক', label: 'প্রাথমিক', xPct: 0.500, yPct: 0.702, wPct: 0.050 },
      { value: 'মাধ্যমিক', label: 'মাধ্যমিক', xPct: 0.556, yPct: 0.702, wPct: 0.050 },
      { value: 'উচ্চ মাধ্যমিক', label: 'উচ্চ মাধ্যমিক', xPct: 0.628, yPct: 0.702, wPct: 0.072 },
      { value: 'স্নাতক ও তদূর্ধ্ব', label: 'স্নাতক ও তদূর্ধ্ব', xPct: 0.722, yPct: 0.702, wPct: 0.086 },
    ],
  },
  {
    key: 'q05',
    number: '০৫',
    pageIndex: 2,
    question: 'আবেদনকারীর কত জন ভাই/বোন শিক্ষা প্রতিষ্ঠানে অধ্যয়নরত আছে?',
    options: [
      { value: '১ জন', label: '১ জন', xPct: 0.594, yPct: 0.742, wPct: 0.032 },
      { value: '২ জন', label: '২ জন', xPct: 0.633, yPct: 0.742, wPct: 0.032 },
      { value: '২ জনের অধিক', label: '২ জনের অধিক', xPct: 0.696, yPct: 0.742, wPct: 0.072 },
      { value: 'কেউ না', label: 'কেউ না', xPct: 0.768, yPct: 0.742, wPct: 0.044 },
    ],
  },
  {
    key: 'q06',
    number: '০৬',
    pageIndex: 2,
    question: 'আবেদনকারী কি অন্য কোনো উৎস থেকে উপবৃত্তি/শিক্ষাভাতা পান?',
    options: [
      { value: 'হ্যাঁ', label: 'হ্যাঁ', xPct: 0.596, yPct: 0.762, wPct: 0.022 },
      { value: 'না', label: 'না', xPct: 0.620, yPct: 0.762, wPct: 0.022 },
    ],
  },
  {
    key: 'q07',
    number: '০৭',
    pageIndex: 2,
    question: 'আবেদনকারীর কি কোনো শারীরিক প্রতিবন্ধিতার কার্ড আছে?',
    options: [
      { value: 'হ্যাঁ', label: 'হ্যাঁ', xPct: 0.552, yPct: 0.783, wPct: 0.022 },
      { value: 'না', label: 'না', xPct: 0.578, yPct: 0.783, wPct: 0.022 },
    ],
  },
  {
    key: 'q08',
    number: '০৮',
    pageIndex: 2,
    question: 'আবেদনকারী কি জন্মগতভাবে/দীর্ঘমেয়াদী কোনো রোগে ভুগছেন?',
    options: [
      { value: 'হ্যাঁ', label: 'হ্যাঁ', xPct: 0.598, yPct: 0.803, wPct: 0.022 },
      { value: 'না', label: 'না', xPct: 0.624, yPct: 0.803, wPct: 0.022 },
    ],
  },
  {
    key: 'q09',
    number: '০৯',
    pageIndex: 2,
    question: 'আবেদনকারীর পিতা/মাতা/অভিভাবকের কি কোনো শারীরিক প্রতিবন্ধিতার কার্ড আছে?',
    options: [
      { value: 'হ্যাঁ', label: 'হ্যাঁ', xPct: 0.713, yPct: 0.824, wPct: 0.022 },
      { value: 'না', label: 'না', xPct: 0.735, yPct: 0.824, wPct: 0.022 },
    ],
  },
  {
    key: 'q10',
    number: '১০',
    pageIndex: 2,
    question: 'আবেদনকারীর পিতা/মাতা/অভিভাবক কি জন্মগতভাবে/দীর্ঘমেয়াদী কোনো রোগে ভুগছেন?',
    options: [
      { value: 'হ্যাঁ', label: 'হ্যাঁ', xPct: 0.725, yPct: 0.867, wPct: 0.022 },
      { value: 'না', label: 'না', xPct: 0.748, yPct: 0.867, wPct: 0.022 },
    ],
  },

  // PAGE 4: Questions 11 - 30
  {
    key: 'q11',
    number: '১১',
    pageIndex: 3,
    question: 'পিতা-মাতা ব্যতীত পরিবারের অন্য কোনো সদস্য জন্মগতভাবে/দীর্ঘমেয়াদী রোগে ভুগছেন?',
    options: [
      { value: 'হ্যাঁ', label: 'হ্যাঁ', xPct: 0.283, yPct: 0.079, wPct: 0.022 },
      { value: 'না', label: 'না', xPct: 0.305, yPct: 0.079, wPct: 0.022 },
    ],
  },
  {
    key: 'q12',
    number: '১২',
    pageIndex: 3,
    question: 'আবেদনকারীর পিতা/মাতা/অভিভাবকের পেশা কি?',
    options: [
      { value: 'চাকুরি', label: 'চাকুরি', xPct: 0.506, yPct: 0.100, wPct: 0.038 },
      { value: 'কৃষি', label: 'কৃষি', xPct: 0.553, yPct: 0.100, wPct: 0.034 },
      { value: 'ব্যবসা', label: 'ব্যবসা', xPct: 0.594, yPct: 0.100, wPct: 0.038 },
      { value: 'অন্যান্য', label: 'অন্যান্য', xPct: 0.642, yPct: 0.100, wPct: 0.044 },
      { value: 'কর্মহীন', label: 'কর্মহীন', xPct: 0.702, yPct: 0.100, wPct: 0.048 },
    ],
  },
  {
    key: 'q13',
    number: '১৩',
    pageIndex: 3,
    question: 'আবেদনকারীর পিতা/মাতা/অভিভাবক বিদেশে কর্মরত কিনা?',
    options: [
      { value: 'হ্যাঁ', label: 'হ্যাঁ', xPct: 0.580, yPct: 0.121, wPct: 0.022 },
      { value: 'না', label: 'না', xPct: 0.602, yPct: 0.121, wPct: 0.022 },
    ],
  },
  {
    key: 'q14',
    number: '১৪',
    pageIndex: 3,
    question: 'আবেদনকারীর পিতা/মাতা/অভিভাবকের আয়ের উৎস কোথায়?',
    options: [
      { value: 'শহরে', label: 'শহরে', xPct: 0.596, yPct: 0.141, wPct: 0.036 },
      { value: 'গ্রামে', label: 'গ্রামে', xPct: 0.635, yPct: 0.141, wPct: 0.036 },
    ],
  },
  {
    key: 'q15',
    number: '১৫',
    pageIndex: 3,
    question: 'আবেদনকারীর পরিবারের বার্ষিক আয়ের পরিমাণ কত?',
    options: [
      { value: '১ লক্ষের নিম্নে', label: '১ লক্ষের নিম্নে', xPct: 0.586, yPct: 0.163, wPct: 0.078 },
      { value: '১ লক্ষ থেকে ২ লক্ষ', label: '১ লক্ষ থেকে ২ লক্ষ', xPct: 0.688, yPct: 0.163, wPct: 0.108 },
      { value: '২ লক্ষ থেকে ৩ লক্ষ', label: '২ লক্ষ থেকে ৩ লক্ষ', xPct: 0.800, yPct: 0.163, wPct: 0.090 },
      { value: '৩ লক্ষের অধিক', label: '৩ লক্ষের অধিক', xPct: 0.270, yPct: 0.184, wPct: 0.082 },
    ],
  },
  {
    key: 'q16',
    number: '১৬',
    pageIndex: 3,
    question: 'আবেদনকারীর পরিবারের উপার্জনরত সদস্য সংখ্যা কত জন?',
    options: [
      { value: '০১ জন', label: '০১ জন', xPct: 0.596, yPct: 0.205, wPct: 0.044 },
      { value: '০২ জন', label: '০২ জন', xPct: 0.645, yPct: 0.205, wPct: 0.044 },
      { value: '০৩ জন', label: '০৩ জন', xPct: 0.695, yPct: 0.205, wPct: 0.044 },
      { value: '০৩ জনের অধিক', label: '০৩ জনের অধিক', xPct: 0.772, yPct: 0.205, wPct: 0.088 },
    ],
  },
  {
    key: 'q17',
    number: '১৭',
    pageIndex: 3,
    question: 'আবেদনকারীর পরিবারের সদস্য সংখ্যা কত জন?',
    options: [
      { value: '৩ জন', label: '৩ জন', xPct: 0.522, yPct: 0.226, wPct: 0.034 },
      { value: '৪ জন', label: '৪ জন', xPct: 0.562, yPct: 0.226, wPct: 0.034 },
      { value: '৫ জন', label: '৫ জন', xPct: 0.602, yPct: 0.226, wPct: 0.034 },
      { value: '৬ জন', label: '৬ জন', xPct: 0.642, yPct: 0.226, wPct: 0.034 },
    ],
  },
  {
    key: 'q18',
    number: '১৮',
    pageIndex: 3,
    question: 'আবেদনকারী কোন এলাকার শিক্ষা প্রতিষ্ঠানে অধ্যয়নরত?',
    options: [
      { value: 'পাহাড়ি', label: 'পাহাড়ি', xPct: 0.566, yPct: 0.246, wPct: 0.042 },
      { value: 'হাওড়', label: 'হাওড়', xPct: 0.612, yPct: 0.246, wPct: 0.036 },
      { value: 'চর', label: 'চর', xPct: 0.650, yPct: 0.246, wPct: 0.026 },
      { value: 'উপকূলীয়', label: 'উপকূলীয়', xPct: 0.704, yPct: 0.246, wPct: 0.052 },
      { value: 'সমতল', label: 'সমতল', xPct: 0.768, yPct: 0.246, wPct: 0.044 },
    ],
  },
  {
    key: 'q19',
    number: '১৯',
    pageIndex: 3,
    question: 'আবেদনকারী কি বাংলাদেশের ক্ষুদ্র নৃ-গোষ্ঠী পরিবারের সদস্য?',
    options: [
      { value: 'হ্যাঁ', label: 'হ্যাঁ', xPct: 0.556, yPct: 0.268, wPct: 0.022 },
      { value: 'না', label: 'না', xPct: 0.580, yPct: 0.268, wPct: 0.022 },
    ],
  },
  {
    key: 'q20',
    number: '২০',
    pageIndex: 3,
    question: 'আবেদনকারীর বসতঘরে কয়টি কক্ষ আছে?',
    options: [
      { value: 'একটি', label: 'একটি', xPct: 0.478, yPct: 0.290, wPct: 0.036 },
      { value: 'দুইটি', label: 'দুইটি', xPct: 0.515, yPct: 0.290, wPct: 0.036 },
      { value: 'তিনটি', label: 'তিনটি', xPct: 0.556, yPct: 0.290, wPct: 0.036 },
      { value: 'তিনটির অধিক', label: 'তিনটির অধিক', xPct: 0.625, yPct: 0.290, wPct: 0.072 },
    ],
  },
  {
    key: 'q21',
    number: '২১',
    pageIndex: 3,
    question: 'আবেদনকারীর বসতঘর কি ধরনের?',
    options: [
      { value: 'পাকা', label: 'পাকা', xPct: 0.432, yPct: 0.311, wPct: 0.034 },
      { value: 'সেমিপাকা', label: 'সেমিপাকা', xPct: 0.492, yPct: 0.311, wPct: 0.054 },
      { value: 'টিন', label: 'টিন', xPct: 0.546, yPct: 0.311, wPct: 0.028 },
      { value: 'কাঁচা', label: 'কাঁচা', xPct: 0.582, yPct: 0.311, wPct: 0.036 },
    ],
  },
  {
    key: 'q22',
    number: '২২',
    pageIndex: 3,
    question: 'আবেদনকারীর বাড়িতে কোন ধরনের টয়লেট আছে?',
    options: [
      { value: 'পাকা', label: 'পাকা', xPct: 0.502, yPct: 0.332, wPct: 0.034 },
      { value: 'সেমি পাকা', label: 'সেমি পাকা', xPct: 0.560, yPct: 0.332, wPct: 0.056 },
      { value: 'কাঁচা', label: 'কাঁচা', xPct: 0.616, yPct: 0.332, wPct: 0.036 },
    ],
  },
  {
    key: 'q23',
    number: '২৩',
    pageIndex: 3,
    question: 'বসতঘরে কোন্ ধরনের ইলেকট্রনিক্স দ্রব্য ব্যবহার করে?',
    options: [
      { value: 'ল্যাপটপ', label: 'ল্যাপটপ', xPct: 0.616, yPct: 0.354, wPct: 0.048 },
      { value: 'কম্পিউটার', label: 'কম্পিউটার', xPct: 0.688, yPct: 0.354, wPct: 0.058 },
      { value: 'টিভি', label: 'টিভি', xPct: 0.746, yPct: 0.354, wPct: 0.028 },
      { value: 'ফ্রিজ', label: 'ফ্রিজ', xPct: 0.782, yPct: 0.354, wPct: 0.034 },
      { value: 'কোনটি না', label: 'কোনটি না', xPct: 0.824, yPct: 0.354, wPct: 0.044 },
    ],
  },
  {
    key: 'q24',
    number: '২৪',
    pageIndex: 3,
    question: 'আবেদনকারীর পরিবারের খাবার পানির উৎস কি?',
    options: [
      { value: 'সাপ্লাই', label: 'সাপ্লাই', xPct: 0.492, yPct: 0.391, wPct: 0.044 },
      { value: 'টিউবওয়েল', label: 'টিউবওয়েল', xPct: 0.556, yPct: 0.391, wPct: 0.058 },
      { value: 'অন্যান্য উৎস', label: 'অন্যান্য উৎস', xPct: 0.640, yPct: 0.391, wPct: 0.075 },
    ],
  },
  {
    key: 'q25',
    number: '২৫',
    pageIndex: 3,
    question: 'আবেদনকারীর পরিবারের বার্ষিক ব্যয় কত?',
    options: [
      { value: '১ লক্ষের নিম্নে', label: '১ লক্ষের নিম্নে', xPct: 0.530, yPct: 0.413, wPct: 0.078 },
      { value: '১ লক্ষ থেকে ২ লক্ষ', label: '১ লক্ষ থেকে ২ লক্ষ', xPct: 0.660, yPct: 0.413, wPct: 0.106 },
      { value: '২ লক্ষ থেকে ৩ লক্ষ', label: '২ লক্ষ থেকে ৩ লক্ষ', xPct: 0.778, yPct: 0.413, wPct: 0.102 },
      { value: '৩ লক্ষের অধিক', label: '৩ লক্ষের অধিক', xPct: 0.252, yPct: 0.433, wPct: 0.082 },
    ],
  },
  {
    key: 'q26',
    number: '২৬',
    pageIndex: 3,
    question: 'আবেদনকারীর পিতা/মাতার মোট জমির পরিমাণ কত?',
    options: [
      { value: 'ভূমিহীন', label: 'ভূমিহীন', xPct: 0.528, yPct: 0.455, wPct: 0.046 },
      { value: '১-৫ শতাংশ', label: '১-৫ শতাংশ', xPct: 0.602, yPct: 0.455, wPct: 0.064 },
      { value: '৬-১০ শতাংশ', label: '৬-১০ শতাংশ', xPct: 0.686, yPct: 0.455, wPct: 0.068 },
      { value: '১০ শতাংশের অধিক', label: '১০ শতাংশের অধিক', xPct: 0.790, yPct: 0.455, wPct: 0.095 },
    ],
  },
  {
    key: 'q27',
    number: '২৭',
    pageIndex: 3,
    question: 'পিতা/মাতা/অভিভাবকের কি কোন ক্ষুদ্র ঋণ / কিস্তি ঋণ আছে?',
    options: [
      { value: 'হ্যাঁ', label: 'হ্যাঁ', xPct: 0.630, yPct: 0.492, wPct: 0.022 },
      { value: 'না', label: 'না', xPct: 0.653, yPct: 0.492, wPct: 0.022 },
    ],
  },
  {
    key: 'q28',
    number: '২৮',
    pageIndex: 3,
    question: 'আবেদনকারীর পিতা/মাতার কোন্ ধরনের কার্ড আছে?',
    options: [
      { value: 'ভিজিডি কার্ড', label: 'ভিজিডি কার্ড', xPct: 0.538, yPct: 0.514, wPct: 0.068 },
      { value: 'ভিজিএফ কার্ড', label: 'ভিজিএফ কার্ড', xPct: 0.625, yPct: 0.514, wPct: 0.068 },
      { value: 'বয়স্ক ভাতার কার্ড', label: 'বয়স্ক ভাতার কার্ড', xPct: 0.728, yPct: 0.514, wPct: 0.092 },
      { value: 'বিধবা ভাতার কার্ড', label: 'বিধবা ভাতার কার্ড', xPct: 0.246, yPct: 0.534, wPct: 0.094 },
      { value: 'স্বামী পরিত্যক্তা কার্ড', label: 'স্বামী পরিত্যক্তা কার্ড', xPct: 0.352, yPct: 0.534, wPct: 0.098 },
      { value: 'ফ্যামিলি কার্ড', label: 'ফ্যামিলি কার্ড', xPct: 0.456, yPct: 0.534, wPct: 0.068 },
      { value: 'টিসিবি কার্ড', label: 'টিসিবি কার্ড', xPct: 0.538, yPct: 0.534, wPct: 0.058 },
      { value: 'কৃষক কার্ড', label: 'কৃষক কার্ড', xPct: 0.608, yPct: 0.534, wPct: 0.060 },
      { value: 'কোনো কার্ড নেই', label: 'কোনো কার্ড নেই', xPct: 0.694, yPct: 0.534, wPct: 0.088 },
    ],
  },
  {
    key: 'q29',
    number: '২৯',
    pageIndex: 3,
    question: 'আবেদনকারী কি বীর মুক্তিযোদ্ধার সন্তান?',
    options: [
      { value: 'হ্যাঁ', label: 'হ্যাঁ', xPct: 0.450, yPct: 0.573, wPct: 0.022 },
      { value: 'না', label: 'না', xPct: 0.474, yPct: 0.573, wPct: 0.022 },
    ],
  },
  {
    key: 'q30',
    number: '৩০',
    pageIndex: 3,
    question: 'আবেদনকারী কি জুলাইযোদ্ধা?',
    options: [
      { value: 'হ্যাঁ', label: 'হ্যাঁ', xPct: 0.376, yPct: 0.595, wPct: 0.022 },
      { value: 'না', label: 'না', xPct: 0.400, yPct: 0.595, wPct: 0.022 },
    ],
  },
];

// Photo & Signature Box Coordinates (normalized 0..1)
export const UPOBRITTI_PHOTO_BOX = {
  pageIndex: 0,
  xPct: 0.697,
  yPct: 0.135,
  wPct: 0.129,
  hPct: 0.100,
};

export const UPOBRITTI_SIGNATURE_SLOTS: Array<{
  type: 'guardian' | 'student';
  pageIndex: number;
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
}> = [
  { type: 'guardian', pageIndex: 0, xPct: 0.135, yPct: 0.896, wPct: 0.14, hPct: 0.030 },
  { type: 'student', pageIndex: 0, xPct: 0.688, yPct: 0.896, wPct: 0.14, hPct: 0.030 },
  { type: 'guardian', pageIndex: 1, xPct: 0.135, yPct: 0.892, wPct: 0.14, hPct: 0.030 },
  { type: 'student', pageIndex: 1, xPct: 0.688, yPct: 0.892, wPct: 0.14, hPct: 0.030 },
  { type: 'guardian', pageIndex: 2, xPct: 0.135, yPct: 0.905, wPct: 0.14, hPct: 0.030 },
  { type: 'student', pageIndex: 2, xPct: 0.688, yPct: 0.905, wPct: 0.14, hPct: 0.030 },
  { type: 'guardian', pageIndex: 3, xPct: 0.135, yPct: 0.625, wPct: 0.14, hPct: 0.030 },
  { type: 'student', pageIndex: 3, xPct: 0.688, yPct: 0.625, wPct: 0.14, hPct: 0.030 },
];

export interface UpobrittiValidationWarnings {
  birthCertNo?: string;
  fatherNid?: string;
  motherNid?: string;
  guardianNid?: string;
  guardianMobile?: string;
}

export function validateUpobrittiIdentifiers(data: UpobrittiFormData): UpobrittiValidationWarnings {
  const warnings: UpobrittiValidationWarnings = {};
  const digitsOnly = (s: string) => s.replace(/\D/g, '');

  if (data.birthCertNo.trim()) {
    const d = digitsOnly(data.birthCertNo);
    if (d.length !== 17) {
      warnings.birthCertNo = `জন্ম সনদ নম্বর সাধারণত ১৭ ডিজিটের হয় (বর্তমানে ${d.length} ডিজিট)`;
    }
  }

  const checkNid = (val: string) => {
    if (!val.trim()) return undefined;
    const d = digitsOnly(val);
    if (d.length !== 10 && d.length !== 13 && d.length !== 17) {
      return `এনআইডি ১০, ১৩ অথবা ১৭ ডিজিটের হতে হবে (বর্তমানে ${d.length} ডিজিট)`;
    }
    return undefined;
  };

  warnings.fatherNid = checkNid(data.fatherNid);
  warnings.motherNid = checkNid(data.motherNid);
  warnings.guardianNid = checkNid(data.guardianNid);

  if (data.guardianMobile.trim()) {
    const d = digitsOnly(data.guardianMobile);
    if (d.length !== 11 || !d.startsWith('01')) {
      warnings.guardianMobile = 'সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন: 017...)';
    }
  }

  return warnings;
}
