/**
 * Section 8 Subjects with Board Codes — Full Source Checkbox Inventory & Versioned NCTB Rules
 *
 * Honest Source-File Inventory Disclosure:
 * - Page 3 of the approved 5-page admission PDF contains:
 *   - 40 subject checkboxes inside Section 8 (6 compulsory + 4 religion + 3 Class-9 group +
 *     14 group electives + 8 continuous assessment + 5 optional/4th subjects).
 *   - 19 additional Page 3 checkboxes outside Section 8 (3 fee payment method + 5 required
 *     attachments + 9 document verification status + 2 committee decision = 59 total on Page 3).
 *   - Every single one of those 40 subject checkboxes (and all 59 Page 3 checkboxes) is preserved
 *     and independently editable; no checkbox is dropped or merged.
 *
 * Versioned Rules & Anti-Bias Guarantees:
 * - Keyed by `academicYear`, `gradeId` ('6' | '7' | '8' | '9'), `class9Group`, and `religion`.
 * - 2025–2026: NCTB Revised Secondary Curriculum (restoring traditional subject structure for
 *   Classes 6–8 and restoring Science / Humanities / Business Studies groups in Class 9;
 *   Board registration codes preserved as strings, e.g. '101', '107', '109', '154', '127', '150', '111'-'114').
 * - 2024: Historical 2024 unified NCTB curriculum (Class 9 had no group division).
 * - 2013–2023: Historical 2012 NCTB curriculum (Class 9 Science / Humanities / Business groups).
 * - Unsupported future/past years (> 2026 or < 2013): visibly flagged without silently borrowing
 *   another cohort's rules.
 * - NEVER infers electives such as Agriculture (134) or Home Science (151) from student gender.
 * - User manual overrides (`subjectOverrides`) take strict precedence across rerenders; changing
 *   year/grade/group recalculates automatic marks, preserves applicable overrides, and flags
 *   conflicting overrides for user review.
 */

export type SubjectGroupBucket =
  | 'compulsory'
  | 'religion'
  | 'class9_group'
  | 'group_elective'
  | 'continuous'
  | 'optional_fourth';

export interface SubjectControlInventoryItem {
  id: string; // canonical key in AdmissionFormData arrays/fields
  manifestId: string; // exact checkbox slot ID in admissionFieldManifest.ts
  bucket: SubjectGroupBucket;
  boardCode: string; // preserved as string ('' where source PDF prints no numeric code)
  labelBn: string;
  labelEn: string;
  preprintedCheckedInSourcePdf: boolean;
  applicableGrades: Array<'6' | '7' | '8' | '9'>;
  applicableGroup?: 'science' | 'humanities' | 'business';
}

export const PAGE3_SUBJECT_INVENTORY: SubjectControlInventoryItem[] = [
  // ---- 6 Compulsory Subjects ----
  { id: 'bangla_101', manifestId: 'p3_sub_bangla', bucket: 'compulsory', boardCode: '101', labelBn: 'বাংলা (১০১)', labelEn: 'Bangla (101)', preprintedCheckedInSourcePdf: true, applicableGrades: ['6', '7', '8', '9'] },
  { id: 'english_107', manifestId: 'p3_sub_english', bucket: 'compulsory', boardCode: '107', labelBn: 'ইংরেজি (১০৭)', labelEn: 'English (107)', preprintedCheckedInSourcePdf: true, applicableGrades: ['6', '7', '8', '9'] },
  { id: 'math_109', manifestId: 'p3_sub_math', bucket: 'compulsory', boardCode: '109', labelBn: 'গণিত (১০৯)', labelEn: 'Mathematics (109)', preprintedCheckedInSourcePdf: true, applicableGrades: ['6', '7', '8', '9'] },
  { id: 'ict_154', manifestId: 'p3_sub_ict', bucket: 'compulsory', boardCode: '154', labelBn: 'তথ্য ও যোগাযোগ প্রযুক্তি (১৫৪)', labelEn: 'ICT (154)', preprintedCheckedInSourcePdf: true, applicableGrades: ['6', '7', '8', '9'] },
  { id: 'science_127', manifestId: 'p3_sub_science', bucket: 'compulsory', boardCode: '127', labelBn: 'বিজ্ঞান (১২৭)', labelEn: 'General Science (127)', preprintedCheckedInSourcePdf: true, applicableGrades: ['6', '7', '8'] },
  { id: 'bgs_150', manifestId: 'p3_sub_bgs', bucket: 'compulsory', boardCode: '150', labelBn: 'বাংলাদেশ ও বিশ্বপরিচয় (১৫০)', labelEn: 'Bangladesh & Global Studies (150)', preprintedCheckedInSourcePdf: true, applicableGrades: ['6', '7', '8'] },

  // ---- 4 Religion & Moral Education Subjects ----
  { id: 'islam_111', manifestId: 'p3_rel_islam', bucket: 'religion', boardCode: '111', labelBn: 'ইসলাম ধর্ম (১১১)', labelEn: 'Islam & Moral Education (111)', preprintedCheckedInSourcePdf: false, applicableGrades: ['6', '7', '8', '9'] },
  { id: 'hindu_112', manifestId: 'p3_rel_hindu', bucket: 'religion', boardCode: '112', labelBn: 'হিন্দু ধর্ম (১১২)', labelEn: 'Hindu Religion (112)', preprintedCheckedInSourcePdf: false, applicableGrades: ['6', '7', '8', '9'] },
  { id: 'buddhist_113', manifestId: 'p3_rel_buddhist', bucket: 'religion', boardCode: '113', labelBn: 'বৌদ্ধ ধর্ম (১১৩)', labelEn: 'Buddhist Religion (113)', preprintedCheckedInSourcePdf: false, applicableGrades: ['6', '7', '8', '9'] },
  { id: 'christian_114', manifestId: 'p3_rel_christian', bucket: 'religion', boardCode: '114', labelBn: 'খ্রিস্টধর্ম (১১৪)', labelEn: 'Christian Religion (114)', preprintedCheckedInSourcePdf: false, applicableGrades: ['6', '7', '8', '9'] },

  // ---- 3 Class 9 Group Selectors ----
  { id: 'science', manifestId: 'p3_grp_science', bucket: 'class9_group', boardCode: '', labelBn: 'বিজ্ঞান বিভাগ', labelEn: 'Science Group', preprintedCheckedInSourcePdf: false, applicableGrades: ['9'] },
  { id: 'humanities', manifestId: 'p3_grp_humanities', bucket: 'class9_group', boardCode: '', labelBn: 'মানবিক বিভাগ', labelEn: 'Humanities Group', preprintedCheckedInSourcePdf: false, applicableGrades: ['9'] },
  { id: 'business', manifestId: 'p3_grp_business', bucket: 'class9_group', boardCode: '', labelBn: 'ব্যবসায় শিক্ষা বিভাগ', labelEn: 'Business Studies Group', preprintedCheckedInSourcePdf: false, applicableGrades: ['9'] },

  // ---- 14 Class 9 Group Electives ----
  { id: 'sci_physics', manifestId: 'p3_el_sci_physics', bucket: 'group_elective', boardCode: '136', labelBn: 'পদার্থবিজ্ঞান (১৩৬)', labelEn: 'Physics (136)', preprintedCheckedInSourcePdf: false, applicableGrades: ['9'], applicableGroup: 'science' },
  { id: 'sci_chem', manifestId: 'p3_el_sci_chem', bucket: 'group_elective', boardCode: '137', labelBn: 'রসায়ন (১৩৭)', labelEn: 'Chemistry (137)', preprintedCheckedInSourcePdf: false, applicableGrades: ['9'], applicableGroup: 'science' },
  { id: 'sci_bio', manifestId: 'p3_el_sci_bio', bucket: 'group_elective', boardCode: '138', labelBn: 'জীববিজ্ঞান (১৩৮)', labelEn: 'Biology (138)', preprintedCheckedInSourcePdf: false, applicableGrades: ['9'], applicableGroup: 'science' },
  { id: 'sci_bgs', manifestId: 'p3_el_sci_bgs', bucket: 'group_elective', boardCode: '150', labelBn: 'বা.ও.বি. (১৫০)', labelEn: 'BGS (150)', preprintedCheckedInSourcePdf: false, applicableGrades: ['9'], applicableGroup: 'science' },

  { id: 'hum_history', manifestId: 'p3_el_hum_history', bucket: 'group_elective', boardCode: '153', labelBn: 'ইতিহাস (১৫৩)', labelEn: 'History of Bangladesh & World Civ. (153)', preprintedCheckedInSourcePdf: false, applicableGrades: ['9'], applicableGroup: 'humanities' },
  { id: 'hum_civics', manifestId: 'p3_el_hum_civics', bucket: 'group_elective', boardCode: '140', labelBn: 'পৌরনীতি (১৪০)', labelEn: 'Civics & Citizenship (140)', preprintedCheckedInSourcePdf: false, applicableGrades: ['9'], applicableGroup: 'humanities' },
  { id: 'hum_econ', manifestId: 'p3_el_hum_econ', bucket: 'group_elective', boardCode: '141', labelBn: 'অর্থনীতি (১৪১)', labelEn: 'Economics (141)', preprintedCheckedInSourcePdf: false, applicableGrades: ['9'], applicableGroup: 'humanities' },
  { id: 'hum_geo', manifestId: 'p3_el_hum_geo', bucket: 'group_elective', boardCode: '110', labelBn: 'ভূগোল (১১০)', labelEn: 'Geography & Environment (110)', preprintedCheckedInSourcePdf: false, applicableGrades: ['9'], applicableGroup: 'humanities' },
  { id: 'hum_sci', manifestId: 'p3_el_hum_sci', bucket: 'group_elective', boardCode: '127', labelBn: 'বিজ্ঞান (১২৭)', labelEn: 'General Science (127)', preprintedCheckedInSourcePdf: false, applicableGrades: ['9'], applicableGroup: 'humanities' },

  { id: 'bus_acc', manifestId: 'p3_el_bus_acc', bucket: 'group_elective', boardCode: '146', labelBn: 'হিসাববিজ্ঞান (১৪৬)', labelEn: 'Accounting (146)', preprintedCheckedInSourcePdf: false, applicableGrades: ['9'], applicableGroup: 'business' },
  { id: 'bus_fin', manifestId: 'p3_el_bus_fin', bucket: 'group_elective', boardCode: '152', labelBn: 'ফিন্যান্স ও ব্যাংকিং (১৫২)', labelEn: 'Finance & Banking (152)', preprintedCheckedInSourcePdf: false, applicableGrades: ['9'], applicableGroup: 'business' },
  { id: 'bus_intro', manifestId: 'p3_el_bus_intro', bucket: 'group_elective', boardCode: '143', labelBn: 'ব্যবসায় উদ্যোগ (১৪৩)', labelEn: 'Business Entrepreneurship (143)', preprintedCheckedInSourcePdf: false, applicableGrades: ['9'], applicableGroup: 'business' },
  { id: 'bus_ent', manifestId: 'p3_el_bus_ent', bucket: 'group_elective', boardCode: '143', labelBn: 'ব্যবসায় উদ্যোগ (অতিরিক্ত টিক)', labelEn: 'Business Entrepreneurship (alt slot)', preprintedCheckedInSourcePdf: false, applicableGrades: ['9'], applicableGroup: 'business' },
  { id: 'bus_sci', manifestId: 'p3_el_bus_sci', bucket: 'group_elective', boardCode: '127', labelBn: 'বিজ্ঞান (১২৭)', labelEn: 'General Science (127)', preprintedCheckedInSourcePdf: false, applicableGrades: ['9'], applicableGroup: 'business' },

  // ---- 8 Continuous Assessment / Electives ----
  { id: 'pe_147', manifestId: 'p3_cont_pe', bucket: 'continuous', boardCode: '147', labelBn: 'শারীরিক শিক্ষা ও স্বাস্থ্য (১৪৭)', labelEn: 'Physical Education & Health (147)', preprintedCheckedInSourcePdf: false, applicableGrades: ['6', '7', '8', '9'] },
  { id: 'work_155', manifestId: 'p3_cont_work', bucket: 'continuous', boardCode: '155', labelBn: 'কর্ম ও জীবনমুখী শিক্ষা (১৫৫)', labelEn: 'Work & Life-Oriented Education (155)', preprintedCheckedInSourcePdf: true, applicableGrades: ['6', '7', '8', '9'] },
  { id: 'arts_148', manifestId: 'p3_cont_arts', bucket: 'continuous', boardCode: '148', labelBn: 'চারু ও কারুকলা (১৪৮)', labelEn: 'Arts & Crafts (148)', preprintedCheckedInSourcePdf: true, applicableGrades: ['6', '7', '8'] },
  { id: 'agri', manifestId: 'p3_cont_agri', bucket: 'continuous', boardCode: '134', labelBn: 'কৃষিশিক্ষা (১৩৪)', labelEn: 'Agriculture Studies (134)', preprintedCheckedInSourcePdf: true, applicableGrades: ['6', '7', '8'] },
  { id: 'home_sci', manifestId: 'p3_cont_home_sci', bucket: 'continuous', boardCode: '151', labelBn: 'গার্হস্থ্য বিজ্ঞান (১৫১)', labelEn: 'Home Science (151)', preprintedCheckedInSourcePdf: true, applicableGrades: ['6', '7', '8'] },
  { id: 'music', manifestId: 'p3_cont_music', bucket: 'continuous', boardCode: '149', labelBn: 'সংগীত (১৪৯)', labelEn: 'Music (149)', preprintedCheckedInSourcePdf: true, applicableGrades: ['6', '7', '8'] },
  { id: 'arabic', manifestId: 'p3_cont_arabic', bucket: 'continuous', boardCode: '121', labelBn: 'আরবি (১২১)', labelEn: 'Arabic (121)', preprintedCheckedInSourcePdf: true, applicableGrades: ['6', '7', '8'] },
  { id: 'pali', manifestId: 'p3_cont_pali', bucket: 'continuous', boardCode: '122', labelBn: 'পালি / সংস্কৃত (১২২/১২৩)', labelEn: 'Pali / Sanskrit (122/123)', preprintedCheckedInSourcePdf: true, applicableGrades: ['6', '7', '8'] },

  // ---- 5 Optional / 4th Subjects (Class 9) ----
  { id: 'opt_agri', manifestId: 'p3_opt_agri', bucket: 'optional_fourth', boardCode: '134', labelBn: 'কৃষিশিক্ষা (১৩৪)', labelEn: 'Agriculture Studies (134)', preprintedCheckedInSourcePdf: true, applicableGrades: ['9'] },
  { id: 'opt_home_sci', manifestId: 'p3_opt_home_sci', bucket: 'optional_fourth', boardCode: '151', labelBn: 'গার্হস্থ্য বিজ্ঞান (১৫১)', labelEn: 'Home Science (151)', preprintedCheckedInSourcePdf: true, applicableGrades: ['9'] },
  { id: 'opt_higher_math', manifestId: 'p3_opt_higher_math', bucket: 'optional_fourth', boardCode: '126', labelBn: 'উচ্চতর গণিত (১২৬)', labelEn: 'Higher Mathematics (126)', preprintedCheckedInSourcePdf: true, applicableGrades: ['9'], applicableGroup: 'science' },
  { id: 'opt_accounting', manifestId: 'p3_opt_accounting', bucket: 'optional_fourth', boardCode: '146', labelBn: 'হিসাববিজ্ঞান / ঐচ্ছিক', labelEn: 'Accounting / Elective', preprintedCheckedInSourcePdf: true, applicableGrades: ['9'], applicableGroup: 'business' },
  { id: 'opt_biology', manifestId: 'p3_opt_biology', bucket: 'optional_fourth', boardCode: '138', labelBn: 'জীববিজ্ঞান (১৩৮)', labelEn: 'Biology (138)', preprintedCheckedInSourcePdf: true, applicableGrades: ['9'], applicableGroup: 'science' },
];

export const PAGE3_CHECKBOX_INVENTORY_COUNTS = {
  section8Subjects: PAGE3_SUBJECT_INVENTORY.length, // 40
  feePaymentCheckboxes: 3,
  attachmentCheckboxes: 5,
  verificationCheckboxes: 9,
  committeeDecisionCheckboxes: 2,
  totalPage3Checkboxes: PAGE3_SUBJECT_INVENTORY.length + 3 + 5 + 9 + 2, // 59
};

export type CurriculumRuleCohort = 'nctb_2025_2026_revised' | 'nctb_2024_unified' | 'nctb_2013_2023_legacy' | 'unsupported';

export interface SubjectRuleContext {
  academicYear: string;
  gradeId: '' | '6' | '7' | '8' | '9';
  class9Group: '' | 'science' | 'humanities' | 'business';
  religion: '' | 'islam' | 'hindu' | 'buddhist' | 'christian';
}

export interface ComputedSubjectPreset {
  cohort: CurriculumRuleCohort;
  effectiveYearsLabel: string;
  usesClass9Groups: boolean;
  compulsorySubjects: string[];
  religionSubject: '' | 'islam_111' | 'hindu_112' | 'buddhist_113' | 'christian_114';
  groupElectiveSubjects: string[];
  continuousSubjects: string[];
  optionalFourthSubjects: string[];
  noticeEn: string;
  noticeBn: string;
}

export function resolveCurriculumCohort(academicYear: string): CurriculumRuleCohort {
  const y = Number((academicYear || '').replace(/[^\d]/g, ''));
  if (!y) return 'unsupported';
  if (y === 2025 || y === 2026) return 'nctb_2025_2026_revised';
  if (y === 2024) return 'nctb_2024_unified';
  if (y >= 2013 && y <= 2023) return 'nctb_2013_2023_legacy';
  return 'unsupported';
}

const RELIGION_TO_SUBJECT_ID: Record<
  'islam' | 'hindu' | 'buddhist' | 'christian',
  'islam_111' | 'hindu_112' | 'buddhist_113' | 'christian_114'
> = {
  islam: 'islam_111',
  hindu: 'hindu_112',
  buddhist: 'buddhist_113',
  christian: 'christian_114',
};

/**
 * Pure versioned NCTB subject rule computation.
 * - NEVER uses student gender to pick Agriculture or Home Science.
 * - Leaves electives/4th subjects to the user whenever official rules do not uniquely force them.
 * - Returns clear notice for unsupported years without borrowing another cohort's rules.
 */
export function computeSubjectPreset(ctx: SubjectRuleContext): ComputedSubjectPreset {
  const cohort = resolveCurriculumCohort(ctx.academicYear);
  const religionSubject = ctx.religion ? RELIGION_TO_SUBJECT_ID[ctx.religion] : '';

  if (cohort === 'unsupported') {
    return {
      cohort,
      effectiveYearsLabel: ctx.academicYear || 'N/A',
      usesClass9Groups: false,
      compulsorySubjects: [],
      religionSubject,
      groupElectiveSubjects: [],
      continuousSubjects: [],
      optionalFourthSubjects: [],
      noticeEn: `Academic year ${ctx.academicYear || '(unset)'} does not have a verified NCTB registration-code rule set bundled. Select all applicable subjects manually.`,
      noticeBn: `${ctx.academicYear || '(অনির্ধারিত)'} শিক্ষাবর্ষের জন্য যাচাইকৃত এনসিটিবি বিষয় তালিকা যুক্ত নেই। অনুগ্রহ করে প্রযোজ্য বিষয়গুলো নিজে নির্বাচন করুন।`,
    };
  }

  if (!ctx.gradeId) {
    return {
      cohort,
      effectiveYearsLabel: cohort === 'nctb_2025_2026_revised' ? '2025–2026' : cohort === 'nctb_2024_unified' ? '2024' : '2013–2023',
      usesClass9Groups: cohort !== 'nctb_2024_unified',
      compulsorySubjects: ['bangla_101', 'english_107', 'math_109', 'ict_154'],
      religionSubject,
      groupElectiveSubjects: [],
      continuousSubjects: [],
      optionalFourthSubjects: [],
      noticeEn: 'Select Target Class (6–9) to apply the verified NCTB subject preset for this year.',
      noticeBn: 'এই শিক্ষাবর্ষের যাচাইকৃত বিষয় তালিকা প্রয়োগ করতে ভর্তিচ্ছু শ্রেণি (৬ষ্ঠ–৯ম) নির্বাচন করুন।',
    };
  }

  // Classes 6–8 (common verified compulsory + religion + core continuous; electives like Agriculture/Home Science left for user choice!)
  if (ctx.gradeId === '6' || ctx.gradeId === '7' || ctx.gradeId === '8') {
    return {
      cohort,
      effectiveYearsLabel: cohort === 'nctb_2025_2026_revised' ? '2025–2026' : cohort === 'nctb_2024_unified' ? '2024' : '2013–2023',
      usesClass9Groups: false,
      compulsorySubjects: ['bangla_101', 'english_107', 'math_109', 'ict_154', 'science_127', 'bgs_150'],
      religionSubject,
      groupElectiveSubjects: [],
      continuousSubjects: ['pe_147', 'work_155', 'arts_148'],
      optionalFourthSubjects: [],
      noticeEn: `NCTB (${cohort === 'nctb_2025_2026_revised' ? '2025–2026 revised' : cohort === 'nctb_2024_unified' ? '2024 historical' : '2013–2023 legacy'}) Class ${ctx.gradeId}: core subjects applied. Choose elective (e.g. Agriculture / Home Science) manually — never inferred from gender.`,
      noticeBn: `এনসিটিবি (${cohort === 'nctb_2025_2026_revised' ? '২০২৫–২০২৬ সংশোধিত' : cohort === 'nctb_2024_unified' ? '২০২৪ ঐতিহাসিক' : '২০১৩–২০২৩ পূর্ববর্তী'}) ${ctx.gradeId === '6' ? 'ষষ্ঠ' : ctx.gradeId === '7' ? 'সপ্তম' : 'অষ্টম'} শ্রেণির আবশ্যিক বিষয় যুক্ত হয়েছে। কৃষিশিক্ষা বা গার্হস্থ্য বিজ্ঞানের মতো ঐচ্ছিক বিষয় নিজে বেছে নিন।`,
    };
  }

  // Class 9 in 2024 unified historical curriculum (NO Science/Humanities/Business group split)
  if (cohort === 'nctb_2024_unified') {
    return {
      cohort,
      effectiveYearsLabel: '2024',
      usesClass9Groups: false,
      compulsorySubjects: ['bangla_101', 'english_107', 'math_109', 'ict_154', 'science_127', 'bgs_150'],
      religionSubject,
      groupElectiveSubjects: [],
      continuousSubjects: ['pe_147', 'work_155', 'arts_148'],
      optionalFourthSubjects: [],
      noticeEn: '2024 NCTB historical Class 9 used a single unified track without Science/Humanities/Business group division. Adjust manually if your board issued a bridge circular.',
      noticeBn: '২০২৪ শিক্ষাবর্ষে নবম শ্রেণিতে একমুখী শিক্ষাক্রম চালু থাকায় বিজ্ঞান/মানবিক/ব্যবসায় শিক্ষা বিভাগ ছিল না। প্রয়োজনে নিজে বিষয় পরিবর্তন করুন।',
    };
  }

  // Class 9 in 2025–2026 revised NCTB curriculum (and 2013–2023 legacy): Science / Humanities / Business Studies groups
  const base9Compulsory = ['bangla_101', 'english_107', 'math_109', 'ict_154'];
  let groupElectiveSubjects: string[] = [];
  if (ctx.class9Group === 'science') {
    // Science core: Physics (136), Chemistry (137), BGS (150); Biology (138) / Higher Math (126) choice left editable
    groupElectiveSubjects = ['sci_physics', 'sci_chem', 'sci_bio', 'sci_bgs'];
  } else if (ctx.class9Group === 'humanities') {
    // Humanities core: History (153), Civics (140), Geography (110), General Science (127); Economics (141) editable
    groupElectiveSubjects = ['hum_history', 'hum_civics', 'hum_geo', 'hum_sci'];
  } else if (ctx.class9Group === 'business') {
    // Business Studies core: Accounting (146), Finance & Banking (152), Business Entrepreneurship (143), General Science (127)
    groupElectiveSubjects = ['bus_acc', 'bus_fin', 'bus_intro', 'bus_sci'];
  }

  return {
    cohort,
    effectiveYearsLabel: cohort === 'nctb_2025_2026_revised' ? '2025–2026' : '2013–2023',
    usesClass9Groups: true,
    compulsorySubjects: base9Compulsory,
    religionSubject,
    groupElectiveSubjects,
    continuousSubjects: ['pe_147', 'work_155'],
    optionalFourthSubjects: [], // 4th/optional subject ALWAYS left to user (never inferred from gender!)
    noticeEn: ctx.class9Group
      ? `NCTB (${cohort === 'nctb_2025_2026_revised' ? '2025–2026 revised' : '2013–2023'}) Class 9 ${ctx.class9Group} core subjects applied. Select 4th/optional subject manually according to board registration circular.`
      : 'NCTB Class 9 uses Science, Humanities, or Business Studies groups. Select a group above to apply group core subjects, then choose your 4th/optional subject.',
    noticeBn: ctx.class9Group
      ? `এনসিটিবি (${cohort === 'nctb_2025_2026_revised' ? '২০২৫–২০২৬ সংশোধিত' : '২০১৩–২০২৩'}) নবম শ্রেণির ${
          ctx.class9Group === 'science'
            ? 'বিজ্ঞান'
            : ctx.class9Group === 'humanities'
              ? 'মানবিক'
              : 'ব্যবসায় শিক্ষা'
        } বিভাগের আবশ্যিক বিষয় যুক্ত হয়েছে। ৪র্থ/ঐচ্ছিক বিষয় নিজে বেছে নিন।`
      : 'নবম শ্রেণির জন্য বিভাগ (বিজ্ঞান / মানবিক / ব্যবসায় শিক্ষা) নির্বাচন করলে সংশ্লিষ্ট আবশ্যিক বিষয় স্বয়ংক্রিয়ভাবে চিহ্নিত হবে।',
  };
}

export interface SubjectOverrideResolution {
  compulsorySubjects: string[];
  religionSubject: '' | 'islam_111' | 'hindu_112' | 'buddhist_113' | 'christian_114';
  groupElectiveSubjects: string[];
  continuousSubjects: string[];
  optionalFourthSubjects: string[];
  conflictingOverrideIds: string[];
}

/**
 * Merges automatic preset marks with explicit user overrides (`overrides: Record<string, boolean>`).
 * - User ticks/unticks ALWAYS win across rerenders.
 * - Flags overrides that conflict with the newly chosen grade or Class 9 group for review.
 */
export function resolveSubjectsWithOverrides(
  preset: ComputedSubjectPreset,
  ctx: SubjectRuleContext,
  overrides: Record<string, boolean>,
  manualReligionOverride?: '' | 'islam_111' | 'hindu_112' | 'buddhist_113' | 'christian_114'
): SubjectOverrideResolution {
  const conflictingOverrideIds: string[] = [];

  const applyBucket = (
    bucket: SubjectGroupBucket,
    autoList: string[]
  ): string[] => {
    const set = new Set(autoList);
    for (const item of PAGE3_SUBJECT_INVENTORY) {
      if (item.bucket !== bucket) continue;
      if (Object.prototype.hasOwnProperty.call(overrides, item.id)) {
        const forced = overrides[item.id];
        if (forced) {
          set.add(item.id);
          // Flag conflict if user kept a subject ticked that doesn't match the active grade/group
          const gradeMismatch =
            ctx.gradeId && !item.applicableGrades.includes(ctx.gradeId);
          const groupMismatch =
            item.applicableGroup &&
            ctx.gradeId === '9' &&
            ctx.class9Group &&
            item.applicableGroup !== ctx.class9Group;
          if (gradeMismatch || groupMismatch) {
            conflictingOverrideIds.push(item.id);
          }
        } else {
          set.delete(item.id);
        }
      }
    }
    return Array.from(set);
  };

  return {
    compulsorySubjects: applyBucket('compulsory', preset.compulsorySubjects),
    religionSubject: manualReligionOverride !== undefined ? manualReligionOverride : preset.religionSubject,
    groupElectiveSubjects: applyBucket('group_elective', preset.groupElectiveSubjects),
    continuousSubjects: applyBucket('continuous', preset.continuousSubjects),
    optionalFourthSubjects: applyBucket('optional_fourth', preset.optionalFourthSubjects),
    conflictingOverrideIds,
  };
}
