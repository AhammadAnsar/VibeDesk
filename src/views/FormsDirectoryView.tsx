import React, { useEffect, useState } from 'react';
import {
  ChevronRight,
  Search,
  ArrowRight,
  FileText,
  ShieldCheck,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import {
  FormDefinition,
  getPublishedForms,
  searchPublishedForms,
  loadFormDraft,
} from '../data/formRegistry';
import {
  UPOBRITTI_SEO_CLUSTERS,
  applyYearTemplate,
} from '../data/upobrittiSeoClusters';
import { generateVectorUpobrittiThumbnailDataUrl } from '../utils/formVectorPdfExporter';
import { AdSlot } from '../components/AdSlot';

interface FormsDirectoryViewProps {
  onNavigate: (path: string) => void;
}

function FormThumbnailCard({
  form,
  onNavigate,
}: {
  form: FormDefinition;
  onNavigate: (path: string) => void;
}) {
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [thumbError, setThumbError] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    generateVectorUpobrittiThumbnailDataUrl()
      .then((url) => {
        if (active) setThumbUrl(url);
      })
      .catch(() => {
        if (active) setThumbError(true);
      });

    const draft = loadFormDraft(form.id);
    if (draft?.savedAt) {
      setDraftSavedAt(draft.savedAt);
    }

    return () => {
      active = false;
    };
  }, [form.id, form.pdfAssetUrl]);

  const targetPath = `/forms/${form.slug}/`;

  return (
    <article className="group bg-white border border-[#E2E8F0] hover:border-[#4F46E5]/50 rounded-2xl overflow-hidden transition-colors flex flex-col sm:flex-row">
      {/* Live Rendered PDF Page-1 Thumbnail */}
      <a
        href={targetPath}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(targetPath);
        }}
        className="sm:w-52 md:w-56 shrink-0 bg-[#F8FAFC] border-b sm:border-b-0 sm:border-r border-[#E2E8F0] p-4 flex items-center justify-center"
        aria-label={`Open ${form.title} preview`}
      >
        <div className="w-full max-w-[180px] aspect-[210/297] bg-white border border-[#E2E8F0] rounded-lg overflow-hidden shadow-2xs flex items-center justify-center">
          {thumbUrl ? (
            <img
              src={thumbUrl}
              alt={`${form.title} Page 1 preview`}
              className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : thumbError ? (
            <div className="p-4 text-center space-y-2">
              <FileText className="w-8 h-8 text-[#4F46E5] mx-auto" />
              <div className="text-[11px] font-medium text-[#64748B]">
                {form.pageCount}-Page PDF Form
              </div>
            </div>
          ) : (
            <div className="w-full h-full animate-pulse bg-[#E2E8F0]/50 flex items-center justify-center">
              <span className="text-[11px] font-medium text-[#64748B]">Loading Page 1...</span>
            </div>
          )}
        </div>
      </a>

      {/* Card Body */}
      <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <div className="text-xs font-medium text-[#64748B]">
            {form.category} · {form.authority}
          </div>

          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F172A] group-hover:text-[#4F46E5] transition-colors">
              <a
                href={targetPath}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(targetPath);
                }}
              >
                {form.title}
              </a>
            </h2>
            <p className="text-sm font-bengali font-medium text-[#4F46E5] mt-0.5">
              {form.bengaliTitle}
            </p>
          </div>

          <p className="text-sm text-[#64748B] leading-relaxed">
            {form.shortDescription}
          </p>

          <div className="text-xs text-[#64748B] pt-1">
            <span className="font-mono tabular-nums text-[#0F172A] font-medium">
              {form.pageCount} Pages
            </span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{form.language}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>300-DPI Vector A4 PDF & Print</span>
            {draftSavedAt && (
              <>
                <span className="mx-2" aria-hidden="true">·</span>
                <span className="text-[#059669] font-medium">
                  Local draft saved ({draftSavedAt})
                </span>
              </>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-[#E2E8F0]/70 flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#059669] font-medium">
            <ShieldCheck className="w-4 h-4" />
            <span>100% Browser-Local PDF Export</span>
          </span>

          <button
            type="button"
            onClick={() => onNavigate(targetPath)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <span>{draftSavedAt ? 'Resume Form' : 'Fill Form'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function FormsDirectoryView({ onNavigate }: FormsDirectoryViewProps) {
  const [query, setQuery] = useState('');
  const allForms = getPublishedForms();
  const visibleForms = query.trim() ? searchPublishedForms(query) : allForms;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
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
        <span className="font-medium text-[#0F172A]">Form Filler</span>
      </nav>

      {/* Header & Search */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E2E8F0]">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
            Form Filler
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
            Fill official PDF application forms cleanly in your browser with guided fields, student photo & signature support, live page preview, and instant print-ready PDF export.
          </p>
        </div>

        <div className="w-full lg:w-80 relative shrink-0">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter forms (e.g. Upobritti, উপবৃত্তি)..."
            aria-label="Filter forms"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E2E8F0] focus:border-[#4F46E5] rounded-xl focus:outline-none"
          />
        </div>
      </header>

      {/* Forms Grid */}
      <section aria-label="Available forms" className="space-y-6">
        {visibleForms.length > 0 ? (
          <div className="grid grid-cols-1 gap-6">
            {visibleForms.map((form) => (
              <FormThumbnailCard
                key={form.id}
                form={form}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-[#0F172A]">
              No forms match "{query}"
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs font-semibold text-[#4F46E5] hover:underline"
            >
              Show all available forms
            </button>
          </div>
        )}
      </section>

      <AdSlot slotId="forms-directory-mid" format="horizontal" enabled={false} />

      {/* Privacy & Workflow Summary */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#4F46E5]/10 text-[#4F46E5] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#0F172A]">
              Private Local Drafts & Zero Server Uploads
            </h2>
            <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
              Every field, student photo, and signature stays strictly inside your browser memory and localStorage. Final PDF pages are rendered and merged locally on your device.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#14B8A6]/10 text-[#0D9488] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#0F172A]">
              Crisp Pure-Vector A4 Reconstruction
            </h2>
            <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
              Every table, checkbox, official crest, and Bengali label is cleanly reconstructed in bright white A4 proportions so your downloaded 300-DPI PDF prints sharp and smudge-free.
            </p>
          </div>
        </div>
      </section>

      {/* Bengali Upobritti Knowledge Hub */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-4 font-bengali">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#4F46E5]" />
          <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
            সমন্বিত উপবৃত্তি সংক্রান্ত নির্দেশিকা ও তথ্যভান্ডার (৬ষ্ঠ – ১২শ শ্রেণি)
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {UPOBRITTI_SEO_CLUSTERS.map((cluster) => (
            <a
              key={cluster.id}
              href={cluster.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(cluster.path);
              }}
              className="group p-4 rounded-xl border border-[#E2E8F0] hover:border-[#4F46E5]/50 bg-[#F8FAFC] hover:bg-white transition-colors flex flex-col justify-between gap-2"
            >
              <div>
                <div className="text-xs font-semibold text-[#4F46E5]">
                  {cluster.targetKeyword}
                </div>
                <div className="text-sm font-bold text-[#0F172A] group-hover:text-[#4F46E5] mt-1 leading-snug">
                  {applyYearTemplate(cluster.h1Template)}
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] group-hover:text-[#4F46E5]">
                <span>বিস্তারিত গাইড</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
