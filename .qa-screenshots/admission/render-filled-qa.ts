import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createInteractiveAdmissionData } from '../../src/data/admissionFormSchema';
import {
  generateAdmissionPdfBytes,
  type AdmissionAssetBundle,
  type AdmissionOutputLocale,
} from '../../src/utils/admissionPdfEngine';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, '.qa-screenshots/admission');

// Create a clean synthetic 350x450 (exact 35:45 passport portrait) PNG data URL with a teal border and silhouette circle
function createSyntheticPortraitPngDataUrl(width = 350, height = 450): string {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  const cx = width / 2;
  const headY = height * 0.36;
  const headR = width * 0.22;
  const bodyY = height * 0.88;
  const bodyRx = width * 0.36;
  const bodyRy = height * 0.3;

  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0; // filter none
    for (let x = 0; x < width; x++) {
      const idx = rowStart + 1 + x * 4;
      const border = x < 8 || x >= width - 8 || y < 8 || y >= height - 8;
      const inHead = (x - cx) ** 2 + (y - headY) ** 2 <= headR ** 2;
      const inBody = ((x - cx) / bodyRx) ** 2 + ((y - bodyY) / bodyRy) ** 2 <= 1;
      if (border) {
        raw[idx] = 7;
        raw[idx + 1] = 95;
        raw[idx + 2] = 83;
        raw[idx + 3] = 255;
      } else if (inHead || inBody) {
        raw[idx] = 30;
        raw[idx + 1] = 58;
        raw[idx + 2] = 95;
        raw[idx + 3] = 255;
      } else {
        raw[idx] = 226;
        raw[idx + 1] = 238;
        raw[idx + 2] = 248;
        raw[idx + 3] = 255;
      }
    }
  }

  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crcTable[n] = c >>> 0;
  }
  const crc32 = (buf: Buffer) => {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const t = Buffer.from(type, 'ascii');
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
    return Buffer.concat([len, t, data, crc]);
  };

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  return `data:image/png;base64,${png.toString('base64')}`;
}

async function nodeAssetLoader(locale: AdmissionOutputLocale = 'bn'): Promise<AdmissionAssetBundle> {
  const tpl =
    locale === 'en'
      ? 'public/assets/forms/student-admission-template-en.pdf'
      : 'public/assets/forms/student-admission-template-neutral.pdf';
  return {
    templatePdf: new Uint8Array(fs.readFileSync(path.join(ROOT, tpl))),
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

async function main() {
  const form = createInteractiveAdmissionData();
  form.school = {
    schoolNameBn: 'কুমিল্লা মডেল সরকারি উচ্চ বিদ্যালয়',
    schoolNameEn: 'CUMILLA MODEL GOVERNMENT HIGH SCHOOL',
    postOffice: 'কুমিল্লা সদর-৩৫০০',
    upazilaThana: 'কুমিল্লা আদর্শ সদর',
    district: 'কুমিল্লা',
    division: 'চট্টগ্রাম',
    eiin: '105812',
    instituteCode: '4210',
    mobile: '01711002233',
    email: 'office@cmghs.edu.bd',
    website: 'cmghs.edu.bd',
    logoDataUrl: '',
  };
  form.formNo = '105812-2026-001';
  form.academicYear = '2026';
  form.gradeId = '9';
  form.requestedClass = '9';
  form.class9Group = 'science';
  form.shift = 'single';
  form.version = 'bangla';
  form.applicationSection = 'ক';
  form.studentPhotoDataUrl = createSyntheticPortraitPngDataUrl(350, 450);

  form.studentNameBn = 'সুমাইয়া আক্তার মীম';
  form.studentNameEn = 'SUMAIYA AKTER MIM';
  form.birthRegNo = '01234567890123456';
  form.studentDob = { day: '14', month: '03', year: '2012' };
  form.gender = 'female';
  form.religion = 'islam';
  form.bloodGroup = 'B+';

  form.father.nameBn = 'মোঃ রফিকুল ইসলাম';
  form.father.nameEn = 'MD. RAFIQUL ISLAM';
  form.father.nid = '19821912345678901';
  form.father.dob = { day: '05', month: '06', year: '1982' };
  form.father.mobile = '01712345678';
  form.father.occupation = 'শিক্ষক';
  form.father.education = 'স্নাতক';

  form.mother.nameBn = 'সালমা খাতুন';
  form.mother.nameEn = 'SALMA KHATUN';
  form.mother.nid = '19881912345678902';
  form.mother.dob = { day: '12', month: '09', year: '1988' };
  form.mother.mobile = '01812345678';
  form.mother.occupation = 'গৃহিণী';
  form.mother.workplaceMode = 'homemaker';

  form.permanentAddress = {
    division: 'চট্টগ্রাম',
    district: 'কুমিল্লা',
    upazilaThana: 'নাঙ্গলকোট',
    unionMunicipality: 'বাঙ্গড্ডা',
    postOfficeCode: 'নাঙ্গলকোট-৩৫৮০',
    ward: '০৪',
    villageRoad: 'পূর্ব পাড়া',
    houseHolding: 'বাড়ি ১২',
  };
  form.presentSameAsPermanent = true;
  form.presentAddress = { ...form.permanentAddress };

  // Stipend & Banking
  form.specialAssistance = ['hsp'];
  form.accountOwner = 'father';
  form.financialServiceType = 'online_bank';
  form.accountHolderName = 'MD. RAFIQUL ISLAM';
  form.bankOrMfsName = 'Sonali Bank PLC';
  form.bankBranch = 'Cumilla Corporate Branch';
  form.accountNumber = '0012345678901';

  // Household: confirm hhHouseType ('tin') and hhWaterSource ('tubewell'), LEAVE hhToiletType unconfirmed so it MUST NOT print!
  form.hhTotalMembers = '5';
  form.hhEarningMembers = '1';
  form.hhHouseType = 'tin';
  form.householdMeta.hhHouseType = { provenance: 'confirmed_suggestion', confirmed: true };
  form.hhWaterSource = 'tubewell';
  form.householdMeta.hhWaterSource = { provenance: 'confirmed_suggestion', confirmed: true };
  form.hhToiletType = 'semi_pucca';
  form.householdMeta.hhToiletType = { provenance: 'preset_suggestion', confirmed: false };
  form.hhGeoArea = 'plain';
  form.householdMeta.hhGeoArea = { provenance: 'preset_suggestion', confirmed: false };

  // Page 3 Subjects (Class 9 Science + Higher Math 4th)
  form.compulsorySubjects = ['bangla_101', 'english_107', 'math_109', 'ict_154'];
  form.religionSubject = 'islam_111';
  form.groupElectiveSubjects = ['sci_physics', 'sci_chem', 'sci_bio', 'sci_bgs'];
  form.continuousSubjects = ['pe_147', 'work_155'];
  form.optionalFourthSubjects = ['opt_higher_math'];
  form.admittedClass = '9';
  form.admissionTestRoll = '9042';
  form.assignedClassRoll = '05';
  form.admitExamDateDay = '28/12/2025';
  form.admitExamTime = '10:00 AM';
  form.admitExamCentreRoom = 'Room 204, Main Building';

  // Page 4 Prior exam & subject marks
  form.uidPriorExams[0] = {
    examClass: 'অষ্টম শ্রেণি বার্ষিক',
    year: '2025',
    boardOrSchool: 'কুমিল্লা',
    roll: '4021',
    regNo: '2210456789',
    resultGpa: '5.00',
  };
  form.uidSubjectMarks[0] = { subjectName: 'বাংলা', fullMarks: '100', obtainedMarks: '88', letterGrade: 'A+' };
  form.uidSubjectMarks[1] = { subjectName: 'ইংরেজি', fullMarks: '100', obtainedMarks: '84', letterGrade: 'A+' };
  form.uidSubjectMarks[2] = { subjectName: 'গণিত', fullMarks: '100', obtainedMarks: '92', letterGrade: 'A+' };

  const resBn = await generateAdmissionPdfBytes(form, nodeAssetLoader, { outputLocale: 'bn' });
  const resEn = await generateAdmissionPdfBytes(form, nodeAssetLoader, { outputLocale: 'en' });

  fs.writeFileSync(path.join(OUT_DIR, 'filled-bn.pdf'), resBn.bytes);
  fs.writeFileSync(path.join(OUT_DIR, 'filled-en.pdf'), resEn.bytes);

  console.log('Generated filled-bn.pdf:', resBn.bytes.length, 'bytes, warnings:', resBn.warnings.length);
  console.log('Generated filled-en.pdf:', resEn.bytes.length, 'bytes, warnings:', resEn.warnings.length);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
