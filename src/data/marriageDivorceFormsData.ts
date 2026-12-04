/**
 * Authentic Official Bangladesh Marriage & Divorce Forms Data
 * Built directly from statutory Bangladesh legal forms:
 * 1. Bangladesh Form No. 1601 (Form 'ঘ') — Nikahnama (25 Clauses)
 * 2. Bangladesh Form No. 1605-B — Talak-e-Tafweez Register Book 4/D (11 Columns)
 * 3. Muslim Family Laws Ordinance 1961, Section 7(1) — Husband Divorce Notice
 * 4. Muslim Family Laws Ordinance 1961, Section 7(1) & Clause 18 — Wife Divorce Notice (Talak-e-Tafweez)
 * 5. Bangladesh Gazette (Extra, 7 April 2025) Form 'ঘ ১' / Form 'D 1' — Certificate of Marriage
 * 6. Bangladesh Gazette (Extra, 7 April 2025) Form 'ছ ১' / Form 'G 1' — Certificate of Divorce
 * 7. Bangladesh Kazi Office English Divorce Certificate (Embassy / Immigration Format)
 */

import type { CatalogFormSeed, SmartFormField } from './bangladeshFormsCatalog';

export type MarriageDivorceTemplateId =
  | 'nikahnama-1601'
  | 'talak-tafweez-1605b'
  | 'husband-divorce-notice-7-1'
  | 'wife-divorce-notice-7-1'
  | 'marriage-certificate-d1'
  | 'divorce-certificate-g1'
  | 'divorce-certificate-en';

export const MARRIAGE_DIVORCE_TEMPLATE_IDS = new Set<string>([
  'nikahnama-1601',
  'talak-tafweez-1605b',
  'husband-divorce-notice-7-1',
  'wife-divorce-notice-7-1',
  'marriage-certificate-d1',
  'divorce-certificate-g1',
  'divorce-certificate-en',
]);

export function isMarriageDivorceTemplate(
  id?: string
): id is MarriageDivorceTemplateId {
  return Boolean(id && MARRIAGE_DIVORCE_TEMPLATE_IDS.has(id));
}

const NIKAHNAMA_FIELDS: SmartFormField[] = [
  {
    key: 'copyFor',
    labelBn: 'প্রতিলিপির ধরন',
    type: 'select',
    options: ['কনের জন্য', 'বরের জন্য', 'কনের জন্য/বরের জন্য'],
    half: true,
    groupBn: 'শিরোনাম ও বিবাহের স্থান',
  },
  {
    key: 'clause1_place',
    labelBn: '১। ওয়ার্ড, শহর/ইউনিয়ন, তহসিল, থানা ও জেলার নাম যেখানে বিবাহ কার্য নিষ্পন্ন হইয়াছে',
    type: 'textarea',
    placeholder: 'যেমন: ওয়ার্ড নং-০৫, ধানমন্ডি, থানা: ধানমন্ডি, জেলা: ঢাকা',
    groupBn: 'শিরোনাম ও বিবাহের স্থান',
  },
  {
    key: 'clause2_groomDetails',
    labelBn: '২। নিজ নিজ বাসস্থানসহ বর ও তাহার পিতা এবং মাতার নাম',
    type: 'textarea',
    placeholder: 'বরের নাম, পিতার নাম, মাতার নাম এবং পূর্ণ স্থায়ী ও বর্তমান ঠিকানা',
    groupBn: 'বর ও কন্যার পরিচিতি (দফা ২–৬)',
  },
  {
    key: 'clause3_groomAge',
    labelBn: '৩। বরের বয়স',
    placeholder: 'যেমন: ২৮ বছর (জন্ম তারিখ: ১৫/০৩/১৯৯৮)',
    half: true,
    groupBn: 'বর ও কন্যার পরিচিতি (দফা ২–৬)',
  },
  {
    key: 'clause5_brideStatus',
    labelBn: '৫। কন্যা কুমারী, বিধবা অথবা তালাকপ্রাপ্ত নারী কি না?',
    type: 'select',
    options: ['কুমারী', 'বিধবা', 'তালাকপ্রাপ্তা'],
    half: true,
    groupBn: 'বর ও কন্যার পরিচিতি (দফা ২–৬)',
  },
  {
    key: 'clause4_brideDetails',
    labelBn: '৪। নিজ নিজ বাসস্থানসহ কন্যা ও তাহার পিতা এবং মাতার নাম',
    type: 'textarea',
    placeholder: 'কন্যার নাম, পিতার নাম, মাতার নাম এবং পূর্ণ স্থায়ী ও বর্তমান ঠিকানা',
    groupBn: 'বর ও কন্যার পরিচিতি (দফা ২–৬)',
  },
  {
    key: 'clause6_brideAge',
    labelBn: '৬। কন্যার বয়স',
    placeholder: 'যেমন: ২৩ বছর (জন্ম তারিখ: ১০/০৮/২০০৩)',
    half: true,
    groupBn: 'বর ও কন্যার পরিচিতি (দফা ২–৬)',
  },
  {
    key: 'clause12_settlementDate',
    labelBn: '১২। যে তারিখে বিবাহের কথাবার্তা ঠিক হইয়াছিল সেই তারিখ',
    placeholder: 'যেমন: ১০/০১/২০২৬ খ্রি.',
    mono: true,
    half: true,
    groupBn: 'বর ও কন্যার পরিচিতি (দফা ২–৬)',
  },
  {
    key: 'clause7_brideVakil',
    labelBn: '৭। কন্যা কর্তৃক উকিল নিযুক্ত হইলে ঐ উকিলের নাম এবং তাহার পিতা ও মাতার নামসহ বাসস্থানের ঠিকানা',
    type: 'textarea',
    groupBn: 'উকিল ও সাক্ষীগণের বিবরণ (দফা ৭–১১)',
  },
  {
    key: 'clause8_brideVakilWitness1',
    labelBn: '৮(১)। পিতার নাম, বাসস্থান ও কন্যার সহিত সম্পর্কের বর্ণনাসহ কন্যার উকিল নিয়োগে ১ম সাক্ষী',
    type: 'textarea',
    groupBn: 'উকিল ও সাক্ষীগণের বিবরণ (দফা ৭–১১)',
  },
  {
    key: 'clause8_brideVakilWitness2',
    labelBn: '৮(২)। পিতার নাম, বাসস্থান ও কন্যার সহিত সম্পর্কের বর্ণনাসহ কন্যার উকিল নিয়োগে ২য় সাক্ষী',
    type: 'textarea',
    groupBn: 'উকিল ও সাক্ষীগণের বিবরণ (দফা ৭–১১)',
  },
  {
    key: 'clause9_groomVakil',
    labelBn: '৯। বর কর্তৃক উকিল নিযুক্ত হইলে ঐ উকিলের নাম এবং তাহার পিতা ও মাতার নামসহ বাসস্থানের ঠিকানা',
    type: 'textarea',
    placeholder: 'উকিল নিযুক্ত না হইলে "প্রযোজ্য নহে" লিখুন',
    groupBn: 'উকিল ও সাক্ষীগণের বিবরণ (দফা ৭–১১)',
  },
  {
    key: 'clause10_groomVakilWitness1',
    labelBn: '১০(১)। পিতা ও মাতার নাম ও বাসস্থানসহ বরের উকিল নিয়োগের ১ম সাক্ষী',
    half: true,
    groupBn: 'উকিল ও সাক্ষীগণের বিবরণ (দফা ৭–১১)',
  },
  {
    key: 'clause10_groomVakilWitness2',
    labelBn: '১০(২)। পিতা ও মাতার নাম ও বাসস্থানসহ বরের উকিল নিয়োগের ২য় সাক্ষী',
    half: true,
    groupBn: 'উকিল ও সাক্ষীগণের বিবরণ (দফা ৭–১১)',
  },
  {
    key: 'clause11_marriageWitness1',
    labelBn: '১১(১)। বিবাহের ১ম সাক্ষীর নাম, পিতা ও মাতার নাম এবং বাসস্থানের ঠিকানা',
    type: 'textarea',
    groupBn: 'উকিল ও সাক্ষীগণের বিবরণ (দফা ৭–১১)',
  },
  {
    key: 'clause11_marriageWitness2',
    labelBn: '১১(২)। বিবাহের ২য় সাক্ষীর নাম, পিতা ও মাতার নাম এবং বাসস্থানের ঠিকানা',
    type: 'textarea',
    groupBn: 'উকিল ও সাক্ষীগণের বিবরণ (দফা ৭–১১)',
  },
  {
    key: 'clause13_denmohor',
    labelBn: '১৩। দেন মোহরের পরিমাণ',
    placeholder: 'যেমন: ৫,০০,০০০/- (পাঁচ লক্ষ) টাকা মাত্র',
    half: true,
    groupBn: 'দেনমোহর ও পরিশোধ (দফা ১৩–১৬)',
  },
  {
    key: 'clause14_promptDeferred',
    labelBn: '১৪। দেন মোহরের কি পরিমাণ মুয়াজ্জল (তাৎক্ষণিক) এবং কি পরিমাণ মু’অজ্জল (বিলম্বিত)',
    placeholder: 'যেমন: মুয়াজ্জল ২,৫০,০০০/- ও মু’অজ্জল ২,৫০,০০০/- টাকা',
    half: true,
    groupBn: 'দেনমোহর ও পরিশোধ (দফা ১৩–১৬)',
  },
  {
    key: 'clause15_paidAtMarriage',
    labelBn: '১৫। বিবাহের সময় দেন মোহরের কোন অংশ পরিশোধ করা হইয়াছে কিনা? যদি হইয়া থাকে তবে উহার পরিমাণ কত?',
    placeholder: 'যেমন: হ্যাঁ, বিবাহের আসরে স্বর্ণালংকার বাবদ ১,০০,০০০/- টাকা উসুল',
    groupBn: 'দেনমোহর ও পরিশোধ (দফা ১৩–১৬)',
  },
  {
    key: 'clause16_propertyInLieu',
    labelBn: '১৬। বিশেষ বিবরণ ও পক্ষগণের মধ্যে চুক্তিসূত্রে নির্ণীত মূল্যসহ কোন সম্পত্তি সম্পূর্ণ দেন মোহর বা উহার অংশ বিশেষের পরিবর্তে প্রদত্ত হইয়াছে কি না?',
    placeholder: 'না হইলে "না" বা "প্রযোজ্য নহে" লিখুন',
    groupBn: 'দেনমোহর ও পরিশোধ (দফা ১৩–১৬)',
  },
  {
    key: 'clause17_specialConditions',
    labelBn: '১৭। বিশেষ শর্তাদি থাকিলে তাহা',
    type: 'textarea',
    placeholder: 'যেমন: স্ত্রীকে প্রতি মাসে ভরণপোষণ ও পড়াশোনা/চাকরির স্বাধীনতা প্রদান ইত্যাদি',
    groupBn: 'শর্তাবলি, তালাকে তাফউইজ ও বহুবিবাহ (দফা ১৭–২২)',
  },
  {
    key: 'clause18_delegatedDivorce',
    labelBn: '১৮। স্বামী স্ত্রীকে তালাক প্রদানের ক্ষমতা অর্পণ করিয়াছে কি না? করিয়া থাকিলে কি কি শর্তে?',
    type: 'textarea',
    placeholder: 'যেমন: হ্যাঁ, স্বামী যদি খোরপোশ না দেন বা বনিবনা না হয় তবে স্ত্রী নিজ নফসের উপর তালাকে তাফউইজ গ্রহণ করিতে পারিবেন।',
    groupBn: 'শর্তাবলি, তালাকে তাফউইজ ও বহুবিবাহ (দফা ১৭–২২)',
  },
  {
    key: 'clause19_husbandRightCurtailed',
    labelBn: '১৯। স্বামীর তালাক প্রদানের অধিকার কোন প্রকারে খর্ব হইয়াছে কি না?',
    placeholder: 'যেমন: না',
    half: true,
    groupBn: 'শর্তাবলি, তালাকে তাফউইজ ও বহুবিবাহ (দফা ১৭–২২)',
  },
  {
    key: 'clause20_dowerDeed',
    labelBn: '২০। বিবাহের সময় দেন মোহর, খোরপোষ ইত্যাদি সম্পর্কে কোন দলিল করা হইয়াছে কি না? সংক্ষিপ্ত বিবরণ',
    placeholder: 'যেমন: না',
    half: true,
    groupBn: 'শর্তাবলি, তালাকে তাফউইজ ও বহুবিবাহ (দফা ১৭–২২)',
  },
  {
    key: 'clause21_existingWife',
    labelBn: '২১। বরের কোন স্ত্রী বর্তমানে আছে কি না এবং থাকিলে সালিশি কাউন্সিলের অনুমতি লইয়াছে কি না?',
    placeholder: 'যেমন: বরের বর্তমানে কোন স্ত্রী নাই (প্রথম বিবাহ)',
    groupBn: 'শর্তাবলি, তালাকে তাফউইজ ও বহুবিবাহ (দফা ১৭–২২)',
  },
  {
    key: 'clause22_councilPermission',
    labelBn: '২২। অন্য বিবাহে আবদ্ধ হইবার জন্য সালিশি কাউন্সিলের অনুমতিপত্রের নম্বর ও তারিখ',
    placeholder: 'প্রযোজ্য নহে',
    groupBn: 'শর্তাবলি, তালাকে তাফউইজ ও বহুবিবাহ (দফা ১৭–২২)',
  },
  {
    key: 'clause23_officiant',
    labelBn: '২৩। যে ব্যক্তির দ্বারা বিবাহ পড়ান হইয়াছে তাহার নাম ও তাহার পিতা এবং মাতার নাম',
    type: 'textarea',
    groupBn: 'বিবাহ পড়ানো, রেজিস্ট্রি ও ফিস (দফা ২৩–২৫)',
  },
  {
    key: 'clause24_regDate',
    labelBn: '২৪। বিবাহ রেজিস্ট্রি করার তারিখ',
    placeholder: 'যেমন: ১৪/০২/২০২৬ খ্রি.',
    mono: true,
    half: true,
    groupBn: 'বিবাহ পড়ানো, রেজিস্ট্রি ও ফিস (দফা ২৩–২৫)',
  },
  {
    key: 'clause25_feeAmount',
    labelBn: '২৫। পরিশোধিত রেজিস্ট্রি ফিস (অংকে টাকা)',
    placeholder: 'যেমন: ৬,২৫০',
    mono: true,
    half: true,
    groupBn: 'বিবাহ পড়ানো, রেজিস্ট্রি ও ফিস (দফা ২৩–২৫)',
  },
  {
    key: 'clause25_feeWords',
    labelBn: '২৫। পরিশোধিত রেজিস্ট্রি ফিস (কথায়)',
    placeholder: 'যেমন: ছয় হাজার দুইশত পঞ্চাশ টাকা মাত্র',
    groupBn: 'বিবাহ পড়ানো, রেজিস্ট্রি ও ফিস (দফা ২৩–২৫)',
  },
];

const TALAK_1605B_FIELDS: SmartFormField[] = [
  {
    key: 'col1_serialNo',
    labelBn: '১। ক্রমিক নম্বর',
    placeholder: 'যেমন: ১২/২০২৬',
    mono: true,
    half: true,
    groupBn: 'রেজিস্টার পরিচিতি ও পক্ষদ্বয় (কলাম ১–৩)',
  },
  {
    key: 'col6_tafweezDate',
    labelBn: '৬। তালাকে-তফউইজের তারিখ (ইংরেজি ও বাংলা সন অনুযায়ী)',
    placeholder: 'যেমন: ২০/০৩/২০২৬ খ্রি. (৬ চৈত্র ১৪৩২ বঙ্গাব্দ)',
    half: true,
    groupBn: 'রেজিস্টার পরিচিতি ও পক্ষদ্বয় (কলাম ১–৩)',
  },
  {
    key: 'col2_husbandDetails',
    labelBn: '২। স্বামী ও তাঁহার বাপের নাম এবং তাঁহাদের সাকিন',
    type: 'textarea',
    placeholder: 'স্বামীর নাম, পিতার নাম, গ্রাম/মহল্লা, ডাকঘর, থানা ও জেলা',
    groupBn: 'রেজিস্টার পরিচিতি ও পক্ষদ্বয় (কলাম ১–৩)',
  },
  {
    key: 'col3_wifeDetails',
    labelBn: '৩। স্ত্রী ও তাঁহার বাপের নাম এবং তাঁহাদের সাকিন',
    type: 'textarea',
    placeholder: 'স্ত্রীর নাম, পিতার নাম, গ্রাম/মহল্লা, ডাকঘর, থানা ও জেলা',
    groupBn: 'রেজিস্টার পরিচিতি ও পক্ষদ্বয় (কলাম ১–৩)',
  },
  {
    key: 'col4_identifierDetails',
    labelBn: '৪। মুসলমান রেজিস্ট্রারের সম্মুখে যে ব্যক্তি স্ত্রীকে সনাক্ত করে তাহার ও তাহার বাপের নাম, সাকিন এবং স্ত্রীর সহিত আত্মীয়তার বিবরণ',
    type: 'textarea',
    placeholder: 'সনাক্তকারীর নাম, পিতার নাম, ঠিকানা ও সম্পর্ক (যেমন: আপন বড় ভাই / পিতা)',
    groupBn: 'সনাক্তকারী ও ক্ষমতা প্রমাণের দলিল (কলাম ৪–৫)',
  },
  {
    key: 'col5_proofDocuments',
    labelBn: '৫। স্বামীকে তালাক দিবার ক্ষমতা স্ত্রীকে অর্পণ করা হইয়াছে ইহা প্রমাণের জন্য যে সকল দলিল উপস্থিত করা হয় তাহাদের বিবরণ',
    type: 'textarea',
    placeholder: 'যেমন: বিবাহ নিবন্ধন বই নং-৪, পৃষ্ঠা নং-৩২, তারিখ ১২/০৫/২০২০-এর সত্যায়িত নিকাহনামার ১৮ নং কলাম',
    groupBn: 'সনাক্তকারী ও ক্ষমতা প্রমাণের দলিল (কলাম ৪–৫)',
  },
  {
    key: 'col7_dower',
    labelBn: '৭। মহরাণা (দেনমোহরের পরিমাণ ও বিবরণ)',
    placeholder: 'যেমন: ৩,০০,০০০/- (তিন লক্ষ) টাকা মাত্র',
    half: true,
    groupBn: 'মহরাণা, স্থান, সাক্ষী ও রেজিস্ট্রি (কলাম ৭–১১)',
  },
  {
    key: 'col11_regDate',
    labelBn: '১১। রেজিস্টারী করিবার তারিখ (ইংরেজি পঞ্জির হিসাব মত)',
    placeholder: 'যেমন: ২২/০৬/২০২৬ খ্রি.',
    mono: true,
    half: true,
    groupBn: 'মহরাণা, স্থান, সাক্ষী ও রেজিস্ট্রি (কলাম ৭–১১)',
  },
  {
    key: 'col8_placeOfTafweez',
    labelBn: '৮। যে গ্রাম ও শহরে, থানার এলাকায় ও জেলায় তালাকে-তফউইজ হয় তাহার নাম',
    type: 'textarea',
    groupBn: 'মহরাণা, স্থান, সাক্ষী ও রেজিস্ট্রি (কলাম ৭–১১)',
  },
  {
    key: 'col9_houseOwner',
    labelBn: '৯। যে ব্যক্তির ঘরে তালাকে-তফউইজ হয় তাহার নাম ও তাহার বাপের নাম',
    placeholder: 'যেমন: কাজী অফিস / পিতার বাসভবন (নাম ও পিতার নাম)',
    groupBn: 'মহরাণা, স্থান, সাক্ষী ও রেজিস্ট্রি (কলাম ৭–১১)',
  },
  {
    key: 'col10_witnesses',
    labelBn: '১০। তালাকে-তফউইজের সাক্ষী থাকিলে তাহাদের নাম ও তাহাদের বাপের নাম এবং তাঁহাদের সাকিন',
    type: 'textarea',
    placeholder: '১। সাক্ষীর নাম, পিতা ও ঠিকানা\n২। সাক্ষীর নাম, পিতা ও ঠিকানা',
    groupBn: 'মহরাণা, স্থান, সাক্ষী ও রেজিস্ট্রি (কলাম ৭–১১)',
  },
];

const HUSBAND_DIVORCE_NOTICE_FIELDS: SmartFormField[] = [
  {
    key: 'recipientAddress',
    labelBn: 'বরাবর (চেয়ারম্যান / মেয়র / সালিশি পরিষদ ও স্ত্রীর নাম)',
    placeholder: 'যেমন: চেয়ারম্যান, ৫ নং রসুলপুর ইউনিয়ন পরিষদ / প্রাপক স্ত্রী',
    half: true,
    groupBn: 'প্রাপক ও তারিখ',
  },
  {
    key: 'noticeDate',
    labelBn: 'নোটিশ / তালাক প্রদানের তারিখ',
    placeholder: 'যেমন: ২৫/০৩/২০২৬',
    mono: true,
    half: true,
    groupBn: 'প্রাপক ও তারিখ',
  },
  {
    key: 'husbandName',
    labelBn: 'স্বামীর (নিম্ন স্বাক্ষরকারীর) পূর্ণ নাম',
    half: true,
    groupBn: 'স্বামীর (আবেদনকারীর) বিবরণ',
  },
  {
    key: 'husbandFather',
    labelBn: 'স্বামীর পিতার নাম',
    half: true,
    groupBn: 'স্বামীর (আবেদনকারীর) বিবরণ',
  },
  {
    key: 'husbandMother',
    labelBn: 'স্বামীর মাতার নাম',
    half: true,
    groupBn: 'স্বামীর (আবেদনকারীর) বিবরণ',
  },
  {
    key: 'husbandAddress',
    labelBn: 'স্বামীর স্থায়ী ও বর্তমান ঠিকানা (সাং, পোঃ, থানা, জেলা)',
    type: 'textarea',
    groupBn: 'স্বামীর (আবেদনকারীর) বিবরণ',
  },
  {
    key: 'marriageDate',
    labelBn: 'বিবাহের তারিখ (নিকাহনামা অনুযায়ী)',
    placeholder: 'যেমন: ১২/০২/২০২১',
    mono: true,
    half: true,
    groupBn: 'স্ত্রীর বিবরণ ও বিবাহের তথ্য',
  },
  {
    key: 'wifeName',
    labelBn: 'স্ত্রীর পূর্ণ নাম',
    half: true,
    groupBn: 'স্ত্রীর বিবরণ ও বিবাহের তথ্য',
  },
  {
    key: 'wifeFather',
    labelBn: 'স্ত্রীর পিতার নাম',
    half: true,
    groupBn: 'স্ত্রীর বিবরণ ও বিবাহের তথ্য',
  },
  {
    key: 'wifeMother',
    labelBn: 'স্ত্রীর মাতার নাম',
    half: true,
    groupBn: 'স্ত্রীর বিবরণ ও বিবাহের তথ্য',
  },
  {
    key: 'wifeAddress',
    labelBn: 'স্ত্রীর স্থায়ী ও বর্তমান ঠিকানা (সাং, পোঃ, থানা, জেলা)',
    type: 'textarea',
    groupBn: 'স্ত্রীর বিবরণ ও বিবাহের তথ্য',
  },
  {
    key: 'divorceReason',
    labelBn: 'তালাক প্রদানের কারণ (বিবাহের পর হইতে যে কারণে সংসার অসম্ভব হইয়াছে)',
    type: 'textarea',
    placeholder: 'যেমন: উভয়ের মধ্যে দীর্ঘদিন পারিবারিক অশান্তি, মতের অমিল এবং বহুবার সালিশি প্রচেষ্টার পরও দাম্পত্য সম্পর্ক বজায় রাখা সম্ভব না হওয়া',
    groupBn: 'তালাকের বিবরণ, অনুলিপি ও সাক্ষী',
  },
  {
    key: 'talakCount',
    labelBn: 'তালাকের ধরন / সংখ্যা',
    type: 'select',
    options: ['১ (এক)', '৩ (তিন)', 'বায়েন'],
    half: true,
    groupBn: 'তালাকের বিবরণ, অনুলিপি ও সাক্ষী',
  },
  {
    key: 'copy1',
    labelBn: 'অনুলিপি ১ (সাধারণত স্ত্রীর নাম ও ঠিকানা)',
    placeholder: 'যেমন: মোছাঃ ... (স্ত্রী), ঠিকানা...',
    half: true,
    groupBn: 'তালাকের বিবরণ, অনুলিপি ও সাক্ষী',
  },
  {
    key: 'copy2',
    labelBn: 'অনুলিপি ২ (চেয়ারম্যান / মেয়র / সালিশি পরিষদ কর্মকর্তা)',
    placeholder: 'যেমন: চেয়ারম্যান, ... ইউনিয়ন পরিষদ / আঞ্চলিক নির্বাহী কর্মকর্তা',
    half: true,
    groupBn: 'তালাকের বিবরণ, অনুলিপি ও সাক্ষী',
  },
  {
    key: 'copy3',
    labelBn: 'অনুলিপি ৩ (সংশ্লিষ্ট নিকাহ রেজিস্ট্রার / অফিস নথি)',
    placeholder: 'যেমন: মুসলিম বিবাহ ও তালাক রেজিস্ট্রার (কাজী), ওয়ার্ড নং...',
    half: true,
    groupBn: 'তালাকের বিবরণ, অনুলিপি ও সাক্ষী',
  },
  {
    key: 'witness1',
    labelBn: 'সাক্ষী ১ (নাম, পিতা ও ঠিকানা)',
    half: true,
    groupBn: 'তালাকের বিবরণ, অনুলিপি ও সাক্ষী',
  },
  {
    key: 'witness2',
    labelBn: 'সাক্ষী ২ (নাম, পিতা ও ঠিকানা)',
    half: true,
    groupBn: 'তালাকের বিবরণ, অনুলিপি ও সাক্ষী',
  },
  {
    key: 'witness3',
    labelBn: 'সাক্ষী ৩ (নাম, পিতা ও ঠিকানা — ঐচ্ছিক)',
    half: true,
    groupBn: 'তালাকের বিবরণ, অনুলিপি ও সাক্ষী',
  },
];

const WIFE_DIVORCE_NOTICE_FIELDS: SmartFormField[] = [
  {
    key: 'balamNo',
    labelBn: 'বালাম নং (কাজী অফিসের ক্ষেত্রে — ঐচ্ছিক)',
    placeholder: 'যেমন: ০৪/২০২৬',
    mono: true,
    half: true,
    groupBn: 'নথি ও প্রাপকের তথ্য',
  },
  {
    key: 'pageNo',
    labelBn: 'পৃষ্ঠা নং (ঐচ্ছিক)',
    placeholder: 'যেমন: ১৮',
    mono: true,
    half: true,
    groupBn: 'নথি ও প্রাপকের তথ্য',
  },
  {
    key: 'recipientAddress',
    labelBn: 'বরাবর / জনাব (চেয়ারম্যান / মেয়র / সালিশি পরিষদ ও স্বামী)',
    placeholder: 'যেমন: চেয়ারম্যান, সালিশি পরিষদ / প্রাপক স্বামী',
    half: true,
    groupBn: 'নথি ও প্রাপকের তথ্য',
  },
  {
    key: 'noticeDate',
    labelBn: 'নোটিশ / তালাকে তাফউইজ গ্রহণের তারিখ',
    placeholder: 'যেমন: ২৫/০৩/২০২৬',
    mono: true,
    half: true,
    groupBn: 'নথি ও প্রাপকের তথ্য',
  },
  {
    key: 'wifeName',
    labelBn: 'স্ত্রীর (নিম্ন স্বাক্ষরকারিণীর) পূর্ণ নাম',
    half: true,
    groupBn: 'স্ত্রীর (আবেদনকারিণীর) বিবরণ',
  },
  {
    key: 'wifeFather',
    labelBn: 'স্ত্রীর পিতার নাম',
    half: true,
    groupBn: 'স্ত্রীর (আবেদনকারিণীর) বিবরণ',
  },
  {
    key: 'wifeMother',
    labelBn: 'স্ত্রীর মাতার নাম',
    half: true,
    groupBn: 'স্ত্রীর (আবেদনকারিণীর) বিবরণ',
  },
  {
    key: 'wifePermanentAddress',
    labelBn: 'স্ত্রীর স্থায়ী ঠিকানা (সাং, পোঃ, থানা, জেলা)',
    type: 'textarea',
    groupBn: 'স্ত্রীর (আবেদনকারিণীর) বিবরণ',
  },
  {
    key: 'wifePresentAddress',
    labelBn: 'স্ত্রীর বর্তমান ঠিকানা (হাল সাং — ভিন্ন হইলে)',
    placeholder: 'স্থায়ী ঠিকানার অনুরূপ হইলে খালি রাখুন বা লিখুন',
    groupBn: 'স্ত্রীর (আবেদনকারিণীর) বিবরণ',
  },
  {
    key: 'marriageDate',
    labelBn: 'বিবাহের তারিখ (নিকাহনামা মূলে)',
    placeholder: 'যেমন: ১৫/১১/২০২০',
    mono: true,
    half: true,
    groupBn: 'স্বামীর বিবরণ ও কাবিননামার তথ্য',
  },
  {
    key: 'husbandName',
    labelBn: 'স্বামীর পূর্ণ নাম',
    half: true,
    groupBn: 'স্বামীর বিবরণ ও কাবিননামার তথ্য',
  },
  {
    key: 'husbandFather',
    labelBn: 'স্বামীর পিতার নাম',
    half: true,
    groupBn: 'স্বামীর বিবরণ ও কাবিননামার তথ্য',
  },
  {
    key: 'husbandMother',
    labelBn: 'স্বামীর মাতার নাম',
    half: true,
    groupBn: 'স্বামীর বিবরণ ও কাবিননামার তথ্য',
  },
  {
    key: 'husbandPermanentAddress',
    labelBn: 'স্বামীর স্থায়ী ঠিকানা (সাং, পোঃ, থানা, জেলা)',
    type: 'textarea',
    groupBn: 'স্বামীর বিবরণ ও কাবিননামার তথ্য',
  },
  {
    key: 'husbandPresentAddress',
    labelBn: 'স্বামীর বর্তমান ঠিকানা (হাল সাং — প্রযোজ্য ক্ষেত্রে)',
    groupBn: 'স্বামীর বিবরণ ও কাবিননামার তথ্য',
  },
  {
    key: 'divorceReason',
    labelBn: 'কাবিননামার ১৮ নং কলাম অনুযায়ী তালাক গ্রহণের কারণ',
    type: 'textarea',
    placeholder: 'যেমন: দীর্ঘদিন ভরণপোষণ না দেওয়া, মানসিক অশান্তি ও বনিবনা না হওয়া যাহা নিকাহনামার ১৮ নং কলামের শর্তানুযায়ী তালাক গ্রহণের উপযুক্ত কারণ',
    groupBn: 'তালাকের কারণ, অনুলিপি ও সাক্ষী',
  },
  {
    key: 'copy1',
    labelBn: 'অনুলিপি ১ (স্বামীর নাম ও ঠিকানা)',
    half: true,
    groupBn: 'তালাকের কারণ, অনুলিপি ও সাক্ষী',
  },
  {
    key: 'copy2',
    labelBn: 'অনুলিপি ২ (চেয়ারম্যান / মেয়র / সালিশি পরিষদ)',
    half: true,
    groupBn: 'তালাকের কারণ, অনুলিপি ও সাক্ষী',
  },
  {
    key: 'copy3',
    labelBn: 'অনুলিপি ৩ (সংশ্লিষ্ট মুসলিম বিবাহ ও তালাক রেজিস্ট্রার)',
    half: true,
    groupBn: 'তালাকের কারণ, অনুলিপি ও সাক্ষী',
  },
  {
    key: 'witness1',
    labelBn: 'সাক্ষী ১ (নাম ও ঠিকানা)',
    half: true,
    groupBn: 'তালাকের কারণ, অনুলিপি ও সাক্ষী',
  },
  {
    key: 'witness2',
    labelBn: 'সাক্ষী ২ (নাম ও ঠিকানা)',
    half: true,
    groupBn: 'তালাকের কারণ, অনুলিপি ও সাক্ষী',
  },
  {
    key: 'witness3',
    labelBn: 'সাক্ষী ৩ (নাম ও ঠিকানা — ঐচ্ছিক)',
    half: true,
    groupBn: 'তালাকের কারণ, অনুলিপি ও সাক্ষী',
  },
];

const MARRIAGE_CERT_D1_FIELDS: SmartFormField[] = [
  {
    key: 'jurisdiction',
    labelBn: 'অধিক্ষেত্র / Jurisdiction',
    placeholder: 'যেমন: ওয়ার্ড নং-১৫, ঢাকা দক্ষিণ সিটি কর্পোরেশন / Ward 15, DSCC',
    half: true,
    groupBn: 'নিকাহ রেজিস্ট্রারের কার্যালয় ও ইস্যু তথ্য',
  },
  {
    key: 'officeAddress',
    labelBn: 'কার্যালয়ের ঠিকানা / Address',
    placeholder: 'যেমন: ধানমন্ডি, ঢাকা-১২০৯ / Dhanmondi, Dhaka-1209',
    half: true,
    groupBn: 'নিকাহ রেজিস্ট্রারের কার্যালয় ও ইস্যু তথ্য',
  },
  {
    key: 'issueNumber',
    labelBn: 'ইস্যু নম্বর / Issue Number',
    placeholder: 'যেমন: MR-2026/0145',
    mono: true,
    half: true,
    groupBn: 'নিকাহ রেজিস্ট্রারের কার্যালয় ও ইস্যু তথ্য',
  },
  {
    key: 'issueDate',
    labelBn: 'ইস্যুর তারিখ / Date of Issue',
    placeholder: 'যেমন: ২০/০৪/২০২৬ (20/04/2026)',
    mono: true,
    half: true,
    groupBn: 'নিকাহ রেজিস্ট্রারের কার্যালয় ও ইস্যু তথ্য',
  },
  {
    key: 'groomName',
    labelBn: 'বর / Bridegroom (নাম)',
    half: true,
    groupBn: 'বরের তথ্য (Bridegroom)',
  },
  {
    key: 'groomDob',
    labelBn: 'বরের জন্ম তারিখ / Date of Birth',
    placeholder: 'DD/MM/YYYY',
    mono: true,
    half: true,
    groupBn: 'বরের তথ্য (Bridegroom)',
  },
  {
    key: 'groomFather',
    labelBn: 'বরের পিতা / Father',
    half: true,
    groupBn: 'বরের তথ্য (Bridegroom)',
  },
  {
    key: 'groomMother',
    labelBn: 'বরের মাতা / Mother',
    half: true,
    groupBn: 'বরের তথ্য (Bridegroom)',
  },
  {
    key: 'groomAddress',
    labelBn: 'বরের ঠিকানা / Address',
    type: 'textarea',
    groupBn: 'বরের তথ্য (Bridegroom)',
  },
  {
    key: 'brideName',
    labelBn: 'কনে / Bride (নাম)',
    half: true,
    groupBn: 'কনের তথ্য (Bride)',
  },
  {
    key: 'brideDob',
    labelBn: 'কনের জন্ম তারিখ / Date of Birth',
    placeholder: 'DD/MM/YYYY',
    mono: true,
    half: true,
    groupBn: 'কনের তথ্য (Bride)',
  },
  {
    key: 'brideFather',
    labelBn: 'কনের পিতা / Father',
    half: true,
    groupBn: 'কনের তথ্য (Bride)',
  },
  {
    key: 'brideMother',
    labelBn: 'কনের মাতা / Mother',
    half: true,
    groupBn: 'কনের তথ্য (Bride)',
  },
  {
    key: 'brideAddress',
    labelBn: 'কনের ঠিকানা / Address',
    type: 'textarea',
    groupBn: 'কনের তথ্য (Bride)',
  },
  {
    key: 'marriageDate',
    labelBn: 'বিবাহ সম্পাদনের তারিখ / Date of Marriage',
    placeholder: 'DD/MM/YYYY',
    mono: true,
    half: true,
    groupBn: 'বিবাহ নিবন্ধন ও রেজিস্টার বিবরণ',
  },
  {
    key: 'marriageRegDate',
    labelBn: 'বিবাহ নিবন্ধনের তারিখ / Date of Registration of Marriage',
    placeholder: 'DD/MM/YYYY',
    mono: true,
    half: true,
    groupBn: 'বিবাহ নিবন্ধন ও রেজিস্টার বিবরণ',
  },
  {
    key: 'regNumber',
    labelBn: 'নিবন্ধন নম্বর / Registration Number',
    mono: true,
    half: true,
    groupBn: 'বিবাহ নিবন্ধন ও রেজিস্টার বিবরণ',
  },
  {
    key: 'bookNumber',
    labelBn: 'বহি নম্বর (প্রযোজ্য ক্ষেত্রে) / Book Number',
    mono: true,
    half: true,
    groupBn: 'বিবাহ নিবন্ধন ও রেজিস্টার বিবরণ',
  },
  {
    key: 'volumeNumber',
    labelBn: 'ভলিউম নম্বর (প্রযোজ্য ক্ষেত্রে) / Volume Number',
    mono: true,
    half: true,
    groupBn: 'বিবাহ নিবন্ধন ও রেজিস্টার বিবরণ',
  },
  {
    key: 'pageNumber',
    labelBn: 'পৃষ্ঠা নম্বর / Page Number',
    mono: true,
    half: true,
    groupBn: 'বিবাহ নিবন্ধন ও রেজিস্টার বিবরণ',
  },
  {
    key: 'year',
    labelBn: 'সাল / Year',
    placeholder: '2026',
    mono: true,
    half: true,
    groupBn: 'বিবাহ নিবন্ধন ও রেজিস্টার বিবরণ',
  },
  {
    key: 'registrarNameMobile',
    labelBn: 'নিকাহ রেজিস্ট্রারের নাম ও মোবাইল নম্বর (ঐচ্ছিক)',
    placeholder: 'যেমন: কাজী মোঃ ..., মোবাইল: 017XXXXXXXX',
    half: true,
    groupBn: 'বিবাহ নিবন্ধন ও রেজিস্টার বিবরণ',
  },
];

const DIVORCE_CERT_G1_FIELDS: SmartFormField[] = [
  {
    key: 'jurisdiction',
    labelBn: 'অধিক্ষেত্র / Jurisdiction',
    placeholder: 'যেমন: ওয়ার্ড নং-১২, চট্টগ্রাম সিটি কর্পোরেশন / Ward 12, CCC',
    half: true,
    groupBn: 'নিকাহ রেজিস্ট্রারের কার্যালয় ও ইস্যু তথ্য',
  },
  {
    key: 'officeAddress',
    labelBn: 'কার্যালয়ের ঠিকানা / Address',
    half: true,
    groupBn: 'নিকাহ রেজিস্ট্রারের কার্যালয় ও ইস্যু তথ্য',
  },
  {
    key: 'issueNumber',
    labelBn: 'ইস্যু নম্বর / Issue Number',
    mono: true,
    half: true,
    groupBn: 'নিকাহ রেজিস্ট্রারের কার্যালয় ও ইস্যু তথ্য',
  },
  {
    key: 'issueDate',
    labelBn: 'ইস্যুর তারিখ / Date of Issue',
    placeholder: 'DD/MM/YYYY',
    mono: true,
    half: true,
    groupBn: 'নিকাহ রেজিস্ট্রারের কার্যালয় ও ইস্যু তথ্য',
  },
  {
    key: 'groomName',
    labelBn: 'বর / Bridegroom (নাম)',
    half: true,
    groupBn: 'বরের তথ্য (Bridegroom)',
  },
  {
    key: 'groomDob',
    labelBn: 'বরের জন্ম তারিখ / Date of Birth',
    placeholder: 'DD/MM/YYYY',
    mono: true,
    half: true,
    groupBn: 'বরের তথ্য (Bridegroom)',
  },
  {
    key: 'groomFather',
    labelBn: 'বরের পিতা / Father',
    half: true,
    groupBn: 'বরের তথ্য (Bridegroom)',
  },
  {
    key: 'groomMother',
    labelBn: 'বরের মাতা / Mother',
    half: true,
    groupBn: 'বরের তথ্য (Bridegroom)',
  },
  {
    key: 'groomAddress',
    labelBn: 'বরের ঠিকানা / Address',
    type: 'textarea',
    groupBn: 'বরের তথ্য (Bridegroom)',
  },
  {
    key: 'brideName',
    labelBn: 'কনে / Bride (নাম)',
    half: true,
    groupBn: 'কনের তথ্য (Bride)',
  },
  {
    key: 'brideDob',
    labelBn: 'কনের জন্ম তারিখ / Date of Birth',
    placeholder: 'DD/MM/YYYY',
    mono: true,
    half: true,
    groupBn: 'কনের তথ্য (Bride)',
  },
  {
    key: 'brideFather',
    labelBn: 'কনের পিতা / Father',
    half: true,
    groupBn: 'কনের তথ্য (Bride)',
  },
  {
    key: 'brideMother',
    labelBn: 'কনের মাতা / Mother',
    half: true,
    groupBn: 'কনের তথ্য (Bride)',
  },
  {
    key: 'brideAddress',
    labelBn: 'কনের ঠিকানা / Address',
    type: 'textarea',
    groupBn: 'কনের তথ্য (Bride)',
  },
  {
    key: 'marriageDate',
    labelBn: 'বিবাহ সম্পাদনের তারিখ / Date of Marriage',
    placeholder: 'DD/MM/YYYY',
    mono: true,
    half: true,
    groupBn: 'বিবাহ ও তালাক নিবন্ধনের বিবরণ',
  },
  {
    key: 'marriageRegDate',
    labelBn: 'বিবাহ নিবন্ধনের তারিখ / Date of Registration of Marriage',
    placeholder: 'DD/MM/YYYY',
    mono: true,
    half: true,
    groupBn: 'বিবাহ ও তালাক নিবন্ধনের বিবরণ',
  },
  {
    key: 'divorcePronouncedDate',
    labelBn: 'তালাক ঘোষণার তারিখ / Date of Pronouncement of Divorce',
    placeholder: 'DD/MM/YYYY',
    mono: true,
    half: true,
    groupBn: 'বিবাহ ও তালাক নিবন্ধনের বিবরণ',
  },
  {
    key: 'divorceEffectedDate',
    labelBn: 'তালাক কার্যকরের তারিখ / Date of Divorce Effected',
    placeholder: 'DD/MM/YYYY (৯০ দিন পর)',
    mono: true,
    half: true,
    groupBn: 'বিবাহ ও তালাক নিবন্ধনের বিবরণ',
  },
  {
    key: 'divorceRegDate',
    labelBn: 'তালাক নিবন্ধনের তারিখ / Date of Registration of Divorce',
    placeholder: 'DD/MM/YYYY',
    mono: true,
    half: true,
    groupBn: 'বিবাহ ও তালাক নিবন্ধনের বিবরণ',
  },
  {
    key: 'regNumber',
    labelBn: 'নিবন্ধন নম্বর / Registration Number',
    mono: true,
    half: true,
    groupBn: 'বিবাহ ও তালাক নিবন্ধনের বিবরণ',
  },
  {
    key: 'bookNumber',
    labelBn: 'বহি নম্বর (প্রযোজ্য ক্ষেত্রে) / Book Number',
    mono: true,
    half: true,
    groupBn: 'বিবাহ ও তালাক নিবন্ধনের বিবরণ',
  },
  {
    key: 'volumeNumber',
    labelBn: 'ভলিউম নম্বর (প্রযোজ্য ক্ষেত্রে) / Volume Number',
    mono: true,
    half: true,
    groupBn: 'বিবাহ ও তালাক নিবন্ধনের বিবরণ',
  },
  {
    key: 'pageNumber',
    labelBn: 'পৃষ্ঠা নম্বর / Page Number',
    mono: true,
    half: true,
    groupBn: 'বিবাহ ও তালাক নিবন্ধনের বিবরণ',
  },
  {
    key: 'year',
    labelBn: 'সাল / Year',
    placeholder: '2026',
    mono: true,
    half: true,
    groupBn: 'বিবাহ ও তালাক নিবন্ধনের বিবরণ',
  },
  {
    key: 'registrarNameMobile',
    labelBn: 'নিকাহ রেজিস্ট্রারের নাম ও মোবাইল নম্বর (ঐচ্ছিক)',
    groupBn: 'বিবাহ ও তালাক নিবন্ধনের বিবরণ',
  },
];

const DIVORCE_CERT_EN_FIELDS: SmartFormField[] = [
  {
    key: 'firstPartyName',
    labelBn: '১ম পক্ষের নাম (ইংরেজিতে - যে পক্ষ তালাক প্রদান করেছে)',
    placeholder: 'e.g. FARHANA AKTER',
    half: true,
    groupBn: 'First Party Details (In English)',
  },
  {
    key: 'firstPartyRelation',
    labelBn: 'সম্পর্ক (DAUGHTER OF / SON OF)',
    type: 'select',
    options: ['DAUGHTER OF', 'SON OF'],
    half: true,
    groupBn: 'First Party Details (In English)',
  },
  {
    key: 'firstPartyFather',
    labelBn: 'পিতার নাম (Father Name in English)',
    placeholder: 'e.g. MD. MOSHARRAF HOSSAIN',
    half: true,
    groupBn: 'First Party Details (In English)',
  },
  {
    key: 'firstPartyMother',
    labelBn: 'মাতার নাম (Mother Name in English)',
    placeholder: 'e.g. SHAMIM ARA BEGUM',
    half: true,
    groupBn: 'First Party Details (In English)',
  },
  {
    key: 'firstPartyAddress',
    labelBn: '১ম পক্ষের পূর্ণ ঠিকানা (Address in English)',
    type: 'textarea',
    placeholder: 'e.g. HOUSE-12, TAJMAHAL ROAD, MOHAMMADPUR, DHAKA-1207',
    groupBn: 'First Party Details (In English)',
  },
  {
    key: 'secondPartyName',
    labelBn: '২য় পক্ষের নাম (Divorce To — In English)',
    placeholder: 'e.g. MD. TARIQUL ISLAM',
    half: true,
    groupBn: 'Second Party Details (In English)',
  },
  {
    key: 'secondPartyRelation',
    labelBn: 'সম্পর্ক (SON OF / DAUGHTER OF)',
    type: 'select',
    options: ['SON OF', 'DAUGHTER OF'],
    half: true,
    groupBn: 'Second Party Details (In English)',
  },
  {
    key: 'secondPartyFather',
    labelBn: '২য় পক্ষের পিতার নাম (Father Name in English)',
    half: true,
    groupBn: 'Second Party Details (In English)',
  },
  {
    key: 'secondPartyMother',
    labelBn: '২য় পক্ষের মাতার নাম (Mother Name in English)',
    half: true,
    groupBn: 'Second Party Details (In English)',
  },
  {
    key: 'secondPartyAddress',
    labelBn: '২য় পক্ষের স্থায়ী ও বর্তমান ঠিকানা (Address in English)',
    type: 'textarea',
    placeholder: 'e.g. VILL. BHARUL, P.O. BHARUL, P.S. BARURA, DIST. CUMILLA',
    groupBn: 'Second Party Details (In English)',
  },
  {
    key: 'noticeDate',
    labelBn: 'লিখিত নোটিশের তারিখ (Written Notice Date)',
    placeholder: 'DD/MM/YYYY',
    mono: true,
    half: true,
    groupBn: 'Registration & Certificate Details',
  },
  {
    key: 'divorceDate',
    labelBn: 'তালাকের তারিখ (Divorce Date)',
    placeholder: 'DD/MM/YYYY',
    mono: true,
    half: true,
    groupBn: 'Registration & Certificate Details',
  },
  {
    key: 'registeredDate',
    labelBn: 'নিবন্ধনের তারিখ (Registered On)',
    placeholder: 'DD/MM/YYYY',
    mono: true,
    half: true,
    groupBn: 'Registration & Certificate Details',
  },
  {
    key: 'serialNo',
    labelBn: 'সিরিয়াল নম্বর (Serial No.)',
    placeholder: 'e.g. 08',
    mono: true,
    half: true,
    groupBn: 'Registration & Certificate Details',
  },
  {
    key: 'bookNo',
    labelBn: 'বহি নম্বর (Book No.)',
    placeholder: 'e.g. D-13',
    mono: true,
    half: true,
    groupBn: 'Registration & Certificate Details',
  },
  {
    key: 'pageNo',
    labelBn: 'পৃষ্ঠা নম্বর (Page No.)',
    placeholder: 'e.g. 08',
    mono: true,
    half: true,
    groupBn: 'Registration & Certificate Details',
  },
  {
    key: 'regYear',
    labelBn: 'বছর (The Year of)',
    placeholder: 'e.g. 2026',
    mono: true,
    half: true,
    groupBn: 'Registration & Certificate Details',
  },
  {
    key: 'issueDate',
    labelBn: 'ইস্যুর তারিখ (Date of Issue)',
    placeholder: 'DD/MM/YYYY',
    mono: true,
    half: true,
    groupBn: 'Registration & Certificate Details',
  },
  {
    key: 'registrarOfficeInfo',
    labelBn: 'কাজী ও অফিসের নাম/ঠিকানা (ঐচ্ছিক — স্বাক্ষরের নিচে)',
    placeholder: 'e.g. Ward No. 15, Dhaka South City Corporation',
    groupBn: 'Registration & Certificate Details',
  },
];

export const MARRIAGE_DIVORCE_CATALOG_SEEDS: CatalogFormSeed[] = [
  // 1. Official Nikahnama (Bangladesh Form No. 1601 — Form 'ঘ')
  {
    id: 'marriage-kabinnama-form',
    slug: 'marriage-kabinnama-form',
    categoryId: 'marriage-family-law',
    title: 'Nikahnama / Kabinnama Form (Bangladesh Form 1601 — Form Gha)',
    bengaliTitle: 'নিকাহ্‌নামা / কাবিননামা ফরম (বাংলাদেশ ফরম নং-১৬০১, ফরম ‘ঘ’)',
    authority: 'মুসলিম বিবাহ ও তালাক (নিবন্ধন) বিধিমালা, ২০০৯ · বিধি ২৮(১)(ক)',
    formCode: 'বাংলাদেশ ফরম নং-১৬০১ (ফরম ‘ঘ’)',
    templateVariant: 'nikahnama-1601',
    customPageCount: 2,
    shortDescription:
      'বাংলাদেশ ফরম নং-১৬০১ (ফরম ‘ঘ’)-এর ২৫টি দফাসহ আসল ২ পৃষ্ঠার নিকাহনামা/কাবিননামা খসড়া অনলাইনে পূরণ করুন, A4 প্রিভিউ দেখুন এবং PDF বা Word (.docx) ডাউনলোড করুন।',
    supportsSignature: false,
    logoMode: 'none',
    searchKeywords: [
      'নিকাহনামা ফরম pdf',
      'কাবিননামা ফরম ১৬০১',
      'বাংলাদেশ ফরম নং ১৬০১',
      'ফরম ঘ নিকাহনামা',
      'nikahnama form bangladesh pdf',
      'kabinnama 25 columns bangla',
      'মুসলিম বিবাহ রেজিস্ট্রেশন ফরম',
      'কাবিননামার ১৮ নং কলাম',
    ],
    customFields: NIKAHNAMA_FIELDS,
    sampleValues: {
      copyFor: 'কনের জন্য/বরের জন্য',
      clause1_place: 'ওয়ার্ড নং-১৫, ধানমন্ডি, থানা: ধানমন্ডি, জেলা: ঢাকা',
      clause2_groomDetails:
        'মোঃ তানভীর আহমেদ, পিতা: মোঃ শফিকুল ইসলাম, মাতা: নাসরিন আক্তার, সাং: বাড়ি-১৪, রোড-০৭, ধানমন্ডি, ঢাকা-১২০৯',
      clause3_groomAge: '২৮ বছর (জন্ম তারিখ: ১২/০৪/১৯৯৮)',
      clause4_brideDetails:
        'তাসনিম তাবাসসুম, পিতা: মোঃ আব্দুল হাকিম, মাতা: রাশিদা বেগম, সাং: বাড়ি-২২, ব্লক-বি, লালমাটিয়া, মোহাম্মদপুর, ঢাকা-১২০৭',
      clause5_brideStatus: 'কুমারী',
      clause6_brideAge: '২৪ বছর (জন্ম তারিখ: ০৫/০৯/২০০২)',
      clause7_brideVakil:
        'মোঃ মাহবুবুর রহমান (মামা), পিতা: মৃত আব্দুর রশিদ, মাতা: আমেনা খাতুন, সাং: লালমাটিয়া, মোহাম্মদপুর, ঢাকা',
      clause8_brideVakilWitness1:
        'মোঃ কামরুল হাসান, পিতা: মোঃ নুরুল ইসলাম, সাং: মোহাম্মদপুর, ঢাকা (সম্পর্ক: চাচাতো ভাই)',
      clause8_brideVakilWitness2:
        'মোঃ রফিকুল আলম, পিতা: মোঃ জয়নাল আবেদীন, সাং: ধানমন্ডি, ঢাকা (সম্পর্ক: ফুপা)',
      clause9_groomVakil: 'প্রযোজ্য নহে (বর স্বয়ং উপস্থিত)',
      clause10_groomVakilWitness1: 'প্রযোজ্য নহে',
      clause10_groomVakilWitness2: 'প্রযোজ্য নহে',
      clause11_marriageWitness1:
        'মোঃ সাইফুল ইসলাম, পিতা: মোঃ মজিবুর রহমান, মাতা: মনোয়ারা বেগম, সাং: কলাবাগান, ঢাকা',
      clause11_marriageWitness2:
        'মোঃ জাহিদুল হক, পিতা: মোঃ ফজলুল হক, মাতা: সালমা খাতুন, সাং: উত্তরা সেক্টর-৭, ঢাকা',
      clause12_settlementDate: '১০/০২/২০২৬ খ্রি.',
      clause13_denmohor: '৫,০০,০০০/- (পাঁচ লক্ষ) টাকা মাত্র',
      clause14_promptDeferred: 'মুয়াজ্জল ২,৫০,০০০/- টাকা এবং মু’অজ্জল ২,৫০,০০০/- টাকা',
      clause15_paidAtMarriage:
        'হ্যাঁ, বিবাহের আসরে স্বর্ণালংকার বাবদ ১,০০,০০০/- (এক লক্ষ) টাকা পরিশোধ করা হইয়াছে।',
      clause16_propertyInLieu: 'না (প্রযোজ্য নহে)',
      clause17_specialConditions:
        'স্বামী স্ত্রীর ন্যায্য ভরণপোষণ প্রদান করিবেন এবং উচ্চশিক্ষা ও শালীন কর্মসংস্থানে বাধা দিবেন না।',
      clause18_delegatedDivorce:
        'হ্যাঁ, স্বামী যদি খোরপোশ না দেন, বিনা অনুমতিতে দ্বিতীয় বিবাহ করেন অথবা বনিবনা না হয় তবে স্ত্রী নিজ নফসের উপর তালাকে তাফউইজ গ্রহণ করিতে পারিবেন।',
      clause19_husbandRightCurtailed: 'না',
      clause20_dowerDeed: 'না',
      clause21_existingWife: 'বরের বর্তমানে কোন স্ত্রী নাই (প্রথম বিবাহ)',
      clause22_councilPermission: 'প্রযোজ্য নহে',
      clause23_officiant:
        'মাওলানা মোঃ আব্দুল করিম, পিতা: মৃত হাফেজ ইসমাইল, মাতা: হালিমা খাতুন',
      clause24_regDate: '১৪/০২/২০২৬ খ্রি.',
      clause25_feeAmount: '৬,২৫০',
      clause25_feeWords: 'ছয় হাজার দুইশত পঞ্চাশ',
    },
    seoTitle: 'নিকাহ্‌নামা / কাবিননামা ফরম ১৬০১ (ফরম ঘ) — খালি ও পূরণকৃত PDF, Word | VibeDesk',
    seoDescription:
      'বাংলাদেশ ফরম নং-১৬০১ (ফরম ঘ)-এর ২৫টি দফাসহ আসল ২ পৃষ্ঠার মুসলিম বিবাহের নিকাহনামা/কাবিননামা অনলাইনে খসড়া পূরণ করুন, খালি PDF ও Word ফাইল ডাউনলোড করুন।',
    customGuidance: {
      overviewBn:
        'বাংলাদেশে মুসলিম বিবাহ নিবন্ধনের আইনি দলিল হলো নিকাহ্‌নামা বা কাবিননামা, যা মুসলিম বিবাহ ও তালাক (নিবন্ধন) বিধিমালা, ২০০৯-এর বিধি ২৭(১)(ক) ও ২৮(১)(ক) অনুযায়ী বাংলাদেশ ফরম নং-১৬০১ (ফরম ‘ঘ’)-এ নির্ধারিত। এই ২ পৃষ্ঠার ফরমে মোট ২৫টি দফা রয়েছে। বিয়ের আগে দুই পরিবার বসে প্রতিটি দফা—বিশেষ করে দেনমোহরের মুয়াজ্জল-মু’অজ্জল ভাগ (দফা ১৩–১৫), বিশেষ শর্তাবলি (দফা ১৭) এবং স্ত্রীকে তালাক প্রদানের ক্ষমতা বা তালাকে তাফউইজ (দফা ১৮)—আগে থেকে খসড়া করে নিলে কাজী অফিসে বিয়ের আসরে তাড়াহুড়োর ভুল ও পরবর্তী আইনি জটিলতা এড়ানো যায়।',
      requiredDocsBn: [
        'বর (ন্যূনতম ২১ বছর) ও কন্যার (ন্যূনতম ১৮ বছর) জাতীয় পরিচয়পত্র (NID), পাসপোর্ট অথবা ১৭ ডিজিটের অনলাইন জন্ম নিবন্ধন সনদ',
        'উভয়ের পিতা-মাতার এনআইডি কপি এবং স্থায়ী-বর্তমান ঠিকানার সঠিক বানান',
        'কন্যার উকিল, উকিল নিয়োগের ২ জন সাক্ষী এবং বিবাহের ২ জন প্রাপ্তবয়স্ক সাক্ষীর নাম, পিতা-মাতার নাম ও ঠিকানা',
        'কন্যা বিধবা হলে পূর্ববর্তী স্বামীর মৃত্যু সনদ, তালাকপ্রাপ্তা হলে চূড়ান্ত তালাক সনদ (৯০ দিন অতিক্রান্ত), এবং বরের বর্তমান স্ত্রী থাকলে সালিশি পরিষদের লিখিত অনুমতিপত্র (দফা ২১–২২)',
      ],
      submissionChannelBn:
        'চূড়ান্ত বিবাহ নিবন্ধন অবশ্যই সরকার কর্তৃক লাইসেন্সপ্রাপ্ত সংশ্লিষ্ট এলাকার মুসলিম বিবাহ ও তালাক রেজিস্ট্রার (কাজী)-এর মূল বালাম বইয়ে স্বাক্ষর ও সীলসহ সম্পন্ন করতে হবে। অনলাইনে তৈরি এই ২ পৃষ্ঠার খসড়া বা খালি ফরমটি প্রস্তুতি, যাচাই এবং উভয় পক্ষের সম্মতি নিশ্চিত করার জন্য ব্যবহার করতে পারবেন।',
      disclaimerBn:
        'সতর্কতা: VibeDesk কোনো সরকারি সংস্থা বা কাজী অফিস নয়। এই ফরমটি বাংলাদেশ ফরম নং-১৬০১-এর কাঠামো অনুযায়ী খসড়া তৈরি ও মুদ্রণের সুবিধার্থে দেওয়া হয়েছে; আইনি বৈধতার জন্য নির্ধারিত ফি পরিশোধ করে লাইসেন্সপ্রাপ্ত নিকাহ রেজিস্ট্রারের সত্যায়িত প্রতিলিপি (বালাম থেকে নকল) সংগ্রহ করা বাধ্যতামূলক।',
    },
    customFaqs: [
      {
        question: 'নিকাহনামার ১৮ নং কলামে কী লেখা থাকলে স্ত্রী তালাক দিতে পারেন?',
        answer:
          'বাংলাদেশ ফরম নং-১৬০১-এর ১৮ নং কলামে “স্বামী স্ত্রীকে তালাক প্রদানের ক্ষমতা অর্পণ করিয়াছে কি না” প্রশ্নের উত্তরে “হ্যাঁ” এবং প্রযোজ্য শর্ত (অথবা শর্তহীনভাবে) লেখা থাকলে স্ত্রী কাবিননামার ক্ষমতাবলে তালাকে তাফউইজ গ্রহণ করতে পারেন। ঘরটি কাটা বা “না” লেখা থাকলে স্ত্রীকে তালাকের জন্য পারিবারিক আদালতের শরণাপন্ন হতে হয়।',
      },
      {
        question: 'দফা ১৪-এ দেনমোহরের মুয়াজ্জল ও মু’অজ্জল অংশের পার্থক্য কী?',
        answer:
          'মুয়াজ্জল (তাৎক্ষণিক) দেনমোহর স্ত্রী চাওয়ামাত্রই স্বামী পরিশোধ করতে বাধ্য, আর মু’অজ্জল (বিলম্বিত) দেনমোহর সাধারণত বিবাহ বিচ্ছেদ বা মৃত্যুর পর পরিশোধযোগ্য হয়। দফা ১৪-এ আলাদা ভাগ উল্লেখ না থাকলে আইনিভাবে সম্পূর্ণ দেনমোহরই চাওয়ামাত্র পরিশোধযোগ্য (মুয়াজ্জল) হিসেবে গণ্য হয়।',
      },
      {
        question: 'বিবাহ রেজিস্ট্রি ফি (দফা ২৫) সরকারি নিয়মে কত টাকা?',
        answer:
          'মুসলিম বিবাহ ও তালাক (নিবন্ধন) বিধিমালা অনুযায়ী দেনমোহরের প্রথম ৪ লক্ষ টাকা পর্যন্ত প্রতি হাজারে ১২.৫০ টাকা এবং ৪ লক্ষ টাকার পরবর্তী প্রতি লক্ষ টাকা বা তার অংশবিশেষের জন্য ১০০ টাকা রেজিস্ট্রি ফি নির্ধারিত (সর্বনিম্ন ফি ২০০ টাকা)।',
      },
      {
        question: 'এই ২ পৃষ্ঠার নিকাহনামা কি খালি (Blank) PDF বা Word (.docx) হিসেবে ডাউনলোড করা যাবে?',
        answer:
          'হ্যাঁ। উপরের টুলবার থেকে “খালি PDF” বাটনে ক্লিক করে ২৫টি দফাসহ ২ পৃষ্ঠার পরিচ্ছন্ন ব্লাঙ্ক ফরম নামানো যাবে, অথবা তথ্য লিখে পূরণকৃত PDF ও সম্পাদনাযোগ্য Word (.docx) ফাইল নিতে পারবেন।',
      },
    ],
  },

  // 2. Marriage Certificate Form 'ঘ ১' / Form 'D 1' (Bangladesh Gazette April 7, 2025)
  {
    id: 'marriage-certificate-form-d1',
    slug: 'marriage-certificate-form-d1',
    categoryId: 'marriage-family-law',
    title: 'Certificate of Marriage (Form D 1 — Bangladesh Gazette 2025)',
    bengaliTitle: 'বিবাহ সনদ ফরম ‘ঘ ১’ (Certificate of Marriage — Form D 1, গেজেট ২০২৫)',
    authority: 'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার · নিকাহ রেজিস্ট্রারের কার্যালয় (বিধি ২৭(১ক)(ক))',
    formCode: 'ফরম ‘ঘ ১’ / Form ‘D 1’',
    templateVariant: 'marriage-certificate-d1',
    customPageCount: 1,
    shortDescription:
      'বাংলাদেশ গেজেট (অতিরিক্ত, ৭ এপ্রিল ২০২৫) অনুযায়ী দ্বিভাষিক (বাংলা ও ইংরেজি) সরকারি বিবাহ সনদ ফরম ‘ঘ ১’ (Form D 1) অনলাইনে সাজিয়ে PDF ও Word ফাইল তৈরি করুন।',
    supportsSignature: false,
    logoMode: 'none',
    searchKeywords: [
      'বিবাহ সনদ ফরম ঘ ১',
      'form d 1 marriage certificate bangladesh',
      'certificate of marriage bangladesh gazette 2025',
      'বিবাহ সনদ ফরম pdf',
      'ম্যারেজ সার্টিফিকেট ফরম বাংলাদেশ',
      'rule 27 1a marriage certificate',
    ],
    customFields: MARRIAGE_CERT_D1_FIELDS,
    sampleValues: {
      jurisdiction: 'ওয়ার্ড নং-১৫, ঢাকা দক্ষিণ সিটি কর্পোরেশন / Ward 15, DSCC',
      officeAddress: 'সাতমসজিদ রোড, ধানমন্ডি, ঢাকা-১২০৯ / Dhanmondi, Dhaka-1209',
      issueNumber: 'MC-2026/0418',
      issueDate: '20/04/2026',
      groomName: 'মোঃ তানভীর আহমেদ / MD. TANVIR AHMED',
      groomFather: 'মোঃ শফিকুল ইসলাম / MD. SHAFIQUL ISLAM',
      groomMother: 'নাসরিন আক্তার / NASRIN AKTER',
      groomAddress: 'বাড়ি-১৪, রোড-০৭, ধানমন্ডি, ঢাকা-১২০৯',
      groomDob: '12/04/1998',
      brideName: 'তাসনিম তাবাসসুম / TASNIM TABASSUM',
      brideFather: 'মোঃ আব্দুল হাকিম / MD. ABDUL HAKIM',
      brideMother: 'রাশিদা বেগম / RASHIDA BEGUM',
      brideAddress: 'বাড়ি-২২, ব্লক-বি, লালমাটিয়া, ঢাকা-১২০৭',
      brideDob: '05/09/2002',
      marriageDate: '14/02/2026',
      marriageRegDate: '14/02/2026',
      regNumber: '112/2026',
      bookNumber: 'A-09',
      volumeNumber: 'Vol-03',
      pageNumber: '48',
      year: '2026',
      registrarNameMobile: 'কাজী মোঃ আব্দুল হালিম · ০১৭১১-XXXXXX',
    },
    seoTitle: 'বিবাহ সনদ ফরম ‘ঘ ১’ (Form D 1) — গেজেট ২০২৫ দ্বিভাষিক PDF ও Word | VibeDesk',
    seoDescription:
      'বাংলাদেশ গেজেট (৭ এপ্রিল ২০২৫) অনুযায়ী মুসলিম বিবাহ ও তালাক (নিবন্ধন) বিধিমালার নতুন বিবাহ সনদ ফরম ‘ঘ ১’ (Form D 1) অনলাইনে পূরণ, খালি PDF ও Word ডাউনলোড করুন।',
    customGuidance: {
      overviewBn:
        'আইন, বিচার ও সংসদ বিষয়ক মন্ত্রণালয়ের ৭ এপ্রিল ২০২৫ তারিখের অতিরিক্ত বাংলাদেশ গেজেটের মাধ্যমে মুসলিম বিবাহ ও তালাক (নিবন্ধন) বিধিমালা, ২০০৯ সংশোধন করে একক দ্বিভাষিক (বাংলা ও ইংরেজি) “বিবাহ সনদ — ফরম ‘ঘ ১’ (Form ‘D 1’)” চালু করা হয়েছে। বিধি ২৭(১ক)(ক) অনুযায়ী এই ফরমেই বর ও কনের জন্ম তারিখ, পিতা-মাতার নাম, স্থায়ী ঠিকানা এবং বিবাহ নিবন্ধনের বহি, ভলিউম ও পৃষ্ঠা নম্বর একত্রে থাকে। ফলে বিদেশ ভ্রমণ, স্পাউস ভিসা, পাসপোর্ট বা দূতাবাসের কাজে আলাদা করে বাংলা থেকে ইংরেজি অনুবাদ করার বাড়তি ঝামেলা কমেছে।',
      requiredDocsBn: [
        'মূল নিকাহনামার (ফরম ‘ঘ’) সত্যায়িত কপি অথবা নিবন্ধন বইয়ের ভলিউম ও পৃষ্ঠা নম্বর',
        'বর ও কনের জাতীয় পরিচয়পত্র (NID) অথবা পাসপোর্ট (ইংরেজি বানান ও জন্ম তারিখ হুবহু মিলানোর জন্য)',
        'বর ও কনের পিতা-মাতার নাম (পাসপোর্ট/এনআইডি অনুযায়ী বাংলা ও ইংরেজি বানান)',
      ],
      submissionChannelBn:
        'এই ফরমের খসড়া বা খালি কপি প্রস্তুত করে সংশ্লিষ্ট নিকাহ রেজিস্ট্রারের (কাজী) কার্যালয়ে মূল বালাম বইয়ের সাথে যাচাই করিয়ে কাজীর স্বাক্ষর, নাম, মোবাইল নম্বর ও অফিশিয়াল সীল নিতে হবে। বিদেশে ব্যবহারের ক্ষেত্রে পররাষ্ট্র মন্ত্রণালয় (MOFA) ও আইন মন্ত্রণালয়ের সত্যায়ন প্রযোজ্য হতে পারে।',
      disclaimerBn:
        'বিশেষ দ্রষ্টব্য: VibeDesk কর্তৃক প্রস্তুতকৃত ফরম ‘ঘ ১’ কেবল তথ্য যাচাই, বানান নির্ভুল রাখা ও খালি ফরম মুদ্রণের সহায়ক খসড়া। সংশ্লিষ্ট নিকাহ রেজিস্ট্রারের স্বাক্ষর, সীল ও বালামের তথ্য যাচাই ব্যতীত কোনো বিবাহ সনদ আইনগতভাবে কার্যকর হয় না।',
    },
    customFaqs: [
      {
        question: '২০২৫ সালের নতুন বিবাহ সনদ ফরম ‘ঘ ১’ (Form D 1) আগের সার্টিফিকেট থেকে কীভাবে আলাদা?',
        answer:
          '৭ এপ্রিল ২০২৫-এর বাংলাদেশ গেজেট অনুযায়ী বিধি ২৭(১ক)(ক)-এ যুক্ত ফরম ‘ঘ ১’-এ একই পাতায় বাংলা ও ইংরেজি উভয় ভাষায় বর-কনের জন্ম তারিখ, ঠিকানা, নিবন্ধন নম্বর, বহি ও ভলিউম নম্বর যুক্ত করা হয়েছে, যা আগে আলাদা আলাদা অনির্ধারিত ফরম্যাটে লেখা হতো।',
      },
      {
        question: 'পাসপোর্ট বা স্পাউস ভিসার জন্য এই সনদ লেখার সময় কোন বানান অনুসরণ করব?',
        answer:
          'বর, কনে এবং তাঁদের পিতা-মাতার ইংরেজি নাম ও জন্ম তারিখ অবশ্যই পাসপোর্ট অথবা এনআইডি কার্ডের সাথে অক্ষরে অক্ষরে মিলিয়ে লিখতে হবে। বানানে সামান্য পার্থক্য থাকলে দূতাবাসের যাচাইয়ে আবেদন আটকে যেতে পারে।',
      },
      {
        question: 'বহি নম্বর ও ভলিউম নম্বর না জানলে কোথায় পাব?',
        answer:
          'আপনার মূল নিকাহনামা বা কাবিননামার উপরের অংশে কিংবা কাজী অফিসের রসিদে রেজিস্ট্রেশন নম্বর, বালাম/ভলিউম নম্বর ও পৃষ্ঠা নম্বর লেখা থাকে। যে কাজীর অধীনে বিয়ে হয়েছে তাঁর অফিসে বিয়ের তারিখ ও নাম জানালে নম্বরটি পাওয়া যায়।',
      },
      {
        question: 'অনলাইনে এই ফরম পূরণ করলে আমার ব্যক্তিগত তথ্য কি কোথাও সংরক্ষিত হয়?',
        answer:
          'না। আপনার লেখা সব তথ্য কেবল আপনার নিজস্ব ব্রাউজারেই থাকে এবং PDF বা Word ফাইল সরাসরি আপনার ডিভাইসে তৈরি হয়।',
      },
    ],
  },

  // 3. Husband Divorce Notice (Muslim Family Laws Ordinance 1961, Section 7(1))
  {
    id: 'divorce-notice-form',
    slug: 'divorce-notice-form',
    categoryId: 'marriage-family-law',
    title: 'Husband Divorce Notice Form (Section 7(1) — Muslim Family Laws Ordinance 1961)',
    bengaliTitle: 'স্বামী কর্তৃক তালাকের নোটিশ ফরম (১৯৬১ সালের মুসলিম পারিবারিক আইন ধারা ৭(১))',
    authority: '১৯৬১ সালের মুসলিম পারিবারিক আইন অধ্যাদেশ · ধারা ৭(১)',
    formCode: 'ধারা ৭(১) — স্বামী কর্তৃক নোটিশ',
    templateVariant: 'husband-divorce-notice-7-1',
    customPageCount: 1,
    shortDescription:
      '১৯৬১ সালের মুসলিম পারিবারিক আইনের ৭(১) ধারা অনুযায়ী স্বামী কর্তৃক তালাকের আসল আইনি নোটিশ অনলাইনে বাংলায় পূরণ করুন এবং প্রিন্ট-রেডি A4 PDF বা Word (.docx) ডাউনলোড করুন।',
    supportsSignature: true,
    logoMode: 'none',
    searchKeywords: [
      'স্বামী কর্তৃক তালাকের নোটিশ ফরম pdf',
      'তালাকের নোটিশ ফরম বাংলাদেশ',
      'মুসলিম পারিবারিক আইন ধারা ৭(১) তালাক নোটিশ',
      'husband divorce notice bangladesh pdf',
      'তালাকে বায়েন নোটিশ ফরম',
      'ডিভোর্স নোটিশ ফরম word',
    ],
    customFields: HUSBAND_DIVORCE_NOTICE_FIELDS,
    sampleValues: {
      recipientAddress: 'চেয়ারম্যান, ৫ নং রসুলপুর ইউনিয়ন পরিষদ, দেবিদ্বার, কুমিল্লা',
      noticeDate: '২৫/০৩/২০২৬',
      husbandName: 'মোঃ রাশেদুল ইসলাম',
      husbandFather: 'মোঃ আব্দুর রহমান',
      husbandMother: 'হালিমা খাতুন',
      husbandAddress: 'গ্রাম: রসুলপুর, ডাকঘর: রসুলপুর, থানা: দেবিদ্বার, জেলা: কুমিল্লা',
      marriageDate: '১২/০২/২০২১',
      wifeName: 'মোছাঃ সুমাইয়া আক্তার',
      wifeFather: 'মোঃ জহিরুল ইসলাম',
      wifeMother: 'রোকেয়া বেগম',
      wifeAddress: 'গ্রাম: জাফরগঞ্জ, ডাকঘর: জাফরগঞ্জ, থানা: দেবিদ্বার, জেলা: কুমিল্লা',
      divorceReason:
        'উভয়ের মধ্যে দীর্ঘদিন বনিবনা না হওয়া, পারিবারিক অশান্তি এবং একাধিকবার মীমাংসার চেষ্টা সত্ত্বেও একত্রে বসবাস অসম্ভব হইয়া পড়া',
      talakCount: '১ (এক)',
      copy1: 'মোছাঃ সুমাইয়া আক্তার (স্ত্রী), সাং: জাফরগঞ্জ, দেবিদ্বার, কুমিল্লা',
      copy2: 'চেয়ারম্যান / সালিশি পরিষদ কর্মকর্তা, ৫ নং রসুলপুর ইউনিয়ন পরিষদ',
      copy3: 'সংশ্লিষ্ট মুসলিম বিবাহ ও তালাক রেজিস্ট্রার (কাজী), দেবিদ্বার, কুমিল্লা',
      witness1: 'মোঃ সাইফুল ইসলাম, পিতা: আঃ মালেক, সাং: রসুলপুর, কুমিল্লা',
      witness2: 'মোঃ কামাল হোসেন, পিতা: নুরুল হক, সাং: রসুলপুর, কুমিল্লা',
      witness3: 'মোঃ নাজমুল হাসান, পিতা: রফিক মিয়া, সাং: রসুলপুর, কুমিল্লা',
    },
    seoTitle: 'স্বামী কর্তৃক তালাকের নোটিশ ফরম (ধারা ৭(১)) — PDF ও Word ডাউনলোড | VibeDesk',
    seoDescription:
      '১৯৬১ সালের মুসলিম পারিবারিক আইনের ৭(১) ধারা মতে স্বামী কর্তৃক তালাকের নোটিশ ফরম অনলাইনে বাংলায় পূরণ করুন এবং খালি বা পূরণকৃত PDF ও Word ফাইল ডাউনলোড করুন।',
    customGuidance: {
      overviewBn:
        'বাংলাদেশের ১৯৬১ সালের মুসলিম পারিবারিক আইন অধ্যাদেশের ৭(১) ধারা অনুযায়ী কোনো স্বামী স্ত্রীকে তালাক দিতে চাইলে কেবল মুখে তালাক উচ্চারণ করা আইনিভাবে যথেষ্ট নয়। তালাক ঘোষণার পরপরই নির্ধারিত ফরমে লিখিত নোটিশ সংশ্লিষ্ট স্থানীয় পরিষদের চেয়ারম্যান (ইউনিয়ন পরিষদ চেয়ারম্যান, পৌরসভা মেয়র বা সিটি কর্পোরেশনের আঞ্চলিক নির্বাহী কর্মকর্তা/সালিশি পরিষদ) বরাবর পাঠাতে হয় এবং একই নোটিশের একটি অনুলিপি স্ত্রীকে রেজিস্টার্ড ডাকযোগে (এডি সহ) প্রেরণ করতে হয়। চেয়ারম্যান নোটিশ পাওয়ার তারিখ থেকে ৯০ দিন অতিবাহিত না হওয়া পর্যন্ত তালাক কার্যকর হয় না।',
      requiredDocsBn: [
        'স্বামীর জাতীয় পরিচয়পত্র (NID) কপি ও মূল কাবিননামার (নিকাহনামা) সত্যায়িত ফটোকপি',
        'নিকাহ রেজিস্ট্রারের (কাজী) কার্যালয়ে সম্পাদিত তালাকের হলফনামা বা রেজিস্ট্রির প্রাথমিক কপি (প্রযোজ্য ক্ষেত্রে)',
        'স্ত্রী ও সংশ্লিষ্ট চেয়ারম্যান/মেয়র বরাবর রেজিস্টার্ড ডাকযোগে (AD সহ) নোটিশ পাঠানোর ডাক রসিদ সংরক্ষণ',
        'দুই বা তিনজন প্রাপ্তবয়স্ক সাক্ষীর নাম, ঠিকানা ও স্বাক্ষর',
      ],
      submissionChannelBn:
        'প্রিন্ট করা ও স্বাক্ষরিত নোটিশটি সাধারণত রেজিস্টার্ড ডাকযোগে (Acknowledgement Due সহ) স্ত্রী বসবাসরত এলাকার ইউনিয়ন পরিষদ চেয়ারম্যান, পৌরসভার মেয়র অথবা সিটি কর্পোরেশনের সংশ্লিষ্ট আঞ্চলিক কার্যালয়ের (সালিশি পরিষদ) নিকট পাঠাতে হয় এবং একই তারিখে স্ত্রীকে একটি কপি পাঠাতে হয়। নোটিশ পাওয়ার ৩০ দিনের মধ্যে চেয়ারম্যান সালিশি পরিষদ গঠন করে সমঝোতার জন্য উভয় পক্ষকে ৩টি নোটিশ দেন।',
      disclaimerBn:
        'আইনি সতর্কতা: তালাক একটি সংবেদনশীল পারিবারিক ও আইনি প্রক্রিয়া। এই ফরমটি ১৯৬১ সালের মুসলিম পারিবারিক আইন ধারা ৭(১)-এর প্রচলিত কাঠামো অনুযায়ী খসড়া তৈরির জন্য দেওয়া হয়েছে। চূড়ান্ত পদক্ষেপ নেওয়ার আগে সংশ্লিষ্ট নিকাহ রেজিস্ট্রার বা অভিজ্ঞ আইনজীবীর পরামর্শ নেওয়া শ্রেয়; স্ত্রী গর্ভবতী থাকলে সন্তান প্রসব না হওয়া পর্যন্ত তালাক কার্যকর হয় না।',
    },
    customFaqs: [
      {
        question: 'স্বামী কর্তৃক তালাকের নোটিশ পাঠানোর কত দিন পর তালাক কার্যকর হয়?',
        answer:
          '১৯৬১ সালের মুসলিম পারিবারিক আইনের ৭(৩) ধারা অনুযায়ী স্থানীয় চেয়ারম্যান বা মেয়রের কার্যালয়ে লিখিত নোটিশ পৌঁছানোর তারিখ থেকে ৯০ দিন পূর্ণ হলে তালাক চূড়ান্তভাবে কার্যকর হয়—যদি এর মধ্যে তালাক প্রত্যাহার করা না হয়। স্ত্রী গর্ভবতী হলে ৯০ দিন অথবা সন্তান প্রসব—যেটি পরে ঘটে তখন কার্যকর হয়।',
      },
      {
        question: 'তালাকের নোটিশ কোন এলাকার চেয়ারম্যান বা সিটি কর্পোরেশনে পাঠাতে হয়?',
        answer:
          'আইনি নিয়ম অনুযায়ী স্ত্রী বর্তমানে যে ইউনিয়ন পরিষদ, পৌরসভা বা সিটি কর্পোরেশন এলাকায় বসবাস করছেন সেই এলাকার চেয়ারম্যান বা আঞ্চলিক নির্বাহী কর্মকর্তা বরাবর নোটিশ পাঠাতে হয়, যাতে সালিশি পরিষদের শুনানিতে স্ত্রীর উপস্থিতি নিশ্চিত করা সহজ হয়।',
      },
      {
        question: 'নোটিশ না পাঠিয়ে শুধু মুখে তালাক দিলে কি আইনগতভাবে তালাক হয়?',
        answer:
          'না। বাংলাদেশের প্রচলিত আইনে ৭(১) ধারা অনুযায়ী চেয়ারম্যানকে লিখিত নোটিশ এবং স্ত্রীকে তার কপি না দিলে তালাক আইনগতভাবে কার্যকর হয় না এবং এটি আইনের অধীনে দণ্ডনীয় অপরাধ হিসেবে বিবেচিত হতে পারে।',
      },
      {
        question: 'স্ত্রী যদি তালাক দিতে চান তবে কি একই ফরম ব্যবহার করবেন?',
        answer:
          'না। স্ত্রীর ক্ষেত্রে কাবিননামার ১৮ নং কলামের ক্ষমতাবলে “স্ত্রী কর্তৃক তালাকের নোটিশ (তালাকে তাফউইজ)” ফরম ব্যবহার করতে হয়, যা VibeDesk-এর এই বিভাগেই আলাদাভাবে দেওয়া আছে।',
      },
    ],
  },

  // 4. Wife Divorce Notice (NEW — Section 7(1) & Kabinnama Clause 18 Talak-e-Tafweez)
  {
    id: 'wife-divorce-notice-form',
    slug: 'wife-divorce-notice-form',
    categoryId: 'marriage-family-law',
    title: 'Wife Divorce Notice Form (Talak-e-Tafweez — Section 7(1) & Clause 18)',
    bengaliTitle: 'স্ত্রী কর্তৃক তালাকের নোটিশ ফরম (তালাকে তাফউইজ — কলাম ১৮ ও ধারা ৭(১))',
    authority: '১৯৬১ সালের মুসলিম পারিবারিক আইন · ধারা ৭(১) ও নিকাহনামার ১৮ নং কলাম',
    formCode: 'ধারা ৭(১) — স্ত্রী কর্তৃক তালাক নোটিশ',
    templateVariant: 'wife-divorce-notice-7-1',
    customPageCount: 1,
    shortDescription:
      'নিকাহনামার ১৮ নং কলামের অর্পিত ক্ষমতাবলে (তালাকে তাফউইজ) এবং ১৯৬১ সালের মুসলিম পারিবারিক আইনের ৭(১) ধারা মতে স্ত্রী কর্তৃক তালাকের আসল নোটিশ অনলাইনে পূরণ ও PDF/Word ডাউনলোড করুন।',
    supportsSignature: true,
    logoMode: 'none',
    searchKeywords: [
      'স্ত্রী কর্তৃক তালাকের নোটিশ ফরম pdf',
      'স্ত্রী কর্তৃক তালাক গ্রহণের নোটিশ',
      'তালাকে তাফউইজ নোটিশ ফরম',
      'wife divorce notice bangladesh pdf',
      'কাবিননামার ১৮ নং কলাম তালাক নোটিশ',
      'মেয়ের পক্ষ থেকে ডিভোর্স নোটিশ ফরম',
    ],
    customFields: WIFE_DIVORCE_NOTICE_FIELDS,
    sampleValues: {
      balamNo: '০৪/২০২৬',
      pageNo: '২২',
      recipientAddress: 'চেয়ারম্যান, সালিশি পরিষদ / আঞ্চলিক নির্বাহী কর্মকর্তা, ঢাকা উত্তর সিটি কর্পোরেশন',
      noticeDate: '২৫/০৩/২০২৬',
      wifeName: 'মোছাঃ ফারজানা আক্তার',
      wifeFather: 'মোঃ আব্দুল মান্নান',
      wifeMother: 'সেলিনা বেগম',
      wifePermanentAddress: 'গ্রাম: শিমুলিয়া, ডাকঘর: আশুলিয়া, থানা: আশুলিয়া, জেলা: ঢাকা',
      wifePresentAddress: 'বাড়ি-১৮, রোড-০৩, সেক্টর-১১, উত্তরা, ঢাকা-১২৩০',
      marriageDate: '১৫/১১/২০২০',
      husbandName: 'মোঃ ইমরান হোসেন',
      husbandFather: 'মোঃ সিরাজুল ইসলাম',
      husbandMother: 'মনোয়ারা খাতুন',
      husbandPermanentAddress: 'গ্রাম: ভাওয়াল, ডাকঘর: জয়দেবপুর, থানা: সদর, জেলা: গাজীপুর',
      husbandPresentAddress: 'বাড়ি-০৯, রোড-০৫, টঙ্গী, গাজীপুর',
      divorceReason:
        'দীর্ঘদিন যাবৎ ভরণপোষণ না দেওয়া, দুর্ব্যবহার ও দাম্পত্য জীবনে চরম অমিল—যাহা নিকাহনামার ১৮ নং কলামের শর্তানুযায়ী তালাকে তাফউইজ গ্রহণের পর্যাপ্ত কারণ',
      copy1: 'মোঃ ইমরান হোসেন (স্বামী), বাড়ি-০৯, রোড-০৫, টঙ্গী, গাজীপুর',
      copy2: 'আঞ্চলিক নির্বাহী কর্মকর্তা / সালিশি পরিষদ, অঞ্চল-১, উত্তরা, ঢাকা',
      copy3: 'মুসলিম বিবাহ ও তালাক রেজিস্ট্রার (কাজী), ওয়ার্ড নং-০১, উত্তরা, ঢাকা',
      witness1: 'মোঃ রফিকুল ইসলাম, পিতা: মৃত আঃ খালেক, উত্তরা, ঢাকা',
      witness2: 'মোছাঃ তানিয়া সুলতানা, পিতা: মোঃ আব্দুল মান্নান, আশুলিয়া, ঢাকা',
      witness3: 'মোঃ জাহাঙ্গীর আলম, পিতা: মোঃ নুরুল ইসলাম, উত্তরা, ঢাকা',
    },
    seoTitle: 'স্ত্রী কর্তৃক তালাকের নোটিশ ফরম (তালাকে তাফউইজ, ধারা ৭(১)) — PDF ও Word | VibeDesk',
    seoDescription:
      'কাবিননামার ১৮ নং কলামের ক্ষমতাবলে ও ১৯৬১ সালের মুসলিম পারিবারিক আইনের ৭(১) ধারা মতে স্ত্রী কর্তৃক তালাক গ্রহণের আসল নোটিশ ফরম পূরণ, খালি PDF ও Word ডাউনলোড করুন।',
    customGuidance: {
      overviewBn:
        'কাবিননামার (নিকাহনামা) ১৮ নং কলামে স্বামী যদি স্ত্রীকে তালাক প্রদানের ক্ষমতা (তালাকে তাফউইজ) অর্পণ করে থাকেন, তবে স্ত্রী নিজ উদ্যোগেই বৈবাহিক সম্পর্ক বিচ্ছেদ করতে পারেন। এর জন্য প্রথমে কোনো নিকাহ রেজিস্ট্রারের (কাজী) মাধ্যমে বা আইনজীবীর সহায়তায় তালাক ঘোষণা করে ১৯৬১ সালের মুসলিম পারিবারিক আইনের ৭(১) ও ৮ ধারা অনুযায়ী লিখিত নোটিশ সংশ্লিষ্ট স্থানীয় চেয়ারম্যান/মেয়র/সিটি কর্পোরেশন সালিশি পরিষদ এবং স্বামীর ঠিকানায় রেজিস্টার্ড ডাকযোগে পাঠাতে হয়। নোটিশ প্রাপ্তির ৯০ দিন পূর্ণ হলে তালাক চূড়ান্তভাবে কার্যকর হয়।',
      requiredDocsBn: [
        'মূল নিকাহনামার (কাবিননামা) সত্যায়িত কপি—বিশেষ করে ১৮ নং কলামে তালাকের ক্ষমতা অর্পণের স্পষ্ট প্রমাণ',
        'স্ত্রীর জাতীয় পরিচয়পত্র (NID) কপি ও ২–৩ জন প্রাপ্তবয়স্ক সাক্ষীর নাম-ঠিকানা',
        'কাজী অফিসের বালাম/পৃষ্ঠা নম্বর (যদি কাজীর মাধ্যমে তালাক রেজিস্ট্রি শুরু হয়ে থাকে) এবং রেজিস্টার্ড ডাক রসিদ (AD সহ)',
      ],
      submissionChannelBn:
        'স্বাক্ষরিত নোটিশের মূল কপি স্বামীর বর্তমান ও স্থায়ী ঠিকানায় এবং একটি কপি সংশ্লিষ্ট ইউনিয়ন পরিষদ চেয়ারম্যান, পৌরসভা মেয়র বা সিটি কর্পোরেশনের সালিশি পরিষদ কার্যালয়ে রেজিস্টার্ড ডাকযোগে (এডি সহ) প্রেরণ করতে হয়। ৯০ দিন অতিক্রান্ত হওয়ার পর কাজী অফিসে চূড়ান্ত তালাক নিবন্ধন (বাংলাদেশ ফরম নং ১৬০৫ বি) ও তালাক সনদ (ফরম ‘ছ ১’) গ্রহণ করতে হয়।',
      disclaimerBn:
        'আইনি সতর্কতা: কাবিননামার ১৮ নং কলামে ক্ষমতা দেওয়া না থাকলে এই নোটিশ প্রযোজ্য নয়; সেক্ষেত্রে পারিবারিক আদালতে বিচ্ছেদের মামলা করতে হয়। চূড়ান্ত আইনি প্রক্রিয়ার জন্য সংশ্লিষ্ট কাজী বা পারিবারিক আইনজীবীর পরামর্শ নিন।',
    },
    customFaqs: [
      {
        question: 'স্ত্রী তালাকে তাফউইজ দিলে কি তিনি দেনমোহরের টাকা পাবেন?',
        answer:
          'হ্যাঁ। বাংলাদেশের প্রচলিত পারিবারিক আইন ও উচ্চ আদালতের নজির অনুযায়ী কাবিননামার ১৮ নং কলামের ক্ষমতাবলে স্ত্রী তালাকে তাফউইজ গ্রহণ করলে তাঁর অপরিশোধিত সম্পূর্ণ দেনমোহর (মুয়াজ্জল ও মু’অজ্জল) এবং ইদ্দতকালীন ভরণপোষণের অধিকার বহাল থাকে।',
      },
      {
        question: 'কাবিননামার ১৮ নং কলাম খালি বা কাটা থাকলে স্ত্রী কীভাবে তালাক দেবেন?',
        answer:
          '১৮ নং কলামে ক্ষমতা অর্পণ করা না থাকলে স্ত্রী সরাসরি তালাকে তাফউইজের নোটিশ দিতে পারেন না। সেক্ষেত্রে ১৯৩৯ সালের মুসলিম বিবাহ বিচ্ছেদ আইন অনুযায়ী পারিবারিক আদালতে মামলা করে অথবা স্বামীর সম্মতিতে খোলা তালাকের মাধ্যমে বিচ্ছেদ করতে হয়।',
      },
      {
        question: 'স্ত্রী কর্তৃক তালাকের নোটিশে “বালাম নং ও পৃষ্ঠা নং” ঘর কি পূরণ করা বাধ্যতামূলক?',
        answer:
          'কাজী অফিসের মাধ্যমে তালাক রেজিস্ট্রি ও নোটিশ প্রস্তুত করা হলে কাজী তাঁর ৪ নং রেজিস্টারের বালাম ও পৃষ্ঠা নম্বর সেখানে লেখেন। ব্যক্তিগত খসড়ার ক্ষেত্রে ঘরটি খালি রেখে প্রিন্ট করে কাজী অফিসে পূরণ করানো যায়।',
      },
      {
        question: 'তালাকের নোটিশ দেওয়ার ৯০ দিন পর কী করতে হয়?',
        answer:
          '৯০ দিনের মধ্যে সালিশি পরিষদের মাধ্যমে মীমাংসা না হলে এবং নোটিশ প্রত্যাহার না করা হলে সংশ্লিষ্ট কাজী অফিসে গিয়ে চূড়ান্ত তালাকনামা (ফরম ১৬০৫ বি) ও দ্বিভাষিক তালাক সনদ (ফরম ‘ছ ১’) সংগ্রহ করে রাখা জরুরি।',
      },
    ],
  },

  // 5. Talak-e-Tafweez Register Form 1605-B (Upgraded existing divorce-talaknama-form)
  {
    id: 'divorce-talaknama-form',
    slug: 'divorce-talaknama-form',
    categoryId: 'marriage-family-law',
    title: 'Talaknama / Talak-e-Tafweez Register Form (Bangladesh Form 1605-B)',
    bengaliTitle: 'তালাকনামা ও তালাকে-তফউইজ রেজিস্টার ফরম (বাংলাদেশ ফরম নং ১৬০৫ বি)',
    authority: 'মুসলিম বিবাহ ও তালাক রেজিস্ট্রার · ৪ নং রেজিস্টারী বহির দাখেলার নকল',
    formCode: 'বাংলাদেশ ফরম নং ১৬০৫ বি (বহি নং ৪ / ডি)',
    templateVariant: 'talak-tafweez-1605b',
    customPageCount: 2,
    shortDescription:
      'বাংলাদেশ ফরম নং ১৬০৫ বি-এর ১১টি কলামসহ তালাকে-তফউইজের ডি চিহ্নিত ৪ নং রেজিস্টারী বহির দাখেলার আসল ২ পৃষ্ঠার নকল অনলাইনে পূরণ ও PDF/Word ডাউনলোড করুন।',
    supportsSignature: false,
    logoMode: 'none',
    searchKeywords: [
      'বাংলাদেশ ফরম নং ১৬০৫ বি',
      'তালাকনামা ফরম pdf',
      'তালাকে তফউইজ ফরম ১৬০৫ বি',
      'তালাকে তাফউইজ ফরম',
      'talaknama form 1605 b bangladesh',
      'ডিভোর্স পেপার খালি ফরম',
      '৪ নং রেজিস্টারী বহির দাখেলার নকল',
    ],
    customFields: TALAK_1605B_FIELDS,
    sampleValues: {
      col1_serialNo: '০৯/২০২৬',
      col2_husbandDetails:
        'মোঃ ইমরান হোসেন, পিতা: মোঃ সিরাজুল ইসলাম, সাং: ভাওয়াল, ডাকঘর: জয়দেবপুর, থানা: সদর, জেলা: গাজীপুর',
      col3_wifeDetails:
        'মোছাঃ ফারজানা আক্তার, পিতা: মোঃ আব্দুল মান্নান, সাং: শিমুলিয়া, ডাকঘর: আশুলিয়া, থানা: আশুলিয়া, জেলা: ঢাকা',
      col4_identifierDetails:
        'মোঃ তৌহিদুল ইসলাম, পিতা: মোঃ আব্দুল মান্নান, সাং: শিমুলিয়া, আশুলিয়া, ঢাকা (সম্পর্ক: স্ত্রীর আপন বড় ভাই)',
      col5_proofDocuments:
        'বিবাহ নিবন্ধন বহি নং-০২, পৃষ্ঠা নং-৪৫, তারিখ ১৫/১১/২০২০ খ্রি. মূলে সত্যায়িত নিকাহনামার ১৮ নং কলাম উপস্থাপন করা হইয়াছে।',
      col6_tafweezDate: '২৫/০৩/২০২৬ খ্রি. (১১ চৈত্র ১৪৩২ বঙ্গাব্দ)',
      col7_dower: '৪,০০,০০০/- (চার লক্ষ) টাকা মাত্র',
      col8_placeOfTafweez: 'ওয়ার্ড নং-০১, উত্তরা, থানা: উত্তরা পশ্চিম, জেলা: ঢাকা',
      col9_houseOwner: 'অত্র কাজী অফিস (কাজী মোঃ আব্দুল মতিন, পিতা: মৃত আঃ গফুর)',
      col10_witnesses:
        '১। মোঃ রফিকুল ইসলাম, পিতা: মৃত আঃ খালেক, সাং: সেক্টর-১১, উত্তরা, ঢাকা\n২। মোঃ জাহাঙ্গীর আলম, পিতা: মোঃ নুরুল ইসলাম, সাং: সেক্টর-৭, উত্তরা, ঢাকা',
      col11_regDate: '২৪/০৬/২০২৬ খ্রি.',
    },
    seoTitle: 'তালাকনামা ফরম ১৬০৫ বি (তালাকে-তফউইজ ৪ নং বহির নকল) — PDF ও Word | VibeDesk',
    seoDescription:
      'বাংলাদেশ ফরম নং ১৬০৫ বি-এর ১১টি কলামসহ তালাকে-তফউইজের ডি চিহ্নিত ৪ নং রেজিস্টারী বহির দাখেলার নকল অনলাইনে পূরণ, খালি PDF ও Word (.docx) ডাউনলোড করুন।',
    customGuidance: {
      overviewBn:
        'বাংলাদেশে স্ত্রী যখন নিকাহনামার ১৮ নং কলামের ক্ষমতাবলে তালাকে-তফউইজ গ্রহণ করেন, তখন কাজী অফিসে তা “ডি চিহ্নিত ৪ নং রেজিস্টারী বহি”-তে নথিভুক্ত করা হয় এবং তার সত্যায়িত নকল বাংলাদেশ ফরম নং ১৬০৫ বি-তে ইস্যু করা হয়। সরকারি এই ফরমে মোট ১১টি নির্দিষ্ট কলাম রয়েছে—যেখানে স্বামী-স্ত্রীর নাম ও সাকিন, স্ত্রীকে সনাক্তকারীর বিবরণ ও আত্মীয়তা, ক্ষমতা প্রমাণের দলিল (কাবিননামার ১৮ নং কলাম), তালাকের তারিখ, মহরাণা, স্থান, সাক্ষীদের তথ্য এবং রেজিস্ট্রির তারিখ লিপিবদ্ধ থাকে।',
      requiredDocsBn: [
        'সত্যায়িত মূল নিকাহনামা (১৮ নং কলামে তালাকের ক্ষমতা অর্পণের প্রমাণসহ)',
        'স্ত্রী ও স্বামী উভয়ের জাতীয় পরিচয়পত্র (NID) বা জন্ম সনদের কপি',
        'স্ত্রীকে সনাক্তকারী ব্যক্তি (সাধারণত পিতা, ভাই বা নিকটাত্মীয়) এবং সাক্ষীদের এনআইডি কপি',
        'চেয়ারম্যান/সালিশি পরিষদ বরাবর প্রেরিত তালাকের নোটিশ ও ৯০ দিন অতিক্রান্ত হওয়ার প্রমাণপত্র',
      ],
      submissionChannelBn:
        'এই ১১ কলামের ফরমটি কেবল কাজী অফিসের ৪ নং রেজিস্টারের তথ্য প্রস্তুতি, খসড়া যাচাই বা খালি ফরম মুদ্রণের জন্য। আইনগতভাবে বৈধ তালাকনামা (সত্যায়িত নকল) অবশ্যই লাইসেন্সপ্রাপ্ত মুসলিম বিবাহ ও তালাক রেজিস্ট্রারের স্বাক্ষর ও সীলসহ সংগ্রহ করতে হবে।',
      disclaimerBn:
        'সতর্কতা: VibeDesk কোনো সরকারি রেজিস্ট্রার অফিস নয়। ফরম ১৬০৫ বি-এর এই অনলাইন সংস্করণ কেবল খসড়া তৈরি ও প্রিন্টের সুবিধার্থে দেওয়া হয়েছে; চূড়ান্ত নকল সংশ্লিষ্ট কাজী অফিস থেকে সংগ্রহ করতে হবে।',
    },
    customFaqs: [
      {
        question: 'বাংলাদেশ ফরম নং ১৬০৫ বি এবং সাধারণ তালাকের নোটিশের মধ্যে পার্থক্য কী?',
        answer:
          'তালাকের নোটিশ (ধারা ৭(১)) হলো চেয়ারম্যান ও স্বামী/স্ত্রীকে জানানোর প্রাথমিক আইনি চিঠি। আর বাংলাদেশ ফরম নং ১৬০৫ বি হলো কাজী অফিসের ৪ নং রেজিস্টারী বহির (ডি চিহ্নিত) ১১ কলামের আনুষ্ঠানিক দাখেলার নকল বা তালাকনামা।',
      },
      {
        question: 'ফরম ১৬০৫ বি-এর ৪ নং ও ৫ নং কলামে কী লিখতে হয়?',
        answer:
          '৪ নং কলামে কাজীর সামনে যে ব্যক্তি স্ত্রীকে সনাক্ত করেছেন তাঁর নাম, পিতার নাম, ঠিকানা ও স্ত্রীর সাথে সম্পর্ক লিখতে হয়। ৫ নং কলামে স্বামী যে তালাকের ক্ষমতা স্ত্রীকে দিয়েছেন তার প্রমাণ হিসেবে নিকাহনামার বই নম্বর, পৃষ্ঠা নম্বর ও ১৮ নং কলামের বিবরণ লিখতে হয়।',
      },
      {
        question: '১১টি কলাম কি ২ পৃষ্ঠার A4 কাগজে সাজানো অবস্থায় PDF পাওয়া যাবে?',
        answer:
          'হ্যাঁ। সরকারি ফরম ১৬০৫ বি-এর আসল ২ পাতার বিন্যাস অনুযায়ী ১ম পৃষ্ঠায় কলাম ১ থেকে ৫ এবং ২য় পৃষ্ঠায় কলাম ৬ থেকে ১১ ও নির্ধারিত স্বাক্ষরের ঘর পরিচ্ছন্নভাবে সাজিয়ে PDF ও Word ডাউনলোড করা যায়।',
      },
      {
        question: 'রেজিস্ট্রির পর আলাদা করে কি তালাক সনদ (ফরম ছ ১) নিতে হয়?',
        answer:
          'হ্যাঁ। ২০২৫ সালের নতুন গেজেট অনুযায়ী পাসপোর্ট, পুনর্বিবাহ বা বিদেশের কাগজপত্রে জমা দেওয়ার জন্য তালাকনামার পাশাপাশি দ্বিভাষিক তালাক সনদ (ফরম ‘ছ ১’) অথবা ইংরেজি ডিভোর্স সার্টিফিকেট সংগ্রহ করা খুবই সহায়ক।',
      },
    ],
  },

  // 6. Divorce Certificate Form 'ছ ১' / Form 'G 1' (NEW — Bangladesh Gazette April 7, 2025)
  {
    id: 'divorce-certificate-form-g1',
    slug: 'divorce-certificate-form-g1',
    categoryId: 'marriage-family-law',
    title: 'Certificate of Divorce (Form G 1 — Bangladesh Gazette 2025)',
    bengaliTitle: 'তালাক সনদ ফরম ‘ছ ১’ (Certificate of Divorce — Form G 1, গেজেট ২০২৫)',
    authority: 'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার · নিকাহ রেজিস্ট্রারের কার্যালয় (বিধি ২৭(১ক)(খ))',
    formCode: 'ফরম ‘ছ ১’ / Form ‘G 1’',
    templateVariant: 'divorce-certificate-g1',
    customPageCount: 1,
    shortDescription:
      'বাংলাদেশ গেজেট (অতিরিক্ত, ৭ এপ্রিল ২০২৫) অনুযায়ী দ্বিভাষিক সরকারি তালাক সনদ ফরম ‘ছ ১’ (Form G 1) অনলাইনে পূরণ, A4 প্রিভিউ এবং PDF ও Word (.docx) ডাউনলোড করুন।',
    supportsSignature: false,
    logoMode: 'none',
    searchKeywords: [
      'তালাক সনদ ফরম ছ ১',
      'form g 1 divorce certificate bangladesh',
      'certificate of divorce bangladesh gazette 2025',
      'তালাক সনদ ফরম pdf',
      'ডিভোর্স সার্টিফিকেট ফরম বাংলাদেশ ২০২৫',
      'rule 27 1a b divorce certificate',
    ],
    customFields: DIVORCE_CERT_G1_FIELDS,
    sampleValues: {
      jurisdiction: 'ওয়ার্ড নং-০১, ঢাকা উত্তর সিটি কর্পোরেশন / Ward 01, DNCC',
      officeAddress: 'সেক্টর-১১, উত্তরা, ঢাকা-১২৩০ / Uttara, Dhaka-1230',
      issueNumber: 'DC-2026/0192',
      issueDate: '26/06/2026',
      groomName: 'মোঃ ইমরান হোসেন / MD. IMRAN HOSSAIN',
      groomFather: 'মোঃ সিরাজুল ইসলাম / MD. SIRAJUL ISLAM',
      groomMother: 'মনোয়ারা খাতুন / MONOWARA KHATUN',
      groomAddress: 'বাড়ি-০৯, রোড-০৫, টঙ্গী, গাজীপুর',
      groomDob: '10/07/1993',
      brideName: 'মোছাঃ ফারজানা আক্তার / MOST. FARZANA AKTER',
      brideFather: 'মোঃ আব্দুল মান্নান / MD. ABDUL MANNAN',
      brideMother: 'সেলিনা বেগম / SELINA BEGUM',
      brideAddress: 'বাড়ি-১৮, রোড-০৩, সেক্টর-১১, উত্তরা, ঢাকা',
      brideDob: '18/02/1997',
      marriageDate: '15/11/2020',
      marriageRegDate: '15/11/2020',
      divorcePronouncedDate: '25/03/2026',
      divorceEffectedDate: '23/06/2026',
      divorceRegDate: '24/06/2026',
      regNumber: '09/2026',
      bookNumber: 'D-04',
      volumeNumber: 'Vol-02',
      pageNumber: '22',
      year: '2026',
      registrarNameMobile: 'কাজী মোঃ আব্দুল মতিন · ০১৭১২-XXXXXX',
    },
    seoTitle: 'তালাক সনদ ফরম ‘ছ ১’ (Form G 1) — গেজেট ২০২৫ দ্বিভাষিক PDF ও Word | VibeDesk',
    seoDescription:
      'বাংলাদেশ গেজেট (৭ এপ্রিল ২০২৫) অনুযায়ী নতুন দ্বিভাষিক তালাক সনদ ফরম ‘ছ ১’ (Form G 1) অনলাইনে পূরণ করুন এবং খালি বা পূরণকৃত PDF ও Word ফাইল ডাউনলোড করুন।',
    customGuidance: {
      overviewBn:
        '৭ এপ্রিল ২০২৫ তারিখের অতিরিক্ত বাংলাদেশ গেজেট (পৃষ্ঠা ৩৩৫৭) অনুযায়ী মুসলিম বিবাহ ও তালাক (নিবন্ধন) বিধিমালা, ২০০৯-এর বিধি ২৭(১ক)(খ)-এ নতুন দ্বিভাষিক “তালাক সনদ — ফরম ‘ছ ১’ (Form ‘G 1’)” প্রবর্তন করা হয়েছে। এতে বাংলা ও ইংরেজি উভয় ভাষায় বর-কনের তথ্য, জন্ম তারিখ, বিবাহের তারিখ, তালাক ঘোষণার তারিখ, তালাক কার্যকরের তারিখ (৯০ দিন পর) এবং তালাক নিবন্ধনের বহি, ভলিউম ও পৃষ্ঠা নম্বর স্পষ্টভাবে উল্লেখ থাকে।',
      requiredDocsBn: [
        'তালাক নিবন্ধন বইয়ের (তালাকনামা) তথ্য অথবা নিবন্ধন নম্বর, ভলিউম ও পৃষ্ঠা নম্বর',
        '৯০ দিন ইদ্দত পূর্ণ হওয়ার পর সালিশি পরিষদ/চেয়ারম্যানের কার্যালয়ের তালাক কার্যকর সংক্রান্ত নথি (প্রযোজ্য ক্ষেত্রে)',
        'উভয় পক্ষের এনআইডি অথবা পাসপোর্টের কপি (সঠিক জন্ম তারিখ ও ইংরেজি বানান নিশ্চিত করতে)',
      ],
      submissionChannelBn:
        'তালাক নিবন্ধন সম্পন্ন করা সংশ্লিষ্ট নিকাহ রেজিস্ট্রারের (কাজী) কার্যালয় থেকে মূল রেজিস্টারের সাথে মিলিয়ে এই ফরম ‘ছ ১’-এ কাজীর স্বাক্ষর, নাম, মোবাইল নম্বর ও সীল সংগ্রহ করতে হয়।',
      disclaimerBn:
        'সতর্কতা: এটি বাংলাদেশ গেজেট ২০২৫-এর ফরম ‘ছ ১’-এর কাঠামো অনুযায়ী একটি খসড়া ও মুদ্রণ সহায়ক টুল। কাজী অফিসের নিবন্ধন ও স্বাক্ষর-সীল ব্যতীত এটি আনুষ্ঠানিক সনদ হিসেবে গণ্য হয় না।',
    },
    customFaqs: [
      {
        question: 'ফরম ‘ছ ১’-এ “তালাক ঘোষণার তারিখ” ও “তালাক কার্যকরের তারিখ” কেন আলাদা থাকে?',
        answer:
          'তালাকের নোটিশ প্রদানের তারিখ হলো “তালাক ঘোষণার তারিখ (Date of pronouncement of divorce)”। আর ১৯৬১ সালের মুসলিম পারিবারিক আইনের ৭(৩) ধারা অনুযায়ী চেয়ারম্যানের কার্যালয়ে নোটিশ পৌঁছানোর ৯০ দিন পর তালাক চূড়ান্ত হয়, যা “তালাক কার্যকরের তারিখ (Date of divorce effected)” ঘরে বসে।',
      },
      {
        question: 'পুনর্বিবাহ, পাসপোর্ট সংশোধন বা ভিসা আবেদনে কি ফরম ‘ছ ১’ গ্রহণযোগ্য?',
        answer:
          'হ্যাঁ। যেহেতু ২০২৫ সালের গেজেটকৃত ফরম ‘ছ ১’ সরকারিভাবেই বাংলা ও ইংরেজি দুই ভাষায় প্রণীত, তাই কাজীর স্বাক্ষর-সীল ও প্রযোজ্য ক্ষেত্রে পররাষ্ট্র মন্ত্রণালয়ের সত্যায়ন থাকলে এটি দেশে ও বিদেশে গ্রহণযোগ্য।',
      },
      {
        question: 'ভলিউম নম্বর বা বহি নম্বর সব ক্ষেত্রেই কি লিখতে হয়?',
        answer:
          'ফরমে বহি নম্বর ও ভলিউম নম্বরের পাশে “প্রযোজ্য ক্ষেত্রে (If applicable)” উল্লেখ আছে। যে কাজী অফিসে তালাক নিবন্ধিত হয়েছে সেখানকার রেজিস্টার অনুযায়ী নম্বরগুলো বসাতে হবে।',
      },
      {
        question: 'ফরম ‘ছ ১’-এর খালি কপি কি প্রিন্ট করে হাতে লেখা যাবে?',
        answer:
          'হ্যাঁ। উপরের “খালি PDF” বাটনে ক্লিক করে আপনি ২০২৫ সালের গেজেট ফরম্যাটের পরিচ্ছন্ন খালি ফরম নামিয়ে প্রিন্ট করতে পারেন অথবা Word (.docx) ফাইল সম্পাদনা করতে পারেন।',
      },
    ],
  },

  // 7. English Divorce Certificate (NEW — Kazi Office & Embassy Translation Format)
  {
    id: 'divorce-certificate-english',
    slug: 'divorce-certificate-english',
    categoryId: 'marriage-family-law',
    title: 'English Divorce Certificate Format (Bangladesh Kazi Office & Embassy)',
    bengaliTitle: 'ইংরেজি তালাক সনদ ফরম (English Divorce Certificate — কাজী অফিস ও দূতাবাস ফরম্যাট)',
    authority: 'Office of the Muslim Marriage & Divorce Registrar & Qazi, Bangladesh',
    formCode: 'English Divorce Certificate',
    templateVariant: 'divorce-certificate-en',
    customPageCount: 1,
    shortDescription:
      'ভিসা, ইমিগ্রেশন, পাসপোর্ট বা দূতাবাসের কাজের জন্য বাংলাদেশের প্রচলিত অফিশিয়াল বর্ডারযুক্ত ইংরেজি তালাক সনদ (English Divorce Certificate) খসড়া তৈরি করে PDF ও Word ডাউনলোড করুন।',
    supportsSignature: false,
    logoMode: 'none',
    searchKeywords: [
      'english divorce certificate format bangladesh',
      'divorce certificate bangladesh kazi office pdf',
      'ইংরেজি তালাক সনদ ফরম',
      'ডিভোর্স সার্টিফিকেট ইংরেজি ফরম্যাট word',
      'divorce certificate translation bangladesh embassy',
      'quazi office divorce certificate',
    ],
    customFields: DIVORCE_CERT_EN_FIELDS,
    sampleValues: {
      firstPartyName: 'FARZANA AKTER',
      firstPartyRelation: 'DAUGHTER OF',
      firstPartyFather: 'MD. ABDUL MANNAN',
      firstPartyMother: 'SELINA BEGUM',
      firstPartyAddress: 'HOUSE-18, ROAD-03, SECTOR-11, UTTARA, DHAKA-1230, BANGLADESH',
      secondPartyName: 'MD. IMRAN HOSSAIN',
      secondPartyRelation: 'SON OF',
      secondPartyFather: 'MD. SIRAJUL ISLAM',
      secondPartyMother: 'MONOWARA KHATUN',
      secondPartyAddress: 'VILL. BHAWAL, P.O. JOYDEBPUR, P.S. SADAR, DIST. GAZIPUR',
      noticeDate: '25/03/2026',
      divorceDate: '23/06/2026',
      registeredDate: '24/06/2026',
      serialNo: '09',
      bookNo: 'D-04',
      pageNo: '22',
      regYear: '2026',
      issueDate: '26/06/2026',
      registrarOfficeInfo: 'Ward No. 01, Dhaka North City Corporation, Uttara, Dhaka',
    },
    seoTitle: 'English Divorce Certificate Format Bangladesh (Kazi Office) — PDF & Word | VibeDesk',
    seoDescription:
      'বাংলাদেশ কাজী অফিসের প্রচলিত ইংরেজি তালাক সনদ (English Divorce Certificate) ফরম্যাট অনলাইনে পূরণ, খালি PDF ও Word (.docx) ডাউনলোড করুন ভিসা ও ইমিগ্রেশন প্রস্তুতির জন্য।',
    customGuidance: {
      overviewBn:
        'বিদেশি দূতাবাস, ইমিগ্রেশন, স্পাউস/ফ্যামিলি ভিসা কিংবা পাসপোর্টে বৈবাহিক অবস্থা হালনাগাদ করার সময় অনেকেই পুরোনো বাংলা তালাকনামার (বালাম বইয়ের নকল) একটি পরিচ্ছন্ন ইংরেজি তালাক সনদ (English Divorce Certificate) জমা দিতে চান। এই টুলটি বাংলাদেশের মুসলিম বিবাহ ও তালাক রেজিস্ট্রার (কাজী) কার্যালয়ের প্রচলিত ইংরেজি সনদ ফরম্যাট অনুযায়ী তৈরি—যেখানে উভয় পক্ষের পিতা-মাতার নাম, ঠিকানা, লিখিত নোটিশের তারিখ, তালাকের তারিখ এবং রেজিস্টারের সিরিয়াল, বই ও পৃষ্ঠা নম্বর স্পষ্টভাবে সাজানো থাকে।',
      requiredDocsBn: [
        'মূল বাংলা তালাকনামা (সত্যায়িত নকল) যেখানে সিরিয়াল নং, বই নং, পৃষ্ঠা নং ও রেজিস্ট্রির তারিখ রয়েছে',
        'উভয় পক্ষের পাসপোর্ট বা এনআইডি (ইংরেজি নামের বানান হুবহু মিল রাখার জন্য)',
        'সংশ্লিষ্ট কাজী অফিসের সত্যায়ন এবং বিদেশে ব্যবহারের ক্ষেত্রে নোটারি পাবলিক, আইন মন্ত্রণালয় ও পররাষ্ট্র মন্ত্রণালয়ের (MOFA) সত্যায়ন',
      ],
      submissionChannelBn:
        'অনলাইনে বানান যাচাই করে খসড়া বা খালি ফরম প্রস্তুতের পর তা সংশ্লিষ্ট মুসলিম বিবাহ ও তালাক রেজিস্ট্রার (কাজী)-এর স্বাক্ষর ও সীলসহ ইস্যু করিয়ে নিতে হবে। ২০২৫ সালের পর নিবন্ধিত তালাকের ক্ষেত্রে সরকারি গেজেটকৃত দ্বিভাষিক ফরম ‘ছ ১’ (Form G 1) ব্যবহার করা আরও উত্তম।',
      disclaimerBn:
        'সতর্কতা: VibeDesk কোনো কাজী অফিস বা সত্যায়নকারী কর্তৃপক্ষ নয়। এই ইংরেজি সার্টিফিকেট টেমপ্লেটটি কেবল খসড়া প্রস্তুতি ও বানান যাচাইয়ের সুবিধার্থে দেওয়া হয়েছে; সংশ্লিষ্ট রেজিস্ট্রারের স্বাক্ষর ও সীল ছাড়া এর কোনো আইনি কার্যকারিতা নেই।',
    },
    customFaqs: [
      {
        question: 'ইংরেজি তালাক সনদ আর ২০২৫ সালের ফরম ‘ছ ১’-এর মধ্যে কোনটি ব্যবহার করা ভালো?',
        answer:
          '৭ এপ্রিল ২০২৫-এর গেজেটের পর নিবন্ধিত তালাকের জন্য সরকারি দ্বিভাষিক ফরম ‘ছ ১’ (Form G 1) সবচেয়ে আধুনিক ও নির্ভরযোগ্য। তবে অনেক পুরোনো তালাকের ক্ষেত্রে বা নির্দিষ্ট দূতাবাসের ইংরেজি অনুবাদের চাহিদায় এই ক্লাসিক English Divorce Certificate ফরম্যাটটি এখনো ব্যাপকভাবে ব্যবহৃত হয়।',
      },
      {
        question: 'বিদেশে ইমিগ্রেশনের জন্য এই সনদ কীভাবে সত্যায়িত করতে হয়?',
        answer:
          'প্রথমে সংশ্লিষ্ট নিকাহ ও তালাক রেজিস্ট্রারের (কাজী) স্বাক্ষর ও সীল নিতে হয়। এরপর নোটারি পাবলিক, আইন মন্ত্রণালয় এবং সবশেষে পররাষ্ট্র মন্ত্রণালয় (MOFA / অ্যাপোস্টিল) থেকে সত্যায়ন করিয়ে দূতাবাসে জমা দিতে হয়।',
      },
      {
        question: 'ইংরেজি সনদে নামের বানান কি এনআইডি নাকি পাসপোর্ট অনুযায়ী লিখব?',
        answer:
          'বিদেশের কাজে ব্যবহার করলে অবশ্যই পাসপোর্টের নামের বানানের সাথে হুবহু মিলিয়ে লিখতে হবে। পাসপোর্ট ও মূল বাংলা তালাকনামায় নামের অমিল থাকলে আগে এফিডেভিট বা সংশোধনের বিষয়ে আইনজীবীর পরামর্শ নিন।',
      },
      {
        question: 'এই ইংরেজি ডিভোর্স সার্টিফিকেটের Word (.docx) ফাইল কি ডাউনলোড করা যাবে?',
        answer:
          'হ্যাঁ। উপরের “Word” বাটনে ক্লিক করে আপনি সম্পাদনাযোগ্য .docx ফাইল নামিয়ে মাইক্রোসফট ওয়ার্ডে প্রয়োজনমতো পরিবর্তন করতে পারবেন, অথবা সরাসরি প্রিন্ট-রেডি A4 PDF নিতে পারবেন।',
      },
    ],
  },
];
