import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import {
  createEmptyAdmissionData,
  REFERENCE_SCHOOL_PROFILE,
} from '../../src/data/admissionFormSchema';
import { generateAdmissionPdfBytes } from '../../src/utils/admissionPdfEngine';

const ROOT = process.cwd();
const OUT = path.join(ROOT, '.qa-screenshots/admission');

const loader = async () => ({
  templatePdf: new Uint8Array(
    fs.readFileSync(path.join(ROOT, 'public/assets/forms/student-admission-template-neutral.pdf'))
  ),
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
});

async function main() {
  const logoDataUrl = `data:image/jpeg;base64,${fs
    .readFileSync(path.join(OUT, 'ref-school-logo.jpg'))
    .toString('base64')}`;

  // 1. Restored Reference Fixture
  const ref = createEmptyAdmissionData();
  ref.school = { ...REFERENCE_SCHOOL_PROFILE, logoDataUrl };
  ref.footerPageMode = 'reference-literal';
  const refPdf = await generateAdmissionPdfBytes(ref, loader);
  fs.writeFileSync(path.join(OUT, 'restored-ref.pdf'), refPdf.bytes);
  console.log('restored-ref.pdf warnings:', refPdf.warnings.length);

  // 2. Rich Filled 5-Page Fixture (no student photo to verify placeholders preserved)
  const filled = createEmptyAdmissionData();
  filled.school = {
    schoolNameBn: 'ব্রাহ্মণবাড়িয়া সরকারি উচ্চ বিদ্যালয়',
    postOffice: 'ব্রাহ্মণবাড়িয়া সদর',
    upazilaThana: 'ব্রাহ্মণবাড়িয়া সদর',
    district: 'ব্রাহ্মণবাড়িয়া',
    eiin: '103198',
    instituteCode: '7741',
    mobile: '01700112233',
    email: 'info@bghs.edu.bd',
    website: 'bghs.edu.bd',
    logoDataUrl,
  };
  filled.formNo = '408';
  filled.academicYear = '2026';
  filled.requestedClass = 'নবম';
  filled.applicationDate = { day: '14', month: '12', year: '2025' };
  filled.shift = 'morning';
  filled.version = 'bangla';
  filled.applicationSection = 'ক';
  filled.applicationRoll = '012';

  filled.studentNameBn = 'কৃষ্ণচন্দ্র ভট্টাচার্য্য';
  filled.studentNameEn = 'KRISHNACHANDRA BHATTACHARYA';
  filled.birthRegNo = '01234567890123456';
  filled.studentDob = { day: '09', month: '11', year: '2011' };
  filled.gender = 'male';
  filled.religion = 'hindu';
  filled.nationality = 'bangladeshi';
  filled.maritalStatus = 'unmarried';
  filled.bloodGroup = 'B+';
  filled.specialCategories = ['ff_ward'];
  filled.disabilityStatus = 'none';
  filled.quotaFreedomFighter = true;

  filled.father = {
    nameBn: 'শ্রী হরেন্দ্রনাথ ভট্টাচার্য্য',
    nameEn: 'HARENDRANATH BHATTACHARYA',
    nid: '1978456123',
    dob: { day: '12', month: '04', year: '1978' },
    mobile: '01755443322',
    education: 'graduate_plus',
    occupation: 'শিক্ষকতা',
    workplaceMode: 'local',
    monthlyIncome: '38000',
  };
  filled.mother = {
    nameBn: 'শ্রীমতি সুমিত্রা দেবী',
    nameEn: 'SUMITRA DEVI',
    nid: '19821234567890123',
    dob: { day: '21', month: '07', year: '1982' },
    mobile: '01844332211',
    education: 'hsc',
    occupation: 'গৃহিণী',
    workplaceMode: 'homemaker',
    monthlyIncome: '0',
  };
  filled.parentsVitalStatus = 'both_alive';
  filled.guardianSelection = 'father';

  filled.permanentAddress = {
    houseHolding: 'হোল্ডিং ৪৫/খ',
    villageRoad: 'কাউতলী পূর্বপাড়া',
    ward: '০৫',
    postOfficeCode: 'ব্রাহ্মণবাড়িয়া-৩৪০০',
    unionMunicipality: 'ব্রাহ্মণবাড়িয়া পৌরসভা',
    upazilaThana: 'ব্রাহ্মণবাড়িয়া সদর',
    district: 'ব্রাহ্মণবাড়িয়া',
    division: 'চট্টগ্রাম',
  };
  filled.presentSameAsPermanent = false;
  filled.presentAddress = {
    houseHolding: 'বাসা ১২, রোড ৩',
    villageRoad: 'হালিশহর হাউজিং',
    ward: '২৬',
    postOfficeCode: 'হালিশহর-৪২১৬',
    unionMunicipality: 'চট্টগ্রাম সিটি কর্পোরেশন',
    upazilaThana: 'হালিশহর',
    district: 'চট্টগ্রাম',
    division: 'চট্টগ্রাম',
  };

  filled.prevSchoolName = 'অন্নদা সরকারি উচ্চ বিদ্যালয়';
  filled.prevBoardType = 'board';
  filled.prevBoardName = 'কুমিল্লা';
  filled.passedClass = 'অষ্টম';
  filled.passedYear = '2025';
  filled.previousExamRoll = '88421';
  filled.prevRegNo = '2111456789';
  filled.tcCertNo = 'TC-2025-88';
  filled.hasSiblingInSchool = 'yes';
  filled.siblings[0] = {
    serial: '১',
    name: 'অনন্যা ভট্টাচার্য্য',
    className: '৭ম',
    group: 'সাধারণ',
    section: 'খ',
    roll: '০৮',
  };

  filled.specialAssistance = ['hsp', 'half_fee'];
  filled.accountOwner = 'father';
  filled.financialServiceType = 'mobile_banking';
  filled.bankOrMfsName = 'বিকাশ (bKash)';
  filled.bankBranch = 'ব্রাহ্মণবাড়িয়া সদর';
  filled.accountHolderName = 'শ্রী হরেন্দ্রনাথ ভট্টাচার্য্য';
  filled.accountNumber = '01755443322';

  filled.hhTotalMembers = '৫';
  filled.hhEarningMembers = '1';
  filled.hhStudyingSiblings = '2';
  filled.hhOtherScholarship = 'no';
  filled.hhAnnualIncomeBand = '2_3l';
  filled.hhAnnualExpense = '240000';
  filled.hhLandBand = '6_10';
  filled.hhMicrocredit = 'no';
  filled.hhHouseType = 'semi_pucca';
  filled.hhRoomCount = '৩';
  filled.hhToiletType = 'pucca';
  filled.hhWaterSource = 'tubewell';
  filled.hhElectronics = ['tv', 'fridge'];
  filled.hhGeoArea = 'plain';
  filled.hhChronicDisease = 'no';
  filled.hhSafetyNetCards = ['none'];

  filled.feeFormAmount = '50';
  filled.feeAdmissionAmount = '1200';
  filled.feeMiscAmount = '250';
  filled.feeTotalAmount = '1500';
  filled.feePaidAmount = '1500';
  filled.feePaymentMethod = 'cash';
  filled.feeReceiptNo = 'RCP-2026-408';

  // Intentionally uncheck bangla_101 & opt_biology to verify unchecking removes marks
  filled.compulsorySubjects = ['english_107', 'math_109', 'ict_154', 'science_127', 'bgs_150'];
  filled.religionSubject = 'hindu_112';
  filled.class9Group = 'science';
  filled.groupElectiveSubjects = ['sci_physics', 'sci_chem', 'sci_bio', 'sci_bgs'];
  filled.optionalFourthSubjects = ['opt_higher_math'];

  filled.attachments = ['brn_cert', 'father_nid', 'mother_nid', 'tc_cert', 'passport_photos'];
  filled.verifyBrnBilingual = 'matched';
  filled.verifyFatherNidMatch = 'matched';
  filled.verifyMotherNidMatch = 'unverified';
  filled.admissionTestRoll = '9051';
  filled.admissionTestMarks = '86';
  filled.admissionMeritPosition = '৩য়';
  filled.admissionTestRemark = 'উত্তীর্ণ';
  filled.committeeDecision = 'eligible';
  filled.assignedClassRoll = '12';
  filled.approvalAcademicYear = '2026';
  filled.admittedClass = 'নবম';
  filled.admittedGroup = 'বিজ্ঞান';
  filled.admittedSection = 'ক';

  filled.uidFirstAdmissionClass = 'ষষ্ঠ';
  filled.uidFirstAdmissionDate = { day: '05', month: '01', year: '2022' };
  filled.uidTransferIn = 'yes';
  filled.uidRepeater = 'no';
  filled.uidMeritScholarship = 'yes';
  filled.uidOtherScholarship = 'no';
  filled.uidExtraGroup = 'general';
  filled.uidPriorExams[0] = {
    examLabel: 'পিইসি/সমমান',
    roll: '44210',
    schoolName: 'ব্রাহ্মণবাড়িয়া মডেল প্রাঃ বিঃ',
    eiin: '910234',
    board: 'ডিপিই',
    gpa: '5.00',
    passYear: '2021',
  };
  filled.uidSubjectMarks[0] = { subjectName: 'বাংলা', marks: '88', gradePoint: '5.00' };
  filled.uidSubjectMarks[1] = { subjectName: 'ইংরেজি', marks: '84', gradePoint: '5.00' };
  filled.uidSubjectMarks[2] = { subjectName: 'গণিত', marks: '92', gradePoint: '5.00' };
  filled.uidCocurricular = ['scout', 'science_fair', 'debate'];
  filled.uidHobbies = ['reading', 'drawing', 'gardening'];
  filled.uidLitCultureLevel = 'district';
  filled.uidLitCultureAward = 'yes';
  filled.uidSportsCreativeLevel = 'upazila';
  filled.uidSportsCreativeAward = 'no';

  filled.admitExamDateDay = '২৮ ডিসেম্বর ২০২৫ (রবিবার)';
  filled.admitExamTime = 'সকাল ১০:০০ টা';
  filled.admitExamCentreRoom = 'একাডেমিক ভবন, কক্ষ-২০৪';
  filled.confirmStudentId = 'BGHS-2026-0912';
  filled.confirmEsifNo = 'ESIF-26-4410';

  const filledPdf = await generateAdmissionPdfBytes(filled, loader);
  fs.writeFileSync(path.join(OUT, 'filled-sample.pdf'), filledPdf.bytes);
  console.log('filled-sample.pdf warnings:', filledPdf.warnings);

  // Render both at 300 DPI via Ghostscript
  execSync(
    `gs -dNOPAUSE -dBATCH -sDEVICE=png16m -r300 -sOutputFile=${OUT}/restored-ref-page-%d.png ${OUT}/restored-ref.pdf`,
    { stdio: 'pipe' }
  );
  execSync(
    `gs -dNOPAUSE -dBATCH -sDEVICE=png16m -r300 -sOutputFile=${OUT}/filled-sample-page-%d.png ${OUT}/filled-sample.pdf`,
    { stdio: 'pipe' }
  );
  console.log('Rendered 300-DPI PNGs for restored-ref and filled-sample!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
