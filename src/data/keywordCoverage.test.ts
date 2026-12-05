import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { searchPublishedTools } from './toolRegistry';

const NON_TOOL_ACTIONS = new Set(['ভিন্ন পণ্য', 'অনির্দিষ্ট', 'বিনোদন', 'তথ্যপাতা']);

const TARGET_BY_GROUP: Record<string, string[]> = {
  'সাধারণ হিসাব': ['basic-calculator'],
  'সায়েন্টিফিক হিসাব': ['basic-calculator'],
  'বাইনারি যোগ': ['basic-calculator'],
  'বয়স ও চাকরির কাট-অফ': ['age-calculator'],
  'বয়স থেকে জন্মতারিখ': ['age-calculator'],
  'বয়স টুলের ইনস্টল নির্দেশনা': ['age-calculator'],
  'দুজনের বয়সের পার্থক্য': ['age-calculator', 'date-difference-calculator'],
  'জমি পরিমাপ, ক্ষেত্রফল ও একক': ['bd-land-calculator'],
  'খতিয়ানের অংশ ও জমির হিস্যা': ['bd-land-calculator'],
  'শতকরা ও হাতে হিসাবের উদাহরণ': ['percentage-calculator'],
  'SSC/HSC GPA ও বিশ্ববিদ্যালয় CGPA': ['gpa-cgpa-calculator'],
  'NU অনার্স, ডিগ্রি ও মাস্টার্স ফল': ['gpa-cgpa-calculator'],
  'সরকারি বেতন ও পে ফিক্সেশন': ['bd-salary-calculator', 'mpo-salary-calculator'],
  'বকেয়া বেতন': ['bd-salary-calculator'],
  'লোন ও EMI': ['loan-emi-calculator'],
  'ব্যাংকভিত্তিক ঋণের শর্ত': ['loan-emi-calculator'],
  'দুই তারিখের ব্যবধান': ['date-difference-calculator'],
  'ঘণ্টা ও মিনিটের ব্যবধান': ['date-difference-calculator'],
  'বিদ্যুৎ বিল': ['electricity-bill-calculator'],
  'ভ্যাট, ডিসকাউন্ট ও ট্যাক্স': ['discount-vat-calculator'],
  'সাধারণ একক রূপান্তর': ['measurement-converter'],
  'গড় ও পরিসংখ্যান': ['average-statistics-calculator'],
  'কাঠের আয়তন': ['timber-calculator'],
  'সোনা ও রুপার ওজন, দর ও গহনার বিল': ['gold-calculator'],
  'ইটের পরিমাণ': ['brick-calculator'],
  'টাইলসের পরিমাণ': ['tiles-calculator'],
  'মাটি ও বালুর আয়তন': ['soil-sand-calculator'],
  'রডের ওজন ও পরিমাণ': ['rod-weight-calculator'],
  'বাড়ি নির্মাণ ব্যয়': ['house-cost-calculator'],
  'মোবাইল ব্যাংকিং ক্যাশ আউট': ['cash-out-charge-calculator'],
  'চক্রবৃদ্ধি মুনাফা': ['compound-interest-calculator'],
  'ব্যক্তিগত বাজেট': ['budget-calculator'],
  'দৈনিক লাভ': ['daily-profit-calculator'],
  'জমি ও ফ্ল্যাটের দলিল রেজিস্ট্রি খরচ': ['deed-registration-fee-calculator'],
  'ভূমি উন্নয়ন কর ও খাজনা': ['land-tax-calculator'],
  'BRTA সেবা ও যানবাহন ফি': ['brta-vehicle-fee-calculator', 'brta-rjsc-fee-calculator'],
  'সরকারি পেনশন ও আনুতোষিক': ['pension-gratuity-calculator'],
  'অর্জিত ছুটি, অবসর ও PRL': ['prl-retirement-calculator'],
  'জিপিএফ হিসাব': ['gpf-calculator'],
  'সঞ্চয়পত্রের মুনাফা': ['sanchaypatra-calculator'],
  'ডিপিএস': ['dps-calculator'],
  'বাংলাদেশের ব্যক্তিগত আয়কর': ['income-tax-calculator'],
  'ডাক মাশুল': ['postal-rate-calculator'],
  'বীমা প্রিমিয়াম': ['insurance-premium-calculator'],
  'iBAS দূরত্ব': ['ibas-tada-calculator'],
  'উত্তরাধিকার ও ফারায়েজ': ['inheritance-calculator'],
  'হিন্দু উত্তরাধিকার': ['inheritance-calculator'],
  'যাকাত': ['zakat-calculator'],
  'গর্ভকাল ও সম্ভাব্য প্রসবের তারিখ': ['pregnancy-calculator'],
  'পিরিয়ড ও সম্ভাব্য ডিম্বস্ফোটন': ['period-ovulation-calculator'],
  'BMI ও ওজনের পরিসর': ['bmi-calculator'],
  'দৈনিক ক্যালরি চাহিদা': ['calorie-calculator'],
  eGFR: ['egfr-calculator'],
  'রুফটপ সোলার': ['solar-calculator'],
  'গরুর আনুমানিক ওজন': ['cattle-weight-calculator'],
  'বিয়ারিং সাইজ ফাইন্ডার': ['bearing-size-finder'],
  'ক্রিকেট নেট রান রেট': ['cricket-nrr-calculator'],
  'জন্মতারিখ থেকে রাশি': ['zodiac-calculator'],
  'ক্যালকুলেটর ইনস্টল বা অফলাইন ব্যবহার': ['calculator-buying-exam-guide', 'basic-calculator'],
  'বাংলাদেশে ক্যালকুলেটরের দাম ও মডেল': ['calculator-buying-exam-guide'],
  'ইতিহাস, বাংলা অর্থ, বানান ও প্রকারভেদ': ['calculator-buying-exam-guide'],
  'ক্যালকুলেটরের লেবেলযুক্ত ছবি ও ডিজাইন': ['calculator-buying-exam-guide', 'basic-calculator'],
  'মডেল অনুযায়ী বন্ধ করার নিয়ম': ['calculator-buying-exam-guide'],
  'পরীক্ষায় অনুমোদিত ক্যালকুলেটর': ['calculator-buying-exam-guide'],
  'হাতে বর্গমূল': ['calculator-buying-exam-guide', 'basic-calculator'],
};

test('362-row Keyword Map Coverage: all 344 actionable queries resolve to their intended calculator tool in top 3 and 18 non-tool intents are accounted for', () => {
  const csvPath = path.resolve(
    process.cwd(),
    'public/assets/aistudio/VibeDesk-Calculator-Keyword-Map_a9440f64.csv'
  );
  const raw = fs.readFileSync(csvPath, 'utf8').trim();
  const lines = raw.split(/\r?\n/);

  assert.equal(lines.length - 1, 362, 'Expected exactly 362 keyword rows in CSV');

  let actionableCount = 0;
  let nonToolCount = 0;
  const failures: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i]
      .split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/)
      .map((s) => s.replace(/^"|"$/g, ''));
    const [idx, kw, , , action, grp] = cols;

    if (NON_TOOL_ACTIONS.has(action)) {
      nonToolCount++;
      continue;
    }

    actionableCount++;
    const expectedIds = TARGET_BY_GROUP[grp];
    assert.ok(expectedIds, `Unmapped keyword group: "${grp}" (row #${idx})`);

    const top3 = searchPublishedTools(kw)
      .slice(0, 3)
      .map((t) => t.id);

    if (!expectedIds.some((id) => top3.includes(id))) {
      failures.push(`Row #${idx} "${kw}" [${grp}] expected=${expectedIds.join('|')} got=${top3.join(',')}`);
    }
  }

  assert.equal(actionableCount, 344);
  assert.equal(nonToolCount, 18);
  assert.equal(actionableCount + nonToolCount, 362);
  assert.deepEqual(failures, [], `Keyword top-3 mismatches:\n${failures.join('\n')}`);
});
