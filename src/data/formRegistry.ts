/**
 * VibeDesk Centralized Form Filler Registry
 * Every fillable official PDF form has a dedicated entry, route (/forms/:slug/),
 * thumbnail preview, and local browser draft persistence.
 */

export interface FormFAQ {
  question: string;
  answer: string;
}

export interface FormDefinition {
  id: string;
  slug: string;
  title: string;
  bengaliTitle: string;
  authority: string;
  category: string;
  shortDescription: string;
  introduction: string;
  pdfAssetUrl: string;
  pageCount: number;
  language: string;
  publishedAt: string;
  status: 'published' | 'planned';
  searchKeywords: string[];
  verifiedCapabilities: string[];
  instructions: string[];
  faqs: FormFAQ[];
  seoMetadata: {
    title: string;
    description: string;
  };
}

export const FORM_REGISTRY: FormDefinition[] = [
  {
    id: 'hsp-mis-upobritti',
    slug: 'hsp-mis-upobritti',
    title: 'HSP-MIS Upobritti Application Form',
    bengaliTitle: 'সমন্বিত উপবৃত্তি কর্মসূচি — উপবৃত্তির আবেদন ফরম',
    authority: "Prime Minister's Education Assistance Trust (PMEAT)",
    category: 'Education & Scholarship',
    shortDescription:
      'Fill all 5 pages of the official Bangladesh HSP-MIS Upobritti scholarship application form in a crisp pure-vector A4 layout with student photo, signatures, and 300-DPI PDF export.',
    introduction:
      'Complete the 5-page Harmonized Stipend Program (HSP-MIS) Upobritti application form digitally inside a crisp, print-grade vector reconstruction of the official government form. Type Bengali or English fields, attach student photo and signatures, inspect every page live, and download a 300-DPI A4 PDF or print directly.',
    pdfAssetUrl: '/assets/aistudio/HSP_MIS_Upobritti_form_fc8d5764.pdf',
    pageCount: 5,
    language: 'Bengali Fields · English Workspace',
    publishedAt: '2026-12-01',
    status: 'published',
    searchKeywords: [
      'upobritti',
      'hsp-mis',
      'stipend form',
      'scholarship form',
      'bangladesh stipend',
      'pmeat',
      'উপবৃত্তি',
      'উপবৃত্তির আবেদন ফরম',
      'form filler',
    ],
    verifiedCapabilities: [
      'Pixel-accurate 5-page pure-vector A4 form reconstruction with official BD Govt & PMEAT logos',
      'Large print-grade Noto Sans Bengali & monospace typography on bright white A4 sheets',
      'Supports Student Photo upload inside Page 1 frame plus Draw or Upload Signature pads across Pages 1–4',
      'Auto-saves form drafts locally in your browser (zero server uploads)',
      'Exports crisp 300-DPI 5-page A4 PDF and supports native vector browser printing',
    ],
    instructions: [
      'Fill in Steps 1 to 4 (Student, Guardian & Banking, Addresses & Academic, and Socioeconomic Questions 01–30).',
      'Upload the applicant student photo and draw or upload Guardian and Student signatures in Step 5.',
      'Inspect Pages 1–5 in the Live Preview panel and click "Download 300-DPI PDF" or "Print Form".',
    ],
    faqs: [
      {
        question: 'Is my student NID, birth certificate, or bank account data sent to any server?',
        answer:
          'No. VibeDesk Form Filler runs 100% inside your browser. Drafts are saved solely in your device localStorage, and the 300-DPI 5-page PDF is generated locally on your computer or phone.',
      },
      {
        question: 'Does the downloaded PDF preserve all 5 pages including the guidelines page?',
        answer:
          'Yes. Pages 1–4 contain your filled boxes, checkmarks, photo, and signatures in a crisp pure-vector A4 layout, and Page 5 includes the complete mandatory banking and 9th-grade special instructions.',
      },
      {
        question: 'Can I type in Bengali Unicode (Avro / Bijoy Unicode)?',
        answer:
          'Yes. All Bengali fields and the 300-DPI vector PDF exporter use Noto Sans Bengali with full Unicode shaping so conjuncts and vowel signs print cleanly.',
      },
    ],
    seoMetadata: {
      title: 'HSP-MIS Upobritti Application Form Filler (উপবৃত্তির আবেদন ফরম PDF) | VibeDesk',
      description:
        'Fill the 5-page Bangladesh HSP-MIS Upobritti scholarship form online in a crisp print-ready A4 layout with student photo, signatures, and 300-DPI PDF download.',
    },
  },
];

export function getPublishedForms(): FormDefinition[] {
  return FORM_REGISTRY.filter((f) => f.status === 'published');
}

export function getFormBySlug(slug: string): FormDefinition | undefined {
  return getPublishedForms().find((f) => f.slug === slug);
}

export function searchPublishedForms(query: string): FormDefinition[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return getPublishedForms().filter((form) => {
    const haystack = [
      form.title,
      form.bengaliTitle,
      form.authority,
      form.category,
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
