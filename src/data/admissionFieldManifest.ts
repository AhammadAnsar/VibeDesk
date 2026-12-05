/**
 * Measured PDF-Point Field Manifest for VibeDesk 5-Page Student Admission & Registration Form.
 *
 * Coordinate System:
 * - Page size: 595.44 × 841.68 PDF points (A4 portrait) across all 5 pages.
 * - Origin: Bottom-left (0, 0), +X right, +Y up.
 * - Page rotation: 0 degrees on all 5 pages (CropBox == MediaBox).
 * - Every coordinate below was directly extracted from the source PDF vector content streams
 *   and pdfjs-dist text geometry rather than estimated from CSS pixels.
 *
 * Font provenance & substitutions:
 * - Static template content preserves original embedded font runs (Shonar Bangla, SolaimanLipi,
 *   Noto Serif Bengali, Segoe UI Symbol, Cambria Math, Nirmala UI Bold, Calibri Bold).
 * - User-entered Bengali text uses SIL OFL full NotoSerifBengali (Regular/Bold) shaped with
 *   HarfBuzz OpenType shaping (harfbuzzjs) to guarantee full conjunct/reph/vowel-sign coverage.
 * - User-entered Latin/numeric runs use SIL OFL full NotoSans (Regular/Bold) shaped with HarfBuzz.
 */

export interface PdfRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type FieldKind =
  | 'text'
  | 'digit-cells'
  | 'checkbox'
  | 'image'
  | 'header-text'
  | 'footer-text';

export interface ManifestEntry {
  id: string;
  page: 1 | 2 | 3 | 4 | 5;
  kind: FieldKind;
  rect: PdfRect;
  baselineY: number;
  sourceFont: string;
  fontSize: number;
  bold?: boolean;
  color?: [number, number, number];
  align?: 'left' | 'center' | 'right';
  wrap?: 'none' | 'single-fit' | 'multiline';
  preprintedPrefix?: string;
  originalState?: 'checked' | 'unchecked';
  linkedField?: string;
  cells?: PdfRect[];
}

export const ADMISSION_PDF_GEOMETRY = {
  pageCount: 5,
  widthPt: 595.44,
  heightPt: 841.68,
  origin: 'bottom-left' as const,
  rotationDeg: 0 as const,
  fontSubstitutionNote:
    'Static vector text retains original embedded PDF runs. New Bengali user entries use SIL OFL NotoSerifBengali (Regular/Bold) with HarfBuzz OpenType shaping; Latin/numeric runs use SIL OFL NotoSans (Regular/Bold). No Hind Siliguri is used.',
};

// Exact measured digit cell arrays from source PDF `re` operators
export const P1_BRN_CELLS: PdfRect[] = Array.from({ length: 17 }, (_, i) => ({
  x: Number((41.4 + i * 16.32).toFixed(2)),
  y: 507.07,
  w: 15.6,
  h: 15.96,
}));

// Page 1 DOB boxes: vertically centered with P1_BRN_CELLS (center 515.05pt)
export const P1_DOB_CELLS: PdfRect[] = [
  { x: 324.31, y: 506.05, w: 23.38, h: 18.0 },
  { x: 347.69, y: 506.05, w: 23.38, h: 18.0 },
  { x: 380.47, y: 506.05, w: 23.38, h: 18.0 },
  { x: 403.85, y: 506.05, w: 23.38, h: 18.0 },
  { x: 436.54, y: 506.05, w: 23.38, h: 18.0 },
  { x: 459.92, y: 506.05, w: 23.38, h: 18.0 },
  { x: 483.30, y: 506.05, w: 23.38, h: 18.0 },
  { x: 506.68, y: 506.05, w: 23.38, h: 18.0 },
];

export const P1_FATHER_NID_CELLS: PdfRect[] = Array.from({ length: 17 }, (_, i) => ({
  x: Number((149.4 + i * 11.88).toFixed(2)),
  y: 291.62,
  w: 11.2,
  h: 11.9,
}));

export const P1_MOTHER_NID_CELLS: PdfRect[] = Array.from({ length: 17 }, (_, i) => ({
  x: Number((356.5 + i * 11.88).toFixed(2)),
  y: 291.62,
  w: 11.2,
  h: 11.9,
}));

// Mobile boxes: 11 cells total, cells 0 & 1 contain preprinted "0" and "1" -> write into cells 2..10 (9 cells)
export const P1_FATHER_MOBILE_SUFFIX_CELLS: PdfRect[] = Array.from({ length: 9 }, (_, i) => ({
  x: Number((149.4 + (i + 2) * 17.11).toFixed(2)),
  y: 242.54,
  w: 16.35,
  h: 15.96,
}));

export const P1_MOTHER_MOBILE_SUFFIX_CELLS: PdfRect[] = Array.from({ length: 9 }, (_, i) => ({
  x: Number((356.5 + (i + 2) * 17.11).toFixed(2)),
  y: 242.54,
  w: 16.35,
  h: 15.96,
}));

// Page 2 Account Number: 17 cells measured at y=243.26, h=13.32
export const P2_ACCOUNT_CELLS: PdfRect[] = [
  253.01, 270.77, 288.65, 306.43, 324.19, 342.07, 359.83, 377.59, 395.47,
  413.26, 431.02, 448.9, 466.66, 484.42, 502.3, 520.06, 537.84,
].map((x) => ({ x, y: 243.26, w: 17.05, h: 13.32 }));

// Exact image slots (Logos & Student Photos)
export const IMAGE_SLOTS: Record<string, ManifestEntry> = {
  p1_school_logo: {
    id: 'p1_school_logo',
    page: 1,
    kind: 'image',
    rect: { x: 44, y: 711.87, w: 60.95, h: 60.95 },
    baselineY: 711.87,
    sourceFont: 'XObject:/Image46',
    fontSize: 0,
    linkedField: 'school.logoDataUrl',
  },
  p1_student_photo: {
    id: 'p1_student_photo',
    page: 1,
    kind: 'image',
    // Exact 35:45 portrait aspect ratio inside 81.90 × 105.30 pt (28.89 × 37.15 mm) frame
    rect: { x: 473.66, y: 689.0, w: 78.9, h: 101.44 },
    baselineY: 689.0,
    sourceFont: 'PhotoFrame',
    fontSize: 0,
    linkedField: 'studentPhotoDataUrl',
  },
  p5_admit_logo: {
    id: 'p5_admit_logo',
    page: 5,
    kind: 'image',
    rect: { x: 49.55, y: 731.08, w: 60.95, h: 60.95 },
    baselineY: 731.08,
    sourceFont: 'XObject:/Image32',
    fontSize: 0,
    linkedField: 'school.logoDataUrl',
  },
  p5_admit_photo: {
    id: 'p5_admit_photo',
    page: 5,
    kind: 'image',
    // Exact 35:45 portrait centered inside Admit Card photo frame (22.47 × 28.89 mm)
    rect: { x: 478.44, y: 719.78, w: 63.7, h: 81.9 },
    baselineY: 719.78,
    sourceFont: 'PhotoFrame',
    fontSize: 0,
    linkedField: 'studentPhotoDataUrl',
  },
  p5_confirm_logo: {
    id: 'p5_confirm_logo',
    page: 5,
    kind: 'image',
    rect: { x: 49.55, y: 332.43, w: 60.95, h: 60.95 },
    baselineY: 332.43,
    sourceFont: 'XObject:/Image32',
    fontSize: 0,
    linkedField: 'school.logoDataUrl',
  },
  p5_confirm_photo: {
    id: 'p5_confirm_photo',
    page: 5,
    kind: 'image',
    // Exact 35:45 portrait centered inside Confirmation Slip photo frame (22.47 × 28.89 mm)
    rect: { x: 478.44, y: 321.08, w: 63.7, h: 81.9 },
    baselineY: 321.08,
    sourceFont: 'PhotoFrame',
    fontSize: 0,
    linkedField: 'studentPhotoDataUrl',
  },
};

// Complete manifest of every header, footer, text field, digit-box array, and checkbox across all 5 pages
export const ADMISSION_FIELD_MANIFEST: ManifestEntry[] = [
  // ================= PAGE 1 HEADERS & FOOTER =================
  {
    id: 'p1_school_name',
    page: 1,
    kind: 'header-text',
    rect: { x: 115.1, y: 774, w: 350.9, h: 34 },
    baselineY: 783.24,
    sourceFont: 'SolaimanLipi',
    fontSize: 23,
    bold: true,
    color: [0, 0.125, 0.376],
    align: 'center',
    wrap: 'single-fit',
    linkedField: 'school.schoolNameBn',
  },
  {
    id: 'p1_school_address',
    page: 1,
    kind: 'header-text',
    rect: { x: 115.1, y: 759, w: 350.9, h: 13 },
    baselineY: 762.82,
    sourceFont: 'SolaimanLipi',
    fontSize: 9,
    color: [0.067, 0.094, 0.153],
    align: 'center',
    wrap: 'single-fit',
    linkedField: 'school.addressLine',
  },
  {
    id: 'p1_school_meta',
    page: 1,
    kind: 'header-text',
    rect: { x: 115.1, y: 745, w: 350.9, h: 12 },
    baselineY: 748.54,
    sourceFont: 'SolaimanLipi',
    fontSize: 8,
    color: [0.067, 0.094, 0.153],
    align: 'center',
    wrap: 'single-fit',
    linkedField: 'school.metaLineP1',
  },

  // ================= PAGE 1 APPLICATION STRIP =================
  {
    id: 'p1_form_no',
    page: 1,
    kind: 'text',
    rect: { x: 67.5, y: 645.5, w: 85, h: 12 },
    baselineY: 648.6,
    sourceFont: 'SolaimanLipi',
    fontSize: 8.5,
    wrap: 'single-fit',
    linkedField: 'formNo',
  },
  {
    id: 'p1_academic_year',
    page: 1,
    kind: 'text',
    rect: { x: 197.5, y: 645.5, w: 50, h: 12 },
    baselineY: 648.6,
    sourceFont: 'SolaimanLipi',
    fontSize: 8.5,
    preprintedPrefix: '২০',
    wrap: 'single-fit',
    linkedField: 'academicYear',
  },
  {
    id: 'p1_requested_class',
    page: 1,
    kind: 'text',
    rect: { x: 323.5, y: 645.5, w: 92, h: 12 },
    baselineY: 648.6,
    sourceFont: 'SolaimanLipi',
    fontSize: 8.5,
    wrap: 'single-fit',
    linkedField: 'requestedClass',
  },
  {
    id: 'p1_app_date_day',
    page: 1,
    kind: 'text',
    rect: { x: 477.5, y: 645.5, w: 18, h: 12 },
    baselineY: 648.6,
    sourceFont: 'SolaimanLipi',
    fontSize: 8,
    align: 'center',
    linkedField: 'applicationDate.day',
  },
  {
    id: 'p1_app_date_month',
    page: 1,
    kind: 'text',
    rect: { x: 499.0, y: 645.5, w: 18, h: 12 },
    baselineY: 648.6,
    sourceFont: 'SolaimanLipi',
    fontSize: 8,
    align: 'center',
    linkedField: 'applicationDate.month',
  },
  {
    id: 'p1_app_date_year',
    page: 1,
    kind: 'text',
    rect: { x: 528.8, y: 645.5, w: 20, h: 12 },
    baselineY: 648.6,
    sourceFont: 'SolaimanLipi',
    fontSize: 8,
    align: 'center',
    preprintedPrefix: '২০',
    linkedField: 'applicationDate.year',
  },
  { id: 'p1_shift_morning', page: 1, kind: 'checkbox', rect: { x: 63.5, y: 627.58, w: 7, h: 7 }, baselineY: 627.58, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'unchecked', linkedField: 'shift' },
  { id: 'p1_shift_day', page: 1, kind: 'checkbox', rect: { x: 137.3, y: 627.58, w: 7, h: 7 }, baselineY: 627.58, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'unchecked', linkedField: 'shift' },
  { id: 'p1_shift_single', page: 1, kind: 'checkbox', rect: { x: 186.5, y: 627.7, w: 6.1, h: 6.1 }, baselineY: 627.7, sourceFont: 'VectorBox', fontSize: 8.04, originalState: 'unchecked', linkedField: 'shift' },
  { id: 'p1_version_bangla', page: 1, kind: 'checkbox', rect: { x: 305.95, y: 627.58, w: 7, h: 7 }, baselineY: 627.58, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'unchecked', linkedField: 'version' },
  { id: 'p1_version_english', page: 1, kind: 'checkbox', rect: { x: 335.35, y: 627.58, w: 7, h: 7 }, baselineY: 627.58, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'unchecked', linkedField: 'version' },
  { id: 'p1_section', page: 1, kind: 'text', rect: { x: 441.5, y: 626, w: 32, h: 12 }, baselineY: 629.0, sourceFont: 'SolaimanLipi', fontSize: 8, wrap: 'single-fit', linkedField: 'applicationSection' },
  { id: 'p1_roll', page: 1, kind: 'text', rect: { x: 493.0, y: 626, w: 58, h: 12 }, baselineY: 629.0, sourceFont: 'SolaimanLipi', fontSize: 8, wrap: 'single-fit', linkedField: 'applicationRoll' },

  // ================= PAGE 1 SECTION 1: STUDENT INFORMATION =================
  { id: 'p1_student_name_bn', page: 1, kind: 'text', rect: { x: 45, y: 549, w: 268, h: 22 }, baselineY: 556.8, sourceFont: 'NotoSerifBengali', fontSize: 11, bold: true, wrap: 'single-fit', linkedField: 'studentNameBn' },
  { id: 'p1_student_name_en', page: 1, kind: 'text', rect: { x: 329, y: 549, w: 221, h: 22 }, baselineY: 557.2, sourceFont: 'NotoSans', fontSize: 10, bold: true, wrap: 'single-fit', linkedField: 'studentNameEn' },
  { id: 'p1_brn_17', page: 1, kind: 'digit-cells', rect: { x: 41.4, y: 507.07, w: 277.4, h: 15.96 }, baselineY: 511.2, sourceFont: 'NotoSans', fontSize: 10, bold: true, align: 'center', cells: P1_BRN_CELLS, linkedField: 'birthRegNo' },
  { id: 'p1_dob_8', page: 1, kind: 'digit-cells', rect: { x: 324.31, y: 506.05, w: 205.8, h: 18.0 }, baselineY: 511.2, sourceFont: 'NotoSans', fontSize: 11, bold: true, align: 'center', cells: P1_DOB_CELLS, linkedField: 'studentDob' },

  // Gender, Religion, Nationality
  { id: 'p1_gender_male', page: 1, kind: 'checkbox', rect: { x: 64.9, y: 487.27, w: 7.8, h: 7.8 }, baselineY: 487.27, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'gender' },
  { id: 'p1_gender_female', page: 1, kind: 'checkbox', rect: { x: 99.3, y: 487.27, w: 7.8, h: 7.8 }, baselineY: 487.27, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'gender' },
  { id: 'p1_gender_third', page: 1, kind: 'checkbox', rect: { x: 133.1, y: 487.27, w: 7.8, h: 7.8 }, baselineY: 487.27, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'gender' },
  { id: 'p1_religion_islam', page: 1, kind: 'checkbox', rect: { x: 216.9, y: 487.27, w: 7.8, h: 7.8 }, baselineY: 487.27, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'religion' },
  { id: 'p1_religion_hindu', page: 1, kind: 'checkbox', rect: { x: 257.9, y: 487.27, w: 7.8, h: 7.8 }, baselineY: 487.27, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'religion' },
  { id: 'p1_religion_buddhist', page: 1, kind: 'checkbox', rect: { x: 289.9, y: 487.27, w: 7.8, h: 7.8 }, baselineY: 487.27, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'religion' },
  { id: 'p1_religion_christian', page: 1, kind: 'checkbox', rect: { x: 323.4, y: 487.27, w: 7.8, h: 7.8 }, baselineY: 487.27, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'religion' },
  { id: 'p1_nat_bd', page: 1, kind: 'checkbox', rect: { x: 404.2, y: 487.27, w: 7.8, h: 7.8 }, baselineY: 487.27, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'nationality' },
  { id: 'p1_nat_other_cb', page: 1, kind: 'checkbox', rect: { x: 453.5, y: 487.27, w: 7.8, h: 7.8 }, baselineY: 487.27, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'nationality' },
  { id: 'p1_nat_other_txt', page: 1, kind: 'text', rect: { x: 464, y: 486, w: 86, h: 12 }, baselineY: 489.2, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'nationalityOther' },

  // Marital Status, Blood Group, Special Categories
  { id: 'p1_marital_unmarried', page: 1, kind: 'checkbox', rect: { x: 94.1, y: 468.31, w: 7.8, h: 7.8 }, baselineY: 468.31, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'maritalStatus' },
  { id: 'p1_marital_married', page: 1, kind: 'checkbox', rect: { x: 144.6, y: 468.31, w: 7.8, h: 7.8 }, baselineY: 468.31, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'maritalStatus' },
  { id: 'p1_blood_group', page: 1, kind: 'text', rect: { x: 82, y: 452, w: 94, h: 12 }, baselineY: 455.2, sourceFont: 'NotoSans', fontSize: 9, bold: true, wrap: 'single-fit', linkedField: 'bloodGroup' },
  { id: 'p1_cat_working', page: 1, kind: 'checkbox', rect: { x: 198.3, y: 453.17, w: 7.8, h: 7.8 }, baselineY: 453.17, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'specialCategories' },
  { id: 'p1_cat_landless', page: 1, kind: 'checkbox', rect: { x: 242.8, y: 453.17, w: 7.8, h: 7.8 }, baselineY: 453.17, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'specialCategories' },
  { id: 'p1_cat_ff_ward', page: 1, kind: 'checkbox', rect: { x: 348.6, y: 453.17, w: 7.8, h: 7.8 }, baselineY: 453.17, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'specialCategories' },
  { id: 'p1_cat_onath', page: 1, kind: 'checkbox', rect: { x: 460.9, y: 453.17, w: 7.8, h: 7.8 }, baselineY: 453.17, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'specialCategories' },
  { id: 'p1_cat_etim', page: 1, kind: 'checkbox', rect: { x: 497.3, y: 453.17, w: 7.8, h: 7.8 }, baselineY: 453.17, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'specialCategories' },

  // Disability & Ethnic / Special Quota
  { id: 'p1_dis_none', page: 1, kind: 'checkbox', rect: { x: 40.7, y: 418.85, w: 7.8, h: 7.8 }, baselineY: 418.85, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'disabilityStatus' },
  { id: 'p1_dis_yes', page: 1, kind: 'checkbox', rect: { x: 73.8, y: 418.85, w: 7.8, h: 7.8 }, baselineY: 418.85, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'disabilityStatus' },
  { id: 'p1_dis_type', page: 1, kind: 'text', rect: { x: 118, y: 417.5, w: 94, h: 11.5 }, baselineY: 420.6, sourceFont: 'NotoSerifBengali', fontSize: 8, wrap: 'single-fit', linkedField: 'disabilityType' },
  { id: 'p1_subarna_card', page: 1, kind: 'checkbox', rect: { x: 226.7, y: 418.85, w: 7.8, h: 7.8 }, baselineY: 418.85, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'hasSubarnaCard' },
  { id: 'p1_ethnic_cb', page: 1, kind: 'checkbox', rect: { x: 369.3, y: 418.85, w: 7.8, h: 7.8 }, baselineY: 418.85, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'ethnicMinorityChecked' },
  { id: 'p1_ethnic_name', page: 1, kind: 'text', rect: { x: 425, y: 417.5, w: 19, h: 11 }, baselineY: 420.5, sourceFont: 'NotoSerifBengali', fontSize: 7.2, align: 'center', wrap: 'single-fit', linkedField: 'ethnicMinorityName' },
  { id: 'p1_quota_ff', page: 1, kind: 'checkbox', rect: { x: 448.5, y: 418.85, w: 7.8, h: 7.8 }, baselineY: 418.85, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'quotaFreedomFighter' },
  { id: 'p1_quota_july', page: 1, kind: 'checkbox', rect: { x: 494.1, y: 418.85, w: 7.8, h: 7.8 }, baselineY: 418.85, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'quotaJulyFighter' },

  // ================= PAGE 1 SECTION 2: PARENTS & GUARDIAN =================
  { id: 'p1_father_name_bn', page: 1, kind: 'text', rect: { x: 150, y: 342, w: 198, h: 18 }, baselineY: 348.2, sourceFont: 'NotoSerifBengali', fontSize: 9.5, wrap: 'single-fit', linkedField: 'father.nameBn' },
  { id: 'p1_mother_name_bn', page: 1, kind: 'text', rect: { x: 357, y: 342, w: 197, h: 18 }, baselineY: 348.2, sourceFont: 'NotoSerifBengali', fontSize: 9.5, wrap: 'single-fit', linkedField: 'mother.nameBn' },
  { id: 'p1_father_name_en', page: 1, kind: 'text', rect: { x: 150, y: 316, w: 198, h: 18 }, baselineY: 322.2, sourceFont: 'NotoSans', fontSize: 9, bold: true, wrap: 'single-fit', linkedField: 'father.nameEn' },
  { id: 'p1_mother_name_en', page: 1, kind: 'text', rect: { x: 357, y: 316, w: 197, h: 18 }, baselineY: 322.2, sourceFont: 'NotoSans', fontSize: 9, bold: true, wrap: 'single-fit', linkedField: 'mother.nameEn' },
  { id: 'p1_father_nid', page: 1, kind: 'digit-cells', rect: { x: 149.4, y: 291.62, w: 201.3, h: 11.9 }, baselineY: 294.4, sourceFont: 'NotoSans', fontSize: 8.5, bold: true, align: 'center', cells: P1_FATHER_NID_CELLS, linkedField: 'father.nid' },
  { id: 'p1_mother_nid', page: 1, kind: 'digit-cells', rect: { x: 356.5, y: 291.62, w: 201.3, h: 11.9 }, baselineY: 294.4, sourceFont: 'NotoSans', fontSize: 8.5, bold: true, align: 'center', cells: P1_MOTHER_NID_CELLS, linkedField: 'mother.nid' },

  // Father & Mother DOB
  { id: 'p1_father_dob_d', page: 1, kind: 'text', rect: { x: 164, y: 269, w: 30, h: 12 }, baselineY: 272.2, sourceFont: 'NotoSans', fontSize: 8.5, align: 'center', linkedField: 'father.dob.day' },
  { id: 'p1_father_dob_m', page: 1, kind: 'text', rect: { x: 219, y: 269, w: 30, h: 12 }, baselineY: 272.2, sourceFont: 'NotoSans', fontSize: 8.5, align: 'center', linkedField: 'father.dob.month' },
  { id: 'p1_father_dob_y', page: 1, kind: 'text', rect: { x: 276, y: 269, w: 54, h: 12 }, baselineY: 272.2, sourceFont: 'NotoSans', fontSize: 8.5, align: 'center', linkedField: 'father.dob.year' },
  { id: 'p1_mother_dob_d', page: 1, kind: 'text', rect: { x: 371, y: 269, w: 30, h: 12 }, baselineY: 272.2, sourceFont: 'NotoSans', fontSize: 8.5, align: 'center', linkedField: 'mother.dob.day' },
  { id: 'p1_mother_dob_m', page: 1, kind: 'text', rect: { x: 426, y: 269, w: 30, h: 12 }, baselineY: 272.2, sourceFont: 'NotoSans', fontSize: 8.5, align: 'center', linkedField: 'mother.dob.month' },
  { id: 'p1_mother_dob_y', page: 1, kind: 'text', rect: { x: 483, y: 269, w: 54, h: 12 }, baselineY: 272.2, sourceFont: 'NotoSans', fontSize: 8.5, align: 'center', linkedField: 'mother.dob.year' },

  // Father & Mother Mobile (cells 2..10 after preprinted 0 1)
  { id: 'p1_father_mobile', page: 1, kind: 'digit-cells', rect: { x: 183.7, y: 242.54, w: 153.2, h: 15.96 }, baselineY: 247.1, sourceFont: 'NotoSans', fontSize: 9.5, bold: true, align: 'center', preprintedPrefix: '01', cells: P1_FATHER_MOBILE_SUFFIX_CELLS, linkedField: 'father.mobile' },
  { id: 'p1_mother_mobile', page: 1, kind: 'digit-cells', rect: { x: 390.7, y: 242.54, w: 153.2, h: 15.96 }, baselineY: 247.1, sourceFont: 'NotoSans', fontSize: 9.5, bold: true, align: 'center', preprintedPrefix: '01', cells: P1_MOTHER_MOBILE_SUFFIX_CELLS, linkedField: 'mother.mobile' },

  // Father & Mother Education checkboxes
  { id: 'p1_f_edu_illiterate', page: 1, kind: 'checkbox', rect: { x: 148.7, y: 225.98, w: 7.7, h: 7.7 }, baselineY: 225.98, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'father.education' },
  { id: 'p1_f_edu_primary', page: 1, kind: 'checkbox', rect: { x: 187.1, y: 225.98, w: 7.7, h: 7.7 }, baselineY: 225.98, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'father.education' },
  { id: 'p1_f_edu_secondary', page: 1, kind: 'checkbox', rect: { x: 228.8, y: 225.98, w: 7.7, h: 7.7 }, baselineY: 225.98, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'father.education' },
  { id: 'p1_f_edu_hsc', page: 1, kind: 'checkbox', rect: { x: 148.7, y: 211.94, w: 7.7, h: 7.7 }, baselineY: 211.94, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'father.education' },
  { id: 'p1_f_edu_grad', page: 1, kind: 'checkbox', rect: { x: 206.7, y: 211.94, w: 7.7, h: 7.7 }, baselineY: 211.94, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'father.education' },

  { id: 'p1_m_edu_illiterate', page: 1, kind: 'checkbox', rect: { x: 355.8, y: 225.98, w: 7.7, h: 7.7 }, baselineY: 225.98, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'mother.education' },
  { id: 'p1_m_edu_primary', page: 1, kind: 'checkbox', rect: { x: 394.1, y: 225.98, w: 7.7, h: 7.7 }, baselineY: 225.98, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'mother.education' },
  { id: 'p1_m_edu_secondary', page: 1, kind: 'checkbox', rect: { x: 435.8, y: 225.98, w: 7.7, h: 7.7 }, baselineY: 225.98, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'mother.education' },
  { id: 'p1_m_edu_hsc', page: 1, kind: 'checkbox', rect: { x: 355.8, y: 211.94, w: 7.7, h: 7.7 }, baselineY: 211.94, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'mother.education' },
  { id: 'p1_m_edu_grad', page: 1, kind: 'checkbox', rect: { x: 413.7, y: 211.94, w: 7.7, h: 7.7 }, baselineY: 211.94, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'mother.education' },

  // Occupation & Workplace & Monthly Income
  { id: 'p1_father_occ', page: 1, kind: 'text', rect: { x: 170, y: 191.0, w: 94, h: 12 }, baselineY: 194.6, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'father.occupation' },
  { id: 'p1_father_local', page: 1, kind: 'checkbox', rect: { x: 270.8, y: 191.18, w: 7.7, h: 7.7 }, baselineY: 191.18, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'father.workplaceMode' },
  { id: 'p1_father_abroad', page: 1, kind: 'checkbox', rect: { x: 299.8, y: 191.18, w: 7.7, h: 7.7 }, baselineY: 191.18, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'father.workplaceMode' },
  { id: 'p1_mother_occ', page: 1, kind: 'text', rect: { x: 377, y: 191.0, w: 84, h: 12 }, baselineY: 194.6, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'mother.occupation' },
  { id: 'p1_mother_homemaker', page: 1, kind: 'checkbox', rect: { x: 467.9, y: 191.18, w: 7.7, h: 7.7 }, baselineY: 191.18, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'mother.workplaceMode' },
  { id: 'p1_mother_working', page: 1, kind: 'checkbox', rect: { x: 501.9, y: 191.18, w: 7.7, h: 7.7 }, baselineY: 191.18, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'mother.workplaceMode' },
  { id: 'p1_father_income', page: 1, kind: 'text', rect: { x: 152, y: 168.5, w: 155, h: 12 }, baselineY: 171.5, sourceFont: 'NotoSerifBengali', fontSize: 8.5, align: 'center', wrap: 'single-fit', linkedField: 'father.monthlyIncome' },
  { id: 'p1_mother_income', page: 1, kind: 'text', rect: { x: 359, y: 168.5, w: 96, h: 12 }, baselineY: 171.5, sourceFont: 'NotoSerifBengali', fontSize: 8.5, align: 'center', wrap: 'single-fit', linkedField: 'mother.monthlyIncome' },

  // Vital status, Guardian selection, Other guardian
  { id: 'p1_vital_both', page: 1, kind: 'checkbox', rect: { x: 148.7, y: 152.54, w: 7.7, h: 7.7 }, baselineY: 152.54, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'parentsVitalStatus' },
  { id: 'p1_vital_father', page: 1, kind: 'checkbox', rect: { x: 215.1, y: 152.54, w: 7.7, h: 7.7 }, baselineY: 152.54, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'parentsVitalStatus' },
  { id: 'p1_vital_mother', page: 1, kind: 'checkbox', rect: { x: 285.4, y: 152.54, w: 7.7, h: 7.7 }, baselineY: 152.54, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'parentsVitalStatus' },
  { id: 'p1_vital_none', page: 1, kind: 'checkbox', rect: { x: 355.1, y: 152.54, w: 7.7, h: 7.7 }, baselineY: 152.54, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'parentsVitalStatus' },
  { id: 'p1_deceased_year', page: 1, kind: 'text', rect: { x: 205, y: 137, w: 78, h: 11.5 }, baselineY: 139.8, sourceFont: 'NotoSerifBengali', fontSize: 8.5, align: 'center', linkedField: 'deceasedYear' },
  { id: 'p1_deceased_natural', page: 1, kind: 'checkbox', rect: { x: 312.2, y: 138.36, w: 7.7, h: 7.7 }, baselineY: 138.36, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'deceasedCause' },
  { id: 'p1_deceased_accident', page: 1, kind: 'checkbox', rect: { x: 356.0, y: 138.36, w: 7.7, h: 7.7 }, baselineY: 138.36, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'deceasedCause' },

  { id: 'p1_guardian_father', page: 1, kind: 'checkbox', rect: { x: 148.7, y: 114.12, w: 7.7, h: 7.7 }, baselineY: 114.12, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'guardianSelection' },
  { id: 'p1_guardian_mother', page: 1, kind: 'checkbox', rect: { x: 185.1, y: 114.12, w: 7.7, h: 7.7 }, baselineY: 114.12, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'guardianSelection' },
  { id: 'p1_guardian_other', page: 1, kind: 'checkbox', rect: { x: 220.7, y: 114.12, w: 7.7, h: 7.7 }, baselineY: 114.12, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'guardianSelection' },

  { id: 'p1_other_g_name', page: 1, kind: 'text', rect: { x: 165, y: 87.5, w: 256, h: 12 }, baselineY: 90.6, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'otherGuardianName' },
  { id: 'p1_other_g_rel', page: 1, kind: 'text', rect: { x: 455, y: 87.5, w: 94, h: 12 }, baselineY: 90.6, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'otherGuardianRelation' },
  { id: 'p1_other_g_nid', page: 1, kind: 'text', rect: { x: 170, y: 67.5, w: 126, h: 12 }, baselineY: 70.8, sourceFont: 'NotoSans', fontSize: 8.2, wrap: 'single-fit', linkedField: 'otherGuardianNid' },
  { id: 'p1_other_g_dob_d', page: 1, kind: 'text', rect: { x: 317, y: 67.5, w: 18, h: 12 }, baselineY: 70.8, sourceFont: 'NotoSans', fontSize: 8, align: 'center', linkedField: 'otherGuardianDob.day' },
  { id: 'p1_other_g_dob_m', page: 1, kind: 'text', rect: { x: 359, y: 67.5, w: 18, h: 12 }, baselineY: 70.8, sourceFont: 'NotoSans', fontSize: 8, align: 'center', linkedField: 'otherGuardianDob.month' },
  { id: 'p1_other_g_dob_y', page: 1, kind: 'text', rect: { x: 398, y: 67.5, w: 29, h: 12 }, baselineY: 70.8, sourceFont: 'NotoSans', fontSize: 8, align: 'center', linkedField: 'otherGuardianDob.year' },
  { id: 'p1_other_g_mobile', page: 1, kind: 'text', rect: { x: 466, y: 67.5, w: 83, h: 12 }, baselineY: 70.8, sourceFont: 'NotoSans', fontSize: 8.2, wrap: 'single-fit', linkedField: 'otherGuardianMobile' },

  // ================= PAGE 2: SECTION 3 ADDRESSES =================
  { id: 'p2_present_same_cb', page: 2, kind: 'checkbox', rect: { x: 356.4, y: 761.74, w: 7.7, h: 7.7 }, baselineY: 761.74, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'presentSameAsPermanent' },
  // Row 0: House/Holding (merged full cell width after label)
  { id: 'p2_perm_house', page: 2, kind: 'text', rect: { x: 141, y: 740, w: 154, h: 13 }, baselineY: 744.2, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'permanentAddress.houseHolding' },
  { id: 'p2_pres_house', page: 2, kind: 'text', rect: { x: 401, y: 740, w: 154, h: 13 }, baselineY: 744.2, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'presentAddress.houseHolding' },
  // Rows 1..7: Right value cell of each column (Perm x=129..296, Pres x=388..556)
  { id: 'p2_perm_village', page: 2, kind: 'text', rect: { x: 129, y: 721.5, w: 166, h: 13 }, baselineY: 725.6, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'permanentAddress.villageRoad' },
  { id: 'p2_pres_village', page: 2, kind: 'text', rect: { x: 388, y: 721.5, w: 167, h: 13 }, baselineY: 725.6, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'presentAddress.villageRoad' },
  { id: 'p2_perm_ward', page: 2, kind: 'text', rect: { x: 129, y: 703.0, w: 166, h: 13 }, baselineY: 707.2, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'permanentAddress.ward' },
  { id: 'p2_pres_ward', page: 2, kind: 'text', rect: { x: 388, y: 703.0, w: 167, h: 13 }, baselineY: 707.2, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'presentAddress.ward' },
  { id: 'p2_perm_post', page: 2, kind: 'text', rect: { x: 129, y: 684.5, w: 166, h: 13 }, baselineY: 688.8, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'permanentAddress.postOfficeCode' },
  { id: 'p2_pres_post', page: 2, kind: 'text', rect: { x: 388, y: 684.5, w: 167, h: 13 }, baselineY: 688.8, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'presentAddress.postOfficeCode' },
  { id: 'p2_perm_union', page: 2, kind: 'text', rect: { x: 129, y: 666.2, w: 166, h: 13 }, baselineY: 670.4, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'permanentAddress.unionMunicipality' },
  { id: 'p2_pres_union', page: 2, kind: 'text', rect: { x: 388, y: 666.2, w: 167, h: 13 }, baselineY: 670.4, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'presentAddress.unionMunicipality' },
  { id: 'p2_perm_upazila', page: 2, kind: 'text', rect: { x: 129, y: 647.8, w: 166, h: 13 }, baselineY: 652.0, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'permanentAddress.upazilaThana' },
  { id: 'p2_pres_upazila', page: 2, kind: 'text', rect: { x: 388, y: 647.8, w: 167, h: 13 }, baselineY: 652.0, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'presentAddress.upazilaThana' },
  { id: 'p2_perm_district', page: 2, kind: 'text', rect: { x: 129, y: 629.3, w: 166, h: 13 }, baselineY: 633.6, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'permanentAddress.district' },
  { id: 'p2_pres_district', page: 2, kind: 'text', rect: { x: 388, y: 629.3, w: 167, h: 13 }, baselineY: 633.6, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'presentAddress.district' },
  { id: 'p2_perm_division', page: 2, kind: 'text', rect: { x: 129, y: 611.0, w: 166, h: 13 }, baselineY: 615.2, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'permanentAddress.division' },
  { id: 'p2_pres_division', page: 2, kind: 'text', rect: { x: 388, y: 611.0, w: 167, h: 13 }, baselineY: 615.2, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'presentAddress.division' },

  // ================= PAGE 2: SECTION 4 ACADEMIC & SIBLINGS =================
  { id: 'p2_prev_school', page: 2, kind: 'text', rect: { x: 45, y: 538.5, w: 326, h: 14.5 }, baselineY: 542.8, sourceFont: 'NotoSerifBengali', fontSize: 9, wrap: 'single-fit', linkedField: 'prevSchoolName' },
  { id: 'p2_board_dpe', page: 2, kind: 'checkbox', rect: { x: 382.8, y: 542.59, w: 7.7, h: 7.7 }, baselineY: 542.59, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'prevBoardType' },
  { id: 'p2_board_edu', page: 2, kind: 'checkbox', rect: { x: 456.0, y: 542.59, w: 7.7, h: 7.7 }, baselineY: 542.59, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'prevBoardType' },
  { id: 'p2_board_name', page: 2, kind: 'text', rect: { x: 502, y: 542.5, w: 53, h: 12 }, baselineY: 546.0, sourceFont: 'NotoSerifBengali', fontSize: 8, wrap: 'single-fit', linkedField: 'prevBoardName' },
  { id: 'p2_passed_class', page: 2, kind: 'text', rect: { x: 79, y: 519.5, w: 40, h: 12 }, baselineY: 522.4, sourceFont: 'NotoSerifBengali', fontSize: 8.5, align: 'center', wrap: 'single-fit', linkedField: 'passedClass' },
  { id: 'p2_passed_year', page: 2, kind: 'text', rect: { x: 174.5, y: 519.5, w: 24, h: 12 }, baselineY: 522.4, sourceFont: 'NotoSerifBengali', fontSize: 8.5, align: 'center', preprintedPrefix: '২০', linkedField: 'passedYear' },
  { id: 'p2_prev_exam_roll', page: 2, kind: 'text', rect: { x: 243, y: 519.5, w: 50, h: 12 }, baselineY: 522.4, sourceFont: 'NotoSans', fontSize: 8.2, align: 'center', wrap: 'single-fit', linkedField: 'previousExamRoll' },
  { id: 'p2_prev_reg_no', page: 2, kind: 'text', rect: { x: 325, y: 519.5, w: 52, h: 12 }, baselineY: 522.4, sourceFont: 'NotoSans', fontSize: 8.2, align: 'center', wrap: 'single-fit', linkedField: 'prevRegNo' },
  { id: 'p2_tc_cert_no', page: 2, kind: 'text', rect: { x: 478, y: 519.5, w: 76, h: 12 }, baselineY: 522.4, sourceFont: 'NotoSans', fontSize: 8.2, align: 'center', wrap: 'single-fit', linkedField: 'tcCertNo' },
  { id: 'p2_sibling_no', page: 2, kind: 'checkbox', rect: { x: 227.4, y: 492.55, w: 7.7, h: 7.7 }, baselineY: 492.55, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'hasSiblingInSchool' },
  { id: 'p2_sibling_yes', page: 2, kind: 'checkbox', rect: { x: 252.2, y: 492.55, w: 7.7, h: 7.7 }, baselineY: 492.55, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'hasSiblingInSchool' },

  // Sibling 3 rows (y=447.53, 425.45, 403.37; h=21.6)
  ...[0, 1, 2].flatMap((rowIdx): ManifestEntry[] => {
    const y = [447.53, 425.45, 403.37][rowIdx];
    const base = y + 7.2;
    return [
      { id: `p2_sib_${rowIdx}_serial`, page: 2, kind: 'text', rect: { x: 40, y: y + 2, w: 25, h: 17 }, baselineY: base, sourceFont: 'NotoSerifBengali', fontSize: 8.5, align: 'center', linkedField: `siblings.${rowIdx}.serial` },
      { id: `p2_sib_${rowIdx}_name`, page: 2, kind: 'text', rect: { x: 69, y: y + 2, w: 155, h: 17 }, baselineY: base, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: `siblings.${rowIdx}.name` },
      { id: `p2_sib_${rowIdx}_class`, page: 2, kind: 'text', rect: { x: 230, y: y + 2, w: 72, h: 17 }, baselineY: base, sourceFont: 'NotoSerifBengali', fontSize: 8.5, align: 'center', wrap: 'single-fit', linkedField: `siblings.${rowIdx}.className` },
      { id: `p2_sib_${rowIdx}_group`, page: 2, kind: 'text', rect: { x: 307, y: y + 2, w: 74, h: 17 }, baselineY: base, sourceFont: 'NotoSerifBengali', fontSize: 8.5, align: 'center', wrap: 'single-fit', linkedField: `siblings.${rowIdx}.group` },
      { id: `p2_sib_${rowIdx}_section`, page: 2, kind: 'text', rect: { x: 386, y: y + 2, w: 84, h: 17 }, baselineY: base, sourceFont: 'NotoSerifBengali', fontSize: 8.5, align: 'center', wrap: 'single-fit', linkedField: `siblings.${rowIdx}.section` },
      { id: `p2_sib_${rowIdx}_roll`, page: 2, kind: 'text', rect: { x: 474, y: y + 2, w: 80, h: 17 }, baselineY: base, sourceFont: 'NotoSans', fontSize: 8.5, align: 'center', wrap: 'single-fit', linkedField: `siblings.${rowIdx}.roll` },
    ];
  }),

  // ================= PAGE 2: SECTION 5 STIPEND & FINANCIAL =================
  { id: 'p2_assist_none', page: 2, kind: 'checkbox', rect: { x: 124.3, y: 355.37, w: 7.7, h: 7.7 }, baselineY: 355.37, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'specialAssistance' },
  { id: 'p2_assist_hsp', page: 2, kind: 'checkbox', rect: { x: 187.0, y: 355.37, w: 7.7, h: 7.7 }, baselineY: 355.37, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'specialAssistance' },
  { id: 'p2_assist_free', page: 2, kind: 'checkbox', rect: { x: 284.1, y: 355.37, w: 7.7, h: 7.7 }, baselineY: 355.37, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'specialAssistance' },
  { id: 'p2_assist_half', page: 2, kind: 'checkbox', rect: { x: 396.6, y: 355.37, w: 7.7, h: 7.7 }, baselineY: 355.37, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'specialAssistance' },
  { id: 'p2_assist_poor', page: 2, kind: 'checkbox', rect: { x: 449.5, y: 355.37, w: 7.7, h: 7.7 }, baselineY: 355.37, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'specialAssistance' },

  { id: 'p2_owner_father', page: 2, kind: 'checkbox', rect: { x: 40.7, y: 321.89, w: 7.7, h: 7.7 }, baselineY: 321.89, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'accountOwner' },
  { id: 'p2_owner_mother', page: 2, kind: 'checkbox', rect: { x: 103.3, y: 321.89, w: 7.7, h: 7.7 }, baselineY: 321.89, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'accountOwner' },
  { id: 'p2_owner_student', page: 2, kind: 'checkbox', rect: { x: 40.7, y: 307.73, w: 7.7, h: 7.7 }, baselineY: 307.73, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'accountOwner' },
  { id: 'p2_fin_online', page: 2, kind: 'checkbox', rect: { x: 252.3, y: 321.89, w: 7.7, h: 7.7 }, baselineY: 321.89, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'financialServiceType' },
  { id: 'p2_fin_agent', page: 2, kind: 'checkbox', rect: { x: 369.3, y: 321.89, w: 7.7, h: 7.7 }, baselineY: 321.89, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'financialServiceType' },
  { id: 'p2_fin_mfs', page: 2, kind: 'checkbox', rect: { x: 252.3, y: 307.73, w: 7.7, h: 7.7 }, baselineY: 307.73, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'financialServiceType' },

  { id: 'p2_bank_name', page: 2, kind: 'text', rect: { x: 178, y: 285.5, w: 184, h: 12 }, baselineY: 288.6, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'bankOrMfsName' },
  { id: 'p2_bank_branch', page: 2, kind: 'text', rect: { x: 443, y: 285.5, w: 110, h: 12 }, baselineY: 288.6, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'bankBranch' },
  { id: 'p2_acc_holder', page: 2, kind: 'text', rect: { x: 45, y: 242, w: 192, h: 15.5 }, baselineY: 246.8, sourceFont: 'NotoSerifBengali', fontSize: 8.8, wrap: 'single-fit', linkedField: 'accountHolderName' },
  { id: 'p2_acc_number', page: 2, kind: 'digit-cells', rect: { x: 253.01, y: 243.26, w: 301.9, h: 13.32 }, baselineY: 246.8, sourceFont: 'NotoSans', fontSize: 9, bold: true, align: 'center', cells: P2_ACCOUNT_CELLS, linkedField: 'accountNumber' },

  // ================= PAGE 2: SECTION 6 SOCIOECONOMIC (8 ROWS) =================
  // Row 01
  { id: 'p2_hh_members', page: 2, kind: 'text', rect: { x: 279, y: 182.5, w: 54, h: 11 }, baselineY: 185.2, sourceFont: 'NotoSerifBengali', fontSize: 8, align: 'center', linkedField: 'hhTotalMembers' },
  { id: 'p2_hh_earn_1', page: 2, kind: 'checkbox', rect: { x: 395.9, y: 183.86, w: 7, h: 7 }, baselineY: 183.86, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhEarningMembers' },
  { id: 'p2_hh_earn_2', page: 2, kind: 'checkbox', rect: { x: 428.1, y: 183.86, w: 7, h: 7 }, baselineY: 183.86, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhEarningMembers' },
  { id: 'p2_hh_earn_3p', page: 2, kind: 'checkbox', rect: { x: 460.8, y: 183.86, w: 7, h: 7 }, baselineY: 183.86, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhEarningMembers' },
  // Row 02
  { id: 'p2_hh_sib_none', page: 2, kind: 'checkbox', rect: { x: 277.3, y: 167.66, w: 7, h: 7 }, baselineY: 167.66, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhStudyingSiblings' },
  { id: 'p2_hh_sib_1', page: 2, kind: 'checkbox', rect: { x: 310.0, y: 167.66, w: 7, h: 7 }, baselineY: 167.66, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhStudyingSiblings' },
  { id: 'p2_hh_sib_2', page: 2, kind: 'checkbox', rect: { x: 325.6, y: 167.66, w: 7, h: 7 }, baselineY: 167.66, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhStudyingSiblings' },
  { id: 'p2_hh_sib_2p', page: 2, kind: 'checkbox', rect: { x: 341.5, y: 167.66, w: 7, h: 7 }, baselineY: 167.66, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhStudyingSiblings' },
  { id: 'p2_hh_other_sch_yes', page: 2, kind: 'checkbox', rect: { x: 429.2, y: 167.66, w: 7, h: 7 }, baselineY: 167.66, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhOtherScholarship' },
  { id: 'p2_hh_other_sch_no', page: 2, kind: 'checkbox', rect: { x: 449.3, y: 167.66, w: 7, h: 7 }, baselineY: 167.66, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhOtherScholarship' },
  // Row 03
  { id: 'p2_hh_inc_u1', page: 2, kind: 'checkbox', rect: { x: 258.5, y: 151.46, w: 7, h: 7 }, baselineY: 151.46, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhAnnualIncomeBand' },
  { id: 'p2_hh_inc_1_2', page: 2, kind: 'checkbox', rect: { x: 309.6, y: 151.46, w: 7, h: 7 }, baselineY: 151.46, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhAnnualIncomeBand' },
  { id: 'p2_hh_inc_2_3', page: 2, kind: 'checkbox', rect: { x: 343.2, y: 151.46, w: 7, h: 7 }, baselineY: 151.46, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhAnnualIncomeBand' },
  { id: 'p2_hh_inc_3p', page: 2, kind: 'checkbox', rect: { x: 382.4, y: 151.46, w: 7, h: 7 }, baselineY: 151.46, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhAnnualIncomeBand' },
  { id: 'p2_hh_expense', page: 2, kind: 'text', rect: { x: 439, y: 150.2, w: 35, h: 11 }, baselineY: 152.8, sourceFont: 'NotoSerifBengali', fontSize: 7.8, align: 'center', wrap: 'single-fit', linkedField: 'hhAnnualExpense' },
  // Row 04
  { id: 'p2_hh_land_0', page: 2, kind: 'checkbox', rect: { x: 258.9, y: 135.12, w: 7, h: 7 }, baselineY: 135.12, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhLandBand' },
  { id: 'p2_hh_land_1_5', page: 2, kind: 'checkbox', rect: { x: 292.0, y: 135.12, w: 7, h: 7 }, baselineY: 135.12, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhLandBand' },
  { id: 'p2_hh_land_6_10', page: 2, kind: 'checkbox', rect: { x: 332.9, y: 135.12, w: 7, h: 7 }, baselineY: 135.12, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhLandBand' },
  { id: 'p2_hh_land_10p', page: 2, kind: 'checkbox', rect: { x: 378.6, y: 135.12, w: 7, h: 7 }, baselineY: 135.12, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhLandBand' },
  { id: 'p2_hh_loan_yes', page: 2, kind: 'checkbox', rect: { x: 460.2, y: 135.12, w: 7, h: 7 }, baselineY: 135.12, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhMicrocredit' },
  { id: 'p2_hh_loan_no', page: 2, kind: 'checkbox', rect: { x: 480.1, y: 135.12, w: 7, h: 7 }, baselineY: 135.12, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhMicrocredit' },
  // Row 05
  { id: 'p2_hh_house_pucca', page: 2, kind: 'checkbox', rect: { x: 255.5, y: 118.92, w: 7, h: 7 }, baselineY: 118.92, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhHouseType' },
  { id: 'p2_hh_house_semi', page: 2, kind: 'checkbox', rect: { x: 281.3, y: 118.92, w: 7, h: 7 }, baselineY: 118.92, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhHouseType' },
  { id: 'p2_hh_house_tin', page: 2, kind: 'checkbox', rect: { x: 320.9, y: 118.92, w: 7, h: 7 }, baselineY: 118.92, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhHouseType' },
  { id: 'p2_hh_house_kacha', page: 2, kind: 'checkbox', rect: { x: 342.4, y: 118.92, w: 7, h: 7 }, baselineY: 118.92, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhHouseType' },
  { id: 'p2_hh_rooms', page: 2, kind: 'text', rect: { x: 387.5, y: 118.6, w: 13, h: 11 }, baselineY: 121.4, sourceFont: 'NotoSerifBengali', fontSize: 7.8, align: 'center', linkedField: 'hhRoomCount' },
  { id: 'p2_hh_toilet_pucca', page: 2, kind: 'checkbox', rect: { x: 440.9, y: 118.92, w: 7, h: 7 }, baselineY: 118.92, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhToiletType' },
  { id: 'p2_hh_toilet_semi', page: 2, kind: 'checkbox', rect: { x: 466.7, y: 118.92, w: 7, h: 7 }, baselineY: 118.92, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhToiletType' },
  { id: 'p2_hh_toilet_kacha', page: 2, kind: 'checkbox', rect: { x: 506.4, y: 118.92, w: 7, h: 7 }, baselineY: 118.92, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhToiletType' },
  // Row 06
  { id: 'p2_hh_water_tube', page: 2, kind: 'checkbox', rect: { x: 260.1, y: 102.6, w: 7, h: 7 }, baselineY: 102.6, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhWaterSource' },
  { id: 'p2_hh_water_supply', page: 2, kind: 'checkbox', rect: { x: 303.8, y: 102.6, w: 7, h: 7 }, baselineY: 102.6, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhWaterSource' },
  { id: 'p2_hh_water_other', page: 2, kind: 'checkbox', rect: { x: 333.6, y: 102.6, w: 7, h: 7 }, baselineY: 102.6, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhWaterSource' },
  { id: 'p2_hh_elec_tv', page: 2, kind: 'checkbox', rect: { x: 397.9, y: 102.6, w: 7, h: 7 }, baselineY: 102.6, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhElectronics' },
  { id: 'p2_hh_elec_fridge', page: 2, kind: 'checkbox', rect: { x: 422.0, y: 102.6, w: 7, h: 7 }, baselineY: 102.6, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhElectronics' },
  { id: 'p2_hh_elec_comp', page: 2, kind: 'checkbox', rect: { x: 446.7, y: 102.6, w: 7, h: 7 }, baselineY: 102.6, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhElectronics' },
  { id: 'p2_hh_elec_none', page: 2, kind: 'checkbox', rect: { x: 487.9, y: 102.6, w: 7, h: 7 }, baselineY: 102.6, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhElectronics' },
  // Row 07
  { id: 'p2_hh_geo_plain', page: 2, kind: 'checkbox', rect: { x: 266.7, y: 86.4, w: 7, h: 7 }, baselineY: 86.4, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhGeoArea' },
  { id: 'p2_hh_geo_hill', page: 2, kind: 'checkbox', rect: { x: 297.8, y: 86.4, w: 7, h: 7 }, baselineY: 86.4, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhGeoArea' },
  { id: 'p2_hh_geo_haor', page: 2, kind: 'checkbox', rect: { x: 329.0, y: 86.4, w: 7, h: 7 }, baselineY: 86.4, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhGeoArea' },
  { id: 'p2_hh_geo_char', page: 2, kind: 'checkbox', rect: { x: 356.6, y: 86.4, w: 7, h: 7 }, baselineY: 86.4, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhGeoArea' },
  { id: 'p2_hh_geo_coastal', page: 2, kind: 'checkbox', rect: { x: 376.0, y: 86.4, w: 7, h: 7 }, baselineY: 86.4, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhGeoArea' },
  { id: 'p2_hh_disease_yes', page: 2, kind: 'checkbox', rect: { x: 474.1, y: 86.4, w: 7, h: 7 }, baselineY: 86.4, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhChronicDisease' },
  { id: 'p2_hh_disease_no', page: 2, kind: 'checkbox', rect: { x: 494.0, y: 86.4, w: 7, h: 7 }, baselineY: 86.4, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhChronicDisease' },
  // Row 08
  { id: 'p2_hh_card_vgd', page: 2, kind: 'checkbox', rect: { x: 242.3, y: 70.08, w: 7, h: 7 }, baselineY: 70.08, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhSafetyNetCards' },
  { id: 'p2_hh_card_vgf', page: 2, kind: 'checkbox', rect: { x: 277.3, y: 70.08, w: 7, h: 7 }, baselineY: 70.08, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhSafetyNetCards' },
  { id: 'p2_hh_card_old', page: 2, kind: 'checkbox', rect: { x: 316.5, y: 70.08, w: 7, h: 7 }, baselineY: 70.08, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhSafetyNetCards' },
  { id: 'p2_hh_card_tcb', page: 2, kind: 'checkbox', rect: { x: 379.8, y: 70.08, w: 7, h: 7 }, baselineY: 70.08, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhSafetyNetCards' },
  { id: 'p2_hh_card_farmer', page: 2, kind: 'checkbox', rect: { x: 451.8, y: 70.08, w: 7, h: 7 }, baselineY: 70.08, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhSafetyNetCards' },
  { id: 'p2_hh_card_none', page: 2, kind: 'checkbox', rect: { x: 495.2, y: 70.08, w: 7, h: 7 }, baselineY: 70.08, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'hhSafetyNetCards' },

  // ================= PAGE 3: SECTION 7 FEES =================
  { id: 'p3_fee_form', page: 3, kind: 'text', rect: { x: 153, y: 766.5, w: 70, h: 12.5 }, baselineY: 769.8, sourceFont: 'NotoSerifBengali', fontSize: 8.8, align: 'right', linkedField: 'feeFormAmount' },
  { id: 'p3_fee_admission', page: 3, kind: 'text', rect: { x: 153, y: 751.6, w: 70, h: 12.5 }, baselineY: 754.8, sourceFont: 'NotoSerifBengali', fontSize: 8.8, align: 'right', linkedField: 'feeAdmissionAmount' },
  { id: 'p3_fee_misc', page: 3, kind: 'text', rect: { x: 153, y: 736.7, w: 70, h: 12.5 }, baselineY: 739.9, sourceFont: 'NotoSerifBengali', fontSize: 8.8, align: 'right', linkedField: 'feeMiscAmount' },
  { id: 'p3_fee_total', page: 3, kind: 'text', rect: { x: 153, y: 721.7, w: 70, h: 12.5 }, baselineY: 725.0, sourceFont: 'NotoSerifBengali', fontSize: 9, bold: true, align: 'right', linkedField: 'feeTotalAmount' },
  { id: 'p3_fee_paid', page: 3, kind: 'text', rect: { x: 296, y: 778, w: 118, h: 12 }, baselineY: 781.2, sourceFont: 'NotoSerifBengali', fontSize: 9, bold: true, align: 'center', linkedField: 'feePaidAmount' },
  { id: 'p3_pay_cash', page: 3, kind: 'checkbox', rect: { x: 295.6, y: 760.9, w: 7.7, h: 7.7 }, baselineY: 760.9, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'feePaymentMethod' },
  { id: 'p3_pay_bank', page: 3, kind: 'checkbox', rect: { x: 328.5, y: 760.9, w: 7.7, h: 7.7 }, baselineY: 760.9, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'feePaymentMethod' },
  { id: 'p3_pay_mfs', page: 3, kind: 'checkbox', rect: { x: 365.2, y: 760.9, w: 7.7, h: 7.7 }, baselineY: 760.9, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'feePaymentMethod' },
  { id: 'p3_fee_receipt', page: 3, kind: 'text', rect: { x: 309, y: 742, w: 126, h: 12 }, baselineY: 745.0, sourceFont: 'NotoSans', fontSize: 8.5, align: 'center', linkedField: 'feeReceiptNo' },

  // ================= PAGE 3: SECTION 8 SUBJECTS (EXACT 50 CHECKBOXES) =================
  // Column 1: Compulsory (originally checked)
  { id: 'p3_sub_bangla_101', page: 3, kind: 'checkbox', rect: { x: 40.68, y: 647.5, w: 7, h: 7 }, baselineY: 647.5, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'checked', linkedField: 'compulsorySubjects' },
  { id: 'p3_sub_english_107', page: 3, kind: 'checkbox', rect: { x: 40.68, y: 635.02, w: 7, h: 7 }, baselineY: 635.02, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'checked', linkedField: 'compulsorySubjects' },
  { id: 'p3_sub_math_109', page: 3, kind: 'checkbox', rect: { x: 40.68, y: 622.54, w: 7, h: 7 }, baselineY: 622.54, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'checked', linkedField: 'compulsorySubjects' },
  { id: 'p3_sub_ict_154', page: 3, kind: 'checkbox', rect: { x: 40.68, y: 609.91, w: 7, h: 7 }, baselineY: 609.91, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'checked', linkedField: 'compulsorySubjects' },
  { id: 'p3_sub_science_127', page: 3, kind: 'checkbox', rect: { x: 40.68, y: 597.43, w: 7, h: 7 }, baselineY: 597.43, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'checked', linkedField: 'compulsorySubjects' },
  { id: 'p3_sub_bgs_150', page: 3, kind: 'checkbox', rect: { x: 40.68, y: 584.95, w: 7, h: 7 }, baselineY: 584.95, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'checked', linkedField: 'compulsorySubjects' },
  // Religion
  { id: 'p3_rel_islam_111', page: 3, kind: 'checkbox', rect: { x: 49.68, y: 556.15, w: 7, h: 7 }, baselineY: 556.15, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'unchecked', linkedField: 'religionSubject' },
  { id: 'p3_rel_hindu_112', page: 3, kind: 'checkbox', rect: { x: 49.68, y: 541.75, w: 7, h: 7 }, baselineY: 541.75, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'unchecked', linkedField: 'religionSubject' },
  { id: 'p3_rel_buddhist_113', page: 3, kind: 'checkbox', rect: { x: 49.68, y: 527.23, w: 7, h: 7 }, baselineY: 527.23, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'unchecked', linkedField: 'religionSubject' },
  { id: 'p3_rel_christian_114', page: 3, kind: 'checkbox', rect: { x: 49.68, y: 512.71, w: 7, h: 7 }, baselineY: 512.71, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'unchecked', linkedField: 'religionSubject' },
  // Column 2: Class 9 Groups & Electives
  { id: 'p3_grp_science', page: 3, kind: 'checkbox', rect: { x: 204.65, y: 633.7, w: 7, h: 7 }, baselineY: 633.7, sourceFont: 'SegoeUISymbol', fontSize: 8.04, linkedField: 'class9Group' },
  { id: 'p3_el_sci_physics', page: 3, kind: 'checkbox', rect: { x: 213.65, y: 621.22, w: 7, h: 7 }, baselineY: 621.22, sourceFont: 'SegoeUISymbol', fontSize: 8.04, linkedField: 'groupElectiveSubjects' },
  { id: 'p3_el_sci_chem', page: 3, kind: 'checkbox', rect: { x: 263.45, y: 621.22, w: 7, h: 7 }, baselineY: 621.22, sourceFont: 'SegoeUISymbol', fontSize: 8.04, linkedField: 'groupElectiveSubjects' },
  { id: 'p3_el_sci_bio', page: 3, kind: 'checkbox', rect: { x: 213.65, y: 608.71, w: 7, h: 7 }, baselineY: 608.71, sourceFont: 'SegoeUISymbol', fontSize: 8.04, linkedField: 'groupElectiveSubjects' },
  { id: 'p3_el_sci_bgs', page: 3, kind: 'checkbox', rect: { x: 263.45, y: 608.71, w: 7, h: 7 }, baselineY: 608.71, sourceFont: 'SegoeUISymbol', fontSize: 8.04, linkedField: 'groupElectiveSubjects' },
  { id: 'p3_grp_humanities', page: 3, kind: 'checkbox', rect: { x: 204.65, y: 593.11, w: 7, h: 7 }, baselineY: 593.11, sourceFont: 'SegoeUISymbol', fontSize: 8.04, linkedField: 'class9Group' },
  { id: 'p3_el_hum_history', page: 3, kind: 'checkbox', rect: { x: 213.65, y: 580.63, w: 7, h: 7 }, baselineY: 580.63, sourceFont: 'SegoeUISymbol', fontSize: 8.04, linkedField: 'groupElectiveSubjects' },
  { id: 'p3_el_hum_civics', page: 3, kind: 'checkbox', rect: { x: 213.65, y: 568.15, w: 7, h: 7 }, baselineY: 568.15, sourceFont: 'SegoeUISymbol', fontSize: 8.04, linkedField: 'groupElectiveSubjects' },
  { id: 'p3_el_hum_econ', page: 3, kind: 'checkbox', rect: { x: 278.93, y: 568.15, w: 7, h: 7 }, baselineY: 568.15, sourceFont: 'SegoeUISymbol', fontSize: 8.04, linkedField: 'groupElectiveSubjects' },
  { id: 'p3_el_hum_geo', page: 3, kind: 'checkbox', rect: { x: 213.65, y: 555.67, w: 7, h: 7 }, baselineY: 555.67, sourceFont: 'SegoeUISymbol', fontSize: 8.04, linkedField: 'groupElectiveSubjects' },
  { id: 'p3_el_hum_sci', page: 3, kind: 'checkbox', rect: { x: 279.65, y: 555.67, w: 7, h: 7 }, baselineY: 555.67, sourceFont: 'SegoeUISymbol', fontSize: 8.04, linkedField: 'groupElectiveSubjects' },
  { id: 'p3_grp_business', page: 3, kind: 'checkbox', rect: { x: 204.65, y: 537.07, w: 7, h: 7 }, baselineY: 537.07, sourceFont: 'SegoeUISymbol', fontSize: 8.04, linkedField: 'class9Group' },
  { id: 'p3_el_bus_acc', page: 3, kind: 'checkbox', rect: { x: 213.65, y: 524.59, w: 7, h: 7 }, baselineY: 524.59, sourceFont: 'SegoeUISymbol', fontSize: 8.04, linkedField: 'groupElectiveSubjects' },
  { id: 'p3_el_bus_fin', page: 3, kind: 'checkbox', rect: { x: 280.61, y: 524.59, w: 7, h: 7 }, baselineY: 524.59, sourceFont: 'SegoeUISymbol', fontSize: 8.04, linkedField: 'groupElectiveSubjects' },
  { id: 'p3_el_bus_intro', page: 3, kind: 'checkbox', rect: { x: 213.65, y: 511.99, w: 7, h: 7 }, baselineY: 511.99, sourceFont: 'SegoeUISymbol', fontSize: 8.04, linkedField: 'groupElectiveSubjects' },
  { id: 'p3_el_bus_ent', page: 3, kind: 'checkbox', rect: { x: 281.93, y: 511.99, w: 7, h: 7 }, baselineY: 511.99, sourceFont: 'SegoeUISymbol', fontSize: 8.04, linkedField: 'groupElectiveSubjects' },
  { id: 'p3_el_bus_sci', page: 3, kind: 'checkbox', rect: { x: 213.65, y: 499.51, w: 7, h: 7 }, baselineY: 499.51, sourceFont: 'SegoeUISymbol', fontSize: 8.04, linkedField: 'groupElectiveSubjects' },
  // Column 3: Continuous Assessment & Optional 4th Subject (12 originally checked, 1 unchecked)
  { id: 'p3_cont_pe_147', page: 3, kind: 'checkbox', rect: { x: 371.47, y: 647.5, w: 7, h: 7 }, baselineY: 647.5, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'unchecked', linkedField: 'continuousSubjects' },
  { id: 'p3_cont_work_155', page: 3, kind: 'checkbox', rect: { x: 371.47, y: 635.02, w: 7, h: 7 }, baselineY: 635.02, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'checked', linkedField: 'continuousSubjects' },
  { id: 'p3_cont_arts_148', page: 3, kind: 'checkbox', rect: { x: 371.47, y: 622.54, w: 7, h: 7 }, baselineY: 622.54, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'checked', linkedField: 'continuousSubjects' },
  { id: 'p3_cont_agri', page: 3, kind: 'checkbox', rect: { x: 371.47, y: 609.91, w: 7, h: 7 }, baselineY: 609.91, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'checked', linkedField: 'continuousSubjects' },
  { id: 'p3_cont_home_sci', page: 3, kind: 'checkbox', rect: { x: 371.47, y: 597.43, w: 7, h: 7 }, baselineY: 597.43, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'checked', linkedField: 'continuousSubjects' },
  { id: 'p3_cont_music', page: 3, kind: 'checkbox', rect: { x: 371.47, y: 584.95, w: 7, h: 7 }, baselineY: 584.95, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'checked', linkedField: 'continuousSubjects' },
  { id: 'p3_cont_arabic', page: 3, kind: 'checkbox', rect: { x: 406.63, y: 584.95, w: 7, h: 7 }, baselineY: 584.95, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'checked', linkedField: 'continuousSubjects' },
  { id: 'p3_cont_pali', page: 3, kind: 'checkbox', rect: { x: 440.02, y: 584.95, w: 7, h: 7 }, baselineY: 584.95, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'checked', linkedField: 'continuousSubjects' },
  { id: 'p3_opt_agri', page: 3, kind: 'checkbox', rect: { x: 371.47, y: 550.63, w: 7, h: 7 }, baselineY: 550.63, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'checked', linkedField: 'optionalFourthSubjects' },
  { id: 'p3_opt_home_sci', page: 3, kind: 'checkbox', rect: { x: 371.47, y: 538.15, w: 7, h: 7 }, baselineY: 538.15, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'checked', linkedField: 'optionalFourthSubjects' },
  { id: 'p3_opt_higher_math', page: 3, kind: 'checkbox', rect: { x: 371.47, y: 523.51, w: 7, h: 7 }, baselineY: 523.51, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'checked', linkedField: 'optionalFourthSubjects' },
  { id: 'p3_opt_accounting', page: 3, kind: 'checkbox', rect: { x: 371.47, y: 509.11, w: 7, h: 7 }, baselineY: 509.11, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'checked', linkedField: 'optionalFourthSubjects' },
  { id: 'p3_opt_biology', page: 3, kind: 'checkbox', rect: { x: 371.47, y: 494.59, w: 7, h: 7 }, baselineY: 494.59, sourceFont: 'SegoeUISymbol', fontSize: 8.04, originalState: 'checked', linkedField: 'optionalFourthSubjects' },

  // ================= PAGE 3: ATTACHMENTS, VERIFICATION & OFFICE =================
  { id: 'p3_att_brn', page: 3, kind: 'checkbox', rect: { x: 40.2, y: 380.57, w: 7.8, h: 7.8 }, baselineY: 380.57, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'attachments' },
  { id: 'p3_att_fnid', page: 3, kind: 'checkbox', rect: { x: 40.2, y: 366.41, w: 7.8, h: 7.8 }, baselineY: 366.41, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'attachments' },
  { id: 'p3_att_mnid', page: 3, kind: 'checkbox', rect: { x: 40.2, y: 352.37, w: 7.8, h: 7.8 }, baselineY: 352.37, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'attachments' },
  { id: 'p3_att_tc', page: 3, kind: 'checkbox', rect: { x: 40.2, y: 338.33, w: 7.8, h: 7.8 }, baselineY: 338.33, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'attachments' },
  { id: 'p3_att_photo', page: 3, kind: 'checkbox', rect: { x: 40.2, y: 324.29, w: 7.8, h: 7.8 }, baselineY: 324.29, sourceFont: 'SegoeUISymbol', fontSize: 9, linkedField: 'attachments' },

  // Verification 3×3 matrix
  { id: 'p3_ver1_match', page: 3, kind: 'checkbox', rect: { x: 375.7, y: 377.93, w: 7.5, h: 7.5 }, baselineY: 377.93, sourceFont: 'CambriaMath', fontSize: 9, linkedField: 'verifyBrnBilingual' },
  { id: 'p3_ver1_mismatch', page: 3, kind: 'checkbox', rect: { x: 432.6, y: 377.93, w: 7.5, h: 7.5 }, baselineY: 377.93, sourceFont: 'CambriaMath', fontSize: 9, linkedField: 'verifyBrnBilingual' },
  { id: 'p3_ver1_unverified', page: 3, kind: 'checkbox', rect: { x: 485.0, y: 377.93, w: 7.5, h: 7.5 }, baselineY: 377.93, sourceFont: 'CambriaMath', fontSize: 9, linkedField: 'verifyBrnBilingual' },
  { id: 'p3_ver2_match', page: 3, kind: 'checkbox', rect: { x: 375.7, y: 363.05, w: 7.5, h: 7.5 }, baselineY: 363.05, sourceFont: 'CambriaMath', fontSize: 9, linkedField: 'verifyFatherNidMatch' },
  { id: 'p3_ver2_mismatch', page: 3, kind: 'checkbox', rect: { x: 432.6, y: 363.05, w: 7.5, h: 7.5 }, baselineY: 363.05, sourceFont: 'CambriaMath', fontSize: 9, linkedField: 'verifyFatherNidMatch' },
  { id: 'p3_ver2_unverified', page: 3, kind: 'checkbox', rect: { x: 485.0, y: 363.05, w: 7.5, h: 7.5 }, baselineY: 363.05, sourceFont: 'CambriaMath', fontSize: 9, linkedField: 'verifyFatherNidMatch' },
  { id: 'p3_ver3_match', page: 3, kind: 'checkbox', rect: { x: 375.7, y: 347.21, w: 7.5, h: 7.5 }, baselineY: 347.21, sourceFont: 'CambriaMath', fontSize: 9, linkedField: 'verifyMotherNidMatch' },
  { id: 'p3_ver3_mismatch', page: 3, kind: 'checkbox', rect: { x: 432.6, y: 347.21, w: 7.5, h: 7.5 }, baselineY: 347.21, sourceFont: 'CambriaMath', fontSize: 9, linkedField: 'verifyMotherNidMatch' },
  { id: 'p3_ver3_unverified', page: 3, kind: 'checkbox', rect: { x: 485.0, y: 347.21, w: 7.5, h: 7.5 }, baselineY: 347.21, sourceFont: 'CambriaMath', fontSize: 9, linkedField: 'verifyMotherNidMatch' },

  // Office admission test / lottery results & committee recommendation & Head approval
  { id: 'p3_exam_roll', page: 3, kind: 'text', rect: { x: 118, y: 196, w: 108, h: 12.5 }, baselineY: 199.2, sourceFont: 'NotoSans', fontSize: 8.8, linkedField: 'admissionTestRoll' },
  { id: 'p3_exam_marks', page: 3, kind: 'text', rect: { x: 118, y: 181, w: 108, h: 12.5 }, baselineY: 184.2, sourceFont: 'NotoSans', fontSize: 8.8, linkedField: 'admissionTestMarks' },
  { id: 'p3_exam_merit', page: 3, kind: 'text', rect: { x: 118, y: 166.2, w: 108, h: 12.5 }, baselineY: 169.4, sourceFont: 'NotoSerifBengali', fontSize: 8.8, linkedField: 'admissionMeritPosition' },
  { id: 'p3_exam_remark', page: 3, kind: 'text', rect: { x: 118, y: 151.3, w: 108, h: 12.5 }, baselineY: 154.5, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'admissionTestRemark' },
  { id: 'p3_comm_eligible', page: 3, kind: 'checkbox', rect: { x: 300.8, y: 196.58, w: 7, h: 7 }, baselineY: 196.58, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'committeeDecision' },
  { id: 'p3_comm_ineligible', page: 3, kind: 'checkbox', rect: { x: 364.9, y: 196.58, w: 7, h: 7 }, baselineY: 196.58, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'committeeDecision' },
  { id: 'p3_comm_class_roll', page: 3, kind: 'text', rect: { x: 490, y: 195.5, w: 55, h: 11.5 }, baselineY: 198.2, sourceFont: 'NotoSans', fontSize: 8.5, align: 'center', linkedField: 'assignedClassRoll' },
  { id: 'p3_head_year', page: 3, kind: 'text', rect: { x: 426.5, y: 114, w: 37, h: 11.5 }, baselineY: 117.0, sourceFont: 'NotoSerifBengali', fontSize: 8.5, align: 'center', linkedField: 'approvalAcademicYear' },
  { id: 'p3_head_class', page: 3, kind: 'text', rect: { x: 496.5, y: 114, w: 33, h: 11.5 }, baselineY: 117.0, sourceFont: 'NotoSerifBengali', fontSize: 8.5, align: 'center', linkedField: 'admittedClass' },
  { id: 'p3_head_group', page: 3, kind: 'text', rect: { x: 37.5, y: 101, w: 28, h: 11.5 }, baselineY: 104.0, sourceFont: 'NotoSerifBengali', fontSize: 8.2, align: 'center', wrap: 'single-fit', linkedField: 'admittedGroup' },
  { id: 'p3_head_section', page: 3, kind: 'text', rect: { x: 92.5, y: 101, w: 28, h: 11.5 }, baselineY: 104.0, sourceFont: 'NotoSerifBengali', fontSize: 8.2, align: 'center', wrap: 'single-fit', linkedField: 'admittedSection' },

  // ================= PAGE 4: HEADER & UID SUPPLEMENTARY =================
  { id: 'p4_school_name', page: 4, kind: 'header-text', rect: { x: 40, y: 785, w: 515, h: 28 }, baselineY: 791.04, sourceFont: 'NotoSerifBengali', fontSize: 19, bold: true, color: [0.067, 0.094, 0.153], align: 'center', wrap: 'single-fit', linkedField: 'school.schoolNameBn' },
  { id: 'p4_school_meta', page: 4, kind: 'header-text', rect: { x: 40, y: 768, w: 515, h: 13 }, baselineY: 771.72, sourceFont: 'NotoSerifBengali', fontSize: 8.5, color: [0.067, 0.094, 0.153], align: 'center', wrap: 'single-fit', linkedField: 'school.metaLineP4' },
  { id: 'p4_first_class', page: 4, kind: 'text', rect: { x: 234, y: 677.5, w: 76, h: 12 }, baselineY: 680.6, sourceFont: 'NotoSerifBengali', fontSize: 8.5, align: 'center', wrap: 'single-fit', linkedField: 'uidFirstAdmissionClass' },
  { id: 'p4_first_date_d', page: 4, kind: 'text', rect: { x: 384, y: 677.5, w: 24, h: 12 }, baselineY: 680.6, sourceFont: 'NotoSans', fontSize: 8.2, align: 'center', linkedField: 'uidFirstAdmissionDate.day' },
  { id: 'p4_first_date_m', page: 4, kind: 'text', rect: { x: 413, y: 677.5, w: 24, h: 12 }, baselineY: 680.6, sourceFont: 'NotoSans', fontSize: 8.2, align: 'center', linkedField: 'uidFirstAdmissionDate.month' },
  { id: 'p4_first_date_y', page: 4, kind: 'text', rect: { x: 456.5, y: 678.5, w: 22, h: 12 }, baselineY: 682.2, sourceFont: 'NotoSerifBengali', fontSize: 8.2, align: 'center', preprintedPrefix: '২০', linkedField: 'uidFirstAdmissionDate.year' },
  { id: 'p4_transfer_yes', page: 4, kind: 'checkbox', rect: { x: 218.0, y: 658.06, w: 7.7, h: 7.7 }, baselineY: 658.06, sourceFont: 'SegoeUISymbol', fontSize: 8.5, linkedField: 'uidTransferIn' },
  { id: 'p4_transfer_no', page: 4, kind: 'checkbox', rect: { x: 241.1, y: 658.06, w: 7.7, h: 7.7 }, baselineY: 658.06, sourceFont: 'SegoeUISymbol', fontSize: 8.5, linkedField: 'uidTransferIn' },
  { id: 'p4_repeater_yes', page: 4, kind: 'checkbox', rect: { x: 304.3, y: 658.06, w: 7.7, h: 7.7 }, baselineY: 658.06, sourceFont: 'SegoeUISymbol', fontSize: 8.5, linkedField: 'uidRepeater' },
  { id: 'p4_repeater_no', page: 4, kind: 'checkbox', rect: { x: 327.6, y: 658.06, w: 7.7, h: 7.7 }, baselineY: 658.06, sourceFont: 'SegoeUISymbol', fontSize: 8.5, linkedField: 'uidRepeater' },
  { id: 'p4_merit_yes', page: 4, kind: 'checkbox', rect: { x: 411.9, y: 658.06, w: 7.7, h: 7.7 }, baselineY: 658.06, sourceFont: 'SegoeUISymbol', fontSize: 8.5, linkedField: 'uidMeritScholarship' },
  { id: 'p4_merit_no', page: 4, kind: 'checkbox', rect: { x: 435.1, y: 658.06, w: 7.7, h: 7.7 }, baselineY: 658.06, sourceFont: 'SegoeUISymbol', fontSize: 8.5, linkedField: 'uidMeritScholarship' },
  { id: 'p4_other_sch_yes', page: 4, kind: 'checkbox', rect: { x: 513.6, y: 658.06, w: 7.7, h: 7.7 }, baselineY: 658.06, sourceFont: 'SegoeUISymbol', fontSize: 8.5, linkedField: 'uidOtherScholarship' },
  { id: 'p4_other_sch_no', page: 4, kind: 'checkbox', rect: { x: 536.9, y: 658.06, w: 7.7, h: 7.7 }, baselineY: 658.06, sourceFont: 'SegoeUISymbol', fontSize: 8.5, linkedField: 'uidOtherScholarship' },
  { id: 'p4_shift_evening', page: 4, kind: 'checkbox', rect: { x: 198.9, y: 636.82, w: 7.7, h: 7.7 }, baselineY: 636.82, sourceFont: 'SegoeUISymbol', fontSize: 8.5, linkedField: 'uidEveningShift' },
  { id: 'p4_grp_voc', page: 4, kind: 'checkbox', rect: { x: 262.1, y: 636.82, w: 7.7, h: 7.7 }, baselineY: 636.82, sourceFont: 'SegoeUISymbol', fontSize: 8.5, linkedField: 'uidExtraGroup' },
  { id: 'p4_grp_gen', page: 4, kind: 'checkbox', rect: { x: 305.6, y: 636.82, w: 7.7, h: 7.7 }, baselineY: 636.82, sourceFont: 'SegoeUISymbol', fontSize: 8.5, linkedField: 'uidExtraGroup' },
  { id: 'p4_grp_hifz', page: 4, kind: 'checkbox', rect: { x: 345.9, y: 636.82, w: 7.7, h: 7.7 }, baselineY: 636.82, sourceFont: 'SegoeUISymbol', fontSize: 8.5, linkedField: 'uidExtraGroup' },
  { id: 'p4_grp_muj', page: 4, kind: 'checkbox', rect: { x: 417.7, y: 636.82, w: 7.7, h: 7.7 }, baselineY: 636.82, sourceFont: 'SegoeUISymbol', fontSize: 8.5, linkedField: 'uidExtraGroup' },

  // Page 4 Section 3: 5 Prior Exam Rows (y=554.47, 535.27, 515.95, 496.63, 477.43)
  ...[0, 1, 2, 3, 4].flatMap((rowIdx): ManifestEntry[] => {
    const y = [554.47, 535.27, 515.95, 496.63, 477.43][rowIdx];
    const base = y + 5.2;
    return [
      { id: `p4_exam_${rowIdx}_roll`, page: 4, kind: 'text', rect: { x: 121.5, y, w: 66, h: 15.5 }, baselineY: base, sourceFont: 'NotoSans', fontSize: 8, align: 'center', wrap: 'single-fit', linkedField: `uidPriorExams.${rowIdx}.roll` },
      { id: `p4_exam_${rowIdx}_school`, page: 4, kind: 'text', rect: { x: 192.5, y, w: 127, h: 15.5 }, baselineY: base, sourceFont: 'NotoSerifBengali', fontSize: 7.8, wrap: 'single-fit', linkedField: `uidPriorExams.${rowIdx}.schoolName` },
      { id: `p4_exam_${rowIdx}_eiin`, page: 4, kind: 'text', rect: { x: 325, y, w: 65, h: 15.5 }, baselineY: base, sourceFont: 'NotoSans', fontSize: 8, align: 'center', wrap: 'single-fit', linkedField: `uidPriorExams.${rowIdx}.eiin` },
      { id: `p4_exam_${rowIdx}_board`, page: 4, kind: 'text', rect: { x: 394.5, y, w: 48, h: 15.5 }, baselineY: base, sourceFont: 'NotoSerifBengali', fontSize: 7.8, align: 'center', wrap: 'single-fit', linkedField: `uidPriorExams.${rowIdx}.board` },
      { id: `p4_exam_${rowIdx}_gpa`, page: 4, kind: 'text', rect: { x: 447, y, w: 43, h: 15.5 }, baselineY: base, sourceFont: 'NotoSans', fontSize: 8, align: 'center', linkedField: `uidPriorExams.${rowIdx}.gpa` },
      { id: `p4_exam_${rowIdx}_year`, page: 4, kind: 'text', rect: { x: 494, y, w: 62, h: 15.5 }, baselineY: base, sourceFont: 'NotoSans', fontSize: 8, align: 'center', linkedField: `uidPriorExams.${rowIdx}.passYear` },
    ];
  }),

  // Page 4 Section 3: 10 Subject Marks rows (1..5 left, 6..10 right)
  ...[0, 1, 2, 3, 4].flatMap((rowIdx): ManifestEntry[] => {
    const y = [427.97, 408.89, 389.81, 370.73, 351.65][rowIdx];
    const base = y + 5.2;
    const rightIdx = rowIdx + 5;
    return [
      { id: `p4_subm_${rowIdx}_name`, page: 4, kind: 'text', rect: { x: 50, y, w: 135, h: 15 }, baselineY: base, sourceFont: 'NotoSerifBengali', fontSize: 8, wrap: 'single-fit', linkedField: `uidSubjectMarks.${rowIdx}.subjectName` },
      { id: `p4_subm_${rowIdx}_marks`, page: 4, kind: 'text', rect: { x: 190, y, w: 50, h: 15 }, baselineY: base, sourceFont: 'NotoSans', fontSize: 8, align: 'center', linkedField: `uidSubjectMarks.${rowIdx}.marks` },
      { id: `p4_subm_${rowIdx}_gp`, page: 4, kind: 'text', rect: { x: 244.5, y, w: 50, h: 15 }, baselineY: base, sourceFont: 'NotoSans', fontSize: 8, align: 'center', linkedField: `uidSubjectMarks.${rowIdx}.gradePoint` },
      { id: `p4_subm_${rightIdx}_name`, page: 4, kind: 'text', rect: { x: 314, y, w: 133, h: 15 }, baselineY: base, sourceFont: 'NotoSerifBengali', fontSize: 8, wrap: 'single-fit', linkedField: `uidSubjectMarks.${rightIdx}.subjectName` },
      { id: `p4_subm_${rightIdx}_marks`, page: 4, kind: 'text', rect: { x: 451.5, y, w: 50, h: 15 }, baselineY: base, sourceFont: 'NotoSans', fontSize: 8, align: 'center', linkedField: `uidSubjectMarks.${rightIdx}.marks` },
      { id: `p4_subm_${rightIdx}_gp`, page: 4, kind: 'text', rect: { x: 506, y, w: 51, h: 15 }, baselineY: base, sourceFont: 'NotoSans', fontSize: 8, align: 'center', linkedField: `uidSubjectMarks.${rightIdx}.gradePoint` },
    ];
  }),

  // Page 4 Section 4: Co-curricular (14), Hobbies (16), Participation Levels (16)
  { id: 'p4_cc_scout', page: 4, kind: 'checkbox', rect: { x: 169.0, y: 304.73, w: 7, h: 7 }, baselineY: 304.73, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidCocurricular' },
  { id: 'p4_cc_girl_guide', page: 4, kind: 'checkbox', rect: { x: 198.4, y: 304.73, w: 7, h: 7 }, baselineY: 304.73, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidCocurricular' },
  { id: 'p4_cc_bncc', page: 4, kind: 'checkbox', rect: { x: 244.7, y: 304.73, w: 7, h: 7 }, baselineY: 304.73, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidCocurricular' },
  { id: 'p4_cc_red_crescent', page: 4, kind: 'checkbox', rect: { x: 286.0, y: 304.73, w: 7, h: 7 }, baselineY: 304.73, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidCocurricular' },
  { id: 'p4_cc_cabinet', page: 4, kind: 'checkbox', rect: { x: 335.6, y: 304.73, w: 7, h: 7 }, baselineY: 304.73, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidCocurricular' },
  { id: 'p4_cc_health', page: 4, kind: 'checkbox', rect: { x: 401.9, y: 304.73, w: 7, h: 7 }, baselineY: 304.73, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidCocurricular' },
  { id: 'p4_cc_counseling', page: 4, kind: 'checkbox', rect: { x: 443.0, y: 304.73, w: 7, h: 7 }, baselineY: 304.73, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidCocurricular' },
  { id: 'p4_cc_annual_sports', page: 4, kind: 'checkbox', rect: { x: 486.7, y: 304.73, w: 7, h: 7 }, baselineY: 304.73, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidCocurricular' },
  { id: 'p4_cc_ball_games', page: 4, kind: 'checkbox', rect: { x: 218.4, y: 290.9, w: 7, h: 7 }, baselineY: 290.9, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidCocurricular' },
  { id: 'p4_cc_science_fair', page: 4, kind: 'checkbox', rect: { x: 367.0, y: 290.9, w: 7, h: 7 }, baselineY: 290.9, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidCocurricular' },
  { id: 'p4_cc_tree', page: 4, kind: 'checkbox', rect: { x: 414.6, y: 290.9, w: 7, h: 7 }, baselineY: 290.9, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidCocurricular' },
  { id: 'p4_cc_blood', page: 4, kind: 'checkbox', rect: { x: 456.1, y: 290.9, w: 7, h: 7 }, baselineY: 290.9, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidCocurricular' },
  { id: 'p4_cc_debate', page: 4, kind: 'checkbox', rect: { x: 490.2, y: 290.9, w: 7, h: 7 }, baselineY: 290.9, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidCocurricular' },
  { id: 'p4_cc_hamd_naat', page: 4, kind: 'checkbox', rect: { x: 169.0, y: 276.62, w: 7, h: 7 }, baselineY: 276.62, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidCocurricular' },

  { id: 'p4_hb_agri', page: 4, kind: 'checkbox', rect: { x: 169.0, y: 257.54, w: 7, h: 7 }, baselineY: 257.54, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidHobbies' },
  { id: 'p4_hb_reading', page: 4, kind: 'checkbox', rect: { x: 207.3, y: 257.54, w: 7, h: 7 }, baselineY: 257.54, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidHobbies' },
  { id: 'p4_hb_drawing', page: 4, kind: 'checkbox', rect: { x: 239.7, y: 257.54, w: 7, h: 7 }, baselineY: 257.54, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidHobbies' },
  { id: 'p4_hb_writing', page: 4, kind: 'checkbox', rect: { x: 274.5, y: 257.54, w: 7, h: 7 }, baselineY: 257.54, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidHobbies' },
  { id: 'p4_hb_recitation', page: 4, kind: 'checkbox', rect: { x: 332.1, y: 257.54, w: 7, h: 7 }, baselineY: 257.54, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidHobbies' },
  { id: 'p4_hb_dance', page: 4, kind: 'checkbox', rect: { x: 364.1, y: 257.54, w: 7, h: 7 }, baselineY: 257.54, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidHobbies' },
  { id: 'p4_hb_music', page: 4, kind: 'checkbox', rect: { x: 388.6, y: 257.54, w: 7, h: 7 }, baselineY: 257.54, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidHobbies' },
  { id: 'p4_hb_essay', page: 4, kind: 'checkbox', rect: { x: 418.2, y: 257.54, w: 7, h: 7 }, baselineY: 257.54, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidHobbies' },
  { id: 'p4_hb_gardening', page: 4, kind: 'checkbox', rect: { x: 444.9, y: 257.54, w: 7, h: 7 }, baselineY: 257.54, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidHobbies' },
  { id: 'p4_hb_social', page: 4, kind: 'checkbox', rect: { x: 487.5, y: 257.54, w: 7, h: 7 }, baselineY: 257.54, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidHobbies' },
  { id: 'p4_hb_acting', page: 4, kind: 'checkbox', rect: { x: 169.0, y: 243.62, w: 7, h: 7 }, baselineY: 243.62, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidHobbies' },
  { id: 'p4_hb_riding', page: 4, kind: 'checkbox', rect: { x: 203.4, y: 243.62, w: 7, h: 7 }, baselineY: 243.62, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidHobbies' },
  { id: 'p4_hb_travel', page: 4, kind: 'checkbox', rect: { x: 235.6, y: 243.62, w: 7, h: 7 }, baselineY: 243.62, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidHobbies' },
  { id: 'p4_hb_trekking', page: 4, kind: 'checkbox', rect: { x: 262.6, y: 243.62, w: 7, h: 7 }, baselineY: 243.62, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidHobbies' },
  { id: 'p4_hb_swimming', page: 4, kind: 'checkbox', rect: { x: 293.6, y: 243.62, w: 7, h: 7 }, baselineY: 243.62, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidHobbies' },
  { id: 'p4_hb_other', page: 4, kind: 'checkbox', rect: { x: 323.8, y: 243.62, w: 7, h: 7 }, baselineY: 243.62, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidHobbies' },

  // Literature & Culture level + award
  { id: 'p4_lit_own', page: 4, kind: 'checkbox', rect: { x: 222.8, y: 224.66, w: 7, h: 7 }, baselineY: 224.66, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidLitCultureLevel' },
  { id: 'p4_lit_upazila', page: 4, kind: 'checkbox', rect: { x: 270.9, y: 224.66, w: 7, h: 7 }, baselineY: 224.66, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidLitCultureLevel' },
  { id: 'p4_lit_district', page: 4, kind: 'checkbox', rect: { x: 307.9, y: 224.66, w: 7, h: 7 }, baselineY: 224.66, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidLitCultureLevel' },
  { id: 'p4_lit_division', page: 4, kind: 'checkbox', rect: { x: 334.9, y: 224.66, w: 7, h: 7 }, baselineY: 224.66, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidLitCultureLevel' },
  { id: 'p4_lit_national', page: 4, kind: 'checkbox', rect: { x: 363.1, y: 224.66, w: 7, h: 7 }, baselineY: 224.66, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidLitCultureLevel' },
  { id: 'p4_lit_intl', page: 4, kind: 'checkbox', rect: { x: 392.7, y: 224.66, w: 7, h: 7 }, baselineY: 224.66, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidLitCultureLevel' },
  { id: 'p4_lit_award_yes', page: 4, kind: 'checkbox', rect: { x: 480.5, y: 224.66, w: 7, h: 7 }, baselineY: 224.66, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidLitCultureAward' },
  { id: 'p4_lit_award_no', page: 4, kind: 'checkbox', rect: { x: 499.1, y: 224.66, w: 7, h: 7 }, baselineY: 224.66, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidLitCultureAward' },
  // Sports & Creativity level + award
  { id: 'p4_sp_own', page: 4, kind: 'checkbox', rect: { x: 231.5, y: 210.74, w: 7, h: 7 }, baselineY: 210.74, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidSportsCreativeLevel' },
  { id: 'p4_sp_upazila', page: 4, kind: 'checkbox', rect: { x: 279.8, y: 210.74, w: 7, h: 7 }, baselineY: 210.74, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidSportsCreativeLevel' },
  { id: 'p4_sp_district', page: 4, kind: 'checkbox', rect: { x: 316.6, y: 210.74, w: 7, h: 7 }, baselineY: 210.74, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidSportsCreativeLevel' },
  { id: 'p4_sp_division', page: 4, kind: 'checkbox', rect: { x: 343.6, y: 210.74, w: 7, h: 7 }, baselineY: 210.74, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidSportsCreativeLevel' },
  { id: 'p4_sp_national', page: 4, kind: 'checkbox', rect: { x: 371.8, y: 210.74, w: 7, h: 7 }, baselineY: 210.74, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidSportsCreativeLevel' },
  { id: 'p4_sp_intl', page: 4, kind: 'checkbox', rect: { x: 401.6, y: 210.74, w: 7, h: 7 }, baselineY: 210.74, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidSportsCreativeLevel' },
  { id: 'p4_sp_award_yes', page: 4, kind: 'checkbox', rect: { x: 489.3, y: 210.74, w: 7, h: 7 }, baselineY: 210.74, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidSportsCreativeAward' },
  { id: 'p4_sp_award_no', page: 4, kind: 'checkbox', rect: { x: 507.8, y: 210.74, w: 7, h: 7 }, baselineY: 210.74, sourceFont: 'SegoeUISymbol', fontSize: 8, linkedField: 'uidSportsCreativeAward' },

  // ================= PAGE 5: UPPER ADMIT CARD =================
  { id: 'p5_admit_school_name', page: 5, kind: 'header-text', rect: { x: 114.1, y: 771, w: 356.5, h: 30 }, baselineY: 778.68, sourceFont: 'SolaimanLipi', fontSize: 21.5, bold: true, color: [0.059, 0.161, 0.259], align: 'center', wrap: 'single-fit', linkedField: 'school.schoolNameBn' },
  { id: 'p5_admit_school_addr', page: 5, kind: 'header-text', rect: { x: 114.1, y: 756, w: 356.5, h: 12 }, baselineY: 759.82, sourceFont: 'SolaimanLipi', fontSize: 9, color: [0.067, 0.094, 0.153], align: 'center', wrap: 'single-fit', linkedField: 'school.addressLineP5' },
  { id: 'p5_admit_school_meta', page: 5, kind: 'header-text', rect: { x: 114.1, y: 742, w: 356.5, h: 11 }, baselineY: 745.42, sourceFont: 'SolaimanLipi', fontSize: 7.8, bold: true, color: [0.067, 0.094, 0.153], align: 'center', wrap: 'single-fit', linkedField: 'school.metaLineP5' },

  { id: 'p5_admit_roll', page: 5, kind: 'text', rect: { x: 100, y: 691, w: 110, h: 14 }, baselineY: 694.9, sourceFont: 'NotoSans', fontSize: 9.5, bold: true, wrap: 'single-fit', linkedField: 'admissionTestRoll' },
  { id: 'p5_admit_form_no', page: 5, kind: 'text', rect: { x: 253, y: 691, w: 112, h: 14 }, baselineY: 694.9, sourceFont: 'NotoSans', fontSize: 9.5, wrap: 'single-fit', linkedField: 'formNo' },
  { id: 'p5_admit_year', page: 5, kind: 'text', rect: { x: 419.5, y: 691, w: 45, h: 14 }, baselineY: 694.9, sourceFont: 'NotoSerifBengali', fontSize: 9.5, preprintedPrefix: '২০', linkedField: 'academicYear' },
  { id: 'p5_admit_student_bn', page: 5, kind: 'text', rect: { x: 50, y: 660, w: 315, h: 14 }, baselineY: 663.2, sourceFont: 'NotoSerifBengali', fontSize: 10, bold: true, wrap: 'single-fit', linkedField: 'studentNameBn' },
  { id: 'p5_admit_req_class', page: 5, kind: 'text', rect: { x: 420, y: 674.8, w: 120, h: 14 }, baselineY: 678.6, sourceFont: 'NotoSerifBengali', fontSize: 9.5, wrap: 'single-fit', linkedField: 'requestedClass' },
  { id: 'p5_admit_student_en', page: 5, kind: 'text', rect: { x: 50, y: 625.5, w: 315, h: 14 }, baselineY: 628.8, sourceFont: 'NotoSans', fontSize: 9.5, bold: true, wrap: 'single-fit', linkedField: 'studentNameEn' },
  { id: 'p5_admit_shift_morning', page: 5, kind: 'checkbox', rect: { x: 398.4, y: 641.38, w: 8.5, h: 8.5 }, baselineY: 641.38, sourceFont: 'SegoeUISymbol', fontSize: 10, linkedField: 'shift' },
  { id: 'p5_admit_shift_day', page: 5, kind: 'checkbox', rect: { x: 436.9, y: 641.38, w: 8.5, h: 8.5 }, baselineY: 641.38, sourceFont: 'SegoeUISymbol', fontSize: 10, linkedField: 'shift' },
  { id: 'p5_admit_shift_single', page: 5, kind: 'checkbox', rect: { x: 469.7, y: 641.38, w: 8.5, h: 8.5 }, baselineY: 641.38, sourceFont: 'SegoeUISymbol', fontSize: 10, linkedField: 'shift' },
  { id: 'p5_admit_ver_bn', page: 5, kind: 'checkbox', rect: { x: 398.1, y: 626.14, w: 8.5, h: 8.5 }, baselineY: 626.14, sourceFont: 'SegoeUISymbol', fontSize: 10, linkedField: 'version' },
  { id: 'p5_admit_ver_en', page: 5, kind: 'checkbox', rect: { x: 435.1, y: 626.14, w: 8.5, h: 8.5 }, baselineY: 626.14, sourceFont: 'SegoeUISymbol', fontSize: 10, linkedField: 'version' },
  { id: 'p5_admit_father', page: 5, kind: 'text', rect: { x: 50, y: 591, w: 160, h: 13 }, baselineY: 594.2, sourceFont: 'NotoSerifBengali', fontSize: 9, wrap: 'single-fit', linkedField: 'father.nameBn' },
  { id: 'p5_admit_mother', page: 5, kind: 'text', rect: { x: 219, y: 591, w: 145, h: 13 }, baselineY: 594.2, sourceFont: 'NotoSerifBengali', fontSize: 9, wrap: 'single-fit', linkedField: 'mother.nameBn' },
  { id: 'p5_admit_mobile', page: 5, kind: 'text', rect: { x: 386.5, y: 590.5, w: 153, h: 13 }, baselineY: 591.9, sourceFont: 'NotoSans', fontSize: 9.8, bold: true, preprintedPrefix: '01', linkedField: 'admitMobile' },
  { id: 'p5_admit_date', page: 5, kind: 'text', rect: { x: 132, y: 566, w: 80, h: 14 }, baselineY: 569.5, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'admitExamDateDay' },
  { id: 'p5_admit_time', page: 5, kind: 'text', rect: { x: 272, y: 566, w: 94, h: 14 }, baselineY: 569.5, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'admitExamTime' },
  { id: 'p5_admit_centre', page: 5, kind: 'text', rect: { x: 460, y: 566, w: 86, h: 14 }, baselineY: 569.5, sourceFont: 'NotoSerifBengali', fontSize: 8.5, wrap: 'single-fit', linkedField: 'admitExamCentreRoom' },

  // ================= PAGE 5: LOWER ADMISSION CONFIRMATION SLIP =================
  { id: 'p5_confirm_school_name', page: 5, kind: 'header-text', rect: { x: 114.1, y: 372, w: 356.5, h: 30 }, baselineY: 379.97, sourceFont: 'SolaimanLipi', fontSize: 21.5, bold: true, color: [0.059, 0.161, 0.259], align: 'center', wrap: 'single-fit', linkedField: 'school.schoolNameBn' },
  { id: 'p5_confirm_school_addr', page: 5, kind: 'header-text', rect: { x: 114.1, y: 357, w: 356.5, h: 12 }, baselineY: 361.13, sourceFont: 'SolaimanLipi', fontSize: 9, color: [0.067, 0.094, 0.153], align: 'center', wrap: 'single-fit', linkedField: 'school.addressLineP5' },
  { id: 'p5_confirm_school_meta', page: 5, kind: 'header-text', rect: { x: 114.1, y: 343, w: 356.5, h: 11 }, baselineY: 346.73, sourceFont: 'SolaimanLipi', fontSize: 7.8, bold: true, color: [0.067, 0.094, 0.153], align: 'center', wrap: 'single-fit', linkedField: 'school.metaLineP5' },

  { id: 'p5_confirm_year', page: 5, kind: 'text', rect: { x: 474, y: 297.2, w: 23, h: 12 }, baselineY: 299.6, sourceFont: 'NotoSerifBengali', fontSize: 9, align: 'center', preprintedPrefix: '২০', linkedField: 'approvalAcademicYear' },
  { id: 'p5_confirm_student_bn', page: 5, kind: 'text', rect: { x: 48, y: 247, w: 248, h: 13 }, baselineY: 250.2, sourceFont: 'NotoSerifBengali', fontSize: 9.5, bold: true, wrap: 'single-fit', linkedField: 'studentNameBn' },
  { id: 'p5_confirm_student_en', page: 5, kind: 'text', rect: { x: 305, y: 247, w: 242, h: 13 }, baselineY: 250.2, sourceFont: 'NotoSans', fontSize: 9, bold: true, wrap: 'single-fit', linkedField: 'studentNameEn' },
  { id: 'p5_confirm_father', page: 5, kind: 'text', rect: { x: 86, y: 223, w: 208, h: 13 }, baselineY: 226.1, sourceFont: 'NotoSerifBengali', fontSize: 9, wrap: 'single-fit', linkedField: 'father.nameBn' },
  { id: 'p5_confirm_mother', page: 5, kind: 'text', rect: { x: 342, y: 223, w: 204, h: 13 }, baselineY: 226.1, sourceFont: 'NotoSerifBengali', fontSize: 9, wrap: 'single-fit', linkedField: 'mother.nameBn' },
  { id: 'p5_confirm_admitted_class', page: 5, kind: 'text', rect: { x: 96, y: 199, w: 92, h: 12 }, baselineY: 202.2, sourceFont: 'NotoSerifBengali', fontSize: 8.8, align: 'center', wrap: 'single-fit', linkedField: 'admittedClass' },
  { id: 'p5_confirm_section', page: 5, kind: 'text', rect: { x: 220, y: 199, w: 74, h: 12 }, baselineY: 202.2, sourceFont: 'NotoSerifBengali', fontSize: 8.8, align: 'center', wrap: 'single-fit', linkedField: 'admittedSection' },
  { id: 'p5_confirm_class_roll', page: 5, kind: 'text', rect: { x: 352, y: 199, w: 70, h: 12 }, baselineY: 202.2, sourceFont: 'NotoSans', fontSize: 8.8, align: 'center', wrap: 'single-fit', linkedField: 'assignedClassRoll' },
  { id: 'p5_confirm_shift_ver', page: 5, kind: 'text', rect: { x: 475, y: 199, w: 72, h: 12 }, baselineY: 202.2, sourceFont: 'NotoSerifBengali', fontSize: 8.2, align: 'center', wrap: 'single-fit', linkedField: 'confirmShiftVersion' },
  { id: 'p5_confirm_student_id', page: 5, kind: 'text', rect: { x: 98, y: 173.5, w: 92, h: 12 }, baselineY: 176.6, sourceFont: 'NotoSans', fontSize: 8.5, align: 'center', wrap: 'single-fit', linkedField: 'confirmStudentId' },
  { id: 'p5_confirm_esif', page: 5, kind: 'text', rect: { x: 227, y: 173.5, w: 66, h: 12 }, baselineY: 176.6, sourceFont: 'NotoSans', fontSize: 8.5, align: 'center', wrap: 'single-fit', linkedField: 'confirmEsifNo' },
  { id: 'p5_confirm_fee', page: 5, kind: 'text', rect: { x: 392, y: 173.5, w: 52, h: 12 }, baselineY: 176.6, sourceFont: 'NotoSerifBengali', fontSize: 8.5, align: 'center', wrap: 'single-fit', linkedField: 'confirmPaidFee' },
  { id: 'p5_confirm_receipt', page: 5, kind: 'text', rect: { x: 480, y: 173.5, w: 68, h: 12 }, baselineY: 176.6, sourceFont: 'NotoSans', fontSize: 8.5, align: 'center', wrap: 'single-fit', linkedField: 'confirmReceipt' },

  // ================= REPEATED FOOTERS (ALL 5 PAGES) =================
  ...([1, 2, 3, 4, 5] as const).flatMap((p): ManifestEntry[] => {
    const y = p === 5 ? 35.88 : 37.68;
    return [
      {
        id: `p${p}_footer_left`,
        page: p,
        kind: 'footer-text',
        rect: { x: 37.4, y: y - 2, w: 340, h: 12 },
        baselineY: y,
        sourceFont: 'NotoSerifBengali',
        fontSize: 8.5,
        color: [0.22, 0.25, 0.3],
        align: 'left',
        wrap: 'single-fit',
        linkedField: 'school.footerTitle',
      },
      {
        id: `p${p}_footer_right`,
        page: p,
        kind: 'footer-text',
        rect: { x: 430, y: y - 2, w: 125, h: 12 },
        baselineY: y,
        sourceFont: 'NotoSerifBengali',
        fontSize: 8.5,
        color: [0.22, 0.25, 0.3],
        align: 'right',
        linkedField: 'footerPageNumber',
      },
    ];
  }),
];

export const MANIFEST_BY_ID = new Map<string, ManifestEntry>(
  ADMISSION_FIELD_MANIFEST.map((m) => [m.id, m])
);
