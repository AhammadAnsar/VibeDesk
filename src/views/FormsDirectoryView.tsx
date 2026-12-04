import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronRight,
  Search,
  ArrowRight,
  FileText,
  FileSpreadsheet,
  Download,
  BookOpen,
  Layers,
  X,
} from 'lucide-react';
import {
  BANGLADESH_FORM_CATEGORIES,
  FormCategoryId,
  FormDefinition,
  getFormsByCategory,
  getPriorityForms,
  getPublishedForms,
  searchPublishedForms,
  loadFormDraft,
} from '../data/formRegistry';
import {
  UPOBRITTI_SEO_CLUSTERS,
  applyYearTemplate,
} from '../data/upobrittiSeoClusters';
import {
  generateVectorUpobrittiThumbnailDataUrl,
  exportUpobrittiVectorPdf,
} from '../utils/formVectorPdfExporter';
import {
  generateUniversalFormThumbnailDataUrl,
  exportUniversalFormPdf,
  exportUniversalFormDocx,
} from '../utils/universalFormExporter';
import { EMPTY_UPOBRITTI_DATA } from '../data/upobrittiSchema';
import {
  ExportProgressOverlay,
  ExportOverlayState,
  INITIAL_EXPORT_OVERLAY,
} from '../components/forms/ExportProgressOverlay';
import { AdSlot } from '../components/AdSlot';

interface FormsDirectoryViewProps {
  onNavigate: (path: string) => void;
  searchQueryString?: string;
}

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
function toBnNumber(n: number): string {
  return String(n)
    .split('')
    .map((ch) => (/\d/.test(ch) ? BENGALI_DIGITS[Number(ch)] : ch))
    .join('');
}

const QUICK_SEARCH_TERMS = [
  { label: 'নিকাহনামা ১৬০১', slug: 'marriage-kabinnama-form' },
  { label: 'বিবাহ সনদ (ঘ-১)', slug: 'marriage-certificate-form-d1' },
  { label: 'তালাকের নোটিশ', slug: 'divorce-notice-form' },
  { label: 'উপবৃত্তি ফরম', slug: 'hsp-mis-upobritti' },
  { label: 'জন্ম নিবন্ধন', slug: 'birth-registration-new' },
  { label: 'ভোটার ফরম-১৩', slug: 'voter-transfer-form-13' },
];

function PriorityThumbnailCard({
  form,
  onNavigate,
  onBlankPdf,
  onBlankDocx,
}: {
  form: FormDefinition;
  onNavigate: (path: string) => void;
  onBlankPdf: (form: FormDefinition) => void;
  onBlankDocx: (form: FormDefinition) => void;
}) {
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loader =
      form.slug === 'hsp-mis-upobritti'
        ? generateVectorUpobrittiThumbnailDataUrl()
        : generateUniversalFormThumbnailDataUrl(form);

    loader
      .then((url) => {
        if (active) setThumbUrl(url);
      })
      .catch(() => {
        // Fallback icon displayed automatically
      });

    const draft = loadFormDraft(form.id);
    if (draft?.savedAt) setDraftSavedAt(draft.savedAt);

    return () => {
      active = false;
    };
  }, [form]);

  const targetPath = `/forms/${form.slug}/`;
  const isUpobritti = form.slug === 'hsp-mis-upobritti';

  return (
    <article className="group bg-white border border-[#E2E8F0] hover:border-[#4F46E5]/50 rounded-2xl overflow-hidden transition-all flex flex-col justify-between">
      <div>
        <a
          href={targetPath}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(targetPath);
          }}
          className="relative bg-gradient-to-b from-[#F8FAFC] to-[#F1F5F9]/70 border-b border-[#E2E8F0] p-4 flex items-center justify-center"
          aria-label={`Open ${form.title}`}
        >
          <div className="w-full max-w-[144px] aspect-[210/297] bg-white border border-[#CBD5E1]/80 rounded-lg overflow-hidden shadow-xs flex items-center justify-center">
            {thumbUrl ? (
              <img
                src={thumbUrl}
                alt={`${form.title} A4 preview`}
                className="w-full h-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.02]"
              />
            ) : (
              <div className="p-3 text-center space-y-1.5">
                <FileText className="w-7 h-7 text-[#4F46E5] mx-auto" />
                <div className="text-[11px] font-medium text-[#64748B] font-bengali">
                  {form.formCode || `${toBnNumber(form.pageCount)} পৃষ্ঠা`}
                </div>
              </div>
            )}
          </div>
          {draftSavedAt && (
            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 text-[10px] font-semibold bg-[#059669] text-white rounded-md">
              খসড়া সেভড
            </span>
          )}
        </a>

        <div className="p-4 pb-3 space-y-1.5">
          <div className="text-[11px] text-[#64748B] font-bengali truncate">
            {form.categoryBn}
            {form.formCode ? ` · ${form.formCode}` : ''}
          </div>
          <h3 className="font-bengali text-sm font-bold text-[#0F172A] group-hover:text-[#4F46E5] leading-snug">
            <a
              href={targetPath}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(targetPath);
              }}
            >
              {form.bengaliTitle}
            </a>
          </h3>
          <p className="text-xs text-[#64748B] line-clamp-1">{form.title}</p>
        </div>
      </div>

      {/* Single-Row Compact Action Bar */}
      <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[#E2E8F0]/70 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onNavigate(targetPath)}
          className="flex-1 inline-flex items-center justify-center gap-1 min-h-[38px] px-2.5 py-1.5 text-xs font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA] rounded-xl transition-colors whitespace-nowrap font-bengali"
        >
          <span>{draftSavedAt ? 'চালু করুন' : 'পূরণ করুন'}</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onBlankPdf(form)}
          title="খালি ফরম (Blank PDF) ডাউনলোড"
          className="inline-flex items-center justify-center gap-1 min-h-[38px] px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] hover:bg-[#E2E8F0]/60 border border-[#E2E8F0] rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-[#4F46E5]" />
          <span>PDF</span>
        </button>

        {!isUpobritti && (
          <button
            type="button"
            onClick={() => onBlankDocx(form)}
            title="Word (.docx) ফাইল ডাউনলোড"
            className="inline-flex items-center justify-center gap-1 min-h-[38px] px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] hover:bg-[#E2E8F0]/60 border border-[#E2E8F0] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#059669]" />
            <span>Word</span>
          </button>
        )}
      </div>
    </article>
  );
}

function EditorialDocumentCard({
  form,
  onNavigate,
  onBlankPdf,
  onBlankDocx,
}: {
  form: FormDefinition;
  onNavigate: (path: string) => void;
  onBlankPdf: (form: FormDefinition) => void;
  onBlankDocx: (form: FormDefinition) => void;
}) {
  const targetPath = `/forms/${form.slug}/`;
  const isUpobritti = form.slug === 'hsp-mis-upobritti';

  return (
    <article className="group bg-white border border-[#E2E8F0] hover:border-[#4F46E5]/45 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3.5 transition-colors">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#64748B] font-bengali">
          <span className="truncate">{form.authority}</span>
          {form.formCode && (
            <span className="font-mono text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] px-2 py-0.5 rounded-md shrink-0">
              {form.formCode}
            </span>
          )}
        </div>

        <h3 className="font-bengali text-[15px] sm:text-base font-bold text-[#0F172A] leading-snug">
          <a
            href={targetPath}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(targetPath);
            }}
            className="group-hover:text-[#4F46E5] transition-colors"
          >
            {form.bengaliTitle}
          </a>
        </h3>

        <div className="text-xs font-medium text-[#475569]">{form.title}</div>

        <p className="text-xs text-[#64748B] font-bengali leading-relaxed line-clamp-2 pt-0.5">
          {form.shortDescription}
        </p>
      </div>

      {/* Single-Row Document Action Bar */}
      <div className="pt-3 border-t border-[#E2E8F0]/70 flex items-center justify-between gap-1.5">
        <button
          type="button"
          onClick={() => onNavigate(targetPath)}
          className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA] rounded-xl transition-colors whitespace-nowrap font-bengali"
        >
          <span>অনলাইনে পূরণ</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onBlankPdf(form)}
            className="inline-flex items-center justify-center gap-1 min-h-[38px] px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] hover:bg-[#E2E8F0]/60 border border-[#E2E8F0] rounded-xl transition-colors whitespace-nowrap font-bengali"
          >
            <Download className="w-3.5 h-3.5 text-[#4F46E5]" />
            <span>খালি PDF</span>
          </button>

          {!isUpobritti && (
            <button
              type="button"
              onClick={() => onBlankDocx(form)}
              className="inline-flex items-center justify-center gap-1 min-h-[38px] px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] hover:bg-[#E2E8F0]/60 border border-[#E2E8F0] rounded-xl transition-colors whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#059669]" />
              <span>Word</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export function FormsDirectoryView({
  onNavigate,
  searchQueryString = '',
}: FormsDirectoryViewProps) {
  const resolveCategoryFromQuery = (qs: string): FormCategoryId | 'all' => {
    try {
      const cat = new URLSearchParams(qs).get('cat');
      if (cat && BANGLADESH_FORM_CATEGORIES.some((c) => c.id === cat)) {
        return cat as FormCategoryId;
      }
    } catch {
      // ignore invalid query strings
    }
    return 'all';
  };

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FormCategoryId | 'all'>(() =>
    resolveCategoryFromQuery(searchQueryString || (typeof window !== 'undefined' ? window.location.search : ''))
  );
  const [overlay, setOverlay] = useState<ExportOverlayState>(INITIAL_EXPORT_OVERLAY);
  const activeBlobRef = useRef<{ url: string; filename: string } | null>(null);
  const lastExportRef = useRef<(() => void) | null>(null);
  const directoryListRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const nextCat = resolveCategoryFromQuery(searchQueryString);
    setSelectedCategory(nextCat);
  }, [searchQueryString]);

  useEffect(() => {
    return () => {
      if (activeBlobRef.current?.url) {
        URL.revokeObjectURL(activeBlobRef.current.url);
      }
    };
  }, []);

  const allForms = getPublishedForms();
  const priorityForms = getPriorityForms();

  const triggerDownload = (blob: Blob, filename: string): string => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return url;
  };

  const handleBlankExport = async (form: FormDefinition, format: 'pdf' | 'docx') => {
    lastExportRef.current = () => handleBlankExport(form, format);
    if (activeBlobRef.current?.url) {
      URL.revokeObjectURL(activeBlobRef.current.url);
      activeBlobRef.current = null;
    }

    setOverlay({
      status: 'generating',
      format,
      title: form.bengaliTitle,
      currentPage: 1,
      totalPages: form.slug === 'hsp-mis-upobritti' ? 5 : 2,
      stageLabel:
        format === 'docx'
          ? 'খালি Word (.docx) ফাইল তৈরি হচ্ছে...'
          : 'খালি PDF ফরম তৈরি হচ্ছে...',
    });

    try {
      const res =
        form.slug === 'hsp-mis-upobritti'
          ? await exportUpobrittiVectorPdf(EMPTY_UPOBRITTI_DATA, (cur, tot, stage) => {
              setOverlay((prev) => ({
                ...prev,
                currentPage: cur,
                totalPages: tot,
                stageLabel: stage,
              }));
            })
          : format === 'pdf'
          ? await exportUniversalFormPdf(
              form,
              { fields: {} },
              'blank',
              (cur, tot, stage) => {
                setOverlay((prev) => ({
                  ...prev,
                  currentPage: cur,
                  totalPages: tot,
                  stageLabel: stage,
                }));
              }
            )
          : await exportUniversalFormDocx(
              form,
              { fields: {} },
              'blank',
              (cur, tot, stage) => {
                setOverlay((prev) => ({
                  ...prev,
                  currentPage: cur,
                  totalPages: tot,
                  stageLabel: stage,
                }));
              }
            );

      const url = triggerDownload(res.blob, res.filename);
      activeBlobRef.current = { url, filename: res.filename };
      setOverlay({
        status: 'ready',
        format,
        title: form.bengaliTitle,
        currentPage: res.pageCount,
        totalPages: res.pageCount,
        stageLabel: 'সম্পন্ন',
        filename: res.filename,
        sizeBytes: res.sizeBytes,
        blobUrl: url,
      });
    } catch (err) {
      setOverlay({
        status: 'error',
        format,
        title: form.bengaliTitle,
        currentPage: 0,
        totalPages: 1,
        stageLabel: '',
        errorMessage:
          err instanceof Error ? err.message : 'ফাইল তৈরি করতে সমস্যা হয়েছে।',
      });
    }
  };

  const handleSaveAgain = () => {
    const active = activeBlobRef.current;
    if (!active) return;
    const link = document.createElement('a');
    link.href = active.url;
    link.download = active.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSelectCategoryCard = (catId: FormCategoryId | 'all') => {
    setSelectedCategory(catId);
    if (catId !== 'all' && directoryListRef.current) {
      directoryListRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const trimmedQuery = query.trim();
  const searchedForms = trimmedQuery ? searchPublishedForms(trimmedQuery) : allForms;
  const filteredForms =
    selectedCategory === 'all'
      ? searchedForms
      : searchedForms.filter((f) => f.categoryId === selectedCategory);

  const showPriorityStrip = !trimmedQuery && selectedCategory === 'all';

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#64748B]">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="hover:text-[#0F172A] transition-colors"
        >
          Home
        </a>
        <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/60" />
        <span className="font-medium text-[#0F172A]">Bangladesh Official Form Filler</span>
      </nav>

      {/* Modern Editorial Hub Header */}
      <header className="bg-white border border-[#E2E8F0] rounded-3xl p-6 sm:p-8 lg:p-10 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:items-end">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="text-xs font-semibold text-[#4F46E5] tracking-wide">
              Bangladesh Official Forms Directory · ১০টি ক্যাটাগরি · {toBnNumber(allForms.length)}টি ফরম
            </div>
            <h1
              className="font-display text-2xl sm:text-4xl font-bold text-[#0F172A] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Bangladesh Form Filler &amp; Document Hub
            </h1>
            <p className="text-sm sm:text-base font-bengali text-[#475569] leading-relaxed max-w-2xl">
              দোকানে গিয়ে কম্পোজ বা ফটোকপির অপেক্ষায় না থেকে আপনার প্রয়োজনীয় সরকারি, শিক্ষা, এনআইডি, জন্ম নিবন্ধন, পাসপোর্ট, ভূমি ও ব্যাংকিং ফরম সরাসরি ব্রাউজারে বাংলায় পূরণ করুন। এক ক্লিকে প্রিন্ট-রেডি A4 PDF অথবা সম্পাদনাযোগ্য Word (.docx) ফাইল নামিয়ে নিন।
            </p>
          </div>

          {/* Search & Instant Filter Box */}
          <div className="lg:col-span-5 space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ফরম বা কোড খুঁজুন (যেমন: উপবৃত্তি, ফ্যামিলি কার্ড, ফরম-২, জন্ম নিবন্ধন)..."
                aria-label="Filter Bangladeshi forms"
                className="w-full min-h-[46px] pl-10 pr-9 py-2.5 text-base sm:text-sm font-bengali bg-[#F8FAFC] focus:bg-white border border-[#E2E8F0] focus:border-[#4F46E5] rounded-2xl focus:outline-none transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs font-bengali">
              <span className="text-[#64748B]">দ্রুত ওপেন:</span>
              {QUICK_SEARCH_TERMS.map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => onNavigate(`/forms/${item.slug}/`)}
                  className="px-2.5 py-1 text-xs font-medium text-[#0F172A] bg-[#F8FAFC] hover:bg-[#EEF2FF] hover:text-[#4F46E5] border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Top 5 Live Fillable Forms Spotlight */}
      {showPriorityStrip && (
        <section aria-label="Top priority fillable forms" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-bengali text-lg sm:text-xl font-bold text-[#0F172A]">
                সর্বাধিক ব্যবহৃত ৫টি লাইভ ফরম (অনলাইন ফিলার ও A4 প্রিভিউ)
              </h2>
              <p className="text-xs text-[#64748B] font-bengali mt-0.5">
                সরাসরি ব্রাউজারে তথ্য লিখে পূরণকৃত PDF, খালি PDF অথবা Word ফাইল ডাউনলোড করুন
              </p>
            </div>
            <span className="text-xs font-mono text-[#64748B]">
              5 Featured Workspaces
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {priorityForms.map((form) => (
              <PriorityThumbnailCard
                key={form.id}
                form={form}
                onNavigate={onNavigate}
                onBlankPdf={(f) => handleBlankExport(f, 'pdf')}
                onBlankDocx={(f) => handleBlankExport(f, 'docx')}
              />
            ))}
          </div>
        </section>
      )}

      {/* Interactive 10-Category Cards Grid (Editorial Hub Navigation) */}
      <section aria-label="Interactive form categories" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-bengali text-lg sm:text-xl font-bold text-[#0F172A]">
              ক্যাটাগরি অনুযায়ী ফরম নির্বাচন করুন (১০টি বিভাগ)
            </h2>
            <p className="text-xs text-[#64748B] font-bengali mt-0.5">
              যেকোনো বিভাগে ক্লিক করলে সেই বিভাগের সকল সরকারি ও দাপ্তরিক ফরম নিচে প্রদর্শিত হবে
            </p>
          </div>
          {selectedCategory !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className="text-xs font-semibold text-[#4F46E5] hover:underline font-bengali"
            >
              সবগুলো বিভাগ একসাথে দেখুন ({toBnNumber(allForms.length)})
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {BANGLADESH_FORM_CATEGORIES.map((cat) => {
            const count = getFormsByCategory(cat.id).length;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  handleSelectCategoryCard(isSelected ? 'all' : cat.id)
                }
                className={`group text-left p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'bg-[#4F46E5] text-white border-[#4F46E5] shadow-xs'
                    : 'bg-white hover:bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:border-[#4F46E5]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span
                    className={`font-mono text-xs font-bold px-2 py-0.5 rounded-md ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-[#F8FAFC] text-[#4F46E5] border border-[#E2E8F0]'
                    }`}
                  >
                    {String(cat.order).padStart(2, '0')}
                  </span>
                  <span
                    className={`text-xs font-bengali font-semibold ${
                      isSelected ? 'text-white/90' : 'text-[#64748B]'
                    }`}
                  >
                    {toBnNumber(count)}টি ফরম
                  </span>
                </div>

                <div className="space-y-0.5">
                  <div
                    className={`font-bengali text-sm font-bold leading-snug ${
                      isSelected ? 'text-white' : 'text-[#0F172A] group-hover:text-[#4F46E5]'
                    }`}
                  >
                    {cat.shortLabelBn}
                  </div>
                  <div
                    className={`text-[11px] truncate ${
                      isSelected ? 'text-white/80' : 'text-[#64748B]'
                    }`}
                  >
                    {cat.titleEn}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Quick-Jump Filter Bar */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-2 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap font-bengali ${
              selectedCategory === 'all'
                ? 'bg-[#0F172A] text-white'
                : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
            }`}
          >
            সকল ফরম ({toBnNumber(allForms.length)})
          </button>

          {BANGLADESH_FORM_CATEGORIES.map((cat) => {
            const count = getFormsByCategory(cat.id).length;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap font-bengali ${
                  active
                    ? 'bg-[#4F46E5] text-white'
                    : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                {cat.shortLabelBn} ({toBnNumber(count)})
              </button>
            );
          })}
        </div>
      </section>

      <AdSlot slotId="forms-directory-mid" format="horizontal" enabled={false} />

      {/* Category-Wise Forms Showcase */}
      <section
        ref={directoryListRef}
        aria-label="Forms directory list"
        className="space-y-10 scroll-mt-24"
      >
        {filteredForms.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-10 text-center space-y-2 font-bengali">
            <p className="text-sm font-semibold text-[#0F172A]">
              "{query}" নামে কোনো ফরম পাওয়া যায়নি
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('all');
              }}
              className="text-xs font-semibold text-[#4F46E5] hover:underline"
            >
              সব ফরম দেখুন
            </button>
          </div>
        ) : trimmedQuery || selectedCategory !== 'all' ? (
          <div className="space-y-4">
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-bengali">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
                  {selectedCategory === 'all'
                    ? `অনুসন্ধানের ফলাফল (${toBnNumber(filteredForms.length)}টি ফরম)`
                    : BANGLADESH_FORM_CATEGORIES.find((c) => c.id === selectedCategory)?.titleBn}
                </h2>
                {selectedCategory !== 'all' && (
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {BANGLADESH_FORM_CATEGORIES.find((c) => c.id === selectedCategory)?.descriptionBn}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs font-semibold text-[#4F46E5]">
                  {toBnNumber(filteredForms.length)}টি ফরম
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSelectedCategory('all');
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] hover:bg-[#E2E8F0]/60 border border-[#E2E8F0] rounded-xl"
                >
                  সব ক্যাটাগরি দেখুন
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredForms.map((form) => (
                <EditorialDocumentCard
                  key={form.id}
                  form={form}
                  onNavigate={onNavigate}
                  onBlankPdf={(f) => handleBlankExport(f, 'pdf')}
                  onBlankDocx={(f) => handleBlankExport(f, 'docx')}
                />
              ))}
            </div>
          </div>
        ) : (
          BANGLADESH_FORM_CATEGORIES.map((cat) => {
            const catForms = getFormsByCategory(cat.id);
            return (
              <div key={cat.id} id={`cat-${cat.id}`} className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3 font-bengali">
                  <div className="flex items-start gap-3">
                    <span className="font-mono text-xs font-bold text-[#4F46E5] bg-[#EEF2FF] border border-[#4F46E5]/20 px-2.5 py-1 rounded-lg shrink-0 mt-0.5">
                      {String(cat.order).padStart(2, '0')}
                    </span>
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
                        {cat.titleBn}
                      </h2>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        {cat.descriptionBn} · <span className="font-sans">{cat.titleEn}</span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className="self-start sm:self-auto text-xs font-semibold text-[#4F46E5] hover:underline shrink-0"
                  >
                    শুধু এই ক্যাটাগরি ({toBnNumber(catForms.length)}টি ফরম) →
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {catForms.map((form) => (
                    <EditorialDocumentCard
                      key={form.id}
                      form={form}
                      onNavigate={onNavigate}
                      onBlankPdf={(f) => handleBlankExport(f, 'pdf')}
                      onBlankDocx={(f) => handleBlankExport(f, 'docx')}
                    />
                  ))}
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* Practical Editorial Reference Guide */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6 font-bengali">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#4F46E5]/10 text-[#4F46E5] flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
              অনলাইনে সরকারি ও দাপ্তরিক ফরম পূরণের নিয়ম এবং প্রিন্ট নির্দেশিকা
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
              নাগরিক, শিক্ষার্থী ও সরকারি চাকরিজীবীদের দৈনন্দিন ফরম পূরণ আরও নির্ভুল ও সহজ করার জন্য ব্যবহারিক পরামর্শ
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs sm:text-sm text-[#334155] leading-relaxed">
          <div className="space-y-2">
            <h3 className="font-bold text-[#0F172A]">
              ১. বানান ও পরিচিতি নম্বর যাচাই (NID ও জন্ম সনদ)
            </h3>
            <p>
              যেকোনো সরকারি বা শিক্ষা প্রতিষ্ঠানের ফরম পূরণের সময় আবেদনকারীর নাম (বাংলা ও ইংরেজি বড় হাতের অক্ষরে), ১৭ ডিজিটের অনলাইন জন্ম নিবন্ধন নম্বর এবং পিতা-মাতার ১০ বা ১৭ ডিজিটের এনআইডি নম্বর মূল সনদের সাথে মিলিয়ে লিখুন। একটি ডিজিট ভুল হলে অনলাইনে (যেমন HSP-MIS বা BDRIS সার্ভারে) এন্ট্রি বাতিল হতে পারে।
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-[#0F172A]">
              ২. অনলাইনে পূরণ বনাম খালি PDF ও Word (.docx)
            </h3>
            <p>
              আপনি চাইলে সরাসরি ব্রাউজারে বাংলা বা ইংরেজিতে তথ্য লিখে ও ছবি/স্বাক্ষর যুক্ত করে প্রস্তুতকৃত A4 PDF নামাতে পারেন। আবার হাতের লেখায় পূরণ করতে চাইলে ‘খালি PDF’ বাটনে ক্লিক করে ব্লাঙ্ক ফরম প্রিন্ট করতে পারেন কিংবা ‘Word’ বাটনে ক্লিক করে MS Word-এ নিজের মতো সম্পাদনা করতে পারেন।
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-[#0F172A]">
              ৩. শতভাগ ব্যক্তিগত গোপনীয়তা (Local Browser Engine)
            </h3>
            <p>
              VibeDesk-এ ফরম পূরণের সময় আপনার নাম, এনআইডি, মোবাইল নম্বর, ব্যাংক হিসাব কিংবা ছবি কোনো রিমোট সার্ভারে আপলোড হয় না। সম্পূর্ণ পিডিএফ ও ওয়ার্ড ফাইল আপনার নিজস্ব মোবাইল বা কম্পিউটারের ব্রাউজারে তৈরি হয় এবং খসড়া তথ্য শুধু আপনার ডিভাইসেই সংরক্ষিত থাকে।
            </p>
          </div>
        </div>
      </section>

      {/* Upobritti Bengali Guides Strip */}
      <section className="pt-4 border-t border-[#E2E8F0] space-y-3.5 font-bengali">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#4F46E5]" />
          <h2 className="text-base font-bold text-[#0F172A]">
            সমন্বিত উপবৃত্তি কর্মসূচি (HSP-MIS) সংক্রান্ত বিস্তারিত গাইড ও নোটিশ
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {UPOBRITTI_SEO_CLUSTERS.map((cluster) => (
            <a
              key={cluster.id}
              href={cluster.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(cluster.path);
              }}
              className="group p-4 rounded-xl border border-[#E2E8F0] hover:border-[#4F46E5]/50 bg-white transition-colors flex flex-col justify-between gap-2"
            >
              <div className="text-xs font-bold text-[#0F172A] group-hover:text-[#4F46E5] leading-snug">
                {applyYearTemplate(cluster.h1Template)}
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#64748B] group-hover:text-[#4F46E5]">
                <span>নির্দেশিকা পড়ুন</span>
                <ArrowRight className="w-3 h-3" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Helpful Document Preparation Tools Cross-Link Strip */}
      <section className="pt-4 border-t border-[#E2E8F0] space-y-3.5 font-bengali">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-bold text-[#0F172A]">
            ফরম ও কাগজপত্র প্রস্তুত করার সহায়ক ব্রাউজার টুলস
          </h2>
          <a
            href="/tools/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/tools/');
            }}
            className="text-xs font-semibold text-[#4F46E5] hover:underline"
          >
            সকল ব্রাউজার টুলস দেখুন →
          </a>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { label: 'PDF মার্জ (একত্রিত করুন)', sub: 'Merge PDF', path: '/pdf/merge-pdf/' },
            { label: 'ছবির সাইজ ঠিক করুন', sub: 'Image Resizer', path: '/images/resize-image/' },
            { label: 'বিজয় ↔ ইউনিকোড কনভার্টার', sub: 'Bijoy to Unicode', path: '/text-tools/bijoy-to-unicode/' },
            { label: 'সরকারি বেতন স্কেল ২০২৬', sub: 'Salary Calculator', path: '/calculators/salary-calculator/' },
            { label: 'এমপিও শিক্ষক বেতন হিসাব', sub: 'MPO Calculator', path: '/calculators/mpo-salary-calculator/' },
          ].map((item) => (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.path);
              }}
              className="group p-3.5 rounded-xl border border-[#E2E8F0] hover:border-[#4F46E5]/50 bg-white transition-colors flex flex-col justify-between gap-1.5"
            >
              <div className="text-xs font-bold text-[#0F172A] group-hover:text-[#4F46E5]">
                {item.label}
              </div>
              <span className="text-[11px] font-sans text-[#64748B]">{item.sub} →</span>
            </a>
          ))}
        </div>
      </section>

      {/* Friendly Export Progress Modal for Direct Blank PDF/DOCX Buttons */}
      <ExportProgressOverlay
        state={overlay}
        onSaveAgain={handleSaveAgain}
        onRetry={() => lastExportRef.current?.()}
        onClose={() => setOverlay(INITIAL_EXPORT_OVERLAY)}
      />
    </div>
  );
}
