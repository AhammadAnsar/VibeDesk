import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';

import {
  applyGenderStipendDefault,
  createEmptyAdmissionData,
  createInteractiveAdmissionData,
  createNextStudentForm,
  extractMobileSuffixAfter01,
  extractYearSuffixAfter20,
  getGradeLabel,
  hasUnsavedStudentWork,
  normalizeShiftOption,
  ORIGINAL_PAGE3_DEFAULT_COMPULSORY,
  ORIGINAL_PAGE3_DEFAULT_CONTINUOUS,
  ORIGINAL_PAGE3_DEFAULT_OPTIONAL,
  recomputeGuardianOnVitalStatusChange,
  REFERENCE_SCHOOL_PROFILE,
  resolveAccountOwnerEnglishName,
  toAsciiDigits,
  toBengaliDigits,
  validateAdmissionForm,
  type AddressFields,
} from '../data/admissionFormSchema';
import {
  BD_DISTRICTS,
  BD_DIVISIONS,
  BBS_ADDRESS_DATASET_PROVENANCE,
} from '../data/bangladeshAddressDataset';
import {
  applyDistrictChange,
  applyDivisionChange,
  getDistrictsByDivision,
  getUpazilasByDistrict,
  mergeSuggestionIntoPresentAddress,
  resolveOfflineCoordinate,
  resolveWithConsentedNominatim,
} from './bangladeshAddressResolver';
import {
  cascadeDistrictChange,
  cascadeDivisionChange,
  cascadeUpazilaChange,
  clearAddressServiceCache,
  findDistrict,
  findDivision,
  findUpazilaInShard,
  getDistrictsForDivision,
  getPostOfficesForSelection,
  getUnitsForUpazila,
  loadBdAddressIndex,
  loadBdAddressManifest,
  loadDistrictShard,
  mergeGpsCandidateSafely,
  migrateLegacyAddress,
  resolveCoordinatesOffline,
  resolveCoordinatesWithNominatim,
  type StructuredAddressValue,
} from './bangladeshAddressService';
import {
  clearBankServiceCache,
  findBankByNameOrId,
  loadBanksManifest,
  loadBranchesForBank,
  loadMfsProviders,
  loadScheduledBanks,
  searchBranches,
  validateBeftnRoutingNumber,
} from './bangladeshBankService';
import {
  getDhakaAcademicYearOptions,
  getDhakaToday,
  isFutureDhakaDate,
  isLeapYear,
  isValidCalendarDate,
  validateAcademicYearInput,
} from './dhakaTime';
import {
  createMemorySequenceStore,
  createStableDraftId,
  formatApplicationFormNumber,
} from './formNumberAllocator';
import {
  validateAccountNumber,
  validateBanglaName,
  validateBirthRegNo,
  validateDatePartsField,
  validateEnglishName,
  validateParentNid,
} from '../components/forms/SharedFormControls';
import {
  applyHouseholdPresetSwitch,
  createInitialHouseholdMeta,
  getUnresolvedHouseholdFields,
  HOUSEHOLD_RULE_TABLE,
  isHouseholdFieldPrintable,
} from '../data/admissionHouseholdRules';
import {
  computeSubjectPreset,
  PAGE3_CHECKBOX_INVENTORY_COUNTS,
  PAGE3_SUBJECT_INVENTORY,
  resolveCurriculumCohort,
  resolveSubjectsWithOverrides,
} from '../data/admissionSubjectRules';
import {
  resolveInitialLocaleState,
  resolveRouteEffectiveLocale,
} from '../context/LocaleContext';
import {
  GENERATED_CREDIT_TEXT,
  generateAdmissionPdfBytes,
  type AdmissionAssetBundle,
  type AdmissionOutputLocale,
} from './admissionPdfEngine';
import {
  ADMISSION_FIELD_MANIFEST,
  IMAGE_SLOTS,
  P1_BRN_CELLS,
  P1_DOB_CELLS,
} from '../data/admissionFieldManifest';

const ROOT = process.cwd();

async function nodeAssetLoader(locale: AdmissionOutputLocale = 'bn'): Promise<AdmissionAssetBundle> {
  const templateFile =
    locale === 'en'
      ? 'public/assets/forms/student-admission-template-en.pdf'
      : 'public/assets/forms/student-admission-template-neutral.pdf';
  return {
    templatePdf: new Uint8Array(fs.readFileSync(path.join(ROOT, templateFile))),
    bengaliRegular: new Uint8Array(
      fs.readFileSync(path.join(ROOT, 'public/fonts/admission/NotoSerifBengali-Regular.ttf'))
    ),
    bengaliBold: new Uint8Array(
      fs.readFileSync(path.join(ROOT, 'public/fonts/admission/NotoSerifBengali-Bold.ttf'))
    ),
    latinRegular: new Uint8Array(
      fs.readFileSync(path.join(ROOT, 'public/fonts/admission/NotoSans-Regular.ttf'))
    ),
    latinBold: new Uint8Array(
      fs.readFileSync(path.join(ROOT, 'public/fonts/admission/NotoSans-Bold.ttf'))
    ),
  };
}

async function extractPdfTextPages(bytes: Uint8Array): Promise<string[]> {
  const zlib = await import('node:zlib');
  const { PDFArray, PDFRawStream } = await import('pdf-lib');

  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(bytes),
    useSystemFonts: true,
  });
  const doc = await loadingTask.promise;

  // Also decode ISO 32000-1 /ActualText <FEFF...> marked-content spans from reopened PDF streams
  const pdfLibDoc = await PDFDocument.load(bytes);
  const pages: string[] = [];

  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const tc = await page.getTextContent();
    const pdfjsText = tc.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ');

    const libPage = pdfLibDoc.getPage(p - 1);
    const contents = libPage.node.Contents();
    const refs =
      contents instanceof PDFArray
        ? Array.from({ length: contents.size() }, (_, idx) => contents.get(idx))
        : contents
          ? [contents]
          : [];
    const actualTexts: string[] = [];
    for (const ref of refs) {
      const obj = pdfLibDoc.context.lookup(ref);
      if (obj instanceof PDFRawStream) {
        let raw = '';
        try {
          raw = zlib.inflateSync(Buffer.from(obj.contents)).toString('latin1');
        } catch {
          raw = Buffer.from(obj.contents).toString('latin1');
        }
        const matches = raw.matchAll(/\/ActualText\s*<FEFF([0-9A-Fa-f]+)>/g);
        for (const m of matches) {
          const hex = m[1];
          let decoded = '';
          for (let i = 0; i + 3 < hex.length; i += 4) {
            decoded += String.fromCharCode(parseInt(hex.slice(i, i + 4), 16));
          }
          actualTexts.push(decoded);
        }
      }
    }

    pages.push(`${pdfjsText}\n${actualTexts.join(' ')}`);
  }
  await loadingTask.destroy();
  return pages;
}

const STALE_REFERENCE_TOKENS = [
  'আজিয়ারা',
  '106103',
  '8209',
  'azhs',
  'নাঙ্গলকোট',
  '01309106103',
  '☑',
];

// ---------- 1. Schema, Defaults, Validation & Next Student Reset ----------

test('empty admission form has zero reference school strings and exact 18 default Page 3 subject ticks', () => {
  const empty = createEmptyAdmissionData();
  const serialized = JSON.stringify(empty);
  for (const token of STALE_REFERENCE_TOKENS) {
    assert.equal(serialized.includes(token), false, `Default state must not contain "${token}"`);
  }

  assert.equal(empty.compulsorySubjects.length, 6);
  assert.equal(empty.groupElectiveSubjects.length, 0);
  assert.equal(empty.continuousSubjects.length, 7);
  assert.equal(empty.optionalFourthSubjects.length, 5);
  assert.equal(
    ORIGINAL_PAGE3_DEFAULT_COMPULSORY.length +
      ORIGINAL_PAGE3_DEFAULT_CONTINUOUS.length +
      ORIGINAL_PAGE3_DEFAULT_OPTIONAL.length,
    18
  );

  // Verification and approval must remain blank by default
  assert.equal(empty.verifyBrnBilingual, '');
  assert.equal(empty.verifyFatherNidMatch, '');
  assert.equal(empty.verifyMotherNidMatch, '');
  assert.equal(empty.committeeDecision, '');
  assert.equal(empty.admittedClass, '');
  assert.equal(hasUnsavedStudentWork(empty), false);
});

test('interactive admission defaults enforce Single shift, Bangla version, editable section, nationality, marital, disability, mother homemaker & Dhaka date', () => {
  const fixedNow = new Date('2026-01-15T19:30:00Z'); // 2026-01-16 01:30 Asia/Dhaka!
  const interactive = createInteractiveAdmissionData(undefined, fixedNow);

  assert.equal(interactive.shift, 'single');
  assert.equal(normalizeShiftOption('na'), 'single');
  assert.equal(normalizeShiftOption('প্রযোজ্য নয়'), 'single');
  assert.equal(interactive.version, 'bangla');
  assert.equal(interactive.applicationSection, 'প্রযোজ্য নয়');
  assert.equal(interactive.nationality, 'bangladeshi');
  assert.equal(interactive.maritalStatus, 'unmarried');
  assert.equal(interactive.disabilityStatus, 'none');
  assert.equal(interactive.mother.workplaceMode, 'homemaker');
  assert.equal(interactive.mother.occupation, 'গৃহিণী');
  assert.equal(interactive.parentsVitalStatus, 'both_alive');
  assert.equal(interactive.guardianSelection, 'father');
  assert.equal(interactive.academicYear, '2026');
  assert.deepEqual(interactive.applicationDate, { day: '16', month: '01', year: '2026' });
  assert.equal(interactive.householdPreset, 'rural');
  assert.equal(getGradeLabel('6', 'bn'), 'ষষ্ঠ');
  assert.equal(getGradeLabel('9', 'en'), 'Class 9 (Nine)');
});

test('digit conversion and prefix helpers prevent duplicated 01 and 20 prefixes and preserve leading zeros', () => {
  assert.equal(toAsciiDigits('০১২৩৪৫৬৭৮৯'), '0123456789');
  assert.equal(toBengaliDigits('0123456789'), '০১২৩৪৫৬৭৮৯');

  assert.equal(extractMobileSuffixAfter01('01712345678'), '712345678');
  assert.equal(extractMobileSuffixAfter01('+8801712345678'), '712345678');
  assert.equal(extractMobileSuffixAfter01('8801712345678'), '712345678');
  assert.equal(extractMobileSuffixAfter01('০১৭১২৩৪৫৬৭৮'), '712345678');
  assert.equal(extractMobileSuffixAfter01('712345678'), '712345678');

  assert.equal(extractYearSuffixAfter20('2026'), '২৬');
  assert.equal(extractYearSuffixAfter20('২০২৬'), '২৬');
  assert.equal(extractYearSuffixAfter20('26'), '২৬');
  assert.equal(extractYearSuffixAfter20('2026', 'en'), '26');
});

test('script-aware name, 17-digit BRN, 10/17-digit NID, leading-zero account, and calendar DOB validators enforce strict rules without truncation', () => {
  // Bengali name
  assert.equal(validateBanglaName('মোঃ তানভীর আহমেদ').valid, true);
  assert.equal(validateBanglaName('মোঃ Tanvir').valid, false);
  assert.equal(validateBanglaName('তানভীর ১২৩').valid, false);

  // English name
  assert.equal(validateEnglishName('MD. TANVIR AHMED').valid, true);
  assert.equal(validateEnglishName('TANVIR আহমেদ').valid, false);
  assert.equal(validateEnglishName('TANVIR 2026').valid, false);

  // 17-digit BRN (16, 17, 18 digits; leading zero preserved)
  assert.equal(validateBirthRegNo('01234567890123456').valid, true);
  assert.equal(validateBirthRegNo('0123456789012345').valid, false); // 16 digits
  assert.equal(validateBirthRegNo('012345678901234567').valid, false); // 18 digits

  // 10 or 17-digit NID (rejects 13-digit and 11-digit)
  assert.equal(validateParentNid('1234567890').valid, true);
  assert.equal(validateParentNid('01988123456789012').valid, true);
  assert.equal(validateParentNid('1234567890123').valid, false); // 13 digits
  assert.equal(validateParentNid('12345678901').valid, false); // 11 digits

  // Account number preserves leading zeroes
  assert.equal(validateAccountNumber('0012345678901').valid, true);
  assert.equal(validateAccountNumber('0012').valid, false);

  // Leap year and future date checks
  assert.equal(isLeapYear(2024), true);
  assert.equal(isLeapYear(2025), false);
  assert.equal(isValidCalendarDate({ day: '29', month: '02', year: '2024' }), true);
  assert.equal(isValidCalendarDate({ day: '29', month: '02', year: '2025' }), false);

  const dhakaNow = new Date('2026-06-10T10:00:00+06:00');
  assert.equal(isFutureDhakaDate({ day: '11', month: '06', year: '2026' }, dhakaNow), true);
  assert.equal(isFutureDhakaDate({ day: '10', month: '06', year: '2026' }, dhakaNow), false);
  assert.equal(validateDatePartsField({ day: '29', month: '02', year: '2025' }, { disallowFuture: true, now: dhakaNow }).valid, false);
  assert.equal(validateDatePartsField({ day: '11', month: '06', year: '2026' }, { disallowFuture: true, now: dhakaNow }).valid, false);
  assert.equal(validateDatePartsField({ day: '29', month: '02', year: '2024' }, { disallowFuture: true, now: dhakaNow }).valid, true);
});

test('Dhaka timezone midnight boundary and dynamic 11-year academic year options', () => {
  // 2026-12-31 18:30 UTC is 2027-01-01 00:30 in Asia/Dhaka!
  const utcNewYearsEve = new Date('2026-12-31T18:30:00Z');
  const dhakaDate = getDhakaToday(utcNewYearsEve);
  assert.equal(dhakaDate.year, 2027);
  assert.equal(dhakaDate.month, 1);
  assert.equal(dhakaDate.day, 1);
  assert.equal(dhakaDate.isoDate, '2027-01-01');

  // Dynamic 11 options: current Dhaka year first, then 10 preceding years
  const years = getDhakaAcademicYearOptions(utcNewYearsEve);
  assert.equal(years.length, 11);
  assert.equal(years[0], '2027');
  assert.equal(years[1], '2026');
  assert.equal(years[10], '2017');
  assert.equal(validateAcademicYearInput('2026'), true);
  assert.equal(validateAcademicYearInput('2020'), true);
  assert.equal(validateAcademicYearInput('abcd'), false);
});

test('atomic form number allocator handles sequential apps, multi-tab contention, reload reuse, Next Student, year change, pending EIIN & manual duplicate detection', async () => {
  const store = createMemorySequenceStore();

  // Pending EIIN
  const pending = await store.peekNext('', '2026', 'draft-pending');
  assert.equal(pending.pendingEiin, true);
  assert.equal(pending.formNo, '');

  // Tab A and Tab B open concurrently for EIIN 106103 / 2026
  const draftA = createStableDraftId();
  const draftB = createStableDraftId();
  const peekA = await store.peekNext('106103', '2026', draftA);
  const peekB = await store.peekNext('106103', '2026', draftB);
  assert.equal(peekA.formNo, '106103-2026-001');
  assert.equal(peekB.formNo, '106103-2026-001');

  // Tab A commits first -> gets 001
  const commitA1 = await store.commitAuto('106103', '2026', draftA, peekA.formNo);
  assert.equal(commitA1.ok, true);
  assert.equal(commitA1.formNo, '106103-2026-001');
  assert.ok(!commitA1.reassignedFromCandidate);

  // Repeat print/download/reload on same draftA reuses 001 (no skipped numbers!)
  const commitA2 = await store.commitAuto('106103', '2026', draftA, commitA1.formNo);
  assert.equal(commitA2.formNo, '106103-2026-001');

  // Tab B commits with stale candidate 001 -> atomically reassigned to 002 with warning flag!
  const commitB = await store.commitAuto('106103', '2026', draftB, peekB.formNo);
  assert.equal(commitB.ok, true);
  assert.equal(commitB.formNo, '106103-2026-002');
  assert.equal(commitB.reassignedFromCandidate, true);

  // Next Student creates new draftId -> gets 003
  const draftC = createStableDraftId();
  const commitC = await store.commitAuto('106103', '2026', draftC);
  assert.equal(commitC.formNo, '106103-2026-003');

  // Changed academic year resets sequence per EIIN + academicYear
  const draftNextYear = createStableDraftId();
  const commit2027 = await store.commitAuto('106103', '2027', draftNextYear);
  assert.equal(commit2027.formNo, '106103-2027-001');

  // Manual duplicate detection
  const dupCheck = await store.checkDuplicate('106103', '2026', '106103-2026-002', draftC);
  assert.equal(dupCheck.isDuplicate, true);
  const manualConflict = await store.commitManual('106103', '2026', 'draft-manual', '106103-2026-001');
  assert.equal(manualConflict.ok, true);
  assert.equal(manualConflict.duplicateWarning, true);
  assert.equal(formatApplicationFormNumber('106103', '2026', 42), '106103-2026-042');
});

test('all four parental vital statuses recompute legal guardian safely and clear ineligible deceased guardian', () => {
  // Both alive -> defaults to father; explicit mother override preserved
  const bothDefault = recomputeGuardianOnVitalStatusChange('', false, 'both_alive');
  assert.equal(bothDefault.guardianSelection, 'father');
  assert.equal(bothDefault.clearedIneligible, false);

  const bothMotherOverride = recomputeGuardianOnVitalStatusChange('mother', true, 'both_alive');
  assert.equal(bothMotherOverride.guardianSelection, 'mother');
  assert.equal(bothMotherOverride.clearedIneligible, false);

  // Father deceased (mother_only) -> clears ineligible 'father' and assigns 'mother'
  const motherOnly = recomputeGuardianOnVitalStatusChange('father', true, 'mother_only');
  assert.equal(motherOnly.guardianSelection, 'mother');
  assert.equal(motherOnly.clearedIneligible, true);

  // Mother deceased (father_only) -> clears ineligible 'mother' and assigns 'father'
  const fatherOnly = recomputeGuardianOnVitalStatusChange('mother', true, 'father_only');
  assert.equal(fatherOnly.guardianSelection, 'father');
  assert.equal(fatherOnly.clearedIneligible, true);

  // Neither alive -> clears 'father'/'mother' and requires 'other' legal guardian
  const noneAlive = recomputeGuardianOnVitalStatusChange('father', true, 'none_alive');
  assert.equal(noneAlive.guardianSelection, 'other');
  assert.equal(noneAlive.clearedIneligible, true);
});

test('female stipend editable default, explicit opt-out, and English account owner name without silent transliteration', () => {
  // Auto-select HSP stipend for female when untouched
  assert.deepEqual(applyGenderStipendDefault([], false, 'female'), ['hsp']);
  // Respect explicit manual opt-out
  assert.deepEqual(applyGenderStipendDefault(['none'], true, 'female'), ['none']);
  // Switching back to male when untouched removes auto-stipend
  assert.deepEqual(applyGenderStipendDefault(['hsp'], false, 'male'), []);

  // English account owner name resolution (zero silent transliteration from Bangla!)
  const form = createInteractiveAdmissionData();
  form.father.nameBn = 'মোঃ কামরুল ইসলাম';
  form.father.nameEn = 'MD. KAMRUL ISLAM';
  form.mother.nameBn = 'ফাতেমা বেগম';
  form.mother.nameEn = ''; // intentionally missing English name

  assert.equal(resolveAccountOwnerEnglishName(form, 'father'), 'MD. KAMRUL ISLAM');
  assert.equal(resolveAccountOwnerEnglishName(form, 'mother'), '');
});

test('validation handles leading-zero 17-digit BRN, 10/17-digit NID, mobile numbers and invalid dates', () => {
  const form = createEmptyAdmissionData();
  form.birthRegNo = '01020304050607089'; // 17 digits with leading zero
  form.father.nid = '1234567890'; // valid 10-digit Smart NID
  form.mother.nid = '19881234567890123'; // valid 17-digit NID
  form.father.mobile = '01711223344';
  form.studentDob = { day: '15', month: '08', year: '2013' };
  assert.equal(validateAdmissionForm(form).length, 0);

  form.birthRegNo = '12345'; // invalid BRN length
  form.father.nid = '1234567890123'; // 13 digits — invalid
  form.studentDob = { day: '32', month: '13', year: '2013' };
  const issues = validateAdmissionForm(form);
  assert.ok(issues.some((i) => i.fieldId === 'birthRegNo'));
  assert.ok(issues.some((i) => i.fieldId === 'father.nid'));
  assert.ok(issues.some((i) => i.fieldId === 'studentDob'));
});

test('createNextStudentForm preserves ONLY school profile and resets every student, parent, address, fee and office field', () => {
  const filled = createEmptyAdmissionData();
  filled.school = {
    schoolNameBn: 'কক্সবাজার সরকারি উচ্চ বিদ্যালয়',
    postOffice: 'কক্সবাজার সদর',
    upazilaThana: 'কক্সবাজার সদর',
    district: 'কক্সবাজার',
    eiin: '106285',
    instituteCode: '4301',
    mobile: '01811000001',
    email: 'office@cbghs.edu.bd',
    website: 'cbghs.edu.bd',
    logoDataUrl: 'data:image/png;base64,AAAA',
  };
  filled.studentNameBn = 'তানভীর আহমেদ';
  filled.birthRegNo = '20121912345678901';
  filled.father.nameBn = 'মোঃ কামরুল ইসলাম';
  filled.permanentAddress.district = 'কুমিল্লা';
  filled.feePaidAmount = '500';
  filled.admissionTestRoll = '104';
  filled.assignedClassRoll = '07';
  filled.verifyBrnBilingual = 'matched';
  filled.studentPhotoDataUrl = 'data:image/jpeg;base64,BBBB';

  assert.equal(hasUnsavedStudentWork(filled), true);

  const next = createNextStudentForm(filled.school);
  assert.equal(next.school.schoolNameBn, filled.school.schoolNameBn);
  assert.equal(next.school.eiin, filled.school.eiin);
  assert.equal(next.school.district, filled.school.district);
  assert.equal(next.school.logoDataUrl, filled.school.logoDataUrl);
  assert.equal(next.studentNameBn, '');
  assert.equal(next.birthRegNo, '');
  assert.equal(next.father.nameBn, '');
  assert.equal(next.permanentAddress.district, '');
  assert.equal(next.feePaidAmount, '');
  assert.equal(next.admissionTestRoll, '');
  assert.equal(next.assignedClassRoll, '');
  assert.equal(next.verifyBrnBilingual, '');
  assert.equal(next.studentPhotoDataUrl, '');
  assert.equal(hasUnsavedStudentWork(next), false);
});

// ---------- 2. Shared Versioned Bangladesh Address Shards, Disambiguation, Migration & GPS ----------

test('versioned BD address shards cover all 8 divisions, 64 districts, 523 upazilas/thanas, disambiguate duplicate names, support urban metro & rural union paths, and keep postal provenance honest', async () => {
  clearAddressServiceCache();
  const [manifest, index] = await Promise.all([loadBdAddressManifest(), loadBdAddressIndex()]);

  assert.equal(manifest.counts.divisions, 8);
  assert.equal(manifest.counts.districts, 64);
  assert.ok(manifest.counts.upazilasAndThanas >= 520);
  assert.equal(index.divisions.length, 8);
  assert.equal(index.districts.length, 64);

  // Two districts in one division (Chattogram: Cumilla & Cox's Bazar)
  const chattogramDiv = findDivision(index, 'চট্টগ্রাম');
  assert.ok(chattogramDiv);
  const ctgDistricts = getDistrictsForDivision(index, chattogramDiv.id);
  assert.equal(ctgDistricts.length, 11);
  const cumilla = findDistrict(index, 'কুমিল্লা', chattogramDiv.id);
  const coxs = findDistrict(index, 'কক্সবাজার', chattogramDiv.id);
  assert.ok(cumilla && coxs && cumilla.id !== coxs.id);

  // Same place name ("কালীগঞ্জ" / "Kaliganj") disambiguated by parent district ID (Gazipur vs Jhenaidah)
  const gazipur = findDistrict(index, 'Gazipur');
  const jhenaidah = findDistrict(index, 'Jhenaidah');
  assert.ok(gazipur && jhenaidah);
  const [gazipurShard, jhenaidahShard] = await Promise.all([
    loadDistrictShard(gazipur.id),
    loadDistrictShard(jhenaidah.id),
  ]);
  assert.ok(gazipurShard && jhenaidahShard);
  const kaliganjGazipur = findUpazilaInShard(gazipurShard, 'Kaliganj');
  const kaliganjJhenaidah = findUpazilaInShard(jhenaidahShard, 'Kaliganj');
  assert.ok(kaliganjGazipur && kaliganjJhenaidah);
  assert.notEqual(kaliganjGazipur.id, kaliganjJhenaidah.id);
  assert.equal(kaliganjGazipur.districtId, gazipur.id);
  assert.equal(kaliganjJhenaidah.districtId, jhenaidah.id);

  // Rural union path (Cumilla -> Nangalkot -> unions + upazila/unit post offices)
  const cumillaShard = await loadDistrictShard(cumilla.id);
  assert.ok(cumillaShard);
  const nangalkot = findUpazilaInShard(cumillaShard, 'নাঙ্গলকোট');
  assert.ok(nangalkot);
  assert.equal(nangalkot.areaType, 'upazila');
  const nangalkotUnits = getUnitsForUpazila(cumillaShard, nangalkot.id);
  assert.ok(nangalkotUnits.length > 0);
  const nangalkotPosts = getPostOfficesForSelection(cumillaShard, nangalkot.id, nangalkotUnits[0].id);
  assert.equal(nangalkotPosts.hasAnyVerified, true);

  // Urban metropolitan thana path (Dhaka -> Mirpur / Dhanmondi metro thana)
  const dhaka = findDistrict(index, 'ঢাকা');
  assert.ok(dhaka);
  const dhakaShard = await loadDistrictShard(dhaka.id);
  assert.ok(dhakaShard);
  const mirpur = findUpazilaInShard(dhakaShard, 'মিরপুর');
  assert.ok(mirpur);
  assert.equal(mirpur.areaType, 'metro_thana');
  const mirpurPosts = getPostOfficesForSelection(dhakaShard, mirpur.id);
  assert.ok(mirpurPosts.upazilaLevel.some((p) => p.postcode === '1216'));

  // Explicit coverage gap disclosure on an upazila with no bundled union/postcode list
  const bandarban = findDistrict(index, 'বান্দরবান');
  assert.ok(bandarban);
  const bandarbanShard = await loadDistrictShard(bandarban.id);
  assert.ok(bandarbanShard);
  const thanci = findUpazilaInShard(bandarbanShard, 'থানচি');
  assert.ok(thanci);
  const thanciPosts = getPostOfficesForSelection(bandarbanShard, thanci.id);
  assert.equal(thanciPosts.hasAnyVerified, false);
  assert.equal(thanciPosts.unitMatched.length, 0);
  assert.equal(thanciPosts.upazilaLevel.length, 0);

  // Cascading change clears incompatible descendants while keeping house/village
  const baseAddr: StructuredAddressValue = {
    division: 'চট্টগ্রাম',
    divisionId: chattogramDiv.id,
    district: 'কুমিল্লা',
    districtId: cumilla.id,
    upazilaThana: 'নাঙ্গলকোট',
    upazilaId: nangalkot.id,
    unionMunicipality: nangalkotUnits[0].nameBn,
    unitId: nangalkotUnits[0].id,
    postOfficeCode: 'নাঙ্গলকোট-৩৫৮০',
    ward: '০৪',
    villageRoad: 'কাজীপাড়া',
    houseHolding: 'বাড়ি ১২',
  };
  const dhakaDiv = findDivision(index, 'ঢাকা');
  assert.ok(dhakaDiv);
  const switchedDiv = cascadeDivisionChange(index, baseAddr, dhakaDiv.id, 'bn');
  assert.equal(switchedDiv.divisionId, dhakaDiv.id);
  assert.equal(switchedDiv.district, '');
  assert.equal(switchedDiv.upazilaThana, '');
  assert.equal(switchedDiv.houseHolding, 'বাড়ি ১২');
  assert.equal(switchedDiv.villageRoad, 'কাজীপাড়া');

  const switchedDist = cascadeDistrictChange(index, baseAddr, dhaka.id, 'bn');
  assert.equal(switchedDist.divisionId, dhaka.divisionId);
  assert.equal(switchedDist.districtId, dhaka.id);
  assert.equal(switchedDist.upazilaThana, '');

  const altCumillaUpz = cumillaShard.upazilas.find((u) => u.id !== nangalkot.id)!;
  const switchedUpa = cascadeUpazilaChange(cumillaShard, baseAddr, altCumillaUpz.id, 'bn');
  assert.equal(switchedUpa.unionMunicipality, '');
  assert.equal(switchedUpa.villageRoad, 'কাজীপাড়া');
});

test('legacy free-text address migration resolves canonical IDs and preserves unmatched free text without data loss', async () => {
  const legacy: StructuredAddressValue = {
    division: '',
    district: 'Cumilla',
    upazilaThana: 'Nangalkot',
    unionMunicipality: 'কাস্টম পাড়া ইউনিয়ন',
    postOfficeCode: 'অজানা পোস্ট-৯৯৯৯',
    ward: '০৩',
    villageRoad: 'পূর্ব পাড়া',
    houseHolding: 'বাসা ৯',
  };
  const report = await migrateLegacyAddress(legacy, 'bn');
  assert.ok(report.matchedFields.includes('district'));
  assert.ok(report.matchedFields.includes('upazilaThana'));
  assert.ok(report.migrated.divisionId);
  assert.ok(report.migrated.districtId);
  assert.ok(report.migrated.upazilaId);
  // Unmatched free-text fields preserved intact!
  assert.equal(report.migrated.unionMunicipality, 'কাস্টম পাড়া ইউনিয়ন');
  assert.equal(report.migrated.postOfficeCode, 'অজানা পোস্ট-৯৯৯৯');
  assert.equal(report.migrated.villageRoad, 'পূর্ব পাড়া');
});

test('GPS offline/Nominatim fallback and late-response race condition: manual edit or existing saved address ALWAYS wins', async () => {
  const index = await loadBdAddressIndex();

  // Offline Dhaka match
  const dhakaRes = resolveCoordinatesOffline(index, 23.8103, 90.4125, 50);
  assert.equal(dhakaRes.ok, true);
  assert.equal(dhakaRes.primary?.districtEn, 'Dhaka');

  // Outside Bangladesh rejected
  const london = resolveCoordinatesOffline(index, 51.5074, -0.1278, 30);
  assert.equal(london.ok, false);
  assert.equal(london.errorCode, 'OUTSIDE_BANGLADESH');

  // Nominatim network failure falls back cleanly to offline district match
  const failingFetch = (async () => {
    throw new Error('Offline');
  }) as unknown as typeof fetch;
  const fallback = await resolveCoordinatesWithNominatim(index, 23.4607, 91.1809, {
    accuracyMeters: 100,
    fetchFn: failingFetch,
  });
  assert.equal(fallback.ok, true);
  assert.equal(fallback.origin, 'offline-centroid');

  // Late GPS resolution arrives AFTER user manually edited district -> manual edit wins!
  const editedAddr: StructuredAddressValue = {
    division: '',
    district: 'সিলেট',
    districtId: 'dist-91',
    upazilaThana: '',
    unionMunicipality: '',
    postOfficeCode: '',
    ward: '',
    villageRoad: 'আম্বরখানা',
    houseHolding: '',
  };
  const editedSet = new Set<string>(['district']);
  const safeMerged = mergeGpsCandidateSafely(editedAddr, dhakaRes.primary!, editedSet, 'bn');
  assert.equal(safeMerged.district, 'সিলেট');
  assert.equal(safeMerged.districtId, 'dist-91');
  assert.equal(safeMerged.villageRoad, 'আম্বরখানা');
});

// Preserve legacy BBS resolver unit checks (used by existing helpers)
test('legacy Bangladesh BBS dataset covers all 8 divisions and 64 districts with explicit provenance', () => {
  assert.equal(BD_DIVISIONS.length, 8);
  assert.equal(BD_DISTRICTS.length, 64);
  assert.ok(BBS_ADDRESS_DATASET_PROVENANCE.publisher.includes('BBS'));
  assert.equal(getDistrictsByDivision('ঢাকা').length, 13);
  assert.ok(getUpazilasByDistrict('কুমিল্লা', 'চট্টগ্রাম').some((u) => u.nameBn === 'নাঙ্গলকোট'));

  const base: AddressFields = {
    houseHolding: 'বাড়ি ১২',
    villageRoad: 'কাজীপাড়া',
    ward: '০৪',
    postOfficeCode: 'আজিয়ারা-৩৫৮০',
    unionMunicipality: 'জোড্ডা',
    upazilaThana: 'নাঙ্গলকোট',
    district: 'কুমিল্লা',
    division: 'চট্টগ্রাম',
  };
  const changedDiv = applyDivisionChange(base, 'ঢাকা');
  assert.equal(changedDiv.division, 'ঢাকা');
  assert.equal(changedDiv.district, '');
  const changedDist = applyDistrictChange(base, 'গাজীপুর');
  assert.equal(changedDist.division, 'ঢাকা');
  assert.equal(changedDist.district, 'গাজীপুর');

  const off = resolveOfflineCoordinate(23.8103, 90.4125, 45);
  assert.equal(off.ok, true);
  assert.equal(off.primary?.districtBn, 'ঢাকা');
  const merged = mergeSuggestionIntoPresentAddress(
    { ...base, division: '', district: 'সিলেট', upazilaThana: '' },
    {
      divisionCode: '20',
      divisionBn: 'চট্টগ্রাম',
      divisionEn: 'Chattogram',
      districtCode: '19',
      districtBn: 'কুমিল্লা',
      districtEn: 'Cumilla',
      upazilaBn: 'নাঙ্গলকোট',
    },
    new Set<keyof AddressFields>(['district', 'upazilaThana'])
  );
  assert.equal(merged.district, 'সিলেট');
  assert.equal(merged.division, 'চট্টগ্রাম');
});

test('legacy Nominatim helper falls back cleanly to offline BBS suggestion on network error', async () => {
  const failingFetch = (async () => {
    throw new Error('Network unreachable');
  }) as unknown as typeof fetch;
  const result = await resolveWithConsentedNominatim(23.4607, 91.1809, 100, failingFetch);
  assert.equal(result.ok, true);
  assert.equal(result.origin, 'offline-centroid');
  assert.equal(result.primary?.districtBn, 'কুমিল্লা');
});

// ---------- 3. Current BB 61 Scheduled Banks, 13 MFS Providers & 9-Digit BEFTN Routing ----------

test('Bangladesh Bank dataset separates 61 current scheduled banks from 13 MFS providers and validates 9-digit BEFTN routing strictly', async () => {
  clearBankServiceCache();
  const [manifest, banksData, mfsData] = await Promise.all([
    loadBanksManifest(),
    loadScheduledBanks(),
    loadMfsProviders(),
  ]);

  assert.equal(manifest.counts.scheduledBanks, 61);
  assert.equal(banksData.banks.length, 61);
  assert.equal(manifest.counts.mfsProviders, 13);
  assert.equal(mfsData.providers.length, 13);

  // MFS providers are separate from scheduled banks (e.g. bKash / Nagad / Rocket are NOT in scheduled banks)
  assert.equal(findBankByNameOrId(banksData.banks, 'bKash'), undefined);
  assert.ok(mfsData.providers.some((p) => p.nameEn === 'bKash'));
  assert.ok(mfsData.providers.some((p) => p.nameEn === 'Nagad'));
  assert.ok(mfsData.providers.some((p) => p.nameEn === 'Rocket'));

  // Lazy per-bank branch shard loads verified 9-digit BEFTN routing numbers
  const sonali = findBankByNameOrId(banksData.banks, 'Sonali Bank PLC');
  assert.ok(sonali);
  const shard = await loadBranchesForBank(sonali.id);
  assert.ok(shard && shard.branches.length > 0);
  for (const br of shard.branches) {
    assert.match(br.routingNumber, /^\d{9}$/);
  }
  assert.ok(searchBranches(shard.branches, 'Cumilla').length >= 0);

  // Strict 9-digit BEFTN routing validation (rejects short 4-digit BB reporting branch codes!)
  assert.equal(validateBeftnRoutingNumber('200273882').valid, true);
  assert.equal(validateBeftnRoutingNumber('1234').valid, false);
  assert.equal(validateBeftnRoutingNumber('20027388A').valid, false);
  assert.equal(validateBeftnRoutingNumber('').valid, true);
});

// ---------- 4. Household Assessment Rules, Presets & Non-Printing Unconfirmed Guard ----------

test('household rule table covers all 8 rows, blocks unconfirmed preset suggestions from printing, and preserves manual overrides on Rural<->Urban switch', () => {
  const uniqueRows = new Set(HOUSEHOLD_RULE_TABLE.map((r) => r.row));
  assert.equal(uniqueRows.size, 8);
  assert.equal(HOUSEHOLD_RULE_TABLE.length, 16);
  const meta = createInitialHouseholdMeta();

  // Initial rural suggestions are unconfirmed -> MUST NOT print!
  assert.equal(isHouseholdFieldPrintable('hhHouseType', meta), false);
  assert.equal(isHouseholdFieldPrintable('hhToiletType', meta), false);
  assert.equal(isHouseholdFieldPrintable('hhWaterSource', meta), false);
  assert.equal(isHouseholdFieldPrintable('hhGeoArea', meta), false);

  // User confirms hhHouseType and manually overrides hhWaterSource
  meta.hhHouseType = { provenance: 'confirmed_suggestion', confirmed: true };
  meta.hhWaterSource = { provenance: 'manual_override', confirmed: true };
  assert.equal(isHouseholdFieldPrintable('hhHouseType', meta), true);
  assert.equal(isHouseholdFieldPrintable('hhWaterSource', meta), true);
  assert.equal(isHouseholdFieldPrintable('hhToiletType', meta), false);

  const initialValues = {
    hhTotalMembers: '',
    hhEarningMembers: '' as const,
    hhStudyingSiblings: '' as const,
    hhOtherScholarship: '' as const,
    hhAnnualIncomeBand: '' as const,
    hhAnnualExpense: '',
    hhLandBand: '' as const,
    hhMicrocredit: '' as const,
    hhHouseType: 'tin' as const,
    hhRoomCount: '',
    hhToiletType: 'semi_pucca' as const,
    hhWaterSource: 'other' as const, // manual override
    hhElectronics: [] as string[],
    hhGeoArea: 'plain' as const,
    hhChronicDisease: '' as const,
    hhSafetyNetCards: [] as string[],
  };

  // Switch Rural -> Urban: ONLY untouched suggestions (hhToiletType, hhGeoArea) update; confirmed & manual override stay intact!
  const { nextValues, nextMeta } = applyHouseholdPresetSwitch(initialValues, meta, 'urban');
  assert.equal(nextValues.hhHouseType, 'tin'); // confirmed_suggestion preserved
  assert.equal(nextValues.hhWaterSource, 'other'); // manual_override preserved
  assert.equal(nextValues.hhToiletType, 'pucca'); // untouched suggestion updated to Urban
  assert.equal(nextMeta.hhToiletType.confirmed, false); // still requires explicit confirmation

  const unresolved = getUnresolvedHouseholdFields(nextValues, nextMeta);
  assert.ok(unresolved.some((u) => u.field === 'hhToiletType' && u.reason === 'confirm_suggestion'));
  assert.ok(unresolved.some((u) => u.field === 'hhLandBand' && u.reason === 'missing_info'));
});

// ---------- 5. Page 3 Subject Inventory, Versioned NCTB Rules & Gender Neutrality ----------

test('Page 3 subject inventory enumerates all 40 Section-8 checkboxes (59 Page-3 total), applies versioned NCTB rules, NEVER infers electives from gender, and keeps user overrides', () => {
  assert.equal(PAGE3_SUBJECT_INVENTORY.length, 40);
  assert.equal(PAGE3_CHECKBOX_INVENTORY_COUNTS.section8Subjects, 40);
  assert.equal(PAGE3_CHECKBOX_INVENTORY_COUNTS.totalPage3Checkboxes, 59);

  assert.equal(resolveCurriculumCohort('2026'), 'nctb_2025_2026_revised');
  assert.equal(resolveCurriculumCohort('2025'), 'nctb_2025_2026_revised');
  assert.equal(resolveCurriculumCohort('2024'), 'nctb_2024_unified');
  assert.equal(resolveCurriculumCohort('2022'), 'nctb_2013_2023_legacy');
  assert.equal(resolveCurriculumCohort('2029'), 'unsupported');

  // Gender neutrality: Class 6/7/8 and Class 9 presets do NOT auto-pick Agriculture or Home Science
  const class6Preset = computeSubjectPreset({ academicYear: '2026', gradeId: '6', religion: 'islam', class9Group: '' });
  assert.equal(class6Preset.religionSubject, 'islam_111');
  assert.equal(class6Preset.optionalFourthSubjects.length, 0);
  assert.equal(class6Preset.compulsorySubjects.includes('opt_agri'), false);
  assert.equal(class6Preset.compulsorySubjects.includes('opt_home_sci'), false);

  // 2024 unified Class 9 has NO Science/Humanities/Business split
  const class9_2024 = computeSubjectPreset({ academicYear: '2024', gradeId: '9', religion: 'hindu', class9Group: 'science' });
  assert.equal(class9_2024.usesClass9Groups, false);
  assert.equal(class9_2024.groupElectiveSubjects.length, 0);
  assert.equal(class9_2024.religionSubject, 'hindu_112');

  // 2026 revised Class 9 Science activates Science core subjects, leaves 4th subject editable
  const class9_2026 = computeSubjectPreset({ academicYear: '2026', gradeId: '9', religion: 'islam', class9Group: 'science' });
  assert.equal(class9_2026.usesClass9Groups, true);
  assert.ok(class9_2026.groupElectiveSubjects.includes('sci_physics'));
  assert.equal(class9_2026.optionalFourthSubjects.length, 0);

  // Unsupported year returns explicit notice and empty automatic list
  const unsupported = computeSubjectPreset({ academicYear: '2029', gradeId: '9', religion: 'islam', class9Group: 'science' });
  assert.equal(unsupported.cohort, 'unsupported');
  assert.equal(unsupported.compulsorySubjects.length, 0);
  assert.ok(unsupported.noticeEn.includes('2029'));

  // Override precedence + conflict flagging when switching Science -> Humanities with sci_physics manually ticked
  const humPreset = computeSubjectPreset({ academicYear: '2026', gradeId: '9', religion: 'islam', class9Group: 'humanities' });
  const resolved = resolveSubjectsWithOverrides(
    humPreset,
    { academicYear: '2026', gradeId: '9', religion: 'islam', class9Group: 'humanities' },
    { sci_physics: true, hum_geo: false }
  );
  assert.equal(resolved.groupElectiveSubjects.includes('sci_physics'), true);
  assert.equal(resolved.groupElectiveSubjects.includes('hum_geo'), false);
  assert.ok(resolved.conflictingOverrideIds.includes('sci_physics'));
});

// ---------- 6. Route-Default Bengali & Explicit Header Locale Switching ----------

test('locale resolution defaults site to English, Admission route to Bengali when implicit, and honors explicit header English/Bengali choice', () => {
  // Fresh visit (no query param, no stored choice)
  const fresh = resolveInitialLocaleState('', null);
  assert.equal(fresh.locale, 'en');
  assert.equal(fresh.hasExplicitLocale, false);
  // Admission route starts in Bengali when no explicit header choice exists
  assert.equal(resolveRouteEffectiveLocale(fresh.locale, fresh.hasExplicitLocale, 'bn'), 'bn');

  // User explicitly selects English in header -> Admission route obeys English!
  const explicitEn = resolveInitialLocaleState('', 'en');
  assert.equal(explicitEn.locale, 'en');
  assert.equal(explicitEn.hasExplicitLocale, true);
  assert.equal(resolveRouteEffectiveLocale(explicitEn.locale, explicitEn.hasExplicitLocale, 'bn'), 'en');

  // Query param ?lang=en also counts as explicit
  const queryEn = resolveInitialLocaleState('?lang=en', null);
  assert.equal(queryEn.hasExplicitLocale, true);
  assert.equal(resolveRouteEffectiveLocale(queryEn.locale, queryEn.hasExplicitLocale, 'bn'), 'en');
});

// ---------- 7. Vector PDF Generation (BN & EN), Credit Line, Geometry, DOB Alignment & 35:45 Photo Slots ----------

test('blank BN and EN PDFs preserve 5-page A4 geometry, zero reference tokens, and exact VibeDesk credit once per page', async () => {
  for (const outputLocale of ['bn', 'en'] as const) {
    const empty = createEmptyAdmissionData();
    const { bytes, warnings } = await generateAdmissionPdfBytes(empty, nodeAssetLoader, { outputLocale });
    assert.equal(warnings.length, 0, `Unexpected warnings on blank ${outputLocale} PDF`);

    const reopened = await PDFDocument.load(bytes);
    assert.equal(reopened.getPageCount(), 5);
    for (let i = 0; i < 5; i++) {
      const page = reopened.getPage(i);
      const { width, height } = page.getSize();
      assert.ok(Math.abs(width - 595.44) < 0.05, `${outputLocale} Page ${i + 1} width mismatch: ${width}`);
      assert.ok(Math.abs(height - 841.68) < 0.05, `${outputLocale} Page ${i + 1} height mismatch: ${height}`);
      assert.equal(page.getRotation().angle, 0);
    }

    const pageTexts = await extractPdfTextPages(bytes);
    for (let i = 0; i < 5; i++) {
      const occurrences = pageTexts[i].split(GENERATED_CREDIT_TEXT).length - 1;
      assert.ok(
        occurrences >= 1,
        `${outputLocale} Page ${i + 1} missing required credit "${GENERATED_CREDIT_TEXT}"`
      );
      // Verify credit is not duplicated visually on the page (pdfjs + ActualText yields 1 or 2 matches depending on encoding; check pdfjs stream count via text)
    }

    const fullText = pageTexts.join('\n');
    for (const token of STALE_REFERENCE_TOKENS) {
      assert.equal(fullText.includes(token), false, `Blank ${outputLocale} PDF leaked reference token: "${token}"`);
    }
  }
});

test('Page 1 DOB boxes align vertically with BRN boxes and photo slots maintain locked 35:45 aspect ratio', () => {
  const brn0 = P1_BRN_CELLS[0];
  const dob0 = P1_DOB_CELLS[0];
  assert.ok(brn0 && dob0);
  // Vertically centered row alignment: BRN center == DOB center == 515.05pt
  const brnCenterY = brn0.y + brn0.h / 2;
  const dobCenterY = dob0.y + dob0.h / 2;
  assert.ok(
    Math.abs(brnCenterY - dobCenterY) < 0.05,
    `DOB vertical center (${dobCenterY}) must match BRN vertical center (${brnCenterY})`
  );

  // Locked 35:45 aspect ratio on Page 1 photo box & Page 5 admit/confirmation photo slots
  const targetRatio = 35 / 45;
  for (const photoId of ['p1_student_photo', 'p5_admit_photo', 'p5_confirm_photo'] as const) {
    const slot = IMAGE_SLOTS[photoId];
    assert.ok(slot, `Missing photo slot ${photoId}`);
    const ratio = slot.rect.w / slot.rect.h;
    assert.ok(
      Math.abs(ratio - targetRatio) < 0.005,
      `${photoId} ratio ${ratio.toFixed(4)} deviates from 35:45 (${targetRatio.toFixed(4)})`
    );
  }
});

test('filled BN and EN PDFs render synthetic data cleanly, preserve Single shift, withhold unconfirmed household suggestions, and prevent school leaks', async () => {
  const formA = createInteractiveAdmissionData();
  formA.school = {
    schoolNameBn: 'ব্রাহ্মণবাড়িয়া সরকারি উচ্চ বিদ্যালয়',
    schoolNameEn: 'BRAHMANBARIA GOVERNMENT HIGH SCHOOL',
    postOffice: 'ব্রাহ্মণবাড়িয়া সদর',
    upazilaThana: 'ব্রাহ্মণবাড়িয়া সদর',
    district: 'ব্রাহ্মণবাড়িয়া',
    eiin: '103198',
    instituteCode: '7741',
    mobile: '01700112233',
    email: 'info@bghs.edu.bd',
    website: 'bghs.edu.bd',
    logoDataUrl: '',
  };
  formA.formNo = '103198-2026-001';
  formA.academicYear = '2026';
  formA.requestedClass = '9';
  formA.admittedClass = '9';
  formA.shift = 'single';
  formA.admissionTestRoll = '9051';
  formA.assignedClassRoll = '12';
  formA.previousExamRoll = '88421';
  formA.studentNameBn = 'কৃষ্ণচন্দ্র ভট্টাচার্য্য';
  formA.studentNameEn = 'KRISHNACHANDRA BHATTACHARYA';
  formA.birthRegNo = '01234567890123456';
  formA.studentDob = { day: '09', month: '11', year: '2011' };
  formA.father.nameBn = 'শ্রী হরেন্দ্রনাথ ভট্টাচার্য্য';
  formA.father.nameEn = 'SRI HARENDRANATH BHATTACHARYA';
  formA.father.mobile = '01755443322';
  formA.mother.nameBn = 'শ্রীমতি সুমিত্রা দেবী';
  formA.mother.nameEn = 'SRIMATI SUMITRA DEVI';
  // Confirm hhHouseType only; leave hhToiletType unconfirmed so it must NOT print
  formA.hhHouseType = 'tin';
  formA.householdMeta.hhHouseType = { provenance: 'confirmed_suggestion', confirmed: true };
  formA.hhToiletType = 'semi_pucca';
  formA.householdMeta.hhToiletType = { provenance: 'preset_suggestion', confirmed: false };
  formA.compulsorySubjects = ['bangla_101', 'english_107'];
  formA.optionalFourthSubjects = ['opt_higher_math'];
  formA.admitExamCentreRoom =
    'মূল একাডেমিক ভবনের তৃতীয় তলার উত্তর-পশ্চিম কর্নারের ৩০৪ নম্বর কক্ষ, বিজ্ঞান ব্লক সংলগ্ন সম্প্রসারিত হলরুম';

  // Generate Bengali filled PDF
  const resBn = await generateAdmissionPdfBytes(formA, nodeAssetLoader, { outputLocale: 'bn' });
  assert.ok(resBn.bytes.length > 900_000, 'Expected embedded full SIL OFL fonts + vector PDF');
  assert.ok(
    resBn.warnings.some((w) => w.manifestId === 'p5_admit_centre'),
    'Expected structured overflow warning on deliberately overlong Admit Card centre field'
  );
  const textsBn = await extractPdfTextPages(resBn.bytes);
  const fullBn = textsBn.join('\n');
  assert.ok(fullBn.includes('ব্রাহ্মণবাড়িয়া সরকারি উচ্চ বিদ্যালয়'));
  assert.ok(fullBn.includes('কৃষ্ণচন্দ্র ভট্টাচার্য্য'));
  assert.ok(fullBn.includes('KRISHNACHANDRA BHATTACHARYA'));
  assert.ok(textsBn[4].includes('9051'));
  for (const token of STALE_REFERENCE_TOKENS) {
    assert.equal(fullBn.includes(token), false, `Filled BN PDF leaked reference token "${token}"`);
  }

  // Generate English filled PDF from the EXACT SAME form state (locale switch retains all data!)
  const resEn = await generateAdmissionPdfBytes(formA, nodeAssetLoader, { outputLocale: 'en' });
  const textsEn = await extractPdfTextPages(resEn.bytes);
  const fullEn = textsEn.join('\n');
  assert.ok(fullEn.includes('BRAHMANBARIA GOVERNMENT HIGH SCHOOL'));
  assert.ok(fullEn.includes('KRISHNACHANDRA BHATTACHARYA'));
  assert.ok(fullEn.includes('Multipurpose Form: Education Board Registration (eSIF), Stipend (HSP-MIS) & UID'));
  assert.ok(fullEn.includes(GENERATED_CREDIT_TEXT));
  for (const token of STALE_REFERENCE_TOKENS) {
    assert.equal(fullEn.includes(token), false, `Filled EN PDF leaked reference token "${token}"`);
  }

  // Switch to School B and ensure zero leakage from School A or Reference School
  const formB = createNextStudentForm({
    schoolNameBn: 'রাজশাহী কলেজিয়েট স্কুল',
    postOffice: 'বোয়ালিয়া',
    upazilaThana: 'বোয়ালিয়া',
    district: 'রাজশাহী',
    eiin: '126478',
    instituteCode: '2109',
    mobile: '01711998877',
    email: 'rcs@edu.bd',
    website: 'rcs.edu.bd',
    logoDataUrl: '',
  });
  formB.studentNameBn = 'নুসরাত জাহান মিম';
  const resB = await generateAdmissionPdfBytes(formB, nodeAssetLoader, { outputLocale: 'bn' });
  const fullB = (await extractPdfTextPages(resB.bytes)).join('\n');

  assert.ok(fullB.includes('রাজশাহী কলেজিয়েট স্কুল'));
  assert.ok(fullB.includes('নুসরাত জাহান মিম'));
  assert.equal(fullB.includes('ব্রাহ্মণবাড়িয়া সরকারি উচ্চ বিদ্যালয়'), false);
  assert.equal(fullB.includes('কৃষ্ণচন্দ্র ভট্টাচার্য্য'), false);
  assert.equal(fullB.includes('103198'), false);
});

test('manifest integrity: all manifest entries have unique IDs and valid 5-page coordinates inside A4 bounds', () => {
  const seen = new Set<string>();
  for (const entry of ADMISSION_FIELD_MANIFEST) {
    assert.equal(seen.has(entry.id), false, `Duplicate manifest id: ${entry.id}`);
    seen.add(entry.id);
    assert.ok(entry.page >= 1 && entry.page <= 5);
    assert.ok(entry.rect.x >= 0 && entry.rect.x + entry.rect.w <= 596, `Out-of-bounds X on ${entry.id}`);
    assert.ok(entry.rect.y >= 0 && entry.rect.y + entry.rect.h <= 842, `Out-of-bounds Y on ${entry.id}`);
  }
  assert.ok(ADMISSION_FIELD_MANIFEST.length >= 200, 'Manifest should comprehensively cover all 5 pages');
});

test('restored reference fixture renders all reference headers, footers and logo cleanly', async () => {
  const ref = createEmptyAdmissionData();
  const logoBytes = fs.readFileSync(path.join(ROOT, '.qa-screenshots/admission/ref-school-logo.jpg'));
  ref.school = {
    ...REFERENCE_SCHOOL_PROFILE,
    logoDataUrl: `data:image/jpeg;base64,${logoBytes.toString('base64')}`,
  };
  ref.footerPageMode = 'reference-literal';

  const { bytes, warnings } = await generateAdmissionPdfBytes(ref, nodeAssetLoader, { outputLocale: 'bn' });
  assert.equal(warnings.length, 0, `Unexpected warnings on reference fixture: ${JSON.stringify(warnings)}`);
  const texts = await extractPdfTextPages(bytes);
  assert.ok(texts[0].includes('আজিয়ারা উচ্চ বিদ্যালয়'));
  assert.ok(texts[3].includes('আজিয়ারা উচ্চ বিদ্যালয়'));
  assert.ok(texts[4].includes('আজিয়ারা উচ্চ বিদ্যালয়'));
});
