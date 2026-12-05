/**
 * VibeDesk Centralized Form Filler Registry
 * Exposes all 10 categories and 72 official Bangladeshi forms with local draft persistence,
 * priority flags, bespoke statutory layouts, and SEO/AEO metadata.
 */
import {
  BANGLADESH_FORM_CATEGORIES,
  BANGLADESH_FORMS_CATALOG,
  CatalogFormSeed,
  FormCategoryId,
  FormCategoryMeta,
} from './bangladeshFormsCatalog';
import type { MarriageDivorceTemplateId } from './marriageDivorceFormsData';
import type { CountryCode } from './countryFormsRegistry';

export interface FormFAQ {
  question: string;
  answer: string;
}

export interface FormGuidance {
  overviewBn: string;
  requiredDocsBn: string[];
  submissionChannelBn: string;
  disclaimerBn: string;
}

export interface FormDefinition {
  id: string;
  slug: string;
  countryCode: CountryCode;
  title: string;
  bengaliTitle: string;
  authority: string;
  categoryId: FormCategoryId;
  category: string;
  categoryBn: string;
  formCode?: string;
  shortDescription: string;
  introduction: string;
  pdfAssetUrl: string;
  pageCount: number;
  language: string;
  publishedAt: string;
  status: 'published' | 'planned';
  isTopPriority: boolean;
  supportsPhoto: boolean;
  supportsSignature: boolean;
  logoMode: 'bd-govt' | 'pmeat' | 'none';
  templateVariant?: MarriageDivorceTemplateId;
  seed: CatalogFormSeed;
  searchKeywords: string[];
  verifiedCapabilities: string[];
  instructions: string[];
  guidance: FormGuidance;
  faqs: FormFAQ[];
  seoMetadata: {
    title: string;
    description: string;
  };
}

export { BANGLADESH_FORM_CATEGORIES };
export type { FormCategoryId, FormCategoryMeta };

const CATEGORY_LOOKUP = new Map<FormCategoryId, FormCategoryMeta>(
  BANGLADESH_FORM_CATEGORIES.map((c) => [c.id, c])
);

const CATEGORY_SUBMISSION_CONTEXT: Record<
  FormCategoryId,
  { docs: string[]; channel: string; summaryPrefix: string }
> = {
  'nid-voter': {
    docs: [
      'আবেদনকারীর ১৭ ডিজিটের অনলাইন জন্ম নিবন্ধন সনদ ও প্রযোজ্য ক্ষেত্রে বিদ্যমান জাতীয় পরিচয়পত্র (NID) কপি',
      'পিতা-মাতার এনআইডি নম্বর, এসএসসি বা সমমান সনদ (সংশোধনের ক্ষেত্রে) এবং ঠিকানার প্রমাণপত্র (বিদ্যুৎ/গ্যাস বিল বা খাজনার রসিদ)',
    ],
    channel:
      'উপজেলা বা থানা নির্বাচন অফিসের পাশাপাশি বাংলাদেশ নির্বাচন কমিশনের অফিশিয়াল NID সার্ভিস পোর্টালের (services.nidw.gov.bd) মাধ্যমে যাচাই ও জমা দেওয়া হয়।',
    summaryPrefix: 'জাতীয় পরিচয়পত্র ও ভোটার নিবন্ধন সংক্রান্ত',
  },
  'birth-local-govt': {
    docs: [
      'নিবন্ধনাধীন ব্যক্তির জন্ম বা চিকিৎসা সংক্রান্ত প্রমাণপত্র (ইপিআই টিকা কার্ড, হাসপাতালের ছাড়পত্র বা শিক্ষাসনদ)',
      'পিতা-মাতার অনলাইন জন্ম নিবন্ধন ও এনআইডি কপি এবং হালনাগাদ হোল্ডিং ট্যাক্স পরিশোধের রসিদ',
    ],
    channel:
      'সংশ্লিষ্ট ইউনিয়ন পরিষদ, পৌরসভা, সিটি কর্পোরেশন ওয়ার্ড কার্যালয় অথবা BDRIS (bdris.gov.bd) সিস্টেমের মাধ্যমে আবেদন প্রক্রিয়াকরণ করা হয়।',
    summaryPrefix: 'স্থানীয় সরকার ও নাগরিক সনদ সংক্রান্ত',
  },
  'education-scholarship': {
    docs: [
      'শিক্ষার্থীর ১৭ ডিজিটের জন্ম নিবন্ধন সনদ, পূর্ববর্তী পরীক্ষার নম্বরপত্র/প্রত্যয়নপত্র এবং বৈধ অভিভাবকের এনআইডি কপি',
      'সচল মোবাইল ব্যাংকিং (বিকাশ/নগদ/রকেট) অথবা ব্যাংক হিসাবের বিবরণ এবং প্রতিষ্ঠান প্রধানের সুপারিশ',
    ],
    channel:
      'প্রিন্ট করা ও স্বাক্ষরিত ফরমটি নিজ শিক্ষা প্রতিষ্ঠানের শ্রেণি শিক্ষক বা অধ্যক্ষ/প্রধান শিক্ষকের কার্যালয়ে যাচাই-বাছাইয়ের জন্য জমা দিতে হয়।',
    summaryPrefix: 'শিক্ষা প্রতিষ্ঠান ও বৃত্তি/ভর্তি সংক্রান্ত',
  },
  'govt-employee': {
    docs: [
      'সংশ্লিষ্ট কর্মকর্তা বা কর্মচারীর সার্ভিস আইডি / পিডিএস / জিপিএফ নম্বর, জাতীয় পরিচয়পত্র ও বেতন নির্ধারণীর (Pay Fixation) কপি',
      'যথাযথ কর্তৃপক্ষের (নিয়ন্ত্রণকারী কর্মকর্তা ও প্রতিষ্ঠান প্রধান) স্বাক্ষর ও অগ্রায়ন পত্র (Forwarding)',
    ],
    channel:
      'প্রিন্টকৃত আবেদনটি যথাযথ কর্তৃপক্ষের মাধ্যমে নিজ দপ্তর, হিসাবরক্ষণ অফিস (AG/CAO/DCA) অথবা মন্ত্রণালয়/অধিদপ্তরে দাখিল করতে হয়।',
    summaryPrefix: 'সরকারি চাকরিজীবী ও দাপ্তরিক প্রশাসনিক',
  },
  'marriage-family-law': {
    docs: [
      'উভয় পক্ষের জাতীয় পরিচয়পত্র (NID) বা জন্ম সনদ, বয়স প্রমাণের কাগজপত্র এবং দুজন প্রাপ্তবয়স্ক সাক্ষীর তথ্য',
      'প্রযোজ্য ক্ষেত্রে কাজী অফিসের নিবন্ধন বইয়ের তথ্য, নোটারি পাবলিক বা স্থানীয় চেয়ারম্যান/মেম্বারের প্রত্যয়ন',
    ],
    channel:
      'সংশ্লিষ্ট নিকাহ রেজিস্ট্রার (কাজী), স্থানীয় সালিশি/ইউনিয়ন পরিষদ চেয়ারম্যান কার্যালয় অথবা প্রযোজ্য ক্ষেত্রে পারিবারিক আদালতের মাধ্যমে নিষ্পত্তি হয়।',
    summaryPrefix: 'পারিবারিক ও আইনি নথি সংক্রান্ত',
  },
  'social-welfare': {
    docs: [
      'আবেদনকারীর জাতীয় পরিচয়পত্র (NID), বয়স বা প্রতিবন্ধিতার প্রমাণপত্র (প্রযোজ্য ক্ষেত্রে সুবর্ণ নাগরিক কার্ড বা ডাক্তারি সনদ)',
      'আবেদনকারীর নিজ নামে নিবন্ধিত সচল বিকাশ, নগদ বা ব্যাংক হিসাব নম্বর ও ওয়ার্ড মেম্বার/কাউন্সিলরের প্রত্যয়ন',
    ],
    channel:
      'সমাজসেবা অধিদপ্তর, ইউনিয়ন পরিষদ বা পৌরসভা/সিটি কর্পোরেশনের নির্ধারিত যাচাই-বাছাই কমিটির নিকট প্রয়োজনীয় কাগজপত্রসহ জমা দিতে হয়।',
    summaryPrefix: 'সামাজিক নিরাপত্তা, ভাতা ও জনকল্যাণমূলক',
  },
  'passport-visa': {
    docs: [
      'বৈধ জাতীয় পরিচয়পত্র (NID) অথবা ১৮ বছরের কম বয়সীদের ক্ষেত্রে ১৭ ডিজিটের অনলাইন জন্ম সনদ ও পিতা-মাতার এনআইডি',
      'সরকারি ফি পরিশোধের এ-চালান (A-Challan) স্লিপ, পূর্ববর্তী পাসপোর্ট (নবায়নের ক্ষেত্রে) ও প্রযোজ্য ক্ষেত্রে GO/NOC',
    ],
    channel:
      'প্রস্তুতকৃত তথ্যসহ সংশ্লিষ্ট আঞ্চলিক পাসপোর্ট অফিস, অনলাইন ই-পাসপোর্ট পোর্টাল (epassport.gov.bd) অথবা পুলিশ ক্লিয়ারেন্স/ইমিগ্রেশন ডেস্কে জমা দিতে হয়।',
    summaryPrefix: 'পাসপোর্ট, ভিসা ও পুলিশ ক্লিয়ারেন্স সংক্রান্ত',
  },
  'bank-tax-finance': {
    docs: [
      'গ্রাহক বা করদাতার এনআইডি, ১২ ডিজিটের ই-টিআইএন (e-TIN) সনদ ও নমিনির জাতীয় পরিচয়পত্রের কপি',
      'আয়ের উৎস সংক্রান্ত প্রমাণপত্র, ব্যাংক স্টেটমেন্ট এবং ইউটিলিটি বিলের ফটোকপি (ঠিকানা যাচাইয়ের জন্য)',
    ],
    channel:
      'সংশ্লিষ্ট তফসিলি ব্যাংকের শাখা, ডাকঘর/সঞ্চয় ব্যুরো, কর সার্কেল অফিস (এনবিআর) অথবা অর্থ মন্ত্রণালয়ের এ-চালান কাউন্টারে জমা দিতে হয়।',
    summaryPrefix: 'ব্যাংকিং, আয়কর ও আর্থিক সেবা সংক্রান্ত',
  },
  'land-vehicle-utility': {
    docs: [
      'আবেদনকারীর এনআইডি, জমির খতিয়ান (সিএস/এসএ/আরএস/বিএস) ও দলিলের ফটোকপি অথবা গাড়ির ব্লু-বুক/মেডিকেল ফিটনেস সনদ',
      'ভূমি উন্নয়ন কর (খাজনা) পরিশোধের দাখিলা, হোল্ডিং নম্বর ও নির্ধারিত সরকারি ফি জমার রসিদ',
    ],
    channel:
      'সহকারী কমিশনার (ভূমি) কার্যালয়, বিআরটিএ (BRTA) সার্কেল অফিস অথবা সংশ্লিষ্ট পল্লী বিদ্যুৎ/ইউটিলিটি জোনাল অফিসে দাখিল করতে হয়।',
    summaryPrefix: 'ভূমি, যানবাহন ও ইউটিলিটি সেবা সংক্রান্ত',
  },
  'police-jobs-misc': {
    docs: [
      'আবেদনকারীর এনআইডি বা জন্ম সনদ, শিক্ষাগত যোগ্যতার সনদ এবং ঘটনার বিবরণ বা প্রাসঙ্গিক প্রমাণপত্র',
      'পুলিশ জিডির ক্ষেত্রে হারানো কাগজ বা মালামালের সুনির্দিষ্ট বিবরণ ও প্রযোজ্য ক্ষেত্রে সত্যায়িত কপি',
    ],
    channel:
      'সংশ্লিষ্ট থানার ডিউটি অফিসার, নিয়োগকারী কর্তৃপক্ষের মানবসম্পদ বিভাগ অথবা নির্দিষ্ট দপ্তরের অভ্যর্থনা ডেস্কে আবেদন জমা দেওয়া হয়।',
    summaryPrefix: 'নাগরিক আবেদন, অভিযোগ ও কর্মসংস্থান সংক্রান্ত',
  },
};

function buildFormGuidance(seed: CatalogFormSeed, cat: FormCategoryMeta): FormGuidance {
  const ctx = CATEGORY_SUBMISSION_CONTEXT[seed.categoryId];
  const codeText = seed.formCode ? ` (${seed.formCode})` : '';
  const docs = [...ctx.docs];
  if (seed.supportsPhoto) {
    docs.push('আবেদনকারীর সদ্য তোলা পাসপোর্ট সাইজের রঙিন ছবি (অনলাইনে ফরমে যুক্ত করতে বা প্রিন্টের পর আঠা দিয়ে লাগাতে হবে)');
  }
  if (seed.supportsSignature) {
    docs.push('আবেদনকারী ও প্রযোজ্য ক্ষেত্রে অভিভাবক বা সত্যায়নকারীর স্বাক্ষর ও তারিখ');
  }

  return {
    overviewBn: `${seed.bengaliTitle}${codeText} হলো ${seed.authority} সংশ্লিষ্ট একটি প্রয়োজনীয় ${ctx.summaryPrefix} আবেদনপত্র। VibeDesk-এর এই ব্রাউজার-ভিত্তিক ফরম ফিলারের মাধ্যমে আপনি কোনো কম্পিউটার দোকানে না গিয়েই বাংলা ও ইংরেজিতে পরিচ্ছন্ন A4 লেআউটে তথ্য পূরণ করতে পারবেন এবং প্রিন্ট-রেডি PDF বা সম্পাদনাযোগ্য Word (.docx) ফাইল নামিয়ে নিতে পারবেন।`,
    requiredDocsBn: docs,
    submissionChannelBn: ctx.channel,
    disclaimerBn: `তথ্যসূত্র ও সতর্কতা: VibeDesk কোনো সরকারি সংস্থা বা ${seed.authority}-এর অফিশিয়াল পোর্টাল নয়। এটি সাধারণ নাগরিক ও শিক্ষার্থীদের ফরম পূরণের সুবিধার্থে নির্মিত একটি স্বাধীন ব্রাউজার টুল। জমা দেওয়ার আগে সকল তথ্য মূল সনদের সাথে মিলিয়ে নিন।`,
  };
}

function buildFormDefinition(seed: CatalogFormSeed): FormDefinition {
  const cat = CATEGORY_LOOKUP.get(seed.categoryId)!;
  const isUpobritti = seed.slug === 'hsp-mis-upobritti';
  const isAdmissionForm = seed.slug === 'student-admission-registration';
  const guidance = seed.customGuidance ?? buildFormGuidance(seed, cat);
  const codeLabel = seed.formCode ? ` (${seed.formCode})` : '';

  return {
    id: seed.id,
    slug: seed.slug,
    countryCode: seed.countryCode ?? 'BD',
    title: seed.title,
    bengaliTitle: seed.bengaliTitle,
    authority: seed.authority,
    categoryId: seed.categoryId,
    category: cat.shortLabelEn,
    categoryBn: cat.shortLabelBn,
    formCode: seed.formCode,
    shortDescription: seed.shortDescription,
    introduction: seed.shortDescription,
    pdfAssetUrl: isUpobritti
      ? '/assets/aistudio/HSP_MIS_Upobritti_form_fc8d5764.pdf'
      : isAdmissionForm
        ? '/assets/forms/student-admission-template-neutral.pdf'
        : '',
    pageCount: seed.customPageCount ?? (isUpobritti || isAdmissionForm ? 5 : 1),
    language:
      seed.templateVariant === 'divorce-certificate-en'
        ? 'English Official Certificate · ইংরেজি সনদ'
        : 'বাংলা ফরম · English / বাংলা',
    publishedAt: '2026-12-01',
    status: 'published',
    isTopPriority: Boolean(seed.isTopPriority),
    supportsPhoto: Boolean(seed.supportsPhoto),
    supportsSignature: seed.supportsSignature !== false,
    logoMode: seed.logoMode ?? 'bd-govt',
    templateVariant: seed.templateVariant,
    seed,
    searchKeywords: [
      ...seed.searchKeywords,
      cat.titleBn,
      cat.titleEn,
      seed.title,
      seed.bengaliTitle,
      seed.authority,
      'pdf',
      ...(isAdmissionForm ? [] : ['docx', 'word']),
    ],
    verifiedCapabilities: isUpobritti
      ? [
          'Official 5-page pure-vector A4 reconstruction with BD Govt & PMEAT logos',
          'Student photo & signatures rendered locally inside browser',
          'Auto-saves drafts locally with instant Print & PDF download',
        ]
      : isAdmissionForm
        ? [
            'Exact 5-page vector A4 admission, eSIF, HSP-MIS stipend, UID supplementary & Page 5 slips PDF',
            'HarfBuzz Bengali OpenType shaping with live exact-PDF canvas preview',
            'Opt-in local school profile reuse & one-click Next Student reset without persisting student PII',
          ]
        : [
            'Fill directly online in Bengali & English with live A4 preview',
            'Download Filled PDF, Blank PDF, or editable Word (.docx)',
            'Auto-saves drafts locally inside your browser',
          ],
    instructions: isUpobritti
      ? [
          'Step 1–4 পূরণ করুন এবং প্রয়োজনে প্রতিষ্ঠানের অংশ খালি রাখুন।',
          'Step 5-এ ছবি ও স্বাক্ষর যুক্ত করে PDF ডাউনলোড বা প্রিন্ট করুন।',
        ]
      : isAdmissionForm
        ? [
            'প্রতিষ্ঠানের তথ্য একবার পূরণ করে চাইলে এই ডিভাইসে মনে রাখুন।',
            'শিক্ষার্থী, অভিভাবক, ঠিকানা, বিষয় ও UID তথ্য পূরণ করে ৫ পৃষ্ঠার আসল A4 PDF প্রিন্ট বা ডাউনলোড করুন।',
          ]
        : [
            'প্রয়োজনীয় তথ্য বাংলা বা ইংরেজিতে পূরণ করুন।',
            'ডাউনলোড অপশন থেকে পূরণকৃত PDF, খালি PDF অথবা Word (.docx) নিন।',
          ],
    guidance,
    faqs:
      seed.customFaqs && seed.customFaqs.length > 0
        ? seed.customFaqs
        : isUpobritti
          ? [
              {
                question: 'সমন্বিত উপবৃত্তি ফরমে আমার তথ্য বা ছবি কি কোনো সার্ভারে পাঠানো হয়?',
                answer:
                  'না। শিক্ষার্থী ও অভিভাবকের সকল তথ্য, ছবি ও স্বাক্ষর কেবল আপনার নিজস্ব ব্রাউজারেই থাকে এবং ৫ পৃষ্ঠার এ৪ PDF সরাসরি আপনার ডিভাইসে তৈরি হয়।',
              },
              {
                question: 'প্রতিষ্ঠানের পূরণীয় অংশ (EIIN ও কমিটির সুপারিশ) কি খালি রাখা যায়?',
                answer:
                  'হ্যাঁ। শিক্ষার্থী নিজে আবেদন করলে Step 4-এ প্রতিষ্ঠানের অংশটি ডিফল্টভাবেই খালি থাকে যাতে শিক্ষা প্রতিষ্ঠান যাচাই করে পূরণ করতে পারে।',
              },
              {
                question: 'মোবাইল থেকে কি উপবৃত্তির ফরম পূরণ করে প্রিন্ট-রেডি PDF নেওয়া যাবে?',
                answer:
                  'হ্যাঁ। মোবাইল স্ক্রিনের নিচের বার থেকে এডিট ও প্রিভিউ পরিবর্তন করে এক ক্লিকেই এ৪ PDF ডাউনলোড বা সরাসরি প্রিন্ট করা যায়।',
              },
            ]
          : [
              {
                question: `${seed.bengaliTitle}${codeLabel} অনলাইনে পূরণ না করেই কি খালি PDF বা Word ডাউনলোড করা যাবে?`,
                answer: `হ্যাঁ। উপরের টুলবার থেকে সরাসরি "খালি PDF" বা "Word" বাটনে ক্লিক করে আপনি হাতের লেখায় পূরণের উপযোগী ব্লাঙ্ক ফরম অথবা সম্পাদনাযোগ্য .docx ফাইল নামাতে পারবেন।`,
              },
              {
                question: `${seed.bengaliTitle} কোথায় জমা দিতে হয় এবং কী কী কাগজপত্র লাগে?`,
                answer: `${guidance.submissionChannelBn} সাধারণত সাথে ${guidance.requiredDocsBn[0]} সংযুক্ত করতে হয়।`,
              },
              {
                question: `${seed.authority} সংশ্লিষ্ট এই ফরমের লেখা তথ্যগুলো কি নিরাপদ থাকে?`,
                answer:
                  'হ্যাঁ। আপনার লেখা কোনো নাম, এনআইডি, ঠিকানা বা স্বাক্ষর সার্ভারে পাঠানো হয় না—খসড়া শুধু আপনার ডিভাইসের ব্রাউজারেই অটো-সেভ থাকে।',
              },
            ],
    seoMetadata: {
      title: seed.seoTitle ?? `${seed.bengaliTitle} — PDF ও Word (.docx) | VibeDesk`,
      description:
        seed.seoDescription ??
        `${seed.bengaliTitle} (${seed.title}) অনলাইনে সহজে পূরণ করে PDF ডাউনলোড অথবা খালি PDF ও Word ফাইল সেভ করুন সম্পূর্ণ ফ্রিতে।`,
    },
  };
}

export const FORM_REGISTRY: FormDefinition[] = BANGLADESH_FORMS_CATALOG.map(buildFormDefinition);

export function getPublishedForms(): FormDefinition[] {
  return FORM_REGISTRY.filter((f) => f.status === 'published');
}

export function getPriorityForms(): FormDefinition[] {
  return getPublishedForms().filter((f) => f.isTopPriority);
}

export function getFormsByCategory(categoryId: FormCategoryId): FormDefinition[] {
  return getPublishedForms().filter((f) => f.categoryId === categoryId);
}

export function getFormCategoryMeta(categoryId: FormCategoryId): FormCategoryMeta | undefined {
  return CATEGORY_LOOKUP.get(categoryId);
}

export function getFormBySlug(slug: string): FormDefinition | undefined {
  return getPublishedForms().find((f) => f.slug === slug);
}

export function searchPublishedForms(
  query: string,
  sourceForms: readonly FormDefinition[] = getPublishedForms()
): FormDefinition[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return sourceForms.filter((form) => {
    if (form.status !== 'published') return false;
    const haystack = [
      form.title,
      form.bengaliTitle,
      form.authority,
      form.category,
      form.categoryBn,
      form.formCode ?? '',
      form.shortDescription,
      ...form.searchKeywords,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

// Local browser draft persistence (never transmitted)
const FORM_DRAFT_PREFIX = 'vibedesk_form_draft_v1_';

export function saveFormDraft<T>(formId: string, data: T): string {
  const savedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  try {
    localStorage.setItem(
      `${FORM_DRAFT_PREFIX}${formId}`,
      JSON.stringify({ data, savedAt })
    );
  } catch {
    // Ignore storage quota issues (e.g. very large photos)
  }
  return savedAt;
}

export function loadFormDraft<T>(formId: string): { data: T; savedAt: string } | null {
  try {
    const raw = localStorage.getItem(`${FORM_DRAFT_PREFIX}${formId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.data) {
      return parsed as { data: T; savedAt: string };
    }
    return null;
  } catch {
    return null;
  }
}

export function clearFormDraft(formId: string): void {
  try {
    localStorage.removeItem(`${FORM_DRAFT_PREFIX}${formId}`);
  } catch {
    // Ignore
  }
}
