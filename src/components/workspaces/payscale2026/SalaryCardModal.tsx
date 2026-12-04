import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Download,
  FileText,
  Share2,
  Check,
  Copy,
  ExternalLink,
  ImagePlus,
  RotateCcw,
} from 'lucide-react';
import { toBanglaDigits } from '../../../utils/banglaAndPolicyLogic';
import {
  buildFacebookShareUrl,
  buildSalaryShareCaption,
  formatShortGradeName,
  getCanonicalSalaryCalculatorUrl,
  getGradeScaleRow,
  type GovtSalary2026CalculationResult,
  type MpoSalary2026Result,
  type PayCalcLocale,
  type RetirementTimelineProjection,
} from '../../../utils/nationalPayScale2026Logic';
import {
  downloadSalaryCardPng,
  downloadSalaryStatementPdf,
  generateSalaryCardPngBlob,
  triggerBlobDownload,
  type SalaryExportMeta,
} from '../../../utils/salaryCardPdfExporter';

interface SalaryCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  locale: PayCalcLocale;
  mode: 'govt' | 'mpo';
  govtResult?: GovtSalary2026CalculationResult;
  mpoResult?: MpoSalary2026Result;
  timeline: RetirementTimelineProjection;
  meta: SalaryExportMeta;
  employeeName: string;
  designation: string;
  workplace: string;
  onEmployeeNameChange: (v: string) => void;
  onDesignationChange: (v: string) => void;
  onWorkplaceChange: (v: string) => void;
  customLogoDataUrl: string;
  onCustomLogoChange: (dataUrl: string) => void;
}

function fmtMoney(amount: number, locale: PayCalcLocale): string {
  const formatted = Math.round(amount).toLocaleString('en-IN');
  return locale === 'bn' ? `৳${toBanglaDigits(formatted)}` : `৳${formatted}`;
}

function fmtNum(n: number | string, locale: PayCalcLocale): string {
  return locale === 'bn' ? toBanglaDigits(n) : String(n);
}

async function copyTextSafe(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      const result = await Promise.race<'ok' | 'timeout'>([
        navigator.clipboard.writeText(text).then(() => 'ok' as const),
        new Promise<'timeout'>((resolve) => setTimeout(() => resolve('timeout'), 400)),
      ]);
      if (result === 'ok') return true;
    } catch {
      // Fall through to legacy textarea copy
    }
  }
  if (typeof document !== 'undefined') {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }
  return false;
}

function openExternalLinkInNewTab(href: string): void {
  if (typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function SalaryCardModal({
  isOpen,
  onClose,
  locale,
  mode,
  govtResult,
  mpoResult,
  timeline,
  meta,
  employeeName,
  designation,
  workplace,
  onEmployeeNameChange,
  onDesignationChange,
  onWorkplaceChange,
  customLogoDataUrl,
  onCustomLogoChange,
}: SalaryCardModalProps) {
  const [activeTab, setActiveTab] = useState<'card' | 'timeline'>('card');
  const [activeAction, setActiveAction] = useState<'share' | 'png' | 'pdf' | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [statusKind, setStatusKind] = useState<'success' | 'share-desktop' | 'error' | null>(null);
  const [captionCopied, setCaptionCopied] = useState<boolean>(false);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const bn = locale === 'bn';
  const fixation = govtResult ? govtResult.fixation : mpoResult!.fixation;
  const gradeRow = getGradeScaleRow(fixation.gradeId);
  const shortGrade = formatShortGradeName(gradeRow, locale);

  const primaryAmount =
    mode === 'mpo'
      ? mpoResult!.netBankReceivableMonthly2026
      : govtResult!.full2026GazetteSnapshot.grossMonthlySalary;

  const primaryWords =
    mode === 'mpo'
      ? bn
        ? mpoResult!.netBankInWordsBn
        : mpoResult!.netBankInWordsEn
      : bn
      ? govtResult!.full2026GrossInWordsBn
      : govtResult!.full2026GrossInWordsEn;

  const canonicalShareUrl = getCanonicalSalaryCalculatorUrl(mode);
  const shareCaption = buildSalaryShareCaption(mode, locale, canonicalShareUrl);
  const fbShareHref = buildFacebookShareUrl(canonicalShareUrl, shareCaption);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onCustomLogoChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetLogo = () => {
    onCustomLogoChange('');
    if (logoInputRef.current) {
      logoInputRef.current.value = '';
    }
  };

  const handleCopyCaption = async () => {
    const ok = await copyTextSafe(shareCaption);
    if (ok) {
      setCaptionCopied(true);
      setTimeout(() => setCaptionCopied(false), 2200);
    }
  };

  const handleShareOnFacebook = async () => {
    if (activeAction) return;
    setActiveAction('share');
    setStatusMessage('');
    setStatusKind(null);

    try {
      const { blob, filename } = await generateSalaryCardPngBlob({
        meta,
        govtResult,
        mpoResult,
        timeline,
      });

      const copied = await copyTextSafe(shareCaption);
      setCaptionCopied(copied);

      // Mobile browsers with Web Share Level 2 file sharing: share the PNG image + caption directly.
      // Desktop browsers always use the save-PNG + auto-copy caption + open Facebook composer flow.
      const cardFile =
        typeof File !== 'undefined' ? new File([blob], filename, { type: 'image/png' }) : null;
      const isMobileDevice =
        typeof navigator !== 'undefined' &&
        /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
      let canNativeShareFile = false;
      if (
        isMobileDevice &&
        cardFile &&
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function'
      ) {
        try {
          canNativeShareFile = navigator.canShare({ files: [cardFile] });
        } catch {
          canNativeShareFile = false;
        }
      }

      if (canNativeShareFile && cardFile) {
        try {
          await navigator.share({
            files: [cardFile],
            title:
              mode === 'mpo'
                ? bn
                  ? 'VibeDesk এমপিও স্যালারি কার্ড ২০২৬'
                  : 'VibeDesk MPO Salary Card 2026'
                : bn
                ? 'VibeDesk সরকারি স্যালারি কার্ড ২০২৬'
                : 'VibeDesk Government Salary Card 2026',
            text: shareCaption,
            url: canonicalShareUrl,
          });
          setStatusKind('success');
          setStatusMessage(
            bn
              ? 'স্যালারি কার্ডের ছবি শেয়ার করা হয়েছে এবং ক্যাপশন কপি করা হয়েছে।'
              : 'Salary Card image shared and caption copied.'
          );
          return;
        } catch (shareErr) {
          if (shareErr instanceof Error && shareErr.name === 'AbortError') {
            return;
          }
          // Fall through to desktop save + Facebook open flow if native share fails
        }
      }

      // Desktop / fallback flow: download PNG card, keep caption copied, and open Facebook composer
      triggerBlobDownload(blob, filename);
      setStatusKind('share-desktop');
      setStatusMessage(
        bn
          ? 'স্যালারি কার্ডের ছবি সেভ ও ক্যাপশন কপি হয়েছে। ফেসবুক পোস্টে ছবি যুক্ত করে ক্যাপশন পেস্ট করুন।'
          : 'Salary Card image saved and caption copied. Attach the image and paste the caption on Facebook.'
      );
      openExternalLinkInNewTab(fbShareHref);
    } catch {
      setStatusKind('error');
      setStatusMessage(
        bn
          ? 'শেয়ারের জন্য কার্ড তৈরি করা যায়নি, আবার চেষ্টা করুন।'
          : 'Could not prepare the card for sharing. Please try again.'
      );
    } finally {
      setActiveAction(null);
    }
  };

  const handleDownloadCard = async () => {
    if (activeAction) return;
    setActiveAction('png');
    setStatusMessage('');
    setStatusKind(null);
    try {
      await downloadSalaryCardPng({
        meta,
        govtResult,
        mpoResult,
        timeline,
      });
      setStatusKind('success');
      setStatusMessage(
        bn ? 'স্যালারি কার্ড সফলভাবে ডাউনলোড হয়েছে।' : 'Salary Card downloaded successfully.'
      );
    } catch {
      setStatusKind('error');
      setStatusMessage(
        bn ? 'ডাউনলোডে সমস্যা হয়েছে, আবার চেষ্টা করুন।' : 'Download failed, please try again.'
      );
    } finally {
      setActiveAction(null);
    }
  };

  const handleDownloadStatement = async () => {
    if (activeAction) return;
    setActiveAction('pdf');
    setStatusMessage('');
    setStatusKind(null);
    try {
      await downloadSalaryStatementPdf({
        meta,
        govtResult,
        mpoResult,
        timeline,
      });
      setStatusKind('success');
      setStatusMessage(
        bn
          ? 'স্যালারি স্টেটমেন্ট পিডিএফ সফলভাবে ডাউনলোড হয়েছে।'
          : 'Salary Statement PDF downloaded successfully.'
      );
    } catch {
      setStatusKind('error');
      setStatusMessage(
        bn ? 'পিডিএফ তৈরিতে সমস্যা হয়েছে, আবার চেষ্টা করুন।' : 'PDF export failed, please try again.'
      );
    } finally {
      setActiveAction(null);
    }
  };

  const allowanceRows =
    mode === 'mpo'
      ? [
          {
            label: bn ? 'বাড়ি ভাড়া ভাতা' : 'House Rent',
            value: fmtMoney(mpoResult!.houseRentAllowance, locale),
            isNeg: false,
          },
          {
            label: bn ? 'চিকিৎসা ভাতা' : 'Medical Allowance',
            value: fmtMoney(mpoResult!.medicalAllowance, locale),
            isNeg: false,
          },
          {
            label: bn ? 'অবসর ও কল্যাণ (১০%)' : 'Retirement & Welfare (10%)',
            value: `-${fmtMoney(mpoResult!.totalMandatoryDeduction10Percent, locale)}`,
            isNeg: true,
          },
          {
            label: bn ? 'উৎসব ভাতা (প্রতিটি)' : 'Festival Bonus (Each)',
            value: fmtMoney(mpoResult!.festivalBonusEach, locale),
            isNeg: false,
          },
        ]
      : [
          {
            label: bn
              ? `বাড়ি ভাড়া (${toBanglaDigits(govtResult!.houseRentRate2026Percent)}%)`
              : `House Rent (${govtResult!.houseRentRate2026Percent}%)`,
            value: fmtMoney(govtResult!.full2026GazetteSnapshot.houseRentAllowance, locale),
            isNeg: false,
          },
          {
            label: bn ? 'চিকিৎসা ভাতা' : 'Medical Allowance',
            value: fmtMoney(govtResult!.full2026GazetteSnapshot.medicalAllowance, locale),
            isNeg: false,
          },
          {
            label: bn ? 'মোবাইল ও শিক্ষা ভাতা' : 'Mobile & Education',
            value: fmtMoney(
              govtResult!.full2026GazetteSnapshot.mobileAllowance +
                govtResult!.full2026GazetteSnapshot.educationAllowance,
              locale
            ),
            isNeg: false,
          },
          {
            label: bn ? 'উৎসব ভাতা (প্রতিটি)' : 'Festival Bonus (Each)',
            value: fmtMoney(govtResult!.full2026GazetteSnapshot.festivalBonusEach, locale),
            isNeg: false,
          },
        ];

  const displayName = employeeName.trim();
  const displayRole = designation.trim();
  const displayWorkplace = workplace.trim();
  const hasIdentityDetails = Boolean(displayName || displayRole || displayWorkplace);

  const authorityLogoSrc =
    customLogoDataUrl ||
    (mode === 'govt'
      ? '/assets/aistudio/BD_Gov_Logo_e9b1de9b.png'
      : '/assets/aistudio/dshe_logo_abde9260.png');

  const authorityLogoAlt =
    customLogoDataUrl
      ? bn
        ? 'প্রতিষ্ঠানের লোগো'
        : 'Institution Logo'
      : mode === 'govt'
      ? bn
        ? 'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার লোগো'
        : 'Government of Bangladesh Logo'
      : bn
      ? 'মাধ্যমিক ও উচ্চ শিক্ষা অধিদপ্তর লোগো'
      : 'DSHE Logo';

  const retDateTxt =
    meta.retirementDateLabel ||
    (bn ? timeline.retirementFiscalYearBn : timeline.retirementFiscalYearEn);

  return (
    <div
      data-testid="salary-modal-backdrop"
      className="fixed inset-0 z-50 overflow-y-auto bg-[#0B2840]/65 px-2.5 py-4 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="salary-card-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-testid="salary-modal-dialog"
        className="relative mx-auto my-1 sm:my-4 w-full max-w-[880px] rounded-2xl border border-[#DCD2BC] bg-[#E7E1D3] shadow-2xl overflow-hidden"
      >
        {/* Top Modal Header (scrolls smoothly with the rest of the dialog) */}
        <div className="flex items-center justify-between bg-[#0B2840] px-4 py-3 sm:px-6 text-white">
          <div className="min-w-0">
            <h2
              id="salary-card-modal-title"
              className="font-anek-bangla text-base sm:text-lg font-bold tracking-tight truncate"
            >
              {mode === 'mpo'
                ? bn
                  ? 'এমপিও স্যালারি কার্ড ও স্টেটমেন্ট'
                  : 'MPO Salary Card & Statement'
                : bn
                ? 'সরকারি স্যালারি কার্ড ও স্টেটমেন্ট'
                : 'Official Salary Card & Statement'}
            </h2>
            <p className="text-xs text-slate-300 truncate">
              {shortGrade} ·{' '}
              {bn
                ? `ধাপ-${toBanglaDigits(fixation.determinedStep2026On1July2026)}`
                : `Step ${fixation.determinedStep2026On1July2026}`}
              {meta.retirementDateLabel
                ? ` · ${bn ? 'অবসর' : 'Retires'}: ${meta.retirementDateLabel}`
                : ''}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Logo Upload Action inside Modal Header */}
            <label
              htmlFor="card-logo-upload"
              data-testid="change-logo-btn"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9963B]/60 bg-[#133D60] px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#F3E5C2] transition hover:bg-[#194E7A] cursor-pointer"
            >
              <ImagePlus className="h-3.5 w-3.5 text-[#DFB15B]" />
              <span>{bn ? 'লোগো পরিবর্তন' : 'Change Logo'}</span>
            </label>
            <input
              ref={logoInputRef}
              id="card-logo-upload"
              data-testid="card-logo-upload-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleLogoUpload}
            />

            {customLogoDataUrl && (
              <button
                type="button"
                onClick={handleResetLogo}
                data-testid="reset-logo-btn"
                title={bn ? 'আগের লোগোতে ফিরুন' : 'Reset to default logo'}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-600 bg-slate-800 px-2.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{bn ? 'রিসেট' : 'Reset'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label={bn ? 'বন্ধ করুন' : 'Close'}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-600 text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="flex border-b border-[#DCD2BC] bg-[#FBF8F1] px-5">
          <button
            type="button"
            onClick={() => setActiveTab('card')}
            className={`mr-6 border-b-2 py-2.5 text-sm font-semibold transition font-anek-bangla ${
              activeTab === 'card'
                ? 'border-[#0B2840] text-[#0B2840]'
                : 'border-transparent text-[#2C4961] hover:text-[#0B2840]'
            }`}
          >
            {bn ? 'স্যালারি কার্ড' : 'Salary Card'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('timeline')}
            className={`border-b-2 py-2.5 text-sm font-semibold transition font-anek-bangla ${
              activeTab === 'timeline'
                ? 'border-[#0B2840] text-[#0B2840]'
                : 'border-transparent text-[#2C4961] hover:text-[#0B2840]'
            }`}
          >
            {bn ? 'অবসর পর্যন্ত বেতন সূচি' : 'Retirement Schedule'}
          </button>
        </div>

        {/* Modal Content Body (unified scroll — no trapped inner scroll frame) */}
        <div className="px-3 py-4 sm:px-6 sm:py-6">
          {activeTab === 'card' ? (
            <div className="space-y-4">
              {/* EXACT SECURITY-PAPER SALARY CARD CONTAINER */}
              <div
                id="salaryCard"
                data-testid="security-paper-salary-card"
                className="salary-paper-card font-anek-bangla relative mx-auto w-full max-w-[820px] rounded-[26px] overflow-hidden border border-[#DCD2BC] p-2 sm:p-3 text-[#0B2840]"
              >
                {/* Inner Fine Double-Line Official Security Frame */}
                <div className="relative rounded-[20px] border border-[#C9963B]/45 overflow-hidden">
                  {/* Top Official Accent Strip */}
                  <div className="h-1.5 w-full bg-gradient-to-r from-[#0B2840] via-[#127A4E] to-[#C9963B]" />

                  {/* Subtle Background Giant Taka Watermark */}
                  <div
                    className="absolute inset-0 pointer-events-none select-none overflow-hidden"
                    aria-hidden="true"
                  >
                    <svg
                      className="absolute -right-6 top-36 w-[300px] h-[300px] text-[#0B2840]/[0.035]"
                      viewBox="0 0 200 200"
                      fill="currentColor"
                    >
                      <circle
                        cx="100"
                        cy="100"
                        r="92"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeDasharray="4 4"
                      />
                      <circle
                        cx="100"
                        cy="100"
                        r="80"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1"
                      />
                      <text
                        x="100"
                        y="138"
                        textAnchor="middle"
                        fontFamily="'Noto Serif Bengali', serif"
                        fontSize="125"
                        fontWeight="800"
                      >
                        ৳
                      </text>
                    </svg>
                  </div>

                  {/* HEADER & OFFICIAL AUTHORITY CREST SECTION */}
                  <section className="relative pt-6 sm:pt-8 px-5 sm:px-10 pb-4">
                    <div className="flex flex-col-reverse sm:flex-row sm:items-start sm:justify-between gap-6">
                      {/* Left Header Identity Content */}
                      <div className="relative z-10 flex-1 max-w-[470px]">
                        {/* Top Category Tag */}
                        <div className="inline-flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold tracking-wide text-[#2C4961] mb-2">
                          <span>
                            {mode === 'mpo'
                              ? bn
                                ? 'এমপিও শিক্ষক ও কর্মচারী'
                                : 'MPO Teacher & Staff'
                              : bn
                              ? 'সরকারি কর্মচারী'
                              : 'Government Employee'}
                          </span>
                          <span className="text-[#C9963B] font-bold">·</span>
                          <span>
                            {bn ? 'জাতীয় বেতনস্কেল ২০২৬' : 'National Pay Scale 2026'}
                          </span>
                        </div>

                        {/* Main Title */}
                        <h3 className="font-noto-serif text-3xl sm:text-[40px] font-extrabold text-[#0B2840] leading-[1.15] tracking-tight">
                          {mode === 'mpo'
                            ? bn
                              ? 'এমপিও স্যালারি কার্ড'
                              : 'MPO Salary Card'
                            : bn
                            ? 'সরকারি স্যালারি কার্ড'
                            : 'Official Salary Card'}
                        </h3>

                        {/* Grade & Step Badge */}
                        <div className="mt-2.5 inline-flex items-center gap-2 bg-[#0B2840]/[0.06] border border-[#0B2840]/15 px-3.5 py-1 rounded-full">
                          <span className="w-2 h-2 rounded-full bg-[#127A4E]" />
                          <span className="text-sm sm:text-base font-bold text-[#0B2840]">
                            {bn
                              ? `${shortGrade} · ধাপ-${toBanglaDigits(
                                  fixation.determinedStep2026On1July2026
                                )}`
                              : `${shortGrade} · Step ${fixation.determinedStep2026On1July2026}`}
                          </span>
                        </div>

                        {/* Gold & Navy Official Divider Bar */}
                        <div className="flex items-center gap-1.5 mt-4 mb-4">
                          <div className="w-16 h-[3px] rounded-full bg-[#0B2840]" />
                          <div className="w-6 h-[3px] rounded-full bg-[#C9963B]" />
                        </div>

                        {/* Employee Name, Designation & Institution (Shown when provided, no placeholder text) */}
                        {hasIdentityDetails && (
                          <div className="space-y-1">
                            {displayName && (
                              <div className="font-noto-serif text-2xl sm:text-[32px] font-bold text-[#0B2840] leading-tight">
                                {displayName}
                              </div>
                            )}
                            {displayRole && (
                              <p className="text-base sm:text-[18px] font-semibold text-[#0B2840]/90 pt-0.5">
                                {displayRole}
                              </p>
                            )}
                            {displayWorkplace && (
                              <p className="text-base sm:text-[18px] font-medium text-[#2C4961]">
                                {displayWorkplace}
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Right Top: Official Authority Logo & Gazette Estimate Badge */}
                      <div className="relative z-10 flex flex-row sm:flex-col items-center justify-between sm:justify-start sm:items-end gap-3 shrink-0">
                        {/* Clean Logo Frame (Only Logo, no placeholder SVG/caption) */}
                        <div className="flex items-center justify-center rounded-2xl bg-white/80 backdrop-blur-xs border border-[#C9963B]/40 p-3 sm:p-3.5 shadow-[0_8px_24px_-8px_rgba(11,40,64,0.12)]">
                          <div
                            data-testid={
                              customLogoDataUrl
                                ? 'custom-logo-preview-wrapper'
                                : 'authority-logo-wrapper'
                            }
                            className="w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center"
                          >
                            <img
                              data-testid={
                                customLogoDataUrl
                                  ? 'custom-logo-preview-img'
                                  : 'authority-logo-img'
                              }
                              src={authorityLogoSrc}
                              alt={authorityLogoAlt}
                              className="max-w-full max-h-full object-contain"
                            />
                          </div>
                        </div>

                        {/* Subtle Currency Coin Stack & Gazette Estimate Badge */}
                        <div className="flex items-center gap-2 bg-[#127A4E]/10 border border-[#127A4E]/30 px-3 py-1.5 rounded-xl">
                          <svg
                            className="w-6 h-6 shrink-0"
                            viewBox="0 0 28 28"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <circle
                              cx="14"
                              cy="14"
                              r="12"
                              fill="#E6B85C"
                              stroke="#9A6B19"
                              strokeWidth="1.5"
                            />
                            <circle
                              cx="14"
                              cy="14"
                              r="9"
                              fill="none"
                              stroke="#9A6B19"
                              strokeWidth="0.8"
                              strokeDasharray="2 2"
                            />
                            <text
                              x="14"
                              y="18.5"
                              textAnchor="middle"
                              fill="#0B2840"
                              fontFamily="'Noto Serif Bengali', serif"
                              fontSize="14"
                              fontWeight="800"
                            >
                              ৳
                            </text>
                          </svg>
                          <div className="text-left leading-tight">
                            <span className="block text-[10.5px] font-bold tracking-wide text-[#127A4E]">
                              {bn ? 'গেজেট অনুযায়ী' : 'GAZETTE ESTIMATE'}
                            </span>
                            <span className="block text-xs font-bold text-[#0B2840]">
                              {bn ? 'সম্ভাব্য স্কেল হিসাব' : 'Estimated Scale'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* HERO NET PAYABLE CALLOUT BOX */}
                    <div className="relative z-10 mt-6 sm:mt-7 rounded-2xl bg-gradient-to-br from-white/90 via-[#F7F3E8] to-[#EFE8D5] border border-[#C9963B]/45 px-5 sm:px-7 py-5 shadow-[0_10px_28px_-12px_rgba(11,40,64,0.12)] overflow-hidden">
                      {/* Decorative Currency Corner Graphic inside Net Pay Box */}
                      <div className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 pointer-events-none select-none opacity-90 hidden sm:flex items-center gap-3">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-dashed border-[#C9963B]/50 bg-[#F3E5C2]/35 flex items-center justify-center">
                          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border border-[#0B2840]/20 bg-white/75 flex items-center justify-center shadow-inner">
                            <span className="font-noto-serif text-3xl sm:text-4xl font-extrabold text-[#0B2840]/75">
                              ৳
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="relative z-10">
                        <div className="flex flex-wrap items-center gap-2 text-sm sm:text-base font-bold text-[#0B2840]">
                          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#127A4E] text-white text-xs font-noto-serif font-bold">
                            ৳
                          </span>
                          <span>
                            {mode === 'mpo'
                              ? bn
                                ? 'মাসিক নিট ব্যাংক প্রাপ্য'
                                : 'Net Monthly Bank Pay'
                              : bn
                              ? 'মাসিক মোট বেতন ও ভাতা'
                              : 'Monthly Gross Salary'}
                          </span>
                          <span className="text-[#0B2840]/30 font-normal">|</span>
                          <span className="font-semibold text-[#2C4961]">
                            {mode === 'mpo'
                              ? bn
                                ? '১০% কর্তন বাদে'
                                : 'After 10% Deduction'
                              : bn
                              ? '২০২৬ পূর্ণাঙ্গ স্কেল'
                              : 'Full 2026 Scale'}
                          </span>
                        </div>

                        {/* Giant Taka Amount */}
                        <div className="mt-1.5 flex items-baseline gap-1">
                          <span className="font-noto-serif text-5xl sm:text-[62px] font-extrabold text-[#0B2840] leading-[1.06] tracking-tight tabular-nums">
                            {fmtMoney(primaryAmount, locale)}
                          </span>
                        </div>

                        {/* Amount in Words */}
                        <p className="mt-1.5 text-base sm:text-[18px] font-semibold text-[#2C4961]">
                          {primaryWords}
                        </p>
                      </div>
                    </div>
                  </section>

                  {/* TWO-COLUMN BREAKDOWN SECTION: মূল বেতন & ভাতা ও কর্তন */}
                  <section className="relative z-10 px-5 sm:px-10 pt-3 pb-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-7 md:gap-0">
                      {/* LEFT COLUMN: মূল বেতন */}
                      <div className="md:pr-8 md:border-r md:border-[#C9DFD6]">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-noto-serif text-xl sm:text-[23px] font-bold text-[#0B2840]">
                            {bn ? 'মূল বেতন' : 'Basic Pay'}
                          </h4>
                          <span className="text-xs font-semibold tracking-wide text-[#2C4961] bg-[#F6F1E5] px-2.5 py-0.5 rounded-full border border-[#E2D9C4]">
                            {bn ? 'তুলনামূলক স্কেল' : 'Scale Comparison'}
                          </span>
                        </div>

                        <div className="divide-y divide-[#DFD8C8]">
                          <div className="py-2.5 flex items-center justify-between text-base sm:text-[17px]">
                            <span className="text-[#0B2840]/90 font-medium">
                              {bn
                                ? `২০১৫ (ধাপ-${toBanglaDigits(fixation.step2015OneBased)})`
                                : `2015 (Step ${fixation.step2015OneBased})`}
                            </span>
                            <span className="font-bold text-[#0B2840] tabular-nums">
                              {fmtMoney(fixation.basic2015On30June2026, locale)}
                            </span>
                          </div>
                          <div className="py-2.5 flex items-center justify-between text-base sm:text-[17px]">
                            <span className="text-[#0B2840]/90 font-medium">
                              {bn
                                ? `২০২৬ (ধাপ-${toBanglaDigits(
                                    fixation.determinedStep2026On1July2026
                                  )})`
                                : `2026 (Step ${fixation.determinedStep2026On1July2026})`}
                            </span>
                            <span className="font-bold text-[#0B2840] tabular-nums">
                              {fmtMoney(fixation.determinedBasic2026On1July2026, locale)}
                            </span>
                          </div>
                          <div className="pt-2.5 pb-1 flex items-center justify-between text-base sm:text-[17px]">
                            <span className="text-[#0B2840] font-semibold">
                              {bn ? 'বেতন বৃদ্ধি' : 'Pay Increase'}
                            </span>
                            <span className="font-bold text-[#127A4E] text-lg sm:text-[19px] tabular-nums">
                              +{fmtMoney(fixation.totalFullScaleBasicIncrease, locale)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* RIGHT COLUMN: ভাতা ও কর্তন */}
                      <div className="md:pl-8">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-noto-serif text-xl sm:text-[23px] font-bold text-[#0B2840]">
                            {bn ? 'ভাতা ও কর্তন' : 'Allowances & Deductions'}
                          </h4>
                          <span className="text-xs font-semibold tracking-wide text-[#2C4961] bg-[#F6F1E5] px-2.5 py-0.5 rounded-full border border-[#E2D9C4]">
                            {bn ? 'মাসিক ও উৎসব' : 'Monthly & Bonus'}
                          </span>
                        </div>

                        <div className="divide-y divide-[#DFD8C8]">
                          {allowanceRows.map((row, idx) => (
                            <div
                              key={row.label}
                              className={`${
                                idx === allowanceRows.length - 1 ? 'pt-2.5 pb-1' : 'py-2.5'
                              } flex items-center justify-between text-base sm:text-[17px]`}
                            >
                              <span className="text-[#0B2840]/90 font-medium">{row.label}</span>
                              <span
                                className={`font-bold tabular-nums ${
                                  row.isNeg ? 'text-[#C93B2B]' : 'text-[#0B2840]'
                                }`}
                              >
                                {row.value}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* PHASED SALARY BANNER BOX: ধাপভিত্তিক বেতন */}
                  <section className="relative z-10 px-5 sm:px-10 pb-5">
                    <div className="bg-[#E3F1F4]/85 border border-[#B9DCE3]/90 rounded-2xl px-5 sm:px-7 py-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                      <div className="flex items-center justify-between mb-3.5">
                        <h4 className="font-noto-serif text-lg sm:text-[21px] font-bold text-[#0B2840]">
                          {bn ? 'ধাপভিত্তিক বেতন' : 'Phased Basic Pay'}
                        </h4>
                        <span className="text-xs font-semibold text-[#2C4961]/80">
                          {bn ? 'বাস্তবায়ন পর্যায়' : 'Rollout Phases'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-0">
                        <div className="sm:pr-5 sm:border-r sm:border-[#B6D4DC]">
                          <p className="text-sm sm:text-[15px] font-medium text-[#2C4961]">
                            {bn
                              ? `জুলাই ২০২৬ (${toBanglaDigits(fixation.phase1RatioPercent)}%)`
                              : `Jul 2026 (${fixation.phase1RatioPercent}%)`}
                          </p>
                          <p className="font-noto-serif text-2xl sm:text-[28px] font-extrabold text-[#0B2840] mt-0.5 tabular-nums">
                            {fmtMoney(fixation.phase1PayableBasicJulDec2026, locale)}
                          </p>
                        </div>

                        <div className="sm:px-6 sm:border-r sm:border-[#B6D4DC] pt-3 sm:pt-0 border-t sm:border-t-0 border-[#C6E0E6]">
                          <p className="text-sm sm:text-[15px] font-medium text-[#2C4961]">
                            {bn
                              ? `জানুয়ারি ২০২৭ (${toBanglaDigits(fixation.phase2RatioPercent)}%)`
                              : `Jan 2027 (${fixation.phase2RatioPercent}%)`}
                          </p>
                          <p className="font-noto-serif text-2xl sm:text-[28px] font-extrabold text-[#0B2840] mt-0.5 tabular-nums">
                            {fmtMoney(fixation.phase2PayableBasicJanJun2027, locale)}
                          </p>
                        </div>

                        <div className="sm:pl-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#C6E0E6]">
                          <p className="text-sm sm:text-[15px] font-medium text-[#2C4961]">
                            {bn ? 'জুলাই ২০২৭ (১০০%)' : 'Jul 2027 (100%)'}
                          </p>
                          <p className="font-noto-serif text-2xl sm:text-[28px] font-extrabold text-[#127A4E] mt-0.5 tabular-nums">
                            {fmtMoney(fixation.phase3PayableBasicJul2027Onwards, locale)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* RETIREMENT & LAST BASIC SUMMARY STRIP */}
                  <section className="relative z-10 px-5 sm:px-10 pb-3">
                    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-center text-sm sm:text-[16px] font-semibold text-[#0B2840] bg-[#F6F1E5]/80 border border-[#E5DEC9] rounded-xl py-2.5 px-4">
                      <div>
                        <span className="text-[#2C4961] font-medium">
                          {bn ? 'অবসর:' : 'Retirement:'}
                        </span>
                        <span className="font-bold text-[#0B2840] ml-1">{retDateTxt}</span>
                      </div>
                      <span className="text-[#C9963B] font-bold">•</span>
                      <div>
                        <span className="text-[#2C4961] font-medium">
                          {bn ? 'শেষ মূল বেতন:' : 'Final Basic:'}
                        </span>
                        <span className="font-bold text-[#0B2840] ml-1 tabular-nums">
                          {fmtMoney(timeline.finalBasicAtRetirement, locale)}
                        </span>
                      </div>
                      {mode === 'govt' && (
                        <>
                          <span className="text-[#C9963B] font-bold">•</span>
                          <div>
                            <span className="text-[#2C4961] font-medium">
                              {bn ? 'আনুমানিক পেনশন:' : 'Est. Pension:'}
                            </span>
                            <span className="font-bold text-[#127A4E] ml-1 tabular-nums">
                              {fmtMoney(
                                timeline.estimatedMonthlyNetPensionAtRetirement,
                                locale
                              )}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  </section>

                  {/* MANDATORY DISCLAIMER */}
                  <section
                    data-testid="salary-card-disclaimer"
                    className="relative z-10 px-5 sm:px-10 pb-4 text-center"
                  >
                    <p className="text-xs sm:text-[13px] font-medium text-[#2C4961] leading-relaxed">
                      {bn
                        ? 'ডিসক্লেইমার: এটি কোনো অফিসিয়াল ডিক্লারেশন নয়, শুধু গেজেট অনুযায়ী সম্ভাব্য হিসাব।'
                        : 'Disclaimer: This is not an official declaration; only an estimated calculation based on the Gazette.'}
                    </p>
                  </section>

                  {/* FOOTER BRANDING BAR */}
                  <footer className="relative z-10 mx-5 sm:mx-10 pt-3.5 pb-5 border-t border-[#9AC5D0] flex flex-col sm:flex-row items-center justify-between gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <svg
                        className="w-5 h-5 shrink-0"
                        viewBox="0 0 32 32"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M5 7L14.5 26.5C14.8 27.1 15.6 27.1 15.9 26.5L23.5 11H18.5L15.2 18L10.3 7H5Z"
                          fill="#0B5ED7"
                        />
                        <path
                          d="M25.5 3.5L26.5 6.2L29.2 7.2L26.5 8.2L25.5 10.9L24.5 8.2L21.8 7.2L24.5 6.2L25.5 3.5Z"
                          fill="#17B890"
                        />
                      </svg>
                      <span className="font-display font-bold text-base text-[#0B2840] tracking-tight">
                        VibeDesk
                      </span>
                      <span className="text-[#0B2840]/40">•</span>
                      <span className="font-display font-medium text-[#2C4961]">vibedesk.si</span>
                    </div>

                    <div className="font-semibold text-[#2C4961]">{meta.locationLabel}</div>
                  </footer>
                </div>
              </div>

              {/* Optional Personalize Strip inside Modal for quick edits */}
              <div className="rounded-xl border border-[#DCD2BC] bg-[#FBF8F1] p-4">
                <div className="text-xs font-semibold text-[#2C4961] mb-2">
                  {bn
                    ? 'কার্ডের নাম, পদবি ও প্রতিষ্ঠান পরিবর্তন করুন (ঐচ্ছিক)'
                    : 'Customize Name, Designation & Institution (Optional)'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={employeeName}
                    onChange={(e) => onEmployeeNameChange(e.target.value)}
                    placeholder={bn ? 'আপনার নাম' : 'Your name'}
                    className="rounded-lg border border-[#DCD2BC] bg-white px-3 py-2 text-sm text-[#0B2840] placeholder:text-slate-400 focus:border-[#0B2840] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={designation}
                    onChange={(e) => onDesignationChange(e.target.value)}
                    placeholder={bn ? 'পদবি' : 'Designation'}
                    className="rounded-lg border border-[#DCD2BC] bg-white px-3 py-2 text-sm text-[#0B2840] placeholder:text-slate-400 focus:border-[#0B2840] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={workplace}
                    onChange={(e) => onWorkplaceChange(e.target.value)}
                    placeholder={bn ? 'প্রতিষ্ঠান / কর্মস্থল' : 'Institution / Office'}
                    className="rounded-lg border border-[#DCD2BC] bg-white px-3 py-2 text-sm text-[#0B2840] placeholder:text-slate-400 focus:border-[#0B2840] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ) : (
            /* Tab 2: Annual Increment & Retirement Schedule */
            <div className="space-y-4 rounded-2xl border border-[#DCD2BC] bg-[#FBF8F1] p-4 sm:p-6">
              {mode === 'mpo' ? (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-xl border border-[#E5DEC9] bg-white p-3.5">
                      <div className="text-xs font-medium text-[#2C4961]">
                        {bn ? 'অবসরের তারিখ' : 'Retirement Date'}
                      </div>
                      <div className="mt-1 text-base font-bold text-[#0B2840]">
                        {retDateTxt}
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#E5DEC9] bg-white p-3.5">
                      <div className="text-xs font-medium text-[#2C4961]">
                        {bn ? 'অবসর পর্যন্ত সময়' : 'Years Remaining'}
                      </div>
                      <div className="mt-1 text-base font-bold text-[#0B2840] tabular-nums">
                        {bn
                          ? `${toBanglaDigits(timeline.yearsUntilRetirement)} বছর`
                          : `${timeline.yearsUntilRetirement} yrs`}
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#E5DEC9] bg-white p-3.5">
                      <div className="text-xs font-medium text-[#2C4961]">
                        {bn ? 'শেষ মূল বেতন' : 'Final Basic Pay'}
                      </div>
                      <div className="mt-1 text-base font-bold text-[#127A4E] tabular-nums">
                        {fmtMoney(timeline.finalBasicAtRetirement, locale)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#E5DEC9] bg-white p-3.5">
                      <div className="text-xs font-medium text-[#2C4961]">
                        {bn ? 'চাকরিকালীন মোট প্রাপ্য' : 'Career Net Total'}
                      </div>
                      <div className="mt-1 text-base font-bold text-[#0B2840] tabular-nums">
                        {fmtMoney(timeline.cumulativeCareerEarningsToRetirement, locale)}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-[#2C4961] bg-[#E3F1F4]/70 border border-[#B9DCE3] rounded-xl px-3.5 py-2.5">
                    {bn
                      ? 'এমপিও শিক্ষক ও কর্মচারীগণ সরকারি মাসিক পেনশন পান না; অবসরে অবসর সুবিধা বোর্ড (৬%) ও কল্যাণ ট্রাস্ট (৪%) থেকে এককালীন অনুদান প্রাপ্য হন।'
                      : 'MPO teachers and staff do not receive monthly government pensions; upon retirement they receive lump-sum grants from the Retirement Benefit Board (6%) and Welfare Trust (4%).'}
                  </p>
                </>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl border border-[#E5DEC9] bg-white p-3.5">
                    <div className="text-xs font-medium text-[#2C4961]">
                      {bn ? 'অবসরের তারিখ' : 'Retirement Date'}
                    </div>
                    <div className="mt-1 text-base font-bold text-[#0B2840]">{retDateTxt}</div>
                  </div>
                  <div className="rounded-xl border border-[#E5DEC9] bg-white p-3.5">
                    <div className="text-xs font-medium text-[#2C4961]">
                      {bn ? 'শেষ মূল বেতন' : 'Final Basic Pay'}
                    </div>
                    <div className="mt-1 text-base font-bold text-[#0B2840] tabular-nums">
                      {fmtMoney(timeline.finalBasicAtRetirement, locale)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#B9DCE3] bg-[#E3F1F4]/80 p-3.5">
                    <div className="text-xs font-semibold text-[#127A4E]">
                      {bn ? 'আনুমানিক মাসিক পেনশন' : 'Est. Monthly Pension'}
                    </div>
                    <div className="mt-1 text-base font-bold text-[#127A4E] tabular-nums">
                      {fmtMoney(timeline.estimatedMonthlyNetPensionAtRetirement, locale)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E5DEC9] bg-white p-3.5">
                    <div className="text-xs font-medium text-[#2C4961]">
                      {bn ? 'এককালীন আনুতোষিক' : 'Est. Gratuity'}
                    </div>
                    <div className="mt-1 text-base font-bold text-[#0B2840] tabular-nums">
                      {fmtMoney(timeline.estimatedLumpSumGratuityAtRetirement, locale)}
                    </div>
                  </div>
                </div>
              )}

              <div className="overflow-x-auto rounded-xl border border-[#DFD8C8]">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#0B2840] text-white text-xs">
                    <tr>
                      <th className="px-3.5 py-2.5 font-semibold">{bn ? 'অর্থবছর' : 'Fiscal Yr'}</th>
                      <th className="px-3 py-2.5 font-semibold">{bn ? 'বয়স' : 'Age'}</th>
                      <th className="px-3 py-2.5 font-semibold">{bn ? 'ধাপ' : 'Step'}</th>
                      <th className="px-3 py-2.5 font-semibold text-right">
                        {bn ? 'মূল বেতন' : 'Basic Pay'}
                      </th>
                      <th className="px-3 py-2.5 font-semibold text-right">
                        {bn ? 'ভাতা' : 'Allowances'}
                      </th>
                      <th className="px-3 py-2.5 font-semibold text-right">
                        {mode === 'mpo'
                          ? bn
                            ? 'নিট মাসিক'
                            : 'Net Monthly'
                          : bn
                          ? 'মাসিক মোট'
                          : 'Gross Monthly'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFD8C8] bg-white">
                    {timeline.rows.map((r, idx) => {
                      const isLast = idx === timeline.rows.length - 1;
                      return (
                        <tr
                          key={r.julyStartYear}
                          className={
                            isLast
                              ? 'bg-[#E3F1F4]/70 font-semibold'
                              : idx % 2 === 1
                              ? 'bg-[#FBF8F1]'
                              : 'bg-white'
                          }
                        >
                          <td className="px-3.5 py-2.5 text-[#0B2840] tabular-nums">
                            {bn ? r.fiscalYearLabelBn : r.fiscalYearLabelEn}
                          </td>
                          <td className="px-3 py-2.5 text-[#2C4961] tabular-nums">
                            {fmtNum(r.employeeAgeYears, locale)}
                          </td>
                          <td className="px-3 py-2.5 text-[#2C4961] tabular-nums">
                            {fmtNum(r.stepNumber, locale)}/{fmtNum(r.maxStepsInGrade, locale)}
                          </td>
                          <td className="px-3 py-2.5 text-right text-[#0B2840] tabular-nums">
                            {fmtMoney(r.basicPay, locale)}
                          </td>
                          <td className="px-3 py-2.5 text-right text-[#2C4961] tabular-nums">
                            {fmtMoney(
                              r.houseRentAllowance + r.medicalAllowance + r.otherAllowances,
                              locale
                            )}
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-bold text-[#0B2840] tabular-nums">
                            {fmtMoney(
                              mode === 'mpo' ? r.netMonthlySalary : r.grossMonthlySalary,
                              locale
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Unified Action Row: Share on Facebook + Salary Card PNG + Statement PDF (no lock, no sticky freeze) */}
        <div
          data-testid="salary-modal-action-bar"
          className="border-t border-[#DCD2BC] bg-[#FBF8F1] px-3.5 py-4 sm:px-6 sm:py-5 space-y-3"
        >
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleShareOnFacebook}
              disabled={activeAction !== null}
              data-testid="facebook-share-btn"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 sm:gap-2 rounded-xl bg-[#1877F2] px-2.5 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold text-white transition hover:bg-[#166FE5] disabled:opacity-60 whitespace-nowrap"
            >
              <Share2 className="h-4 w-4 shrink-0" />
              {activeAction === 'share' ? (
                <span>{bn ? 'প্রস্তুত হচ্ছে...' : 'Preparing...'}</span>
              ) : (
                <>
                  <span className="sm:hidden">{bn ? 'শেয়ার' : 'Share'}</span>
                  <span className="hidden sm:inline">
                    {bn ? 'ফেসবুকে শেয়ার' : 'Share on Facebook'}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadCard}
              disabled={activeAction !== null}
              data-testid="download-salary-card-btn"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 sm:gap-2 rounded-xl bg-[#0B2840] px-2.5 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold text-white transition hover:bg-[#133B5C] disabled:opacity-60 whitespace-nowrap"
            >
              <Download className="h-4 w-4 shrink-0" />
              {activeAction === 'png' ? (
                <span>{bn ? 'তৈরি হচ্ছে...' : 'Generating...'}</span>
              ) : (
                <>
                  <span className="sm:hidden">{bn ? 'স্যালারি কার্ড' : 'Salary Card'}</span>
                  <span className="hidden sm:inline">
                    {bn ? 'স্যালারি কার্ড ডাউনলোড' : 'Download Salary Card'}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadStatement}
              disabled={activeAction !== null}
              data-testid="download-salary-statement-btn"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 sm:gap-2 rounded-xl border border-[#0B2840] bg-white px-2.5 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0B2840] transition hover:bg-[#E3F1F4]/60 disabled:opacity-60 whitespace-nowrap"
            >
              <FileText className="h-4 w-4 shrink-0" />
              {activeAction === 'pdf' ? (
                <span>{bn ? 'তৈরি হচ্ছে...' : 'Generating...'}</span>
              ) : (
                <>
                  <span className="sm:hidden">{bn ? 'স্টেটমেন্ট' : 'Statement'}</span>
                  <span className="hidden sm:inline">
                    {bn ? 'স্টেটমেন্ট ডাউনলোড' : 'Download Statement'}
                  </span>
                </>
              )}
            </button>
          </div>

          {statusMessage && (
            <div
              data-testid="salary-modal-status-bar"
              className={`rounded-xl border px-3.5 py-3 text-xs sm:text-sm ${
                statusKind === 'error'
                  ? 'border-red-200 bg-red-50 text-red-700'
                  : 'border-[#B9DCE3] bg-[#E3F1F4]/65 text-[#0B2840]'
              }`}
            >
              <div className="flex items-start gap-2 font-medium">
                {statusKind !== 'error' && (
                  <Check className="h-4 w-4 mt-0.5 shrink-0 text-[#127A4E]" />
                )}
                <span>{statusMessage}</span>
              </div>

              {statusKind === 'share-desktop' && (
                <div className="mt-2.5 space-y-2 border-t border-[#B9DCE3]/80 pt-2.5">
                  <p className="rounded-lg border border-[#DCD2BC] bg-white px-3 py-2 text-xs text-[#2C4961] leading-relaxed select-all">
                    {shareCaption}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyCaption}
                      data-testid="copy-share-caption-btn"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B2840]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B2840] transition hover:bg-[#F6F1E5]"
                    >
                      {captionCopied ? (
                        <Check className="h-3.5 w-3.5 text-[#127A4E]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {captionCopied
                          ? bn
                            ? 'ক্যাপশন কপি হয়েছে'
                            : 'Caption Copied'
                          : bn
                          ? 'ক্যাপশন কপি করুন'
                          : 'Copy Caption'}
                      </span>
                    </button>

                    <a
                      href={fbShareHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="open-facebook-fallback-link"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#1877F2] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#166FE5]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>{bn ? 'ফেসবুক খুলুন' : 'Open Facebook'}</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
