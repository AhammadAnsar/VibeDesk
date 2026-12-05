/**
 * Site-Wide Internal Linking Graph for VibeDesk
 * Connects all 72 official forms, 6 tool categories, 33+ browser tools,
 * salary calculators, editorial guides, and static pages with verified canonical URLs.
 */
import {
  FormCategoryId,
  FormDefinition,
  getFormBySlug,
  getFormsByCategory,
  getPriorityForms,
} from './formRegistry';
import {
  ToolCategorySlug,
  ToolDefinition,
  getToolById,
} from './toolRegistry';

export interface InternalLinkItem {
  label: string;
  sublabel?: string;
  path: string;
}

const FORM_CATEGORY_TO_TOOL_IDS: Record<FormCategoryId, string[]> = {
  'marriage-family-law': [
    'merge-pdf',
    'bijoy-unicode-converter',
    'date-difference-calculator',
    'compress-image',
  ],
  'education-scholarship': [
    'resize-image',
    'compress-image',
    'merge-pdf',
    'images-to-pdf',
  ],
  'govt-employee': [
    'bd-salary-calculator',
    'mpo-salary-calculator',
    'merge-pdf',
    'bijoy-unicode-converter',
  ],
  'nid-voter': [
    'resize-image',
    'compress-image',
    'images-to-pdf',
    'pdf-to-images',
  ],
  'birth-local-govt': [
    'date-difference-calculator',
    'images-to-pdf',
    'compress-image',
    'bijoy-unicode-converter',
  ],
  'social-welfare': [
    'resize-image',
    'compress-image',
    'merge-pdf',
    'percentage-calculator',
  ],
  'passport-visa': [
    'resize-image',
    'crop-rotate-image',
    'compress-pdf',
    'merge-pdf',
  ],
  'bank-tax-finance': [
    'loan-emi-calculator',
    'percentage-calculator',
    'discount-vat-calculator',
    'merge-pdf',
  ],
  'land-vehicle-utility': [
    'measurement-converter',
    'images-to-pdf',
    'compress-pdf',
    'bijoy-unicode-converter',
  ],
  'police-jobs-misc': [
    'merge-pdf',
    'resize-image',
    'word-character-counter',
    'bijoy-unicode-converter',
  ],
};

const TOOL_CATEGORY_TO_FORM_SLUGS: Record<ToolCategorySlug, string[]> = {
  pdf: [
    'student-admission-registration',
    'marriage-kabinnama-form',
    'hsp-mis-upobritti',
    'divorce-notice-form',
    'voter-transfer-form-13',
  ],
  images: [
    'student-admission-registration',
    'hsp-mis-upobritti',
    'marriage-certificate-form-d1',
    'birth-registration-new',
    'govt-acr-form',
  ],
  calculators: [
    'govt-acr-form',
    'pay-fixation-higher-scale',
    'pension-family-pension',
    'marriage-kabinnama-form',
  ],
  converters: [
    'birth-registration-new',
    'marriage-certificate-form-d1',
    'divorce-certificate-form-g1',
    'divorce-certificate-english',
  ],
  'text-tools': [
    'divorce-notice-form',
    'wife-divorce-notice-form',
    'marriage-kabinnama-form',
    'divorce-talaknama-form',
  ],
  'file-utilities': [
    'hsp-mis-upobritti',
    'marriage-kabinnama-form',
    'divorce-certificate-english',
    'family-tcb-card',
  ],
};

export function getRelatedFormsForForm(
  form: FormDefinition,
  maxCount = 8
): { siblingForms: FormDefinition[]; crossCategoryForms: FormDefinition[] } {
  const siblingForms = getFormsByCategory(form.categoryId)
    .filter((f) => f.slug !== form.slug)
    .slice(0, maxCount);

  const crossCategoryForms = getPriorityForms()
    .filter((f) => f.categoryId !== form.categoryId && f.slug !== form.slug)
    .slice(0, 4);

  return { siblingForms, crossCategoryForms };
}

export function getRelatedToolsForFormCategory(categoryId: FormCategoryId): ToolDefinition[] {
  const ids = FORM_CATEGORY_TO_TOOL_IDS[categoryId] ?? [
    'merge-pdf',
    'compress-image',
    'resize-image',
    'bijoy-unicode-converter',
  ];
  return ids
    .map((id) => getToolById(id))
    .filter((tool): tool is ToolDefinition => Boolean(tool));
}

export function getRelatedFormsForToolCategory(categorySlug: ToolCategorySlug): FormDefinition[] {
  const slugs = TOOL_CATEGORY_TO_FORM_SLUGS[categorySlug] ?? [
    'hsp-mis-upobritti',
    'marriage-kabinnama-form',
    'birth-registration-new',
    'govt-acr-form',
  ];
  return slugs
    .map((slug) => getFormBySlug(slug))
    .filter((form): form is FormDefinition => Boolean(form));
}

export function getFeaturedSiteLinks(): InternalLinkItem[] {
  return [
    { label: 'All Browser Tools Directory', sublabel: 'PDF, Image, Math & Converters', path: '/tools/' },
    { label: 'Bangladesh Official Forms', sublabel: '73 Fillable Official Forms', path: '/forms/bangladesh/' },
    { label: 'Student Admission Form (5-Page PDF)', sublabel: 'eSIF, Stipend, UID & Admit Card', path: '/forms/student-admission-registration/' },
    { label: 'Nikahnama & Marriage Forms', sublabel: 'Form 1601, Form D 1, Form G 1', path: '/forms/?cat=marriage-family-law' },
    { label: 'Govt Pay Scale 2026 Calculator', sublabel: 'S.R.O. 347-Law/2026', path: '/calculators/salary-calculator/' },
    { label: 'MPO Teacher Salary Calculator', sublabel: 'DSHE Circular 2026', path: '/calculators/mpo-salary-calculator/' },
    { label: 'HSP-MIS Upobritti Form', sublabel: '5-Page Vector A4 Filler', path: '/forms/hsp-mis-upobritti/' },
  ];
}
