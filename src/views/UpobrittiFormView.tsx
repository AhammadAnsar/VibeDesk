import React, { useEffect, useState } from 'react';
import {
  ChevronRight,
  Download,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Upload,
  Trash2,
  Copy,
  AlertTriangle,
  FileCheck2,
  Eye,
  Edit3,
  Printer,
  ChevronLeft,
  BookOpen,
  ArrowRight,
} from 'lucide-react';
import {
  FormDefinition,
  loadFormDraft,
  saveFormDraft,
  clearFormDraft,
} from '../data/formRegistry';
import {
  UpobrittiFormData,
  EMPTY_UPOBRITTI_DATA,
  SAMPLE_UPOBRITTI_DATA,
  SOCIOECONOMIC_QUESTIONS,
  validateUpobrittiIdentifiers,
} from '../data/upobrittiSchema';
import {
  UPOBRITTI_SEO_CLUSTERS,
  applyYearTemplate,
} from '../data/upobrittiSeoClusters';
import { exportUpobrittiVectorPdf } from '../utils/formVectorPdfExporter';
import { PdfPageLivePreview } from '../components/forms/PdfPageLivePreview';
import { UpobrittiPrintSheets } from '../components/forms/UpobrittiVectorDocument';
import { SignatureInput } from '../components/forms/SignatureInput';
import { AdSlot } from '../components/AdSlot';

interface UpobrittiFormViewProps {
  form: FormDefinition;
  onNavigate: (path: string) => void;
}

const STEPS = [
  { id: 0, label: '1. Student & Parents', pageIndex: 0 },
  { id: 1, label: '2. Guardian & Bank', pageIndex: 1 },
  { id: 2, label: '3. Address & Academic', pageIndex: 2 },
  { id: 3, label: '4. Survey 01–30', pageIndex: 3 },
  { id: 4, label: '5. Photo & Sign', pageIndex: 0 },
];

export function UpobrittiFormView({ form, onNavigate }: UpobrittiFormViewProps) {
  const [data, setData] = useState<UpobrittiFormData>(() => {
    const draft = loadFormDraft<UpobrittiFormData>(form.id);
    if (draft?.data) {
      return {
        ...EMPTY_UPOBRITTI_DATA,
        ...draft.data,
        includeInstitutionOfficeSection: Boolean(draft.data.includeInstitutionOfficeSection),
      };
    }
    return EMPTY_UPOBRITTI_DATA;
  });

  const [savedAt, setSavedAt] = useState<string | null>(() => {
    const draft = loadFormDraft<UpobrittiFormData>(form.id);
    return draft?.savedAt ?? null;
  });

  const [activeStep, setActiveStep] = useState(0);
  const [previewPageIndex, setPreviewPageIndex] = useState(0);
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [confirmReset, setConfirmReset] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  // Debounced auto-save draft to localStorage
  useEffect(() => {
    const timer = setTimeout(() => {
      const time = saveFormDraft(form.id, data);
      setSavedAt(time);
    }, 350);
    return () => clearTimeout(timer);
  }, [data, form.id]);

  const updateField = <K extends keyof UpobrittiFormData>(
    key: K,
    value: UpobrittiFormData[K]
  ) => {
    setData((prev) => ({ ...prev, [key]: value }));
  };

  const handleStepSelect = (stepIdx: number) => {
    setActiveStep(stepIdx);
    const matchingPage = STEPS[stepIdx]?.pageIndex ?? 0;
    setPreviewPageIndex(matchingPage);
  };

  const handleCopyFatherAsGuardian = () => {
    setData((prev) => ({
      ...prev,
      guardianType: 'father',
      guardianNid: prev.fatherNid,
      guardianDob: prev.fatherDob,
      guardianNameBn: prev.fatherNameBn,
      guardianNameEn: prev.fatherNameEn,
      accountHolderType: prev.accountHolderType || 'father',
    }));
  };

  const handleCopyMotherAsGuardian = () => {
    setData((prev) => ({
      ...prev,
      guardianType: 'mother',
      guardianNid: prev.motherNid,
      guardianDob: prev.motherDob,
      guardianNameBn: prev.motherNameBn,
      guardianNameEn: prev.motherNameEn,
      accountHolderType: prev.accountHolderType || 'mother',
    }));
  };

  const handleCopyPermToPresAddress = () => {
    setData((prev) => ({
      ...prev,
      presDivision: prev.permDivision,
      presDistrict: prev.permDistrict,
      presUpazila: prev.permUpazila,
      presUnion: prev.permUnion,
      presWard: prev.permWard,
      presVillage: prev.permVillage,
    }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('studentPhotoDataUrl', reader.result);
        setPreviewPageIndex(0);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleLoadSample = () => {
    setData((prev) => ({
      ...SAMPLE_UPOBRITTI_DATA,
      studentPhotoDataUrl: prev.studentPhotoDataUrl,
      guardianSignatureDataUrl: prev.guardianSignatureDataUrl,
      studentSignatureDataUrl: prev.studentSignatureDataUrl,
    }));
    setConfirmReset(false);
    setExportMessage(null);
  };

  const handleResetConfirmed = () => {
    clearFormDraft(form.id);
    setData(EMPTY_UPOBRITTI_DATA);
    setSavedAt(null);
    setConfirmReset(false);
    setExportMessage(null);
    setExportError(null);
  };

  const handleDownloadPdf = async () => {
    setExporting(true);
    setExportError(null);
    setExportMessage(null);
    try {
      const result = await exportUpobrittiVectorPdf(data);
      const url = URL.createObjectURL(result.blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = result.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1500);

      const kb = Math.round(result.sizeBytes / 1024);
      setExportMessage(
        `Downloaded ${result.filename} (${kb} KB, 5 A4 300-DPI vector pages) — generated locally in your browser.`
      );
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Failed to generate filled PDF.'
      );
    } finally {
      setExporting(false);
    }
  };

  const handlePrintForm = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  const warnings = validateUpobrittiIdentifiers(data);
  const page3SurveyQuestions = SOCIOECONOMIC_QUESTIONS.filter((q) => q.pageIndex === 2);
  const page4SurveyQuestions = SOCIOECONOMIC_QUESTIONS.filter((q) => q.pageIndex === 3);

  return (
    <>
      <div className="no-print max-w-[1280px] mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 lg:pb-10 space-y-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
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
        <span className="font-medium text-[#0F172A]">{form.title}</span>
      </nav>

      {/* Form Title & Action Toolbar */}
      <header className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-[#64748B]">
              {form.authority} · {form.pageCount} Pages
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
              {form.title}
            </h1>
            <p className="text-sm font-bengali font-medium text-[#4F46E5]">
              {form.bengaliTitle}
            </p>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] hover:bg-[#E2E8F0]/60 border border-[#E2E8F0] rounded-xl transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#4F46E5]" />
              <span>Load Sample</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 text-xs font-semibold text-[#64748B] hover:text-[#DC2626] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-2.5 py-1.5 bg-[#DC2626]/5 border border-[#DC2626]/30 rounded-xl text-xs">
                <span className="font-medium text-[#DC2626]">Reset?</span>
                <button
                  type="button"
                  onClick={handleResetConfirmed}
                  className="px-2.5 py-1 font-semibold text-white bg-[#DC2626] rounded-md"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-1 font-medium text-[#64748B]"
                >
                  Cancel
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handlePrintForm}
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl transition-colors whitespace-nowrap"
            >
              <Printer className="w-4 h-4 text-[#4F46E5]" />
              <span>Print Form</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={exporting}
              className="inline-flex items-center gap-2 min-h-[44px] sm:min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>{exporting ? 'Generating 300-DPI PDF...' : 'Download 300-DPI PDF'}</span>
            </button>
          </div>
        </div>

        {/* Auto-save + Feedback Bar */}
        <div className="pt-3 border-t border-[#E2E8F0]/70 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3 text-[#64748B]">
            <span className="inline-flex items-center gap-1.5 text-[#059669] font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Local Browser Processing</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {savedAt
                ? `Draft auto-saved locally at ${savedAt}`
                : 'Auto-saves locally as you type'}
            </span>
          </div>

          {exportMessage && (
            <div className="inline-flex items-center gap-1.5 text-[#059669] font-medium">
              <FileCheck2 className="w-4 h-4 shrink-0" />
              <span>{exportMessage}</span>
            </div>
          )}

          {exportError && (
            <div className="inline-flex items-center gap-1.5 text-[#DC2626] font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{exportError}</span>
            </div>
          )}
        </div>
      </header>

      {/* Mobile View Switcher (>= 44px hitboxes) */}
      <div className="lg:hidden flex p-1 bg-white border border-[#E2E8F0] rounded-xl">
        <button
          type="button"
          onClick={() => setMobileTab('edit')}
          className={`flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] py-2 text-xs font-semibold rounded-lg transition-colors ${
            mobileTab === 'edit' ? 'bg-[#4F46E5] text-white' : 'text-[#64748B]'
          }`}
        >
          <Edit3 className="w-4 h-4" />
          <span>Edit Form Fields</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] py-2 text-xs font-semibold rounded-lg transition-colors ${
            mobileTab === 'preview' ? 'bg-[#4F46E5] text-white' : 'text-[#64748B]'
          }`}
        >
          <Eye className="w-4 h-4" />
          <span>Preview Page {previewPageIndex + 1}</span>
        </button>
      </div>

      {/* Main Split Workspace */}
      <section aria-label="Form filler workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: 5-Step Guided Bengali Form Editor */}
        <div
          className={`lg:col-span-6 space-y-4 ${
            mobileTab === 'edit' ? 'block' : 'hidden lg:block'
          }`}
        >
          {/* Step Tabs (Horizontally scrollable on narrow mobile screens) */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-2 flex overflow-x-auto sm:flex-wrap gap-1.5">
            {STEPS.map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => handleStepSelect(step.id)}
                className={`min-h-[44px] sm:min-h-[36px] px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                  activeStep === step.id
                    ? 'bg-[#4F46E5] text-white'
                    : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                {step.label}
              </button>
            ))}
          </div>

          {/* Step Body Container */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 space-y-6">
            {/* STEP 1: STUDENT & PARENTS (PAGE 1) */}
            {activeStep === 0 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-base font-bold text-[#0F172A]">
                    Page 1 · Applicant, Father & Mother Information
                  </h2>
                  <p className="text-xs font-bengali text-[#64748B] mt-0.5">
                    শিক্ষার্থীর ব্যক্তিগত তথ্য, পিতা ও মাতার তথ্য এবং অভিভাবক নির্বাচন
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-bengali">
                  <FieldInput
                    label="শিক্ষাবর্ষ (Session)"
                    value={data.session}
                    placeholder="যেমন: ২০২৬-২০২৭"
                    onChange={(v) => updateField('session', v)}
                  />
                  <FieldInput
                    label="বোর্ডের নিবন্ধন নং (থাকলে দিন, নতুবা খালি রাখুন)"
                    value={data.boardRegNo}
                    placeholder="যেমন: 1910482510"
                    mono
                    onChange={(v) => updateField('boardRegNo', v)}
                  />
                  <FieldInput
                    label="বর্তমান শ্রেণি"
                    value={data.currentClass}
                    placeholder="যেমন: নবম (৯ম)"
                    onChange={(v) => updateField('currentClass', v)}
                  />
                  <FieldInput
                    label="জন্ম সনদ নম্বর (১৭ ডিজিট)"
                    value={data.birthCertNo}
                    placeholder="১৭ ডিজিটের জন্ম নিবন্ধন নম্বর"
                    mono
                    warning={warnings.birthCertNo}
                    onChange={(v) => updateField('birthCertNo', v)}
                  />
                  <FieldInput
                    label="জন্ম তারিখ (দিন/মাস/বছর)"
                    value={data.studentDob}
                    placeholder="DD/MM/YYYY"
                    mono
                    onChange={(v) => updateField('studentDob', v)}
                  />
                  <FieldInput
                    label="আবেদনকারীর নাম (বাংলায়)"
                    value={data.studentNameBn}
                    placeholder="বাংলায় পূর্ণ নাম"
                    onChange={(v) => updateField('studentNameBn', v)}
                  />
                  <FieldInput
                    label="আবেদনকারীর নাম (ইংরেজিতে - বড় হাতের)"
                    value={data.studentNameEn}
                    placeholder="FULL NAME IN ENGLISH"
                    onChange={(v) => updateField('studentNameEn', v.toUpperCase())}
                  />
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      জেন্ডার
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { val: 'male', lbl: 'ছেলে' },
                        { val: 'female', lbl: 'মেয়ে' },
                        { val: 'third', lbl: 'তৃতীয় লিঙ্গ' },
                      ].map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => updateField('gender', opt.val as UpobrittiFormData['gender'])}
                          className={`min-h-[44px] sm:min-h-[38px] py-2 px-2 text-xs font-medium rounded-lg border transition-colors ${
                            data.gender === opt.val
                              ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                              : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0]'
                          }`}
                        >
                          {opt.lbl}
                        </button>
                      ))}
                    </div>
                  </div>
                  <FieldInput
                    label="জন্মস্থান (জেলা)"
                    value={data.birthPlace}
                    placeholder="যেমন: কুমিল্লা"
                    onChange={(v) => updateField('birthPlace', v)}
                  />
                  <FieldInput
                    label="জাতীয়তা"
                    value={data.nationality}
                    placeholder="বাংলাদেশী"
                    onChange={(v) => updateField('nationality', v)}
                  />
                  <FieldInput
                    label="ধর্ম"
                    value={data.religion}
                    placeholder="ইসলাম / হিন্দু / বৌদ্ধ / খ্রিস্টান"
                    onChange={(v) => updateField('religion', v)}
                  />
                  <FieldInput
                    label="পেশা"
                    value={data.occupation}
                    placeholder="শিক্ষার্থী"
                    onChange={(v) => updateField('occupation', v)}
                  />
                </div>

                {/* Father Info */}
                <div className="pt-4 border-t border-[#E2E8F0] space-y-3 font-bengali">
                  <h3 className="text-sm font-bold text-[#0F172A]">পিতার তথ্য</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FieldInput
                      label="পিতার এনআইডি (NID)"
                      value={data.fatherNid}
                      placeholder="১০/১৩/১৭ ডিজিট"
                      mono
                      warning={warnings.fatherNid}
                      onChange={(v) => updateField('fatherNid', v)}
                    />
                    <FieldInput
                      label="পিতার জন্ম তারিখ"
                      value={data.fatherDob}
                      placeholder="DD/MM/YYYY"
                      mono
                      onChange={(v) => updateField('fatherDob', v)}
                    />
                    <FieldInput
                      label="পিতার নাম (বাংলায়)"
                      value={data.fatherNameBn}
                      placeholder="বাংলায় পিতার নাম"
                      onChange={(v) => updateField('fatherNameBn', v)}
                    />
                    <FieldInput
                      label="পিতার নাম (ইংরেজিতে)"
                      value={data.fatherNameEn}
                      placeholder="FATHER NAME IN ENGLISH"
                      onChange={(v) => updateField('fatherNameEn', v.toUpperCase())}
                    />
                  </div>
                </div>

                {/* Mother Info */}
                <div className="pt-4 border-t border-[#E2E8F0] space-y-3 font-bengali">
                  <h3 className="text-sm font-bold text-[#0F172A]">মাতার তথ্য</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FieldInput
                      label="মাতার এনআইডি (NID)"
                      value={data.motherNid}
                      placeholder="১০/১৩/১৭ ডিজিট"
                      mono
                      warning={warnings.motherNid}
                      onChange={(v) => updateField('motherNid', v)}
                    />
                    <FieldInput
                      label="মাতার জন্ম তারিখ"
                      value={data.motherDob}
                      placeholder="DD/MM/YYYY"
                      mono
                      onChange={(v) => updateField('motherDob', v)}
                    />
                    <FieldInput
                      label="মাতার নাম (বাংলায়)"
                      value={data.motherNameBn}
                      placeholder="বাংলায় মাতার নাম"
                      onChange={(v) => updateField('motherNameBn', v)}
                    />
                    <FieldInput
                      label="মাতার নাম (ইংরেজিতে)"
                      value={data.motherNameEn}
                      placeholder="MOTHER NAME IN ENGLISH"
                      onChange={(v) => updateField('motherNameEn', v.toUpperCase())}
                    />
                  </div>
                </div>

                {/* Guardian Selector */}
                <div className="pt-4 border-t border-[#E2E8F0] space-y-2 font-bengali">
                  <label className="block text-xs font-bold text-[#0F172A]">
                    অভিভাবক (পিতা ও মাতা জীবিত থাকলে পিতা অথবা মাতা, অন্যথায় বৈধ অভিভাবক)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { val: 'father', lbl: 'পিতা' },
                      { val: 'mother', lbl: 'মাতা' },
                      { val: 'other', lbl: 'অন্যান্য' },
                    ].map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => updateField('guardianType', opt.val as UpobrittiFormData['guardianType'])}
                        className={`min-h-[44px] sm:min-h-[38px] py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                          data.guardianType === opt.val
                            ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                            : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0]'
                        }`}
                      >
                        {opt.lbl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: GUARDIAN & PAYMENT INFO (PAGE 2) */}
            {activeStep === 1 && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-base font-bold text-[#0F172A]">
                      Page 2 · Guardian & Financial Account
                    </h2>
                    <p className="text-xs font-bengali text-[#64748B] mt-0.5">
                      মনোনীত অভিভাবকের তথ্য এবং উপবৃত্তির অর্থ গ্রহণের মাধ্যম
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={handleCopyFatherAsGuardian}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold bg-[#F8FAFC] hover:bg-[#E2E8F0]/60 border border-[#E2E8F0] rounded-lg"
                    >
                      <Copy className="w-3 h-3 text-[#4F46E5]" />
                      <span>Copy Father</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyMotherAsGuardian}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold bg-[#F8FAFC] hover:bg-[#E2E8F0]/60 border border-[#E2E8F0] rounded-lg"
                    >
                      <Copy className="w-3 h-3 text-[#4F46E5]" />
                      <span>Copy Mother</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-bengali">
                  <FieldInput
                    label="অভিভাবকের এনআইডি (NID)"
                    value={data.guardianNid}
                    placeholder="১০/১৩/১৭ ডিজিট"
                    mono
                    warning={warnings.guardianNid}
                    onChange={(v) => updateField('guardianNid', v)}
                  />
                  <FieldInput
                    label="অভিভাবকের জন্ম তারিখ"
                    value={data.guardianDob}
                    placeholder="DD/MM/YYYY"
                    mono
                    onChange={(v) => updateField('guardianDob', v)}
                  />
                  <FieldInput
                    label="অভিভাবকের নাম (বাংলায়)"
                    value={data.guardianNameBn}
                    placeholder="বাংলায় অভিভাবকের নাম"
                    onChange={(v) => updateField('guardianNameBn', v)}
                  />
                  <FieldInput
                    label="অভিভাবকের নাম (ইংরেজিতে)"
                    value={data.guardianNameEn}
                    placeholder="GUARDIAN NAME IN ENGLISH"
                    onChange={(v) => updateField('guardianNameEn', v.toUpperCase())}
                  />
                  <FieldInput
                    label="অভিভাবকের মোবাইল নম্বর"
                    value={data.guardianMobile}
                    placeholder="01XXXXXXXXX"
                    mono
                    warning={warnings.guardianMobile}
                    onChange={(v) => updateField('guardianMobile', v)}
                  />
                  <FieldInput
                    label="পেশা"
                    value={data.guardianOccupation}
                    placeholder="যেমন: কৃষি / ব্যবসা / গৃহিণী"
                    onChange={(v) => updateField('guardianOccupation', v)}
                  />
                </div>

                <div className="pt-4 border-t border-[#E2E8F0] space-y-4 font-bengali">
                  <div>
                    <label className="block text-xs font-bold text-[#0F172A] mb-2">
                      একাউন্টটি কার নামে নিবন্ধিত?
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {[
                        { val: 'father', lbl: 'পিতা' },
                        { val: 'mother', lbl: 'মাতা' },
                        { val: 'student_school_bank', lbl: 'শিক্ষার্থীর স্কুল ব্যাংকিং' },
                      ].map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() =>
                            updateField(
                              'accountHolderType',
                              opt.val as UpobrittiFormData['accountHolderType']
                            )
                          }
                          className={`min-h-[44px] sm:min-h-[38px] py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                            data.accountHolderType === opt.val
                              ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                              : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0]'
                          }`}
                        >
                          {opt.lbl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0F172A] mb-2">
                      আর্থিক সেবার ধরন (Payment Channel)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {[
                        { val: 'bank', lbl: 'ব্যাংক / স্কুল ব্যাংকিং' },
                        { val: 'agent_bank', lbl: 'এজেন্ট ব্যাংকিং' },
                        { val: 'mobile_bank', lbl: 'মোবাইল ব্যাংকিং' },
                      ].map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() =>
                            updateField(
                              'financialServiceType',
                              opt.val as UpobrittiFormData['financialServiceType']
                            )
                          }
                          className={`min-h-[44px] sm:min-h-[38px] py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                            data.financialServiceType === opt.val
                              ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                              : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0]'
                          }`}
                        >
                          {opt.lbl}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Banking Channel Fields */}
                  {(!data.financialServiceType || data.financialServiceType === 'bank') && (
                    <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                      <h3 className="text-xs font-bold text-[#0F172A]">
                        (ক) ব্যাংক / স্কুল ব্যাংকিং সংক্রান্ত তথ্য
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <FieldInput
                          label="ব্যাংকের নাম"
                          value={data.bankName}
                          onChange={(v) => updateField('bankName', v)}
                        />
                        <FieldInput
                          label="শাখার নাম"
                          value={data.bankBranch}
                          onChange={(v) => updateField('bankBranch', v)}
                        />
                        <FieldInput
                          label="একাউন্টধারীর নাম"
                          value={data.bankAccountHolder}
                          onChange={(v) => updateField('bankAccountHolder', v)}
                        />
                        <FieldInput
                          label="ব্যাংক হিসাব নম্বর"
                          value={data.bankAccountNumber}
                          mono
                          onChange={(v) => updateField('bankAccountNumber', v)}
                        />
                      </div>
                    </div>
                  )}

                  {data.financialServiceType === 'agent_bank' && (
                    <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                      <h3 className="text-xs font-bold text-[#0F172A]">
                        (খ) এজেন্ট ব্যাংকিং সংক্রান্ত তথ্য
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <FieldInput
                          label="এজেন্ট ব্যাংকের নাম"
                          value={data.agentBankName}
                          onChange={(v) => updateField('agentBankName', v)}
                        />
                        <FieldInput
                          label="এজেন্ট শাখার নাম"
                          value={data.agentBranchName}
                          onChange={(v) => updateField('agentBranchName', v)}
                        />
                        <FieldInput
                          label="এজেন্ট ব্যাংকিং একাউন্টধারীর নাম"
                          value={data.agentAccountHolder}
                          onChange={(v) => updateField('agentAccountHolder', v)}
                        />
                        <FieldInput
                          label="এজেন্ট ব্যাংক হিসাব নম্বর"
                          value={data.agentAccountNumber}
                          mono
                          onChange={(v) => updateField('agentAccountNumber', v)}
                        />
                      </div>
                    </div>
                  )}

                  {data.financialServiceType === 'mobile_bank' && (
                    <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                      <h3 className="text-xs font-bold text-[#0F172A]">
                        (গ) মোবাইল ব্যাংকিং সংক্রান্ত তথ্য
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <FieldInput
                          label="মোবাইল ব্যাংকিং সেবার নাম (bKash/Nagad/Rocket)"
                          value={data.mobileBankName}
                          placeholder="যেমন: বিকাশ (bKash)"
                          onChange={(v) => updateField('mobileBankName', v)}
                        />
                        <FieldInput
                          label="মোবাইল ব্যাংকিং হিসাব নম্বর"
                          value={data.mobileBankNumber}
                          placeholder="01XXXXXXXXX"
                          mono
                          onChange={(v) => updateField('mobileBankNumber', v)}
                        />
                        <FieldInput
                          label="মোবাইল ব্যাংক একাউন্টধারীর নাম"
                          value={data.mobileAccountHolder}
                          onChange={(v) => updateField('mobileAccountHolder', v)}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 3: ADDRESSES & ACADEMIC INFO (PAGE 3) */}
            {activeStep === 2 && (
              <div className="space-y-6 font-bengali">
                <div>
                  <h2 className="font-display text-base font-bold text-[#0F172A] font-sans">
                    Page 3 · Permanent, Present & Academic Info
                  </h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    স্থায়ী ঠিকানা, বর্তমান ঠিকানা এবং শিক্ষা সংক্রান্ত তথ্য
                  </p>
                </div>

                {/* Permanent Address */}
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-[#0F172A]">স্থায়ী ঠিকানা</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FieldInput
                      label="বিভাগ"
                      value={data.permDivision}
                      onChange={(v) => updateField('permDivision', v)}
                    />
                    <FieldInput
                      label="ইউনিয়ন / পৌরসভা"
                      value={data.permUnion}
                      onChange={(v) => updateField('permUnion', v)}
                    />
                    <FieldInput
                      label="জেলা"
                      value={data.permDistrict}
                      onChange={(v) => updateField('permDistrict', v)}
                    />
                    <FieldInput
                      label="ওয়ার্ড নং"
                      value={data.permWard}
                      onChange={(v) => updateField('permWard', v)}
                    />
                    <FieldInput
                      label="উপজেলা / থানা"
                      value={data.permUpazila}
                      onChange={(v) => updateField('permUpazila', v)}
                    />
                    <FieldInput
                      label="গ্রাম / বাড়ি / রাস্তা"
                      value={data.permVillage}
                      onChange={(v) => updateField('permVillage', v)}
                    />
                  </div>
                </div>

                {/* Present Address */}
                <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#0F172A]">বর্তমান ঠিকানা</h3>
                    <button
                      type="button"
                      onClick={handleCopyPermToPresAddress}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-sans font-semibold bg-[#F8FAFC] hover:bg-[#E2E8F0]/60 border border-[#E2E8F0] rounded-lg"
                    >
                      <Copy className="w-3 h-3 text-[#4F46E5]" />
                      <span>Same as Permanent</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FieldInput
                      label="বিভাগ"
                      value={data.presDivision}
                      onChange={(v) => updateField('presDivision', v)}
                    />
                    <FieldInput
                      label="ইউনিয়ন / পৌরসভা"
                      value={data.presUnion}
                      onChange={(v) => updateField('presUnion', v)}
                    />
                    <FieldInput
                      label="জেলা"
                      value={data.presDistrict}
                      onChange={(v) => updateField('presDistrict', v)}
                    />
                    <FieldInput
                      label="ওয়ার্ড নং"
                      value={data.presWard}
                      onChange={(v) => updateField('presWard', v)}
                    />
                    <FieldInput
                      label="উপজেলা / থানা"
                      value={data.presUpazila}
                      onChange={(v) => updateField('presUpazila', v)}
                    />
                    <FieldInput
                      label="গ্রাম / বাড়ি / রাস্তা"
                      value={data.presVillage}
                      onChange={(v) => updateField('presVillage', v)}
                    />
                  </div>
                </div>

                {/* Academic Info */}
                <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
                  <h3 className="text-sm font-bold text-[#0F172A]">শিক্ষা সংক্রান্ত তথ্য</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FieldInput
                      label="শিক্ষা প্রতিষ্ঠানের বিভাগ"
                      value={data.eduDivision}
                      onChange={(v) => updateField('eduDivision', v)}
                    />
                    <FieldInput
                      label="গ্রুপ / বিভাগ (সাধারণ/বিজ্ঞান/মানবিক/ব্যবসায়)"
                      value={data.eduGroup}
                      onChange={(v) => updateField('eduGroup', v)}
                    />
                    <FieldInput
                      label="শিক্ষা প্রতিষ্ঠানের জেলা"
                      value={data.eduDistrict}
                      onChange={(v) => updateField('eduDistrict', v)}
                    />
                    <FieldInput
                      label="সেকশন / শাখা"
                      value={data.eduSection}
                      onChange={(v) => updateField('eduSection', v)}
                    />
                    <FieldInput
                      label="উপজেলা / থানা"
                      value={data.eduUpazila}
                      onChange={(v) => updateField('eduUpazila', v)}
                    />
                    <FieldInput
                      label="শ্রেণি রোল নম্বর"
                      value={data.eduRoll}
                      mono
                      onChange={(v) => updateField('eduRoll', v)}
                    />
                    <div className="sm:col-span-2">
                      <FieldInput
                        label="শিক্ষা প্রতিষ্ঠানের নাম"
                        value={data.institutionName}
                        onChange={(v) => updateField('institutionName', v)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: SOCIOECONOMIC QUESTIONS 01-30 & INSTITUTION OFFICE (PAGES 3 & 4) */}
            {activeStep === 3 && (
              <div className="space-y-6 font-bengali">
                <div>
                  <h2 className="font-display text-base font-bold text-[#0F172A] font-sans">
                    Pages 3 & 4 · Socioeconomic Survey (01–30) & Office Use
                  </h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    আর্থ-সামাজিক অবস্থা সংক্রান্ত প্রশ্নসমূহ (০১ থেকে ৩০) ও প্রতিষ্ঠান প্রধানের অংশ
                  </p>
                </div>

                {/* Page 3 Questions: 01 - 10 */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-[#4F46E5]">
                      Page 3 Questions (০১–১০)
                    </h3>
                    <button
                      type="button"
                      onClick={() => setPreviewPageIndex(2)}
                      className="text-xs font-sans font-semibold text-[#4F46E5] hover:underline"
                    >
                      Preview Page 3
                    </button>
                  </div>
                  {page3SurveyQuestions.map((q) => (
                    <SurveyQuestionRow
                      key={String(q.key)}
                      number={q.number}
                      question={q.question}
                      options={q.options}
                      value={String(data[q.key] ?? '')}
                      onSelect={(val) => {
                        updateField(q.key, val as UpobrittiFormData[typeof q.key]);
                        setPreviewPageIndex(2);
                      }}
                    />
                  ))}
                </div>

                {/* Page 4 Questions: 11 - 30 */}
                <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-[#4F46E5]">
                      Page 4 Questions (১১–৩০)
                    </h3>
                    <button
                      type="button"
                      onClick={() => setPreviewPageIndex(3)}
                      className="text-xs font-sans font-semibold text-[#4F46E5] hover:underline"
                    >
                      Preview Page 4
                    </button>
                  </div>
                  {page4SurveyQuestions.map((q) => (
                    <div key={String(q.key)} className="space-y-2">
                      <SurveyQuestionRow
                        number={q.number}
                        question={q.question}
                        options={q.options}
                        value={String(data[q.key] ?? '')}
                        onSelect={(val) => {
                          updateField(q.key, val as UpobrittiFormData[typeof q.key]);
                          setPreviewPageIndex(3);
                        }}
                      />
                      {q.key === 'q19' && data.q19 === 'হ্যাঁ' && (
                        <div className="pl-4">
                          <FieldInput
                            label="ক্ষুদ্র নৃ-গোষ্ঠীর নাম লিখুন"
                            value={data.q19EthnicName}
                            onChange={(v) => {
                              updateField('q19EthnicName', v);
                              setPreviewPageIndex(3);
                            }}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Institution Office Section (Blank by default for student applicants) */}
                <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <h3 className="text-sm font-bold text-[#0F172A]">
                        প্রতিষ্ঠান প্রধান / উপবৃত্তি কমিটির অংশ (পৃষ্ঠা ৪)
                      </h3>
                      <p className="text-xs text-[#64748B] leading-relaxed">
                        {data.includeInstitutionOfficeSection
                          ? 'চালু আছে: নিচের তথ্যগুলো পৃষ্ঠা ৪-এ প্রিন্ট হবে (সুপারিশ খালি রাখতে চাইলে একই বাটনে আবার ক্লিক করুন)।'
                          : 'ডিফল্টভাবে খালি রাখা হয়েছে: শিক্ষার্থী নিজে আবেদন করলে এটি বন্ধ রাখুন যাতে প্রতিষ্ঠান যাচাই শেষে হাতে পূরণ করতে পারে।'}
                      </p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={data.includeInstitutionOfficeSection}
                      aria-label="প্রতিষ্ঠানের পূরণীয় অংশ যুক্ত করুন"
                      onClick={() => {
                        updateField(
                          'includeInstitutionOfficeSection',
                          !data.includeInstitutionOfficeSection
                        );
                        setPreviewPageIndex(3);
                      }}
                      className={`inline-flex items-center gap-2 min-h-[44px] sm:min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors shrink-0 ${
                        data.includeInstitutionOfficeSection
                          ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                          : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:bg-[#E2E8F0]/60'
                      }`}
                    >
                      <span
                        className={`inline-flex items-center w-8 h-4.5 rounded-full p-0.5 transition-colors ${
                          data.includeInstitutionOfficeSection ? 'bg-white/30' : 'bg-[#CBD5E1]'
                        }`}
                      >
                        <span
                          className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                            data.includeInstitutionOfficeSection ? 'translate-x-3.5' : 'translate-x-0'
                          }`}
                        />
                      </span>
                      <span>{data.includeInstitutionOfficeSection ? 'চালু' : 'খালি রাখুন'}</span>
                    </button>
                  </div>

                  {data.includeInstitutionOfficeSection && (
                    <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <FieldInput
                          label="শিক্ষা প্রতিষ্ঠানের নাম"
                          value={data.schoolOfficeName}
                          onChange={(v) => {
                            updateField('schoolOfficeName', v);
                            setPreviewPageIndex(3);
                          }}
                        />
                        <FieldInput
                          label="EIIN নম্বর"
                          value={data.schoolEiin}
                          mono
                          onChange={(v) => {
                            updateField('schoolEiin', v);
                            setPreviewPageIndex(3);
                          }}
                        />
                      </div>
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <label className="block text-xs font-semibold text-[#0F172A]">
                            উপবৃত্তি কমিটির সুপারিশ
                          </label>
                          {data.committeeRecommendation && (
                            <button
                              type="button"
                              onClick={() => {
                                updateField('committeeRecommendation', '');
                                setPreviewPageIndex(3);
                              }}
                              className="text-[11px] font-medium text-[#64748B] hover:text-[#0F172A] underline"
                            >
                              খালি রাখুন
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            { val: 'eligible', lbl: 'সুপারিশ যোগ্য' },
                            { val: 'ineligible', lbl: 'সুপারিশের অযোগ্য' },
                          ].map((opt) => {
                            const isSelected = data.committeeRecommendation === opt.val;
                            return (
                              <button
                                key={opt.val}
                                type="button"
                                onClick={() => {
                                  updateField(
                                    'committeeRecommendation',
                                    isSelected
                                      ? ''
                                      : (opt.val as UpobrittiFormData['committeeRecommendation'])
                                  );
                                  setPreviewPageIndex(3);
                                }}
                                className={`min-h-[44px] sm:min-h-[38px] py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                                  isSelected
                                    ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                                    : 'bg-white text-[#0F172A] border-[#E2E8F0]'
                                }`}
                              >
                                {opt.lbl}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 5: STUDENT PHOTO & SIGNATURES */}
            {activeStep === 4 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-base font-bold text-[#0F172A]">
                    Step 5 · Student Photo & Signatures
                  </h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Attach passport photo on Page 1 and Guardian/Student signatures across Pages 1–4.
                  </p>
                </div>

                {/* Student Photo Upload */}
                <div className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-xs font-semibold text-[#0F172A]">
                        Applicant Student Photo (Page 1 Top-Right Frame)
                      </h3>
                      <p className="text-xs font-bengali text-[#64748B]">
                        শিক্ষার্থীর পাসপোর্ট/স্ট্যাম্প সাইজের সত্যায়িত ছবি
                      </p>
                    </div>
                    {data.studentPhotoDataUrl && (
                      <button
                        type="button"
                        onClick={() => updateField('studentPhotoDataUrl', '')}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#DC2626] hover:underline"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Photo</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <div className="w-24 h-28 rounded-lg border border-[#E2E8F0] bg-white overflow-hidden flex items-center justify-center shrink-0">
                      {data.studentPhotoDataUrl ? (
                        <img
                          src={data.studentPhotoDataUrl}
                          alt="Student photo preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[11px] text-[#64748B] text-center px-2">
                          No photo
                        </span>
                      )}
                    </div>

                    <label className="flex-1 w-full cursor-pointer flex flex-col items-center justify-center p-5 bg-white border border-dashed border-[#E2E8F0] hover:border-[#4F46E5]/50 rounded-xl text-center">
                      <Upload className="w-5 h-5 text-[#4F46E5] mb-1.5" />
                      <span className="text-xs font-semibold text-[#0F172A]">
                        Upload Student Photo (JPG, PNG, WebP)
                      </span>
                      <span className="text-[11px] text-[#64748B] mt-0.5">
                        Automatically cropped and fitted inside Page 1 box
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handlePhotoUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                {/* Guardian Signature */}
                <SignatureInput
                  label="Guardian Signature / Thumbprint"
                  bengaliLabel="অভিভাবকের স্বাক্ষর / টিপসই (পৃষ্ঠা ১–৪)"
                  valueDataUrl={data.guardianSignatureDataUrl}
                  onChange={(url) => updateField('guardianSignatureDataUrl', url)}
                />

                {/* Student Signature */}
                <SignatureInput
                  label="Applicant Student Signature"
                  bengaliLabel="আবেদনকারী শিক্ষার্থীর স্বাক্ষর (পৃষ্ঠা ১–৪)"
                  valueDataUrl={data.studentSignatureDataUrl}
                  onChange={(url) => updateField('studentSignatureDataUrl', url)}
                />
              </div>
            )}

            {/* Step Footer Navigation */}
            <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={activeStep === 0}
                onClick={() => handleStepSelect(Math.max(0, activeStep - 1))}
                className="px-4 py-2 text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] hover:bg-[#E2E8F0]/60 disabled:opacity-40 border border-[#E2E8F0] rounded-xl transition-colors"
              >
                Previous Step
              </button>

              {activeStep < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => handleStepSelect(Math.min(STEPS.length - 1, activeStep + 1))}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA] rounded-xl transition-colors"
                >
                  Next Step
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={exporting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-xl transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{exporting ? 'Generating...' : 'Download Filled PDF'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Sticky Live Vector A4 Page Preview */}
        <div
          className={`lg:col-span-6 lg:sticky lg:top-20 ${
            mobileTab === 'preview' ? 'block' : 'hidden lg:block'
          }`}
        >
          <PdfPageLivePreview
            pageIndex={previewPageIndex}
            onChangePage={setPreviewPageIndex}
            data={data}
            onPrint={handlePrintForm}
          />
        </div>
      </section>

      <AdSlot slotId={`form-below-${form.id}`} format="horizontal" enabled={false} />

      {/* Instructions & Capabilities */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-[#0F172A]">
            How to Fill & Export
          </h2>
          <ol className="space-y-2.5 text-xs text-[#64748B] leading-relaxed">
            {form.instructions.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-mono font-bold text-[#4F46E5] shrink-0">
                  0{idx + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-3 md:col-span-2">
          <h2 className="font-display text-base font-bold text-[#0F172A]">
            Verified Form Filler Capabilities
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#64748B] leading-relaxed">
            {form.verifiedCapabilities.map((cap, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                <span>{cap}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Related Bengali Evergreen Upobritti Guides (Internal Linking Hub) */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-4 font-bengali">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#4F46E5]" />
          <h2 className="text-lg font-bold text-[#0F172A]">
            সমন্বিত উপবৃত্তি সংক্রান্ত প্রয়োজনীয় গাইড ও নোটিশ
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
                <span>বিস্তারিত পড়ুন</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* FAQs */}
      {form.faqs.length > 0 && (
        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {form.faqs.map((faq) => (
              <div key={faq.question}>
                <h3 className="text-sm font-semibold text-[#0F172A]">{faq.question}</h3>
                <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>

      {/* Compact Fixed Mobile Thumb Action Bar (h-14: keeps combined fixed chrome < 15% of 844px mobile viewport) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-white/95 backdrop-blur-xs border-t border-[#E2E8F0] px-3 flex items-center justify-between gap-2 no-print">
        <button
          type="button"
          disabled={activeStep === 0}
          onClick={() => {
            setMobileTab('edit');
            handleStepSelect(Math.max(0, activeStep - 1));
          }}
          aria-label="Previous step"
          className="inline-flex items-center justify-center gap-1 min-h-[44px] px-2.5 text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] disabled:opacity-40 border border-[#E2E8F0] rounded-lg"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Prev</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileTab((t) => (t === 'edit' ? 'preview' : 'edit'))}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg"
        >
          {mobileTab === 'edit' ? (
            <>
              <Eye className="w-3.5 h-3.5 text-[#4F46E5]" />
              <span>Preview</span>
            </>
          ) : (
            <>
              <Edit3 className="w-3.5 h-3.5 text-[#4F46E5]" />
              <span>Edit</span>
            </>
          )}
        </button>

        {activeStep < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={() => {
              setMobileTab('edit');
              handleStepSelect(Math.min(STEPS.length - 1, activeStep + 1));
            }}
            className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-semibold text-white bg-[#4F46E5] rounded-lg"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : null}

        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={exporting}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-xs font-semibold text-white bg-[#059669] disabled:opacity-60 rounded-lg whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{exporting ? 'Saving...' : 'PDF'}</span>
        </button>
      </div>

      {/* Hidden Vector Print Sheets (All 5 Crisp A4 Pages rendered cleanly only when printing) */}
      <UpobrittiPrintSheets data={data} />
    </>
  );
}

function FieldInput({
  label,
  value,
  onChange,
  placeholder,
  mono = false,
  warning,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  mono?: boolean;
  warning?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[#0F172A] mb-1">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full min-h-[44px] sm:min-h-[38px] px-3 py-2 text-base sm:text-xs text-[#0F172A] bg-[#F8FAFC] focus:bg-white border rounded-lg focus:outline-none transition-colors ${
          warning
            ? 'border-amber-500 focus:border-amber-600'
            : 'border-[#E2E8F0] focus:border-[#4F46E5]'
        } ${mono ? 'font-mono tabular-nums' : 'font-bengali'}`}
      />
      {warning && (
        <p className="text-[11px] text-amber-700 mt-1">{warning}</p>
      )}
    </div>
  );
}

function SurveyQuestionRow({
  number,
  question,
  options,
  value,
  onSelect,
}: {
  number: string;
  question: string;
  options: Array<{ value: string; label: string }>;
  value: string;
  onSelect: (val: string) => void;
}) {
  return (
    <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
      <div className="text-xs font-semibold text-[#0F172A]">
        <span className="text-[#4F46E5] mr-1.5">{number}.</span>
        <span>{question}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onSelect(opt.value)}
            className={`min-h-[44px] sm:min-h-[34px] px-3 py-1.5 text-xs rounded-lg border transition-colors ${
              value === opt.value
                ? 'bg-[#4F46E5] text-white border-[#4F46E5] font-semibold'
                : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:border-[#4F46E5]/50'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
