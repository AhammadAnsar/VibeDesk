import type { SiteLocale } from '../context/LocaleContext';
import type { CategoryDefinition, ToolCategorySlug, ToolDefinition } from './toolRegistry';

export interface LocalizedPair {
  en: string;
  bn: string;
}

export interface LocalizedToolStrings {
  nameEn: string;
  nameBn: string;
  descEn: string;
  descBn: string;
}

export interface LocalizedCategoryStrings {
  nameEn: string;
  nameBn: string;
  shortNameEn: string;
  shortNameBn: string;
  descEn: string;
  descBn: string;
}

export const CATEGORY_LOCALIZATION: Record<ToolCategorySlug, LocalizedCategoryStrings> = {
  pdf: {
    nameEn: 'PDF Tools',
    nameBn: 'পিডিএফ টুলস',
    shortNameEn: 'PDF',
    shortNameBn: 'পিডিএফ',
    descEn: 'Merge, split, reorder, compress, watermark, and convert PDF files locally in your browser.',
    descBn: 'ব্রাউজারেই সরাসরি পিডিএফ একত্র করা, ভাগ করা, সাজানো, কম্প্রেস ও ছবিতে রূপান্তর করুন।',
  },
  images: {
    nameEn: 'Image Tools',
    nameBn: 'ছবির টুলস',
    shortNameEn: 'Images',
    shortNameBn: 'ছবি',
    descEn: 'Compress, resize, crop, convert, and inspect photos locally without uploading files.',
    descBn: 'ফাইল আপলোড ছাড়াই ছবির সাইজ কমানো, রিসাইজ, ক্রপ, ফরম্যাট পরিবর্তন ও রঙ পরীক্ষা করুন।',
  },
  calculators: {
    nameEn: 'Calculators',
    nameBn: 'ক্যালকুলেটর',
    shortNameEn: 'Calculators',
    shortNameBn: 'ক্যালকুলেটর',
    descEn: 'Exact age, land measurement, Bangladesh pay scale, GPA, loans, deeds, inheritance, and everyday math.',
    descBn: 'বয়স, জমি পরিমাপ, সরকারি ও এমপিও বেতন, জিপিএ, ব্যাংক লোন, দলিল, উত্তরাধিকার ও দৈনন্দিন হিসাব।',
  },
  converters: {
    nameEn: 'Converters',
    nameBn: 'কনভার্টার',
    shortNameEn: 'Converters',
    shortNameBn: 'কনভার্টার',
    descEn: 'Instant unit conversions, CSV to JSON transformation, and Base64 or URL encoding.',
    descBn: 'দৈর্ঘ্য-ওজন-তাপমাত্রার একক রূপান্তর, CSV ও JSON রূপান্তর এবং Base64 বা URL এনকোডিং।',
  },
  'text-tools': {
    nameEn: 'Text & Developer Tools',
    nameBn: 'টেক্সট ও ডেভেলপার টুলস',
    shortNameEn: 'Text Tools',
    shortNameBn: 'টেক্সট',
    descEn: 'Compare text diffs, format JSON, count words, clean lines, and convert Bijoy to Unicode Bangla.',
    descBn: 'টেক্সট তুলনা, JSON ফরম্যাট, শব্দ গণনা, লাইন পরিষ্কার এবং বিজয় থেকে ইউনিকোড বাংলা রূপান্তর।',
  },
  'file-utilities': {
    nameEn: 'File Utilities',
    nameBn: 'ফাইল ইউটিলিটি',
    shortNameEn: 'Files',
    shortNameBn: 'ফাইল',
    descEn: 'Bundle files into ZIP archives and verify SHA-256 or SHA-1 checksums locally.',
    descBn: 'একাধিক ফাইল দিয়ে ZIP আর্কাইভ তৈরি এবং SHA-256 বা SHA-1 চেকসাম যাচাই করুন।',
  },
};

export const SUBCATEGORY_LOCALIZATION: Record<string, LocalizedPair> = {
  'Combine & Split': { en: 'Combine & Split', bn: 'একত্র ও বিভাজন' },
  'Organize Pages': { en: 'Organize Pages', bn: 'পৃষ্ঠা সাজানো' },
  'Convert PDF': { en: 'Convert PDF', bn: 'পিডিএফ রূপান্তর' },
  'Optimize & Security': { en: 'Optimize & Security', bn: 'অপটিমাইজ ও নিরাপত্তা' },
  'Compress & Resize': { en: 'Compress & Resize', bn: 'কম্প্রেস ও রিসাইজ' },
  'Format Conversion': { en: 'Format Conversion', bn: 'ফরম্যাট পরিবর্তন' },
  'Edit & Inspect': { en: 'Edit & Inspect', bn: 'সম্পাদনা ও পরীক্ষা' },
  'Math & Everyday': { en: 'Math & Everyday', bn: 'গণিত ও দৈনন্দিন' },
  'Finance & Banking': { en: 'Finance & Banking', bn: 'অর্থনীতি ও ব্যাংকিং' },
  'Date & Time': { en: 'Date & Time', bn: 'তারিখ ও সময়' },
  'Bangladesh Public & Education': { en: 'Bangladesh Public & Education', bn: 'সরকারি ও শিক্ষা' },
  'Construction & Trade': { en: 'Construction & Trade', bn: 'নির্মাণ ও বাণিজ্য' },
  'Land, Tax & Government': { en: 'Land, Tax & Government', bn: 'জমি, কর ও সরকারি ফি' },
  'Health & Inheritance': { en: 'Health & Inheritance', bn: 'স্বাস্থ্য ও উত্তরাধিকার' },
  'Specialist Utilities': { en: 'Specialist Utilities', bn: 'বিশেষায়িত হিসাব' },
  'Measurement & Units': { en: 'Measurement & Units', bn: 'পরিমাপ ও একক' },
  'Data Formats': { en: 'Data Formats', bn: 'ডাটা ফরম্যাট' },
  'Encoding & Decoding': { en: 'Encoding & Decoding', bn: 'এনকোডিং ও ডিকোডিং' },
  'Writing & Analysis': { en: 'Writing & Analysis', bn: 'লেখা ও বিশ্লেষণ' },
  'Formatting & Cleanup': { en: 'Formatting & Cleanup', bn: 'ফরম্যাটিং ও পরিষ্কার' },
  'Developer Text': { en: 'Developer Text', bn: 'ডেভেলপার টেক্সট' },
  'Archive & Compression': { en: 'Archive & Compression', bn: 'আর্কাইভ ও কম্প্রেশন' },
  'Integrity & Verification': { en: 'Integrity & Verification', bn: 'যাচাই ও নিরাপত্তা' },
};

export function localizeSubcategory(sub: string, locale: SiteLocale): string {
  const entry = SUBCATEGORY_LOCALIZATION[sub];
  if (!entry) return sub;
  return locale === 'bn' ? entry.bn : entry.en;
}

export const TOOL_LOCALIZATION: Record<string, LocalizedToolStrings> = {
  // PDF (8)
  'merge-pdf': {
    nameEn: 'Merge PDF',
    nameBn: 'পিডিএফ একত্র করুন',
    descEn: 'Combine multiple PDF documents into one ordered file.',
    descBn: 'একাধিক পিডিএফ ফাইল সাজিয়ে একটি ফাইলে একত্র করুন।',
  },
  'split-pdf': {
    nameEn: 'Split & Extract PDF',
    nameBn: 'পিডিএফ ভাগ ও আলাদা করুন',
    descEn: 'Extract page ranges or split a PDF into separate documents.',
    descBn: 'নির্দিষ্ট পৃষ্ঠা আলাদা করুন বা পিডিএফ ভাগ করে নিন।',
  },
  'organize-pdf': {
    nameEn: 'Organize & Rotate PDF',
    nameBn: 'পিডিএফ পৃষ্ঠা সাজান ও ঘোরান',
    descEn: 'Reorder, rotate, or delete individual pages visually.',
    descBn: 'পিডিএফের পৃষ্ঠা পুনর্বিন্যাস, রোটেশন বা অপ্রয়োজনীয় পৃষ্ঠা মুছুন।',
  },
  'pdf-to-images': {
    nameEn: 'PDF to Images',
    nameBn: 'পিডিএফ থেকে ছবি',
    descEn: 'Render PDF pages into crisp PNG or JPG images.',
    descBn: 'পিডিএফের প্রতিটি পৃষ্ঠাকে স্পষ্ট PNG বা JPG ছবিতে রূপান্তর করুন।',
  },
  'images-to-pdf': {
    nameEn: 'Images to PDF',
    nameBn: 'ছবি থেকে পিডিএফ',
    descEn: 'Pack JPG, PNG, or WebP photos into one printable PDF.',
    descBn: 'JPG, PNG বা WebP ছবি সাজিয়ে একটি প্রিন্টযোগ্য পিডিএফ বানান।',
  },
  'watermark-page-numbers-pdf': {
    nameEn: 'Watermark & Page Numbers',
    nameBn: 'ওয়াটারমার্ক ও পৃষ্ঠা নম্বর',
    descEn: 'Stamp text watermarks or page numbers across PDF pages.',
    descBn: 'পিডিএফ পৃষ্ঠায় জলছাপ (ওয়াটারমার্ক) ও পৃষ্ঠা নম্বর যোগ করুন।',
  },
  'pdf-metadata-cleaner': {
    nameEn: 'PDF Metadata Cleaner',
    nameBn: 'পিডিএফ মেটাডাটা পরিষ্কার',
    descEn: 'Edit or strip hidden author, title, and producer fields.',
    descBn: 'পিডিএফের লুকানো লেখক, শিরোনাম ও তৈরির তথ্য সম্পাদনা বা মুছুন।',
  },
  'compress-pdf': {
    nameEn: 'Compress PDF',
    nameBn: 'পিডিএফ সাইজ কমান',
    descEn: 'Reduce PDF file size for email and online portals.',
    descBn: 'ইমেইল ও অনলাইন আবেদনের জন্য পিডিএফ ফাইলের সাইজ কমান।',
  },

  // Images (5)
  'compress-image': {
    nameEn: 'Compress Image',
    nameBn: 'ছবি ছোট করুন (কম্প্রেস)',
    descEn: 'Shrink JPG, PNG, and WebP file sizes while keeping clarity.',
    descBn: 'মান ঠিক রেখে JPG, PNG ও WebP ছবির ফাইল সাইজ কমান।',
  },
  'resize-image': {
    nameEn: 'Resize Image & Job Photo',
    nameBn: 'ছবি রিসাইজ ও চাকরির ছবি',
    descEn: 'Resize to exact pixels or 300×300 / 300×80 BD job photo specs.',
    descBn: 'নির্দিষ্ট পিক্সেল বা সরকারি চাকরির ৩০০×৩০০ ছবি ও ৩০০×৮০ স্বাক্ষর তৈরি করুন।',
  },
  'convert-image': {
    nameEn: 'Convert Image Format',
    nameBn: 'ছবির ফরম্যাট পরিবর্তন',
    descEn: 'Convert between PNG, JPG, and WebP right in your browser.',
    descBn: 'ব্রাউজারেই PNG, JPG ও WebP ফরম্যাটে ছবি রূপান্তর করুন।',
  },
  'crop-rotate-image': {
    nameEn: 'Crop, Rotate & Flip Image',
    nameBn: 'ছবি ক্রপ ও রোটেশন',
    descEn: 'Trim frames with aspect presets, rotate 90°, or flip.',
    descBn: 'নির্দিষ্ট অনুপাতে ছবি ক্রপ করুন, ৯০° ঘোরান বা ফ্লিপ করুন।',
  },
  'image-inspector-color-picker': {
    nameEn: 'Image Inspector & Color Picker',
    nameBn: 'ছবির তথ্য ও কালার পিকার',
    descEn: 'Check dimensions, DPI details, and sample exact HEX/RGB colors.',
    descBn: 'ছবির মাপ, ফরম্যাট দেখুন এবং যেকোনো পিক্সেলের HEX/RGB রঙ তুলুন।',
  },

  // Converters (3)
  'measurement-converter': {
    nameEn: 'Unit Converter',
    nameBn: 'একক রূপান্তর (Unit Converter)',
    descEn: 'Convert length, weight, area, volume, speed, data, and temperature.',
    descBn: 'দৈর্ঘ্য, ওজন, ক্ষেত্রফল, আয়তন, গতি, ডাটা ও তাপমাত্রা রূপান্তর করুন।',
  },
  'csv-json-converter': {
    nameEn: 'CSV to JSON Converter',
    nameBn: 'CSV ও JSON কনভার্টার',
    descEn: 'Transform tabular CSV data into structured JSON or back.',
    descBn: 'CSV টেবিল ডাটাকে JSON-এ অথবা JSON থেকে CSV-তে রূপান্তর করুন।',
  },
  'base64-url-converter': {
    nameEn: 'Base64 & URL Encoder',
    nameBn: 'Base64 ও URL এনকোডার',
    descEn: 'Encode or decode UTF-8 text, Base64 strings, and query URLs.',
    descBn: 'UTF-8 লেখা, Base64 কোড ও URL স্ট্রিং এনকোড বা ডিকোড করুন।',
  },

  // Text Tools (5)
  'text-compare': {
    nameEn: 'Text & Code Diff Compare',
    nameBn: 'টেক্সট তুলনা (Diff Compare)',
    descEn: 'Spot additions and removals between two drafts line by line.',
    descBn: 'দুটি লেখার লাইন ধরে পার্থক্য, সংযোজন ও বিয়োজন শনাক্ত করুন।',
  },
  'json-formatter-validator': {
    nameEn: 'JSON Formatter & Validator',
    nameBn: 'JSON ফরম্যাটার ও যাচাই',
    descEn: 'Beautify, minify, and validate JSON payloads with line errors.',
    descBn: 'JSON সুন্দরভাবে সাজান, মিনিফাই করুন ও সিনট্যাক্স ভুল ধরুন।',
  },
  'word-character-counter': {
    nameEn: 'Word & Character Counter',
    nameBn: 'শব্দ ও অক্ষর গণনা',
    descEn: 'Count words, characters, sentences, and reading time live.',
    descBn: 'শব্দ, অক্ষর, বাক্য ও পড়ার আনুমানিক সময় তাৎক্ষণিক দেখুন।',
  },
  'case-line-utility': {
    nameEn: 'Case Converter & Line Cleaner',
    nameBn: 'কেস পরিবর্তন ও লাইন ক্লিনার',
    descEn: 'Switch text case, sort lines, and remove duplicates in one click.',
    descBn: 'বড়-ছোট হাতের অক্ষর পরিবর্তন, লাইন সাজানো ও ডুপ্লিকেট বাদ দিন।',
  },
  'bijoy-unicode-converter': {
    nameEn: 'Bijoy to Unicode & Taka Words',
    nameBn: 'বিজয় ⇄ ইউনিকোড ও টাকা কথায়',
    descEn: 'Convert Bijoy ANSI to Unicode Bangla and spell amounts in words.',
    descBn: 'বিজয় থেকে ইউনিকোড বাংলা রূপান্তর এবং টাকার অঙ্ক কথায় লিখুন।',
  },

  // File Utilities (2)
  'zip-archive-creator': {
    nameEn: 'ZIP Archive Creator',
    nameBn: 'ZIP ফাইল তৈরি',
    descEn: 'Package multiple documents or images into one local ZIP archive.',
    descBn: 'একাধিক ডকুমেন্ট বা ছবি একসাথে একটি ZIP ফাইলে সংরক্ষণ করুন।',
  },
  'file-hash-checksum': {
    nameEn: 'File Hash & Checksum',
    nameBn: 'ফাইল হ্যাশ ও চেকসাম যাচাই',
    descEn: 'Generate and compare SHA-256 or SHA-1 file digests locally.',
    descBn: 'ফাইলের SHA-256 বা SHA-1 হ্যাশ তৈরি ও মিলিয়ে যাচাই করুন।',
  },

  // Calculators (52)
  'age-calculator': {
    nameEn: 'Age Calculator',
    nameBn: 'বয়স ক্যালকুলেটর',
    descEn: 'Exact age, 32-year job cutoff check, reverse birth-date range, and age gap.',
    descBn: 'জন্মতারিখ থেকে পূর্ণ বয়স, চাকরির কাট-অফ, বয়স থেকে জন্মতারিখ ও পার্থক্য।',
  },
  'date-difference-calculator': {
    nameEn: 'Date & Time Calculator',
    nameBn: 'তারিখ ও সময় ক্যালকুলেটর',
    descEn: 'Day span, Fri–Sat working days, date add/subtract, and hours.',
    descBn: 'দুই তারিখের ব্যবধান, শুক্র–শনি কর্মদিবস ও ঘণ্টা-মিনিটের হিসাব।',
  },
  'basic-calculator': {
    nameEn: 'Basic, Scientific & Binary Calculator',
    nameBn: 'সাধারণ, সায়েন্টিফিক ও বাইনারি ক্যালকুলেটর',
    descEn: 'Everyday arithmetic, DEG/RAD scientific functions, and binary conversion.',
    descBn: 'দৈনন্দিন গণিত, DEG/RAD সায়েন্টিফিক ও বাইনারি-ডেসিমাল হিসাব।',
  },
  'percentage-calculator': {
    nameEn: 'Percentage Calculator',
    nameBn: 'শতকরা (পার্সেন্টেজ) ক্যালকুলেটর',
    descEn: 'Percentage of a number, percent change, and step-by-step formula.',
    descBn: 'শতকরা হার, বৃদ্ধি বা হ্রাস এবং হাতে হিসাব করার ধাপসহ সমাধান।',
  },
  'discount-vat-calculator': {
    nameEn: 'Discount & VAT Calculator',
    nameBn: 'ছাড় ও ভ্যাট (VAT) ক্যালকুলেটর',
    descEn: 'Sale price after discount and inclusive or exclusive VAT breakdown.',
    descBn: 'ডিসকাউন্ট পরবর্তী দাম এবং ভ্যাট যোগ বা বিয়োগের হিসাব।',
  },
  'average-statistics-calculator': {
    nameEn: 'Average, Median & Statistics',
    nameBn: 'গড়, মধ্যক ও পরিসংখ্যান',
    descEn: 'Compute mean, median, sum, range, and standard deviation.',
    descBn: 'সংখ্যা তালিকার গড়, মধ্যক, যোগফল, পরিসর ও বিচ্যুতি বের করুন।',
  },
  'bd-land-calculator': {
    nameEn: 'Land Measurement & Khatian Share',
    nameBn: 'জমি পরিমাপ ও খতিয়ান অংশ',
    descEn: 'Decimal, katha, bigha conversion, 4-side plots, and ana-gonda shares.',
    descBn: 'শতক, কাঠা, বিঘা রূপান্তর, ৪-বাহু প্লট মাপ ও আনা–গন্ডা খতিয়ান হিসাব।',
  },
  'deed-registration-fee-calculator': {
    nameEn: 'Deed Registration Fee Calculator',
    nameBn: 'দলিল রেজিস্ট্রি খরচ ক্যালকুলেটর',
    descEn: 'Sale and Heba deed fees, stamp duty, local tax, and source tax ledger.',
    descBn: 'সাফ-কবলা ও হেবা দলিলের রেজিস্ট্রেশন ফি, স্ট্যাম্প শুল্ক ও করের খাত।',
  },
  'land-tax-calculator': {
    nameEn: 'Land Development Tax (Khajna)',
    nameBn: 'ভূমি উন্নয়ন কর ও খাজনা',
    descEn: 'Agricultural (25-bigha exemption), residential, and commercial land tax.',
    descBn: 'কৃষি (২৫ বিঘা ছাড়সহ), আবাসিক ও বাণিজ্যিক জমির বার্ষিক খাজনা।',
  },
  'mutation-khatian-fee-calculator': {
    nameEn: 'Land Mutation (Namjari) & Khatian Fee',
    nameBn: 'নামজারি (মিউটেশন) ও খতিয়ান ফি',
    descEn: 'Official e-Mutation application, notice, and record correction fees.',
    descBn: 'সরকারি ই-নামজারি আবেদন ফি, নোটিশ ও রেকর্ড সংশোধন ফি হিসাব।',
  },
  'inheritance-calculator': {
    nameEn: 'Inheritance & Property Division',
    nameBn: 'উত্তরাধিকার ও সম্পত্তি বণ্টন',
    descEn: 'Muslim Hanafi Faraid (Awl, Radd, Hijab) and Hindu Dayabhaga shares.',
    descBn: 'মুসলিম হানাফি ফারায়েজ ও হিন্দু দায়ভাগ আইন অনুযায়ী ওয়ারিশ অংশ।',
  },
  'zakat-calculator': {
    nameEn: 'Zakat Calculator (Bangladesh)',
    nameBn: 'যাকাত ক্যালকুলেটর বাংলাদেশ',
    descEn: 'Calculate 2.5% Zakat against silver or gold nisab after liabilities.',
    descBn: 'নগদ, ব্যাংক, স্বর্ণ-রুপা ও ব্যবসার সম্পদ থেকে ঋণ বাদে ২.৫% যাকাত।',
  },
  'bd-salary-calculator': {
    nameEn: 'BD Govt Salary Calculator (Pay Scale 2026)',
    nameBn: 'সরকারি বেতন ক্যালকুলেটর (পে স্কেল ২০২৬)',
    descEn: 'Grade 1–20 pay fixation, allowances, salary card, and arrears.',
    descBn: '১ম–২০তম গ্রেডের মূল বেতন, ভাতা, স্যালারি কার্ড ও বকেয়া হিসাব।',
  },
  'mpo-salary-calculator': {
    nameEn: 'MPO Teacher & Staff Salary Calculator',
    nameBn: 'এমপিও শিক্ষক-কর্মচারী বেতন ক্যালকুলেটর',
    descEn: 'School, college, and madrasa MPO pay with 10% retirement deductions.',
    descBn: 'এমপিও মূল বেতন, ভাতা ও ১০% অবসর-কল্যাণ কর্তন বাদে নিট বেতন।',
  },
  'pension-gratuity-calculator': {
    nameEn: 'Pension & Gratuity Calculator',
    nameBn: 'পেনশন ও গ্র্যাচুইটি ক্যালকুলেটর',
    descEn: 'Lump-sum gratuity (230 rate), monthly pension, and family pension.',
    descBn: 'শেষ মূল বেতন ও চাকরিকাল থেকে আনুতোষিক, মাসিক ও পারিবারিক পেনশন।',
  },
  'prl-retirement-calculator': {
    nameEn: 'PRL & Retirement Date Calculator',
    nameBn: 'পিআরএল (PRL) ও অবসরের তারিখ',
    descEn: 'Age 59/60 completion, PRL start, final retirement, and lump grant.',
    descBn: '৫৯ বা ৬০ বছর পূর্তি, পিআরএল শুরু, চূড়ান্ত অবসর ও লাম্পগ্র্যান্ট।',
  },
  'gpf-calculator': {
    nameEn: 'GPF Profit & Balance Calculator',
    nameBn: 'জিপিএফ (GPF) মুনাফা ও স্থিতি',
    descEn: 'July–June fiscal year GPF balance using 13%/12%/11% profit slabs.',
    descBn: 'জুলাই–জুন অর্থবছরের ১৩%/১২%/১১% স্ল্যাব অনুযায়ী জিপিএফ স্থিতি।',
  },
  'ibas-tada-calculator': {
    nameEn: 'iBAS++ Distance & TA/DA Calculator',
    nameBn: 'আইবাস++ দূরত্ব ও টিএ/ডিএ (TA/DA)',
    descEn: 'Official travel allowance by distance and grade-based daily allowance.',
    descBn: 'দাপ্তরিক ভ্রমণের দূরত্বভিত্তিক টিএ ও গ্রেড অনুযায়ী ডিএ বিল।',
  },
  'sanchaypatra-calculator': {
    nameEn: 'Sanchaypatra Profit Calculator',
    nameBn: 'সঞ্চয়পত্র মুনাফা ক্যালকুলেটর',
    descEn: 'Family, Pensioner, 5-Year, and 3-Month returns net of 5%/10% AIT.',
    descBn: 'পরিবার, পেনশনার, ৫ বছর ও ৩ মাস অন্তর সঞ্চয়পত্রের নিট মুনাফা।',
  },
  'dps-calculator': {
    nameEn: 'DPS Maturity Calculator',
    nameBn: 'ডিপিএস (DPS) ক্যালকুলেটর',
    descEn: 'Monthly deposit maturity value net of 10% or 15% source tax.',
    descBn: 'মাসিক জমা, সুদের হার ও উৎস কর বাদে মেয়াদান্তে নিট প্রাপ্তি।',
  },
  'income-tax-calculator': {
    nameEn: 'Bangladesh Income Tax Calculator',
    nameBn: 'বাংলাদেশ আয়কর (Income Tax) ক্যালকুলেটর',
    descEn: 'Tax-free threshold by category, slab tax, investment rebate, and minimum tax.',
    descBn: 'করদাতার শ্রেণিভিত্তিক করমুক্ত সীমা, স্ল্যাব কর ও বিনিয়োগ রেয়াত।',
  },
  'loan-emi-calculator': {
    nameEn: 'Bank Loan & EMI Calculator',
    nameBn: 'ব্যাংক লোন ও ইএমআই (EMI)',
    descEn: 'Monthly EMI, total interest, reducing vs flat rate, and BD bank presets.',
    descBn: 'মাসিক কিস্তি, মোট সুদ এবং রিডিউসিং বনাম ফ্ল্যাট রেট তুলনা।',
  },
  'gold-calculator': {
    nameEn: 'Gold Weight & Jewelry Price',
    nameBn: 'স্বর্ণের ওজন ও গহনার দাম',
    descEn: 'Vori–ana–roti to gram conversion plus making charge and 5% VAT.',
    descBn: 'ভরি–আনা–রতি ⇄ গ্রাম রূপান্তর এবং মজুরি ও ৫% ভ্যাটসহ গহনার বিল।',
  },
  'cash-out-charge-calculator': {
    nameEn: 'bKash, Nagad & Rocket Cash-Out Charge',
    nameBn: 'বিকাশ, নগদ ও রকেট ক্যাশ আউট চার্জ',
    descEn: 'Exact cash-out fee and net withdrawal from balance or target cash.',
    descBn: 'ক্যাশ আউট চার্জ ও নিট উত্তোলনের সঠিক হিসাব।',
  },
  'compound-interest-calculator': {
    nameEn: 'Compound Interest Calculator',
    nameBn: 'চক্রবৃদ্ধি মুনাফা ক্যালকুলেটর',
    descEn: 'Annual or monthly compounding compared with simple interest.',
    descBn: 'বার্ষিক বা মাসিক চক্রবৃদ্ধি সুদ ও সরল সুদের সাথে তুলনা।',
  },
  'insurance-premium-calculator': {
    nameEn: 'Life & Health Insurance Premium',
    nameBn: 'জীবন ও স্বাস্থ্য বীমা প্রিমিয়াম',
    descEn: 'Estimated annual and monthly premium by age, sum assured, and term.',
    descBn: 'বয়স, বীমা অঙ্ক ও মেয়াদ অনুযায়ী বার্ষিক ও মাসিক আনুমানিক প্রিমিয়াম।',
  },
  'budget-calculator': {
    nameEn: 'Personal & Family Budget Planner',
    nameBn: 'ব্যক্তিগত ও পারিবারিক বাজেট',
    descEn: 'Track needs, discretionary spending, and monthly savings rate.',
    descBn: 'আয়ের বিপরীতে জরুরি খরচ, অতিরিক্ত ব্যয় ও সঞ্চয়ের হার হিসাব।',
  },
  'daily-profit-calculator': {
    nameEn: 'Daily & Monthly Business Profit',
    nameBn: 'ব্যবসার লাভ–ক্ষতি ক্যালকুলেটর',
    descEn: 'Per-unit profit, margin percentage, net income, and break-even units.',
    descBn: 'প্রতি পিস লাভ, মার্জিন, নিট লাভ ও ব্রেক-ইভেন হিসাব।',
  },
  'pregnancy-calculator': {
    nameEn: 'Pregnancy & Due Date Calculator',
    nameBn: 'প্রেগন্যান্সি ও ডেলিভারি ডেট',
    descEn: 'Estimated due date, gestational week, and trimester from LMP or scan.',
    descBn: 'শেষ মাসিক (LMP) বা আল্ট্রাসাউন্ড থেকে সম্ভাব্য প্রসবের তারিখ ও সপ্তাহ।',
  },
  'period-ovulation-calculator': {
    nameEn: 'Period & Ovulation Calculator',
    nameBn: 'পিরিয়ড ও ওভুলেশন ক্যালকুলেটর',
    descEn: 'Next period window, likely ovulation day, and fertile days.',
    descBn: 'পরবর্তী পিরিয়ড, সম্ভাব্য ওভুলেশন ও উর্বর সময়কাল হিসাব।',
  },
  'bmi-calculator': {
    nameEn: 'BMI & Healthy Weight Calculator',
    nameBn: 'বিএমআই (BMI) ও আদর্শ ওজন',
    descEn: 'Adult WHO and Asian BMI thresholds plus youth age-based reference.',
    descBn: 'প্রাপ্তবয়স্কদের WHO ও এশীয় BMI এবং বয়স-উচ্চতা অনুযায়ী ওজন।',
  },
  'calorie-calculator': {
    nameEn: 'Daily Calorie & BMR Calculator',
    nameBn: 'দৈনিক ক্যালরি ও বিএমআর (BMR)',
    descEn: 'Mifflin-St Jeor BMR, daily TDEE, and weight-goal calorie targets.',
    descBn: 'দৈনিক ক্যালরি চাহিদা এবং ওজন কমানো বা বাড়ানোর লক্ষ্যমাত্রা।',
  },
  'egfr-calculator': {
    nameEn: 'eGFR Kidney Function Calculator',
    nameBn: 'ইজিএফআর (eGFR) কিডনি ফাংশন',
    descEn: 'Adult CKD-EPI 2021 eGFR from serum creatinine and KDIGO stage.',
    descBn: 'সিরাম ক্রিয়েটিনিন থেকে CKD-EPI 2021 সূত্রে eGFR ও ধাপ।',
  },
  'timber-calculator': {
    nameEn: 'Timber Volume (CFT) Calculator',
    nameBn: 'কাঠ পরিমাপ (CFT) ক্যালকুলেটর',
    descEn: 'Round log Hoppus girth formula, sawn timber CFT, and total price.',
    descBn: 'গোল কাঠের হপাস সূত্র ও চিরাই কাঠের ঘনফুট (CFT) এবং দাম।',
  },
  'brick-calculator': {
    nameEn: 'Brick, Cement & Sand Calculator',
    nameBn: 'ইট, সিমেন্ট ও বালু ক্যালকুলেটর',
    descEn: 'Brick count, cement bags, and sand CFT for 5" or 10" walls.',
    descBn: '৫ ও ১০ ইঞ্চি দেয়ালে দরজা-জানালা বাদ দিয়ে ইট, সিমেন্ট ও বালু।',
  },
  'tiles-calculator': {
    nameEn: 'Floor & Wall Tiles Calculator',
    nameBn: 'টাইলস (পিস ও বক্স) ক্যালকুলেটর',
    descEn: 'Tile pieces and boxes needed with cutting waste allowance.',
    descBn: 'ফ্লোর ও দেয়ালের মাপ অনুযায়ী কাটিং অপচয়সহ টাইলস পিস ও বক্স।',
  },
  'rod-weight-calculator': {
    nameEn: 'MS Rod Weight Calculator',
    nameBn: 'এমএস রডের ওজন ক্যালকুলেটর',
    descEn: '8 mm to 32 mm rebar weight in kg and metric tons (D²/162.2).',
    descBn: '৮ থেকে ৩২ মিমি রডের ওজন কেজি ও মেট্রিক টনে হিসাব।',
  },
  'soil-sand-calculator': {
    nameEn: 'Soil & Sand Volume (CFT)',
    nameBn: 'মাটি ও বালু পরিমাপ (CFT)',
    descEn: 'Landfill or sand volume in CFT, cubic meters, and truck loads.',
    descBn: 'জমি ভরাট বা বালুর সিএফটি, ঘনমিটার ও ট্রাক সংখ্যা হিসাব।',
  },
  'house-cost-calculator': {
    nameEn: 'House Construction Cost Estimator',
    nameBn: 'বাড়ি তৈরির খরচ ক্যালকুলেটর',
    descEn: 'Estimate budget by square feet, floors, and finishing tier.',
    descBn: 'বর্গফুট ও তলা সংখ্যা অনুযায়ী বাড়ি তৈরির খাতভিত্তিক বাজেট।',
  },
  'epassport-fee-calculator': {
    nameEn: 'Bangladesh e-Passport Fee Planner',
    nameBn: 'ই-পাসপোর্ট ফি ও কাগজপত্র',
    descEn: '48/64-page, 5/10-year regular and express fees including 15% VAT.',
    descBn: '৪৮/৬৪ পৃষ্ঠা ও রেগুলার/এক্সপ্রেস ১৫% ভ্যাটসহ সরকারি পাসপোর্ট ফি।',
  },
  'electricity-bill-calculator': {
    nameEn: 'Bangladesh Electricity Bill Calculator',
    nameBn: 'বিদ্যুৎ বিল ক্যালকুলেটর',
    descEn: 'Residential slab units, demand charge, and VAT for DESCO/DPDC/REB.',
    descBn: 'আবাসিক স্ল্যাব অনুযায়ী ইউনিট প্রতি বিদ্যুৎ বিল, ডিমান্ড চার্জ ও ভ্যাট।',
  },
  'brta-vehicle-fee-calculator': {
    nameEn: 'BRTA Motorcycle & Car Fee',
    nameBn: 'বিআরটিএ মোটরসাইকেল ও গাড়ির ফি',
    descEn: 'Registration, tax token, fitness, and ownership transfer with 15% VAT.',
    descBn: 'রেজিস্ট্রেশন, ট্যাক্স টোকেন, ফিটনেস ও মালিকানা পরিবর্তনের ফি।',
  },
  'brta-rjsc-fee-calculator': {
    nameEn: 'BRTA Driving Licence & RJSC Fee',
    nameBn: 'ড্রাইভিং লাইসেন্স ও আরজেএসসি ফি',
    descEn: 'Driving licence renewal and RJSC company registration fee estimates.',
    descBn: 'ড্রাইভিং লাইসেন্স নবায়ন ও কোম্পানি নিবন্ধন (RJSC) সরকারি ফি।',
  },
  'postal-rate-calculator': {
    nameEn: 'Bangladesh Post Office Rate',
    nameBn: 'ডাক মাশুল ক্যালকুলেটর',
    descEn: 'Domestic letter, registered post, GEP, and parcel rates by weight.',
    descBn: 'চিঠি, রেজিস্ট্রি ডাক, জিইপি ও পার্সেলের ওজনভিত্তিক ডাক মাশুল।',
  },
  'govt-service-readiness-checker': {
    nameEn: 'Govt Service Document Checklist',
    nameBn: 'সরকারি সেবা কাগজপত্র যাচাই',
    descEn: 'Document readiness checklist for passport, NID, birth record, and mutation.',
    descBn: 'পাসপোর্ট, জন্ম নিবন্ধন, এনআইডি ও নামজারির কাগজপত্রের চেকলিস্ট।',
  },
  'gpa-cgpa-calculator': {
    nameEn: 'SSC, HSC & University GPA / CGPA',
    nameBn: 'জিপিএ ও সিজিপিএ ক্যালকুলেটর',
    descEn: '5.00 board GPA with 4th-subject bonus and 4.00 NU/university CGPA.',
    descBn: '৪র্থ বিষয়সহ ৫.০০ বোর্ড জিপিএ এবং ৪.০০ বিশ্ববিদ্যালয় সিজিপিএ।',
  },
  'calculator-buying-exam-guide': {
    nameEn: 'Board-Approved Calculator Guide',
    nameBn: 'বোর্ড অনুমোদিত ক্যালকুলেটর গাইড',
    descEn: 'SSC/HSC/BCS approved non-programmable models, prices, and shortcuts.',
    descBn: 'এসএসসি/এইচএসসি/বিসিএস অনুমোদিত মডেল, দাম ও ব্যবহারের নিয়ম।',
  },
  'solar-calculator': {
    nameEn: 'Rooftop Solar Panel Calculator',
    nameBn: 'রুফটপ সোলার প্যানেল ক্যালকুলেটর',
    descEn: 'System capacity (kWp), panel count, and output from bills and roof area.',
    descBn: 'বিদ্যুৎ ইউনিট ও ছাদের মাপ অনুযায়ী সোলার ক্ষমতা ও প্যানেল সংখ্যা।',
  },
  'cattle-weight-calculator': {
    nameEn: 'Cattle Weight Calculator (Tape Formula)',
    nameBn: 'গরুর ওজন মাপার ক্যালকুলেটর',
    descEn: 'Live weight and dressed meat estimate from chest girth and length.',
    descBn: 'বুকের বেড় ও দৈর্ঘ্য (ইঞ্চি) থেকে গরুর জীবন্ত ওজন ও মাংসের হিসাব।',
  },
  'bearing-size-finder': {
    nameEn: 'Bearing Size Finder (ISO 6000–6300)',
    nameBn: 'বিয়ারিং সাইজ ফাইন্ডার',
    descEn: 'Match ISO ball bearing codes by bore ID, outer diameter OD, and width.',
    descBn: 'বিয়ারিং কোড অথবা ভেতরের ব্যাস, বাইরের ব্যাস ও প্রস্থ দিয়ে বিয়ারিং খুঁজুন।',
  },
  'cricket-nrr-calculator': {
    nameEn: 'Cricket Net Run Rate (NRR)',
    nameBn: 'ক্রিকেট নেট রান রেট (NRR)',
    descEn: 'Exact 6-ball over math and all-out quota rules for tournament NRR.',
    descBn: '৬-বলের সঠিক ওভার হিসাব ও অল-আউট নিয়মসহ নেট রান রেট।',
  },
  'zodiac-calculator': {
    nameEn: 'Zodiac Sign Calculator (Western & Vedic)',
    nameBn: 'জন্মতারিখ অনুযায়ী রাশি ক্যালকুলেটর',
    descEn: 'Tropical Western and Bengali Sidereal sun signs with date breakdown.',
    descBn: 'পাশ্চাত্য ও বাংলা নিরয়ণ সূর্যরাশি এবং তারিখের ব্যবধান।',
  },
};

export function getLocalizedTool(
  tool: ToolDefinition,
  locale: SiteLocale
): { name: string; shortDescription: string } {
  const mapped = TOOL_LOCALIZATION[tool.id];
  if (mapped) {
    return locale === 'bn'
      ? { name: mapped.nameBn, shortDescription: mapped.descBn }
      : { name: mapped.nameEn, shortDescription: mapped.descEn };
  }
  return { name: tool.name, shortDescription: tool.shortDescription };
}

export function getLocalizedCategory(
  category: CategoryDefinition,
  locale: SiteLocale
): { name: string; shortName: string; description: string } {
  const mapped = CATEGORY_LOCALIZATION[category.slug];
  if (mapped) {
    return locale === 'bn'
      ? { name: mapped.nameBn, shortName: mapped.shortNameBn, description: mapped.descBn }
      : { name: mapped.nameEn, shortName: mapped.shortNameEn, description: mapped.descEn };
  }
  return {
    name: category.name,
    shortName: category.shortName,
    description: category.description,
  };
}

export function getToolBilingualSearchText(tool: ToolDefinition): string {
  const mapped = TOOL_LOCALIZATION[tool.id];
  return [
    tool.name,
    tool.shortDescription,
    mapped?.nameEn ?? '',
    mapped?.nameBn ?? '',
    mapped?.descEn ?? '',
    mapped?.descBn ?? '',
    ...tool.searchKeywords,
    ...(tool.aliases ?? []),
  ].join(' ');
}
