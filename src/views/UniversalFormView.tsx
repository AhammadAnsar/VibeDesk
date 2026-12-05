import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronRight,
  Download,
  FileText,
  FileSpreadsheet,
  Printer,
  RotateCcw,
  Sparkles,
  Upload,
  Trash2,
  Eye,
  Edit3,
  ZoomIn,
  ZoomOut,
  ArrowRight,
} from 'lucide-react';
import {
  getRelatedFormsForForm,
  getRelatedToolsForFormCategory,
} from '../data/internalLinkGraph';
import {
  FormDefinition,
  loadFormDraft,
  saveFormDraft,
  clearFormDraft,
} from '../data/formRegistry';
import { getFieldsForFormSeed, SmartFormField } from '../data/bangladeshFormsCatalog';
import {
  UniversalFormValues,
  exportUniversalFormPdf,
  exportUniversalFormDocx,
} from '../utils/universalFormExporter';
import { UniversalFormSheet } from '../components/forms/UniversalFormDocument';
import { A4_LOGICAL_WIDTH } from '../components/forms/UpobrittiVectorDocument';
import { SignatureInput } from '../components/forms/SignatureInput';
import {
  ExportProgressOverlay,
  ExportOverlayState,
  INITIAL_EXPORT_OVERLAY,
} from '../components/forms/ExportProgressOverlay';
import {
  type BdAddressIndex,
  loadBdAddressIndex,
} from '../utils/bangladeshAddressService';

function isSinglePlaceAddressField(field: SmartFormField): boolean {
  if (field.type === 'textarea' || field.type === 'select') return false;
  const k = field.key.toLowerCase();
  return (
    k.includes('district') ||
    k.includes('upazila') ||
    k.includes('policestation') ||
    k === 'birthplace'
  );
}

interface UniversalFormViewProps {
  form: FormDefinition;
  onNavigate: (path: string) => void;
}

function triggerFileDownload(blob: Blob, filename: string): string {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return url;
}

export function UniversalFormView({ form, onNavigate }: UniversalFormViewProps) {
  const [values, setValues] = useState<UniversalFormValues>(() => {
    const draft = loadFormDraft<UniversalFormValues>(form.id);
    if (draft?.data?.fields) {
      return draft.data;
    }
    return { fields: {} };
  });

  const [savedAt, setSavedAt] = useState<string | null>(() => {
    const draft = loadFormDraft<UniversalFormValues>(form.id);
    return draft?.savedAt ?? null;
  });

  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [confirmReset, setConfirmReset] = useState(false);
  const [zoom, setZoom] = useState<'fit' | 'zoom'>('fit');
  const [previewContainerW, setPreviewContainerW] = useState(540);
  const [sheetHeight, setSheetHeight] = useState(1123);
  const previewWrapRef = useRef<HTMLDivElement>(null);
  const sheetInnerRef = useRef<HTMLDivElement>(null);

  const [overlay, setOverlay] = useState<ExportOverlayState>(INITIAL_EXPORT_OVERLAY);
  const activeBlobRef = useRef<{ blob: Blob; filename: string; url: string } | null>(null);
  const lastExportRequestRef = useRef<(() => void) | null>(null);

  // Reset state cleanly when navigating between different form slugs
  useEffect(() => {
    const draft = loadFormDraft<UniversalFormValues>(form.id);
    setValues(draft?.data?.fields ? draft.data : { fields: {} });
    setSavedAt(draft?.savedAt ?? null);
    setConfirmReset(false);
    setMobileTab('edit');
  }, [form.id]);

  // Auto-save draft locally
  useEffect(() => {
    const timer = setTimeout(() => {
      const time = saveFormDraft(form.id, values);
      setSavedAt(time);
    }, 350);
    return () => clearTimeout(timer);
  }, [values, form.id]);

  // Measure live preview width & inner sheet height cleanly
  useEffect(() => {
    const el = previewWrapRef.current;
    const inner = sheetInnerRef.current;
    const measure = () => {
      if (el && el.clientWidth > 0) {
        setPreviewContainerW(Math.max(240, el.clientWidth - 24));
      }
      if (inner && inner.scrollHeight > 0) {
        setSheetHeight(inner.scrollHeight);
      }
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      if (el) ro.observe(el);
      if (inner) ro.observe(inner);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [mobileTab, values]);

  // Clean up object URL on unmount
  useEffect(() => {
    return () => {
      if (activeBlobRef.current?.url) {
        URL.revokeObjectURL(activeBlobRef.current.url);
      }
    };
  }, []);

  const fields = getFieldsForFormSeed(form.seed);
  const hasPlaceField = fields.some(isSinglePlaceAddressField);
  const [bdIndex, setBdIndex] = useState<BdAddressIndex | null>(null);

  useEffect(() => {
    if (!hasPlaceField) return;
    let active = true;
    loadBdAddressIndex()
      .then((idx) => {
        if (active) setBdIndex(idx);
      })
      .catch(() => {
        // Offline / fetch failure keeps manual entry fully usable
      });
    return () => {
      active = false;
    };
  }, [hasPlaceField]);

  const groupedFields: Array<{ groupName: string; items: SmartFormField[] }> = [];
  for (const f of fields) {
    const gName = f.groupBn || 'প্রয়োজনীয় তথ্য';
    const existing = groupedFields.find((g) => g.groupName === gName);
    if (existing) existing.items.push(f);
    else groupedFields.push({ groupName: gName, items: [f] });
  }

  const updateField = (key: string, val: string) => {
    setValues((prev) => ({
      ...prev,
      fields: { ...prev.fields, [key]: val },
    }));
  };

  const handleLoadSample = () => {
    if (form.seed.sampleValues) {
      setValues((prev) => ({
        ...prev,
        fields: { ...form.seed.sampleValues },
      }));
    } else {
      const demo: Record<string, string> = {};
      for (const f of fields) {
        if (f.type === 'select' && f.options?.[0]) demo[f.key] = f.options[0];
        else if (f.key.toLowerCase().includes('nid')) demo[f.key] = '19901910421000512';
        else if (f.key.toLowerCase().includes('mobile')) demo[f.key] = '01712345678';
        else if (f.key.toLowerCase().includes('dob') || f.key.toLowerCase().includes('date'))
          demo[f.key] = '15/05/1995';
        else demo[f.key] = 'নমুনা তথ্য (সম্পাদনা করুন)';
      }
      setValues((prev) => ({ ...prev, fields: demo }));
    }
    setConfirmReset(false);
  };

  const handleClearConfirmed = () => {
    clearFormDraft(form.id);
    setValues({ fields: {} });
    setSavedAt(null);
    setConfirmReset(false);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setValues((prev) => ({ ...prev, photoDataUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const runExport = async (format: 'pdf' | 'docx', mode: 'filled' | 'blank') => {
    lastExportRequestRef.current = () => runExport(format, mode);
    if (activeBlobRef.current?.url) {
      URL.revokeObjectURL(activeBlobRef.current.url);
      activeBlobRef.current = null;
    }

    setOverlay({
      status: 'generating',
      format,
      title: form.bengaliTitle,
      currentPage: 1,
      totalPages: 2,
      stageLabel:
        format === 'docx'
          ? 'Word (.docx) ফাইল প্রস্তুত হচ্ছে...'
          : 'PDF ফরম প্রস্তুত হচ্ছে...',
    });

    try {
      const res =
        format === 'pdf'
          ? await exportUniversalFormPdf(form, values, mode, (cur, tot, stage) => {
              setOverlay((prev) => ({
                ...prev,
                currentPage: cur,
                totalPages: tot,
                stageLabel: stage,
              }));
            })
          : await exportUniversalFormDocx(form, values, mode, (cur, tot, stage) => {
              setOverlay((prev) => ({
                ...prev,
                currentPage: cur,
                totalPages: tot,
                stageLabel: stage,
              }));
            });

      const url = triggerFileDownload(res.blob, res.filename);
      activeBlobRef.current = { blob: res.blob, filename: res.filename, url };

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

  const handlePrint = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  const scale = zoom === 'fit' ? Math.min(1, previewContainerW / A4_LOGICAL_WIDTH) : 1;
  const scaledW = Math.round(A4_LOGICAL_WIDTH * scale);
  const scaledH = Math.round(sheetHeight * scale);

  return (
    <>
      <div className="no-print max-w-[1280px] mx-auto px-4 sm:px-6 py-4 sm:py-6 pb-24 lg:pb-10 space-y-5">
        {/* Compact Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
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
          <a
            href="/forms/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/forms/');
            }}
            className="hover:text-[#0F172A] transition-colors"
          >
            Form Filler
          </a>
          <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/60" />
          <a
            href={`/forms/?cat=${form.categoryId}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(`/forms/?cat=${form.categoryId}`);
            }}
            className="hover:text-[#0F172A] transition-colors font-bengali"
          >
            {form.categoryBn}
          </a>
          <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/60" />
          <span className="font-medium text-[#0F172A] truncate max-w-[220px] sm:max-w-none font-bengali">
            {form.bengaliTitle}
          </span>
        </nav>

        {/* Focused Single Action Toolbar */}
        <header className="bg-white border border-[#E2E8F0] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="min-w-0 space-y-1">
              <div className="text-xs text-[#64748B] font-bengali flex flex-wrap items-center gap-x-2">
                <span>{form.categoryBn}</span>
                <span aria-hidden="true">·</span>
                <span>{form.authority}</span>
                {savedAt && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#059669] font-sans">Saved {savedAt}</span>
                  </>
                )}
              </div>
              <h1 className="font-bengali text-lg sm:text-2xl font-bold text-[#0F172A] leading-snug">
                {form.bengaliTitle}
              </h1>
              <p className="text-xs text-[#64748B]">{form.title}</p>
            </div>

            <div className="grid grid-cols-4 sm:flex items-center gap-1.5 sm:gap-2 shrink-0 font-bengali">
              <button
                type="button"
                onClick={handleLoadSample}
                className="inline-flex items-center justify-center gap-1 min-h-[42px] sm:min-h-[38px] px-2 sm:px-3 py-2 text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] hover:bg-[#E2E8F0]/60 border border-[#E2E8F0] rounded-xl transition-colors whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#075F53] shrink-0" />
                <span>নমুনা</span>
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center justify-center gap-1 min-h-[42px] sm:min-h-[38px] px-2 sm:px-3 py-2 text-xs font-semibold text-[#64748B] hover:text-[#DC2626] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>মুছুন</span>
                </button>
              ) : (
                <div className="inline-flex items-center justify-center gap-1 min-h-[42px] sm:min-h-[38px] px-1.5 py-1 bg-[#FEF2F2] border border-[#FECACA] rounded-xl text-[11px] font-sans">
                  <button
                    type="button"
                    onClick={handleClearConfirmed}
                    className="px-2 py-1 font-semibold text-white bg-[#DC2626] rounded-md"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-1.5 py-1 font-medium text-[#64748B]"
                  >
                    No
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => runExport('pdf', 'blank')}
                className="inline-flex items-center justify-center gap-1 min-h-[42px] sm:min-h-[38px] px-2 sm:px-3 py-2 text-xs font-semibold text-[#0F172A] bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl transition-colors whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5 text-[#075F53] shrink-0" />
                <span>খালি PDF</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  runExport(
                    'docx',
                    Object.values(values.fields).some((v) => v?.trim()) ? 'filled' : 'blank'
                  )
                }
                className="inline-flex items-center justify-center gap-1 min-h-[42px] sm:min-h-[38px] px-2 sm:px-3 py-2 text-xs font-semibold text-[#0F172A] bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl transition-colors whitespace-nowrap font-sans"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                <span>Word</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="hidden sm:inline-flex items-center gap-1.5 min-h-[38px] px-3 py-2 text-xs font-semibold text-[#0F172A] bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <Printer className="w-4 h-4 text-[#075F53]" />
                <span>প্রিন্ট</span>
              </button>

              <button
                type="button"
                onClick={() => runExport('pdf', 'filled')}
                className="hidden lg:inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-[#075F53] hover:bg-[#054A41] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>PDF ডাউনলোড</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace: Editor + Live A4 Preview */}
        <section aria-label="Form workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Clean Bengali Form Inputs */}
          <div
            className={`lg:col-span-6 bg-white border border-[#E2E8F0] rounded-2xl p-4 sm:p-6 space-y-6 font-bengali ${
              mobileTab === 'edit' ? 'block' : 'hidden lg:block'
            }`}
          >
            {groupedFields.map((group, gIdx) => (
              <div
                key={group.groupName}
                className={gIdx > 0 ? 'pt-5 border-t border-[#E2E8F0] space-y-3' : 'space-y-3'}
              >
                <h2 className="text-sm font-bold text-[#0F172A]">{group.groupName}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {group.items.map((field) => (
                    <div key={field.key} className={field.half ? '' : 'sm:col-span-2'}>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                        {field.labelBn}
                      </label>
                      {field.type === 'textarea' ? (
                        <textarea
                          rows={2}
                          value={values.fields[field.key] ?? ''}
                          onChange={(e) => updateField(field.key, e.target.value)}
                          placeholder={field.placeholder || ''}
                          className="w-full px-3 py-2.5 text-base sm:text-sm text-[#0F172A] bg-[#F8FAFC] focus:bg-white border border-[#E2E8F0] focus:border-[#075F53] rounded-xl focus:outline-none transition-colors"
                        />
                      ) : field.type === 'select' && field.options ? (
                        <select
                          value={values.fields[field.key] ?? ''}
                          onChange={(e) => updateField(field.key, e.target.value)}
                          className="w-full min-h-[44px] px-3 py-2 text-base sm:text-sm text-[#0F172A] bg-[#F8FAFC] focus:bg-white border border-[#E2E8F0] focus:border-[#075F53] rounded-xl focus:outline-none transition-colors"
                        >
                          <option value="">নির্বাচন করুন...</option>
                          {field.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          list={isSinglePlaceAddressField(field) && bdIndex ? 'universal-bd-districts' : undefined}
                          value={values.fields[field.key] ?? ''}
                          onChange={(e) => updateField(field.key, e.target.value)}
                          placeholder={field.placeholder || ''}
                          className={`w-full min-h-[44px] px-3 py-2 text-base sm:text-sm text-[#0F172A] bg-[#F8FAFC] focus:bg-white border border-[#E2E8F0] focus:border-[#075F53] rounded-xl focus:outline-none transition-colors ${
                            field.mono ? 'font-mono tabular-nums' : 'font-bengali'
                          }`}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {bdIndex && (
              <datalist id="universal-bd-districts">
                {bdIndex.districts.map((d) => (
                  <option
                    key={d.id}
                    value={d.nameBn}
                    label={`${d.nameBn} — ${d.nameEn}${d.aliases.length ? ` (${d.aliases[0]})` : ''}`}
                  />
                ))}
              </datalist>
            )}

            {/* Optional Photo & Signature */}
            {(form.supportsPhoto || form.supportsSignature) && (
              <div className="pt-5 border-t border-[#E2E8F0] space-y-5">
                {form.supportsPhoto && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0F172A]">
                        আবেদনকারীর ছবি (ঐচ্ছিক)
                      </span>
                      {values.photoDataUrl && (
                        <button
                          type="button"
                          onClick={() => setValues((p) => ({ ...p, photoDataUrl: undefined }))}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#DC2626]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>ছবি বাদ দিন</span>
                        </button>
                      )}
                    </div>
                    <label className="cursor-pointer flex items-center gap-3 p-3.5 bg-[#F8FAFC] hover:bg-white border border-dashed border-[#CBD5E1] rounded-xl">
                      <Upload className="w-4 h-4 text-[#075F53] shrink-0" />
                      <span className="text-xs font-medium text-[#0F172A]">
                        {values.photoDataUrl ? 'নতুন ছবি পরিবর্তন করুন' : 'পাসপোর্ট ছবি আপলোড করুন (JPG / PNG)'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handlePhotoUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                )}

                {form.supportsSignature && (
                  <SignatureInput
                    label="Applicant Signature"
                    bengaliLabel="আবেদনকারীর স্বাক্ষর (ঐচ্ছিক)"
                    valueDataUrl={values.signatureDataUrl || ''}
                    onChange={(url) => setValues((p) => ({ ...p, signatureDataUrl: url }))}
                  />
                )}
              </div>
            )}
          </div>

          {/* RIGHT: Sticky A4 Live Preview */}
          <div
            className={`lg:col-span-6 lg:sticky lg:top-20 ${
              mobileTab === 'preview' ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#0F172A]">
                  Live A4 Preview
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => (z === 'fit' ? 'zoom' : 'fit'))}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 text-xs font-medium bg-white text-[#0F172A] border border-[#E2E8F0] rounded-lg"
                >
                  {zoom === 'fit' ? (
                    <>
                      <ZoomIn className="w-3.5 h-3.5" />
                      <span>Zoom</span>
                    </>
                  ) : (
                    <>
                      <ZoomOut className="w-3.5 h-3.5" />
                      <span>Fit</span>
                    </>
                  )}
                </button>
              </div>

              <div
                ref={previewWrapRef}
                className={`bg-[#E2E8F0]/45 p-3 sm:p-4 ${
                  zoom === 'zoom' ? 'max-h-[780px] overflow-auto' : 'overflow-hidden'
                }`}
              >
                <div
                  style={{ width: `${scaledW}px`, height: `${scaledH}px` }}
                  className="mx-auto bg-white shadow-xs overflow-hidden"
                >
                  <div
                    ref={sheetInnerRef}
                    style={{
                      width: `${A4_LOGICAL_WIDTH}px`,
                      transform: `scale(${scale})`,
                      transformOrigin: 'top left',
                    }}
                  >
                    <UniversalFormSheet form={form} values={values} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contextual Form Guidance, Required Documents & Submission Checklist */}
        <section
          aria-label="ফরম পরিচিতি ও জমা দেওয়ার নির্দেশিকা"
          className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-7 space-y-5 font-bengali"
        >
          <div className="space-y-1.5">
            <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
              {form.bengaliTitle} — পরিচিতি ও জমা দেওয়ার নিয়ম
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              {form.guidance.overviewBn}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-[#E2E8F0]/70">
            <div className="space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-[#0F172A]">
                প্রয়োজনীয় কাগজপত্র (Checklist)
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[#475569] list-disc pl-4 leading-relaxed">
                {form.guidance.requiredDocsBn.map((doc) => (
                  <li key={doc}>{doc}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-[#0F172A]">
                কোথায় ও কীভাবে জমা দেবেন
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                {form.guidance.submissionChannelBn}
              </p>
              <p className="text-[11px] sm:text-xs text-[#64748B] pt-1 leading-relaxed">
                {form.guidance.disclaimerBn}
              </p>
            </div>
          </div>
        </section>

        {/* Concise FAQ */}
        {form.faqs.length > 0 && (
          <section className="pt-4 border-t border-[#E2E8F0] grid grid-cols-1 md:grid-cols-2 gap-6 font-bengali">
            {form.faqs.map((faq) => (
              <div key={faq.question} className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5">
                <h2 className="text-sm font-bold text-[#0F172A] leading-snug">{faq.question}</h2>
                <p className="text-xs sm:text-sm text-[#475569] mt-1.5 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </section>
        )}

        {/* Internal Links: Sibling Forms in Same Category + Related Browser Tools */}
        {(() => {
          const { siblingForms, crossCategoryForms } = getRelatedFormsForForm(form, 8);
          const relatedTools = getRelatedToolsForFormCategory(form.categoryId);
          return (
            <section
              aria-label="সংশ্লিষ্ট অন্যান্য ফরম ও সহায়ক টুলস"
              className="pt-6 border-t border-[#E2E8F0] space-y-6 font-bengali"
            >
              {siblingForms.length > 0 && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
                      {form.categoryBn} বিভাগের অন্যান্য অফিশিয়াল ফরম
                    </h2>
                    <a
                      href={`/forms/?cat=${form.categoryId}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/forms/?cat=${form.categoryId}`);
                      }}
                      className="text-xs font-semibold text-[#075F53] hover:underline"
                    >
                      এই বিভাগের সব ফরম দেখুন →
                    </a>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {siblingForms.map((sib) => (
                      <a
                        key={sib.id}
                        href={`/forms/${sib.slug}/`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/forms/${sib.slug}/`);
                        }}
                        className="group p-4 bg-white border border-[#E2E8F0] hover:border-[#075F53]/50 rounded-xl transition-colors flex flex-col justify-between gap-2"
                      >
                        <div className="space-y-1">
                          {sib.formCode && (
                            <div className="text-[11px] text-[#64748B] truncate">{sib.formCode}</div>
                          )}
                          <div className="text-sm font-bold text-[#0F172A] group-hover:text-[#075F53] leading-snug">
                            {sib.bengaliTitle}
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#075F53]">
                          <span>ফরম খুলুন</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#0F172A]">
                      ডকুমেন্ট প্রস্তুতির সহায়ক ব্রাউজার টুলস
                    </h3>
                    <a
                      href="/tools/"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('/tools/');
                      }}
                      className="text-xs font-semibold text-[#075F53] hover:underline"
                    >
                      সব টুলস →
                    </a>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {relatedTools.map((t) => (
                      <a
                        key={t.id}
                        href={`/${t.category}/${t.slug}/`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/${t.category}/${t.slug}/`);
                        }}
                        className="p-3 rounded-xl bg-[#F8FAFC] hover:bg-white border border-[#E2E8F0] hover:border-[#075F53]/45 transition-colors flex items-center justify-between gap-2"
                      >
                        <span className="text-xs font-semibold text-[#0F172A] font-sans truncate">
                          {t.name}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#075F53] shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#0F172A]">
                      অন্যান্য জনপ্রিয় সরকারি ফরম
                    </h3>
                    <a
                      href="/forms/"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('/forms/');
                      }}
                      className="text-xs font-semibold text-[#075F53] hover:underline"
                    >
                      সকল ফরম →
                    </a>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {crossCategoryForms.map((cf) => (
                      <a
                        key={cf.id}
                        href={`/forms/${cf.slug}/`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/forms/${cf.slug}/`);
                        }}
                        className="p-3 rounded-xl bg-[#F8FAFC] hover:bg-white border border-[#E2E8F0] hover:border-[#075F53]/45 transition-colors flex items-center justify-between gap-2"
                      >
                        <span className="text-xs font-semibold text-[#0F172A] truncate">
                          {cf.bengaliTitle}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#075F53] shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          );
        })()}
      </div>

      {/* Single Mobile Sticky Bottom Thumb Bar (h-14) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-white/95 backdrop-blur-xs border-t border-[#E2E8F0] px-3 flex items-center justify-between gap-2 no-print font-bengali">
        <button
          type="button"
          onClick={() => setMobileTab((t) => (t === 'edit' ? 'preview' : 'edit'))}
          className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg whitespace-nowrap"
        >
          {mobileTab === 'edit' ? (
            <>
              <Eye className="w-4 h-4 text-[#075F53]" />
              <span>ফরম দেখুন</span>
            </>
          ) : (
            <>
              <Edit3 className="w-4 h-4 text-[#075F53]" />
              <span>তথ্য লিখুন</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => runExport('pdf', 'filled')}
          className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-xs font-semibold text-white bg-[#075F53] rounded-lg whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>PDF ডাউনলোড</span>
        </button>
      </div>

      {/* Hidden Print-Ready Sheet */}
      <div className="print-only-sheets hidden">
        <UniversalFormSheet form={form} values={values} forPrint />
      </div>

      {/* Friendly Progress Overlay */}
      <ExportProgressOverlay
        state={overlay}
        onSaveAgain={handleSaveAgain}
        onPrint={handlePrint}
        onRetry={() => lastExportRequestRef.current?.()}
        onClose={() => setOverlay(INITIAL_EXPORT_OVERLAY)}
      />
    </>
  );
}
