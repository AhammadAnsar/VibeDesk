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

  const formatGradeCompact = () => {
    if (fixation.gradeNumber >= 1) {
      return fmtNum(fixation.gradeNumber, locale);
    }
    if (fixation.gradeId === 'cabinet_sec') {
      return bn ? 'বি-১' : 'S-1';
    }
    return bn ? 'বি-২' : 'S-2';
  };

  const allowanceRows =
    mode === 'mpo'
      ? [
          {
            label: bn ? 'বাড়ি ভাড়া ভাতা' : 'House Rent',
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
            value: `\u2212${fmtMoney(mpoResult!.totalMandatoryDeduction10Percent, locale)}`,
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
              ? `বাড়ি ভাড়া (${toBanglaDigits(govtResult!.houseRentRate2026Percent)}%)`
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

  const cardTitle =
    mode === 'mpo'
      ? bn
        ? 'এমপিও স্যালারি কার্ড'
        : 'MPO Salary Card'
      : bn
      ? 'সরকারি স্যালারি কার্ড'
      : 'Government Salary Card';

  const cardSubtitle =
    mode === 'mpo'
      ? bn
        ? 'এমপিও শিক্ষক ও কর্মচারী · জাতীয় বেতনস্কেল ২০২৬'
        : 'MPO Teacher & Staff · National Pay Scale 2026'
      : bn
      ? 'সরকারি কর্মচারী · জাতীয় বেতনস্কেল ২০২৬'
      : 'Government Employee · National Pay Scale 2026';

  const heroPayLabel =
    mode === 'mpo'
      ? bn
        ? 'মাসিক নিট ব্যাংক প্রাপ্য'
        : 'Monthly Net Bank Pay'
      : bn
      ? 'মাসিক মোট বেতন ও ভাতা'
      : 'Monthly Gross Salary';

  const heroPaySubcaption =
    mode === 'mpo'
      ? bn
        ? '১০% কর্তন বাদে · সম্ভাব্য হিসাব'
        : 'After 10% Deduction · Estimated'
      : bn
      ? '২০২৬ পূর্ণাঙ্গ স্কেল · সম্ভাব্য হিসাব'
      : 'Full 2026 Scale · Estimated';

  const phasedSteps = [
    {
      label: bn
        ? `জুলাই ২০২৬ · ${toBanglaDigits(fixation.phase1RatioPercent)}%`
        : `Jul 2026 · ${fixation.phase1RatioPercent}%`,
      amount: fmtMoney(fixation.phase1PayableBasicJulDec2026, locale),
      bg: '#E4F0EC',
    },
    {
      label: bn
        ? `জানুয়ারি ২০২৭ · ${toBanglaDigits(fixation.phase2RatioPercent)}%`
        : `Jan 2027 · ${fixation.phase2RatioPercent}%`,
      amount: fmtMoney(fixation.phase2PayableBasicJanJun2027, locale),
      bg: '#D5E9E1',
    },
    {
      label: bn ? 'জুলাই ২০২৭ · ১০০%' : 'Jul 2027 · 100%',
      amount: fmtMoney(fixation.phase3PayableBasicJul2027Onwards, locale),
      bg: '#C1E2D3',
    },
  ];

  return (
    <div
      data-testid="salary-modal-backdrop"
      className="fixed inset-0 z-50 overflow-y-auto bg-[#093230]/60 px-2.5 py-4 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="salary-card-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-testid="salary-modal-dialog"
        className="relative mx-auto my-1 sm:my-4 w-full max-w-[900px] rounded-2xl border border-[#CFE0DC] bg-[#EDF4F2] shadow-2xl overflow-hidden"
      >
        {/* Top Modal Header (scrolls smoothly with the rest of the dialog) */}
        <div className="flex items-center justify-between bg-[#0B524E] px-4 py-3 sm:px-6 text-white">
          <div className="min-w-0">
            <h2
              id="salary-card-modal-title"
              className="text-base sm:text-lg font-bold tracking-tight truncate"
            >
              {mode === 'mpo'
                ? bn
                  ? 'এমপিও স্যালারি কার্ড ও স্টেটমেন্ট'
                  : 'MPO Salary Card & Statement'
                : bn
                ? 'সরকারি স্যালারি কার্ড ও স্টেটমেন্ট'
                : 'Official Salary Card & Statement'}
            </h2>
            <p className="text-xs text-[#C6E4DF] truncate">
              {shortGrade} ·{' '}
              {bn
                ? `ধাপ ${toBanglaDigits(fixation.determinedStep2026On1July2026)}`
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs sm:text-sm font-semibold text-white transition hover:bg-white/20 cursor-pointer whitespace-nowrap"
            >
              <ImagePlus className="h-3.5 w-3.5 text-[#BFE1D3]" />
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
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-2.5 text-xs font-medium text-white transition hover:bg-white/20 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{bn ? 'রিসেট' : 'Reset'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label={bn ? 'বন্ধ করুন' : 'Close'}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/25 text-white/85 transition hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="flex border-b border-[#D5E3DF] bg-white px-5">
          <button
            type="button"
            onClick={() => setActiveTab('card')}
            className={`mr-6 border-b-2 py-2.5 text-sm font-semibold transition ${
              activeTab === 'card'
                ? 'border-[#0B524E] text-[#0B524E]'
                : 'border-transparent text-[#4A6163] hover:text-[#142B2D]'
            }`}
          >
            {bn ? 'স্যালারি কার্ড' : 'Salary Card'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('timeline')}
            className={`border-b-2 py-2.5 text-sm font-semibold transition ${
              activeTab === 'timeline'
                ? 'border-[#0B524E] text-[#0B524E]'
                : 'border-transparent text-[#4A6163] hover:text-[#142B2D]'
            }`}
          >
            {bn ? 'অবসর পর্যন্ত বেতন সূচি' : 'Retirement Schedule'}
          </button>
        </div>

        {/* Modal Content Body (unified scroll — no trapped inner scroll frame) */}
        <div className="px-3 py-4 sm:px-6 sm:py-6">
          {activeTab === 'card' ? (
            <div className="space-y-4">
              {/* REDESIGNED MODERN SALARY CARD */}
              <div
                id="salaryCard"
                data-testid="security-paper-salary-card"
                className="salary-paper-card relative mx-auto w-full max-w-[840px] rounded-[20px] border border-[#DAE6E3] bg-white px-5 py-6 sm:px-9 sm:py-8 text-[#142B2D]"
              >
                {/* 1. HEADER: Left Emblem + Title/Subtitle | Right Grade / Step */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                    <div
                      data-testid={
                        customLogoDataUrl
                          ? 'custom-logo-preview-wrapper'
                          : 'authority-logo-wrapper'
                      }
                      className="w-12 h-12 sm:w-[58px] sm:h-[58px] flex items-center justify-center shrink-0"
                    >
                      <img
                        data-testid={
                          customLogoDataUrl ? 'custom-logo-preview-img' : 'authority-logo-img'
                        }
                        src={authorityLogoSrc}
                        alt={authorityLogoAlt}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-[22px] sm:text-[31px] font-extrabold text-[#142B2D] leading-[1.16] tracking-tight">
                        {cardTitle}
                      </h3>
                      <p className="mt-1 text-xs sm:text-[15px] font-medium text-[#4A6163] leading-snug">
                        {cardSubtitle}
                      </p>
                    </div>
                  </div>

                  {/* Right Grade | Step Split Columns */}
                  <div className="flex items-center shrink-0 pt-0.5">
                    <div className="text-center px-3 sm:px-5">
                      <div className="text-[11px] sm:text-[13px] font-medium text-[#5A7072] leading-none">
                        {bn ? 'গ্রেড' : 'Grade'}
                      </div>
                      <div className="mt-1.5 text-xl sm:text-[26px] font-extrabold text-[#142B2D] leading-none tabular-nums">
                        {formatGradeCompact()}
                      </div>
                    </div>

                    <div className="h-9 sm:h-11 w-px bg-[#D5E1DF]" aria-hidden="true" />

                    <div className="text-center pl-3 sm:pl-5 pr-0.5 sm:pr-2">
                      <div className="text-[11px] sm:text-[13px] font-medium text-[#5A7072] leading-none">
                        {bn ? 'ধাপ' : 'Step'}
                      </div>
                      <div className="mt-1.5 text-xl sm:text-[26px] font-extrabold text-[#142B2D] leading-none tabular-nums">
                        {fmtNum(fixation.determinedStep2026On1July2026, locale)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. SPLIT ANGLED HERO BANNER */}
                <div className="relative mt-5 sm:mt-6 rounded-[14px] overflow-hidden bg-[#E9F3F0]">
                  {/* Crisp Vector Diagonal Split & Mint Accent Stripe (sm and above) */}
                  <svg
                    className="hidden sm:block absolute inset-0 w-full h-full pointer-events-none select-none"
                    viewBox="0 0 1000 185"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="vdSalaryHeroTeal" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#0C5652" />
                        <stop offset="100%" stopColor="#094A46" />
                      </linearGradient>
                    </defs>
                    <rect x="0" y="0" width="1000" height="185" fill="#E9F3F0" />
                    <polygon points="558,0 575,0 518,185 501,185" fill="#BFE1D3" />
                    <polygon points="574,0 1000,0 1000,185 517,185" fill="url(#vdSalaryHeroTeal)" />
                  </svg>

                  <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 items-stretch sm:min-h-[164px]">
                    {/* Left Identity Pane */}
                    <div className="sm:col-span-6 px-5 py-5 sm:pl-7 sm:pr-6 sm:py-6 flex flex-col justify-center bg-[#E9F3F0] sm:bg-transparent">
                      {hasIdentityDetails ? (
                        <div className="space-y-1">
                          {displayName && (
                            <div className="text-2xl sm:text-[29px] font-extrabold text-[#142B2D] leading-[1.2] break-words">
                              {displayName}
                            </div>
                          )}
                          {displayRole && (
                            <div className="text-[15px] sm:text-[18px] font-semibold text-[#1D393B] leading-snug pt-0.5 break-words">
                              {displayRole}
                            </div>
                          )}
                          {displayWorkplace && (
                            <div className="text-sm sm:text-[16px] font-medium text-[#4F6869] leading-snug break-words">
                              {displayWorkplace}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <div className="text-xl sm:text-[25px] font-extrabold text-[#142B2D] leading-snug">
                            {shortGrade}
                          </div>
                          <div className="text-sm sm:text-[16px] font-semibold text-[#1D393B]">
                            {mode === 'mpo'
                              ? bn
                                ? 'এমপিও শিক্ষক ও কর্মচারী'
                                : 'MPO Teacher & Staff'
                              : bn
                              ? 'সরকারি কর্মকর্তা ও কর্মচারী'
                              : 'Government Officer & Staff'}
                          </div>
                          <div className="text-xs sm:text-[14.5px] font-medium text-[#4F6869]">
                            {meta.locationLabel}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Right Deep-Teal Primary Pay Pane */}
                    <div className="sm:col-span-6 px-5 py-5 sm:pl-16 sm:pr-7 sm:py-6 flex flex-col justify-center bg-[#0B524E] sm:bg-transparent border-t-4 border-[#BFE1D3] sm:border-t-0">
                      <div className="text-xs sm:text-[15px] font-medium text-[#D2EAE5] leading-snug">
                        {heroPayLabel}
                      </div>
                      <div className="mt-1.5 text-[38px] sm:text-[50px] font-extrabold text-white leading-[1.06] tracking-tight tabular-nums">
                        {fmtMoney(primaryAmount, locale)}
                      </div>
                      <div className="mt-2 text-xs sm:text-[14px] font-medium text-[#B8DDD6] leading-snug">
                        {heroPaySubcaption}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. TWIN STRUCTURED BORDERED TABLES: মূল বেতন | ভাতা ও কর্তন */}
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-stretch">
                  {/* Left Table: মূল বেতন */}
                  <div className="rounded-[12px] border border-[#C6D8D4] overflow-hidden bg-white flex flex-col">
                    <div className="grid grid-cols-[1.68fr_1fr] bg-[#E4EFEC] border-b border-[#C6D8D4]">
                      <div className="px-4 py-2.5 text-[15px] sm:text-[16.5px] font-bold text-[#142B2D]">
                        {bn ? 'মূল বেতন' : 'Basic Pay'}
                      </div>
                      <div className="px-4 py-2.5 text-right text-[13px] sm:text-[14px] font-medium text-[#4A6163] border-l border-[#C6D8D4] flex items-center justify-end">
                        {bn ? 'পরিমাণ' : 'Amount'}
                      </div>
                    </div>

                    <div className="flex-1 flex flex-col">
                      <div className="flex-1 grid grid-cols-[1.68fr_1fr] border-b border-[#D8E4E1] bg-white">
                        <div className="px-4 py-3 text-[15px] sm:text-[16px] font-medium text-[#1D3436] flex items-center">
                          {bn
                            ? `২০১৫ (ধাপ ${toBanglaDigits(fixation.step2015OneBased)})`
                            : `2015 (Step ${fixation.step2015OneBased})`}
                        </div>
                        <div className="px-4 py-3 text-right text-[15px] sm:text-[16.5px] font-medium text-[#142B2D] tabular-nums border-l border-[#D8E4E1] flex items-center justify-end">
                          {fmtMoney(fixation.basic2015On30June2026, locale)}
                        </div>
                      </div>

                      <div className="flex-1 grid grid-cols-[1.68fr_1fr] border-b border-[#D8E4E1] bg-white">
                        <div className="px-4 py-3 text-[15px] sm:text-[16px] font-medium text-[#1D3436] flex items-center">
                          {bn
                            ? `২০২৬ (ধাপ ${toBanglaDigits(fixation.determinedStep2026On1July2026)})`
                            : `2026 (Step ${fixation.determinedStep2026On1July2026})`}
                        </div>
                        <div className="px-4 py-3 text-right text-[15px] sm:text-[16.5px] font-medium text-[#142B2D] tabular-nums border-l border-[#D8E4E1] flex items-center justify-end">
                          {fmtMoney(fixation.determinedBasic2026On1July2026, locale)}
                        </div>
                      </div>

                      <div className="flex-1 grid grid-cols-[1.68fr_1fr] bg-[#E9F3EF]">
                        <div className="px-4 py-3 text-[15px] sm:text-[16px] font-semibold text-[#0B5E4F] flex items-center">
                          {bn ? 'বেতন বৃদ্ধি' : 'Pay Increase'}
                        </div>
                        <div className="px-4 py-3 text-right text-[15.5px] sm:text-[17px] font-extrabold text-[#0B5E4F] tabular-nums border-l border-[#CFE0DA] flex items-center justify-end">
                          +{fmtMoney(fixation.totalFullScaleBasicIncrease, locale)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Table: ভাতা ও কর্তন */}
                  <div className="rounded-[12px] border border-[#C6D8D4] overflow-hidden bg-white flex flex-col">
                    <div className="grid grid-cols-[1.68fr_1fr] bg-[#E4EFEC] border-b border-[#C6D8D4]">
                      <div className="px-4 py-2.5 text-[15px] sm:text-[16.5px] font-bold text-[#142B2D]">
                        {bn ? 'ভাতা ও কর্তন' : 'Allowances & Deductions'}
                      </div>
                      <div className="px-4 py-2.5 text-right text-[13px] sm:text-[14px] font-medium text-[#4A6163] border-l border-[#C6D8D4] flex items-center justify-end">
                        {bn ? 'পরিমাণ' : 'Amount'}
                      </div>
                    </div>

                    <div className="flex-1 flex flex-col">
                      {allowanceRows.map((row, idx) => (
                        <div
                          key={row.label}
                          className={`flex-1 grid grid-cols-[1.68fr_1fr] bg-white ${
                            idx < allowanceRows.length - 1 ? 'border-b border-[#D8E4E1]' : ''
                          }`}
                        >
                          <div className="px-4 py-2.5 text-[14.5px] sm:text-[15.5px] font-medium text-[#1D3436] flex items-center">
                            {row.label}
                          </div>
                          <div
                            className={`px-4 py-2.5 text-right text-[15px] sm:text-[16px] font-medium tabular-nums border-l border-[#D8E4E1] flex items-center justify-end ${
                              row.isNeg ? 'text-[#C53929]' : 'text-[#142B2D]'
                            }`}
                          >
                            {row.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 4. PHASED BASIC PAY CHEVRON STRIP (ধাপভিত্তিক বেতন) */}
                <div className="mt-6">
                  <h4 className="text-[17px] sm:text-[19px] font-bold text-[#142B2D] mb-2.5">
                    {bn ? 'ধাপভিত্তিক বেতন' : 'Phased Basic Pay'}
                  </h4>

                  {/* Desktop & Tablet Interlocking 3-Segment Chevron Bar */}
                  <div className="hidden sm:block relative h-[86px]">
                    <svg
                      className="absolute inset-0 w-full h-full pointer-events-none select-none"
                      viewBox="0 0 900 86"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      {/* Segment 1: Rounded left, chevron right */}
                      <path
                        d="M 10 0 L 280 0 L 304 43 L 280 86 L 10 86 Q 0 86 0 76 L 0 10 Q 0 0 10 0 Z"
                        fill="#E4F0EC"
                      />
                      {/* Segment 2: Notched left, chevron right */}
                      <path
                        d="M 290 0 L 580 0 L 604 43 L 580 86 L 290 86 L 314 43 Z"
                        fill="#D5E9E1"
                      />
                      {/* Segment 3: Notched left, rounded right */}
                      <path
                        d="M 590 0 L 890 0 Q 900 0 900 10 L 900 76 Q 900 86 890 86 L 590 86 L 614 43 Z"
                        fill="#C1E2D3"
                      />
                    </svg>

                    <div className="relative z-10 grid grid-cols-3 h-full">
                      {phasedSteps.map((step, idx) => (
                        <div
                          key={step.label}
                          className={`flex flex-col justify-center ${
                            idx === 0 ? 'pl-5 pr-7' : idx === 1 ? 'pl-9 pr-7' : 'pl-9 pr-5'
                          }`}
                        >
                          <div className="text-[13px] font-medium text-[#2A4244] leading-snug truncate">
                            {step.label}
                          </div>
                          <div className="mt-1 text-[22px] sm:text-[24px] font-extrabold text-[#0B524E] leading-none tabular-nums">
                            {step.amount}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Mobile Compact Progressive Strips */}
                  <div className="grid grid-cols-1 gap-2 sm:hidden">
                    {phasedSteps.map((step) => (
                      <div
                        key={step.label}
                        style={{ backgroundColor: step.bg }}
                        className="rounded-xl px-4 py-3 flex items-center justify-between gap-3"
                      >
                        <span className="text-xs font-medium text-[#2A4244]">{step.label}</span>
                        <span className="text-lg font-extrabold text-[#0B524E] tabular-nums">
                          {step.amount}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 5. RETIREMENT, FINAL BASIC & QUIET DISCLAIMER */}
                <div className="mt-5">
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[13.5px] sm:text-[15px] font-medium text-[#2A4244]">
                    <div>
                      <span>{bn ? 'অবসর' : 'Retirement'}</span>
                      <span className="mx-1.5 text-[#7A9193]" aria-hidden="true">
                        ·
                      </span>
                      <span>{retDateTxt}</span>
                    </div>

                    <div className="tabular-nums">
                      <span>{bn ? 'শেষ মূল বেতন' : 'Final Basic'}</span>
                      <span className="mx-1.5 text-[#7A9193]" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[#2A4244]">
                        {fmtMoney(timeline.finalBasicAtRetirement, locale)}
                      </span>
                      {mode === 'govt' && (
                        <>
                          <span className="mx-2 text-[#9EB2B0]" aria-hidden="true">
                            ·
                          </span>
                          <span>{bn ? 'পেনশন' : 'Pension'}</span>
                          <span className="mx-1.5 text-[#7A9193]" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-[#0B524E]">
                            {fmtMoney(timeline.estimatedMonthlyNetPensionAtRetirement, locale)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <p
                    data-testid="salary-card-disclaimer"
                    className="mt-2.5 text-xs sm:text-[13px] text-[#5C7274] leading-relaxed"
                  >
                    {bn
                      ? 'গেজেট অনুযায়ী সম্ভাব্য হিসাব। এটি কোনো আনুষ্ঠানিক ঘোষণা নয়।'
                      : 'Estimated calculation based on the Gazette. This is not an official announcement.'}
                  </p>
                </div>

                {/* 6. FOOTER HAIRLINE & BRANDING */}
                <footer className="mt-4 pt-3.5 border-t border-[#D7E3E0] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[14px]">
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-5 h-5 shrink-0"
                      viewBox="0 0 32 32"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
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
                    <span className="font-display font-bold text-[15px] text-[#142B2D] tracking-tight">
                      VibeDesk
                    </span>
                    <span className="font-display font-normal text-[#4F6869]">vibedesk.si</span>
                  </div>

                  <div className="font-medium text-[#4F6869]">{meta.locationLabel}</div>
                </footer>
              </div>

              {/* Optional Personalize Strip inside Modal for quick edits */}
              <div className="mx-auto w-full max-w-[840px] rounded-xl border border-[#D2E2DE] bg-white p-4">
                <div className="text-xs font-semibold text-[#3C5658] mb-2">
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
                    className="rounded-lg border border-[#C7D8D4] bg-[#F9FCFB] px-3 py-2 text-sm text-[#142B2D] placeholder:text-[#7B9290] focus:border-[#0B524E] focus:bg-white focus:outline-none"
                  />
                  <input
                    type="text"
                    value={designation}
                    onChange={(e) => onDesignationChange(e.target.value)}
                    placeholder={bn ? 'পদবি' : 'Designation'}
                    className="rounded-lg border border-[#C7D8D4] bg-[#F9FCFB] px-3 py-2 text-sm text-[#142B2D] placeholder:text-[#7B9290] focus:border-[#0B524E] focus:bg-white focus:outline-none"
                  />
                  <input
                    type="text"
                    value={workplace}
                    onChange={(e) => onWorkplaceChange(e.target.value)}
                    placeholder={bn ? 'প্রতিষ্ঠান / কর্মস্থল' : 'Institution / Office'}
                    className="rounded-lg border border-[#C7D8D4] bg-[#F9FCFB] px-3 py-2 text-sm text-[#142B2D] placeholder:text-[#7B9290] focus:border-[#0B524E] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ) : (
            /* Tab 2: Annual Increment & Retirement Schedule */
            <div className="space-y-4 rounded-2xl border border-[#D2E2DE] bg-white p-4 sm:p-6">
              {mode === 'mpo' ? (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-xl border border-[#DCE8E5] bg-[#F7FBFA] p-3.5">
                      <div className="text-xs font-medium text-[#4A6163]">
                        {bn ? 'অবসরের তারিখ' : 'Retirement Date'}
                      </div>
                      <div className="mt-1 text-base font-bold text-[#142B2D]">
                        {retDateTxt}
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#DCE8E5] bg-[#F7FBFA] p-3.5">
                      <div className="text-xs font-medium text-[#4A6163]">
                        {bn ? 'অবসর পর্যন্ত সময়' : 'Years Remaining'}
                      </div>
                      <div className="mt-1 text-base font-bold text-[#142B2D] tabular-nums">
                        {bn
                          ? `${toBanglaDigits(timeline.yearsUntilRetirement)} বছর`
                          : `${timeline.yearsUntilRetirement} yrs`}
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#C6DFD7] bg-[#E9F3EF] p-3.5">
                      <div className="text-xs font-medium text-[#0B524E]">
                        {bn ? 'শেষ মূল বেতন' : 'Final Basic Pay'}
                      </div>
                      <div className="mt-1 text-base font-bold text-[#0B524E] tabular-nums">
                        {fmtMoney(timeline.finalBasicAtRetirement, locale)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#DCE8E5] bg-[#F7FBFA] p-3.5">
                      <div className="text-xs font-medium text-[#4A6163]">
                        {bn ? 'চাকরিকালীন মোট প্রাপ্য' : 'Career Net Total'}
                      </div>
                      <div className="mt-1 text-base font-bold text-[#142B2D] tabular-nums">
                        {fmtMoney(timeline.cumulativeCareerEarningsToRetirement, locale)}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-[#2A4244] bg-[#E9F3F0] border border-[#CFE2DC] rounded-xl px-3.5 py-2.5">
                    {bn
                      ? 'এমপিও শিক্ষক ও কর্মচারীগণ সরকারি মাসিক পেনশন পান না; অবসরে অবসর সুবিধা বোর্ড (৬%) ও কল্যাণ ট্রাস্ট (৪%) থেকে এককালীন অনুদান প্রাপ্য হন।'
                      : 'MPO teachers and staff do not receive monthly government pensions; upon retirement they receive lump-sum grants from the Retirement Benefit Board (6%) and Welfare Trust (4%).'}
                  </p>
                </>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl border border-[#DCE8E5] bg-[#F7FBFA] p-3.5">
                    <div className="text-xs font-medium text-[#4A6163]">
                      {bn ? 'অবসরের তারিখ' : 'Retirement Date'}
                    </div>
                    <div className="mt-1 text-base font-bold text-[#142B2D]">{retDateTxt}</div>
                  </div>
                  <div className="rounded-xl border border-[#DCE8E5] bg-[#F7FBFA] p-3.5">
                    <div className="text-xs font-medium text-[#4A6163]">
                      {bn ? 'শেষ মূল বেতন' : 'Final Basic Pay'}
                    </div>
                    <div className="mt-1 text-base font-bold text-[#142B2D] tabular-nums">
                      {fmtMoney(timeline.finalBasicAtRetirement, locale)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#C6DFD7] bg-[#E9F3EF] p-3.5">
                    <div className="text-xs font-semibold text-[#0B524E]">
                      {bn ? 'আনুমানিক মাসিক পেনশন' : 'Est. Monthly Pension'}
                    </div>
                    <div className="mt-1 text-base font-bold text-[#0B524E] tabular-nums">
                      {fmtMoney(timeline.estimatedMonthlyNetPensionAtRetirement, locale)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#DCE8E5] bg-[#F7FBFA] p-3.5">
                    <div className="text-xs font-medium text-[#4A6163]">
                      {bn ? 'এককালীন আনুতোষিক' : 'Est. Gratuity'}
                    </div>
                    <div className="mt-1 text-base font-bold text-[#142B2D] tabular-nums">
                      {fmtMoney(timeline.estimatedLumpSumGratuityAtRetirement, locale)}
                    </div>
                  </div>
                </div>
              )}

              <div className="overflow-x-auto rounded-xl border border-[#C6D8D4]">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#0B524E] text-white text-xs">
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
                      <th className="px-3.5 py-2.5 font-semibold text-right">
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
                  <tbody className="divide-y divide-[#DCE7E4] bg-white">
                    {timeline.rows.map((r, idx) => {
                      const isLast = idx === timeline.rows.length - 1;
                      return (
                        <tr
                          key={r.julyStartYear}
                          className={
                            isLast
                              ? 'bg-[#E9F3EF] font-semibold'
                              : idx % 2 === 1
                              ? 'bg-[#F8FBFA]'
                              : 'bg-white'
                          }
                        >
                          <td className="px-3.5 py-2.5 text-[#142B2D] tabular-nums">
                            {bn ? r.fiscalYearLabelBn : r.fiscalYearLabelEn}
                          </td>
                          <td className="px-3 py-2.5 text-[#4A6163] tabular-nums">
                            {fmtNum(r.employeeAgeYears, locale)}
                          </td>
                          <td className="px-3 py-2.5 text-[#4A6163] tabular-nums">
                            {fmtNum(r.stepNumber, locale)}/{fmtNum(r.maxStepsInGrade, locale)}
                          </td>
                          <td className="px-3 py-2.5 text-right text-[#142B2D] tabular-nums">
                            {fmtMoney(r.basicPay, locale)}
                          </td>
                          <td className="px-3 py-2.5 text-right text-[#4A6163] tabular-nums">
                            {fmtMoney(
                              r.houseRentAllowance + r.medicalAllowance + r.otherAllowances,
                              locale
                            )}
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-bold text-[#0B524E] tabular-nums">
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
          className="border-t border-[#D2E2DE] bg-white px-3.5 py-4 sm:px-6 sm:py-5 space-y-3"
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
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 sm:gap-2 rounded-xl bg-[#0B524E] px-2.5 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold text-white transition hover:bg-[#08413E] disabled:opacity-60 whitespace-nowrap"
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
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 sm:gap-2 rounded-xl border border-[#0B524E] bg-white px-2.5 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0B524E] transition hover:bg-[#E9F3EF] disabled:opacity-60 whitespace-nowrap"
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
                  : 'border-[#C6DFD7] bg-[#E9F3EF] text-[#142B2D]'
              }`}
            >
              <div className="flex items-start gap-2 font-medium">
                {statusKind !== 'error' && (
                  <Check className="h-4 w-4 mt-0.5 shrink-0 text-[#0B524E]" />
                )}
                <span>{statusMessage}</span>
              </div>

              {statusKind === 'share-desktop' && (
                <div className="mt-2.5 space-y-2 border-t border-[#C6DFD7] pt-2.5">
                  <p className="rounded-lg border border-[#D2E2DE] bg-white px-3 py-2 text-xs text-[#2A4244] leading-relaxed select-all">
                    {shareCaption}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyCaption}
                      data-testid="copy-share-caption-btn"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B524E]/25 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B524E] transition hover:bg-[#E9F3EF]"
                    >
                      {captionCopied ? (
                        <Check className="h-3.5 w-3.5 text-[#0B524E]" />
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
