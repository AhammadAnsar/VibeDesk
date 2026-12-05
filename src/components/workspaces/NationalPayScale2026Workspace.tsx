import React, { useEffect, useMemo, useState } from 'react';
import { ChevronRight, SlidersHorizontal, ArrowRight, AlertCircle } from 'lucide-react';
import { toBanglaDigits } from '../../utils/banglaAndPolicyLogic';
import {
  MPO_DESIGNATION_PRESETS,
  NATIONAL_PAY_SCALE_2026_TABLE,
  calculateGovtSalary2026,
  calculateMpoSalary2026,
  deriveAgeAndRetirementFromDob,
  formatCompactGradeOption,
  formatCompactLocationOption,
  formatCompactStepOption,
  generateRetirementSalaryTimeline,
  getGradeScaleRow,
  type MpoAllowancePolicyMode,
  type PayCalcLocale,
  type PayScale2026LocationTier,
  type SpecialPostingZone,
} from '../../utils/nationalPayScale2026Logic';
import { SalaryCardModal } from './payscale2026/SalaryCardModal';
import { GazetteReferenceAccordion } from './payscale2026/GazetteReferenceAccordion';
import { PayScaleEditorialGuide } from './payscale2026/PayScaleEditorialGuide';
import { SalaryArrearsPanel } from './calculators/SalaryArrearsPanel';
import { useSiteLocale } from '../../context/LocaleContext';

interface NationalPayScale2026WorkspaceProps {
  initialMode: 'govt' | 'mpo';
  onNavigate?: (path: string) => void;
}

function fmtMoney(amount: number, locale: PayCalcLocale): string {
  const formatted = Math.round(amount).toLocaleString('en-IN');
  return locale === 'bn' ? `৳${toBanglaDigits(formatted)}` : `৳${formatted}`;
}

export function NationalPayScale2026Workspace({
  initialMode,
  onNavigate,
}: NationalPayScale2026WorkspaceProps) {
  const [mode, setMode] = useState<'govt' | 'mpo'>(initialMode);
  const [showArrears, setShowArrears] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('mode') === 'arrears';
  });
  const { locale } = useSiteLocale();

  // Shared Core Inputs
  const [gradeId, setGradeId] = useState<string>(initialMode === 'mpo' ? '9' : '11');
  const [step2015OneBased, setStep2015OneBased] = useState<number>(initialMode === 'mpo' ? 1 : 3);
  const [hasSixMonthsServiceOnJul2026, setHasSixMonthsServiceOnJul2026] = useState<boolean>(true);
  const [location, setLocation] = useState<PayScale2026LocationTier>('dhaka_city_corp');
  const [dobIso, setDobIso] = useState<string>('1992-05-15');
  const [retirementAgeYears, setRetirementAgeYears] = useState<number>(
    initialMode === 'mpo' ? 60 : 59
  );
  const [childrenCount, setChildrenCount] = useState<0 | 1 | 2>(1);

  // Optional Personal Card Details & Custom Logo
  const [employeeName, setEmployeeName] = useState<string>('');
  const [designation, setDesignation] = useState<string>('');
  const [workplace, setWorkplace] = useState<string>('');
  const [customLogoDataUrl, setCustomLogoDataUrl] = useState<string>('');

  // Govt Optional Extra Allowances & Deductions (collapsed by default)
  const [showExtraGovtOptions, setShowExtraGovtOptions] = useState<boolean>(false);
  const [gpfSubscriptionPercent, setGpfSubscriptionPercent] = useState<number>(10);
  const [livesInGovtQuarter, setLivesInGovtQuarter] = useState<boolean>(false);
  const [hasChargeAllowance, setHasChargeAllowance] = useState<boolean>(false);
  const [hasWashingAllowance, setHasWashingAllowance] = useState<boolean>(false);
  const [hasTrainingDeputation, setHasTrainingDeputation] = useState<boolean>(false);
  const [specialPostingZone, setSpecialPostingZone] = useState<SpecialPostingZone>('none');
  const [specialNeedsChildrenCount, setSpecialNeedsChildrenCount] = useState<0 | 1 | 2>(0);

  // MPO Specific Inputs (Default: Latest Verified 2025-2026 Circular — 15% HR min 2000, 500 Med, 50% Festival)
  const [mpoPresetId, setMpoPresetId] = useState<string>('mpo_lecturer');
  const [mpoAllowanceMode, setMpoAllowanceMode] =
    useState<MpoAllowancePolicyMode>('mpo_fixed_current');
  const [mpoFestivalRatio, setMpoFestivalRatio] = useState<50 | 100>(50);

  // Salary Card & Statement Modal State
  const [isCardModalOpen, setIsCardModalOpen] = useState<boolean>(false);

  useEffect(() => {
    setMode(initialMode);
    if (initialMode === 'mpo') {
      const preset =
        MPO_DESIGNATION_PRESETS.find((p) => p.id === 'mpo_lecturer') || MPO_DESIGNATION_PRESETS[0];
      setMpoPresetId(preset.id);
      setGradeId(preset.gradeId);
      setStep2015OneBased(1);
      setRetirementAgeYears(60);
      setMpoAllowanceMode('mpo_fixed_current');
      setMpoFestivalRatio(50);
    } else {
      setGradeId('11');
      setStep2015OneBased(3);
      setRetirementAgeYears(59);
    }
  }, [initialMode]);

  const dobInfo = useMemo(
    () => deriveAgeAndRetirementFromDob(dobIso, retirementAgeYears),
    [dobIso, retirementAgeYears]
  );

  const gradeRow = useMemo(() => getGradeScaleRow(gradeId), [gradeId]);
  const safeStep2015 = Math.min(Math.max(1, step2015OneBased), gradeRow.steps2015.length);

  const govtResult = useMemo(() => {
    if (mode !== 'govt') return undefined;
    return calculateGovtSalary2026({
      gradeId,
      step2015OneBased: safeStep2015,
      hasSixMonthsServiceOnJul2026,
      location,
      currentAgeYears: dobInfo.ageYears,
      isOverFiftyForMedical: dobInfo.isOverFiftyForMedical,
      retirementAgeYears,
      childrenCount,
      specialNeedsChildrenCount,
      hasChargeAllowance,
      hasWashingAllowance,
      hasTrainingDeputation,
      specialPostingZone,
      livesInGovtQuarter,
      gpfSubscriptionPercent,
    });
  }, [
    mode,
    gradeId,
    safeStep2015,
    hasSixMonthsServiceOnJul2026,
    location,
    dobInfo.ageYears,
    dobInfo.isOverFiftyForMedical,
    retirementAgeYears,
    childrenCount,
    specialNeedsChildrenCount,
    hasChargeAllowance,
    hasWashingAllowance,
    hasTrainingDeputation,
    specialPostingZone,
    livesInGovtQuarter,
    gpfSubscriptionPercent,
  ]);

  const mpoResult = useMemo(() => {
    if (mode !== 'mpo') return undefined;
    return calculateMpoSalary2026({
      presetId: mpoPresetId,
      gradeId,
      step2015OneBased: safeStep2015,
      hasSixMonthsServiceOnJul2026,
      allowanceMode: mpoAllowanceMode,
      location,
      currentAgeYears: dobInfo.ageYears,
      isOverFiftyForMedical: dobInfo.isOverFiftyForMedical,
      retirementAgeYears,
      childrenCount,
      festivalBonusRatioPercent: mpoFestivalRatio,
    });
  }, [
    mode,
    mpoPresetId,
    gradeId,
    safeStep2015,
    hasSixMonthsServiceOnJul2026,
    mpoAllowanceMode,
    location,
    dobInfo.ageYears,
    dobInfo.isOverFiftyForMedical,
    retirementAgeYears,
    childrenCount,
    mpoFestivalRatio,
  ]);

  const timeline = useMemo(() => {
    const initialStep2026 =
      govtResult?.fixation.determinedStep2026On1July2026 ??
      mpoResult?.fixation.determinedStep2026On1July2026 ??
      1;
    return generateRetirementSalaryTimeline({
      gradeId,
      initialStep2026OneBased: initialStep2026,
      currentAgeYears: dobInfo.ageYears,
      retirementAgeYears,
      location,
      childrenCount,
      isMpoMode: mode === 'mpo',
      mpoAllowanceMode,
      mpoFestivalRatioPercent: mpoFestivalRatio,
      livesInGovtQuarter: mode === 'govt' ? livesInGovtQuarter : false,
      gpfOrMpoDeductionPercent: mode === 'mpo' ? 10 : gpfSubscriptionPercent,
    });
  }, [
    govtResult,
    mpoResult,
    gradeId,
    dobInfo.ageYears,
    retirementAgeYears,
    location,
    childrenCount,
    mode,
    livesInGovtQuarter,
    mpoAllowanceMode,
    mpoFestivalRatio,
    gpfSubscriptionPercent,
  ]);

  const bn = locale === 'bn';

  const handleModeChange = (nextMode: 'govt' | 'mpo') => {
    setShowArrears(false);
    if (typeof window !== 'undefined' && window.location.search.includes('mode=arrears')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    if (nextMode === mode) return;
    setMode(nextMode);
    if (nextMode === 'mpo') {
      const preset =
        MPO_DESIGNATION_PRESETS.find((p) => p.id === mpoPresetId) || MPO_DESIGNATION_PRESETS[0];
      setGradeId(preset.gradeId);
      setStep2015OneBased(1);
      setRetirementAgeYears(60);
      setMpoAllowanceMode('mpo_fixed_current');
      setMpoFestivalRatio(50);
    } else {
      setGradeId('11');
      setStep2015OneBased(3);
      setRetirementAgeYears(59);
    }
  };

  const handleOpenArrears = () => {
    setShowArrears(true);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('mode', 'arrears');
      window.history.replaceState({}, '', `${url.pathname}${url.search}`);
    }
  };

  const handleMpoPresetChange = (presetId: string) => {
    setMpoPresetId(presetId);
    const preset = MPO_DESIGNATION_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      setGradeId(preset.gradeId);
      setStep2015OneBased(1);
    }
  };

  const handleMpoAllowanceModeChange = (nextAllowanceMode: MpoAllowancePolicyMode) => {
    setMpoAllowanceMode(nextAllowanceMode);
    setMpoFestivalRatio(nextAllowanceMode === 'gazette_2026_full' ? 100 : 50);
  };

  const handleGradeChange = (nextGradeId: string) => {
    setGradeId(nextGradeId);
    const nextRow = getGradeScaleRow(nextGradeId);
    if (step2015OneBased > nextRow.steps2015.length) {
      setStep2015OneBased(1);
    }
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (!onNavigate) return;
    e.preventDefault();
    onNavigate(path);
  };

  const liveBasic2026 =
    govtResult?.full2026GazetteSnapshot.basicPay ?? mpoResult?.basic2026Full ?? 0;
  const liveHeadlineAmount =
    mode === 'mpo'
      ? mpoResult?.netBankReceivableMonthly2026 ?? 0
      : govtResult?.full2026GazetteSnapshot.grossMonthlySalary ?? 0;
  const liveHouseRent =
    mode === 'mpo'
      ? mpoResult?.houseRentAllowance ?? 0
      : govtResult?.full2026GazetteSnapshot.houseRentAllowance ?? 0;
  const liveMedical =
    mode === 'mpo'
      ? mpoResult?.medicalAllowance ?? 0
      : govtResult?.full2026GazetteSnapshot.medicalAllowance ?? 0;
  const liveMpoDeduction = mpoResult?.totalMandatoryDeduction10Percent ?? 0;

  const locationLabel =
    mode === 'mpo' && mpoAllowanceMode === 'mpo_fixed_current'
      ? bn
        ? 'সারা বাংলাদেশ (এমপিও হার)'
        : 'Nationwide (MPO Rate)'
      : formatCompactLocationOption(location, locale);

  const exportMeta = {
    locale,
    mode,
    employeeName,
    designation,
    workplace,
    locationLabel,
    dobLabel: dobInfo.isValid ? (bn ? dobInfo.dobFormattedBn : dobInfo.dobFormattedEn) : undefined,
    ageSummary: dobInfo.isValid ? (bn ? dobInfo.ageSummaryBn : dobInfo.ageSummaryEn) : undefined,
    retirementDateLabel: dobInfo.isValid
      ? bn
        ? dobInfo.retirementDateBn
        : dobInfo.retirementDateEn
      : undefined,
    customLogoDataUrl: customLogoDataUrl || undefined,
  };

  const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm sm:text-base font-medium text-slate-900 transition focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10';
  const labelClass = 'block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5';

  return (
    <div className="mx-auto w-full max-w-3xl px-3 sm:px-4 pb-12 pt-2">
      {/* Top Quiet Navigation & Mode Switcher Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label={bn ? 'অবস্থান পথ' : 'Breadcrumb'}
          className="flex items-center gap-1.5 text-sm text-[#435652]"
        >
          <a
            href="/"
            onClick={(e) => handleNavClick(e, '/')}
            className="hover:text-[#075F53] hover:underline underline-offset-2 transition"
          >
            {bn ? 'হোম' : 'Home'}
          </a>
          <ChevronRight className="h-3.5 w-3.5 text-[#435652]/70" />
          <a
            href="/calculators/"
            onClick={(e) => handleNavClick(e, '/calculators/')}
            className="hover:text-[#075F53] hover:underline underline-offset-2 transition"
          >
            {bn ? 'ক্যালকুলেটর' : 'Calculators'}
          </a>
          <ChevronRight className="h-3.5 w-3.5 text-[#435652]/70" />
          <span className="font-semibold text-[#182B29]">
            {mode === 'mpo'
              ? bn
                ? 'এমপিও বেতন'
                : 'MPO Salary'
              : bn
              ? 'সরকারি বেতন'
              : 'Government Salary'}
          </span>
        </nav>

        <div className="flex items-center gap-2">
          <div
            role="tablist"
            aria-label={bn ? 'ক্যালকুলেটর নির্বাচন' : 'Calculator Mode'}
            className="inline-flex rounded-lg border border-[#C7D3D0] bg-[#F5F7F6] p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!showArrears && mode === 'govt'}
              onClick={() => handleModeChange('govt')}
              className={`rounded-md px-3.5 py-2 text-xs sm:text-sm font-semibold transition min-h-[38px] ${
                !showArrears && mode === 'govt'
                  ? 'bg-[#075F53] text-white'
                  : 'text-[#435652] hover:text-[#182B29]'
              }`}
            >
              {bn ? 'সরকারি' : 'Government'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!showArrears && mode === 'mpo'}
              onClick={() => handleModeChange('mpo')}
              className={`rounded-md px-3.5 py-2 text-xs sm:text-sm font-semibold transition min-h-[38px] ${
                !showArrears && mode === 'mpo'
                  ? 'bg-[#075F53] text-white'
                  : 'text-[#435652] hover:text-[#182B29]'
              }`}
            >
              {bn ? 'এমপিও' : 'MPO'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={showArrears}
              onClick={handleOpenArrears}
              className={`rounded-md px-3.5 py-2 text-xs sm:text-sm font-semibold transition min-h-[38px] ${
                showArrears
                  ? 'bg-[#075F53] text-white'
                  : 'text-[#435652] hover:text-[#182B29]'
              }`}
            >
              {bn ? 'বকেয়া বেতন' : 'Arrears'}
            </button>
          </div>
        </div>
      </div>

      {showArrears ? (
        <div className="space-y-6">
          <div className="border-b border-[#E3EAE8] pb-3">
            <h1 className="text-xl sm:text-2xl font-bold text-[#182B29]">
              {bn ? 'বকেয়া বেতন (এরিয়ার) ক্যালকুলেটর' : 'Salary Arrears Calculator'}
            </h1>
            <p className="mt-1 text-sm text-[#435652]">
              {bn
                ? 'মাসভিত্তিক পূর্বের মূল বেতন ও নতুন মূল বেতন, বাড়ি ভাড়া ও ভাতা তুলনা করে মোট প্রাপ্য বকেয়া হিসাব করুন।'
                : 'Calculate month-by-month back pay between previous and revised basic salary, house rent, and allowances.'}
            </p>
          </div>
          <SalaryArrearsPanel lang={locale} />
        </div>
      ) : (
        <>
      {/* Main Distraction-Free Official Calculator Card */}
      <div className="rounded-2xl border border-slate-300 bg-white shadow-sm overflow-hidden">
        {/* Clean Official Header */}
        <div className="border-b border-slate-200 bg-slate-900 px-5 py-5 sm:px-7 text-white">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            {mode === 'mpo'
              ? bn
                ? 'এমপিও বেতন ক্যালকুলেটর ২০২৬'
                : 'MPO Salary Calculator 2026'
              : bn
              ? 'সরকারি বেতন ক্যালকুলেটর ২০২৬'
              : 'Government Salary Calculator 2026'}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">
            {mode === 'mpo'
              ? bn
                ? 'সর্বশেষ প্রজ্ঞাপন অনুযায়ী মূল বেতন, ১৫% বাড়ি ভাড়া, চিকিৎসা, ১০% কর্তন ও অবসর সূচি'
                : 'Basic pay, 15% house rent, medical, 10% deduction & retirement schedule'
              : bn
              ? 'জাতীয় বেতনস্কেল ২০২৬ অনুযায়ী মূল বেতন, ভাতা, অবসরের তারিখ ও পেনশন হিসাব'
              : 'National Pay Scale 2026 basic fixation, allowances, retirement date & pension'}
          </p>
        </div>

        {/* Form Body */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (dobInfo.isValid) {
              setIsCardModalOpen(true);
            }
          }}
          className="p-5 sm:p-7 space-y-5"
        >
          {/* MPO Preset + Allowance Mode Row */}
          {mode === 'mpo' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="mpo-preset-select" className={labelClass}>
                  {bn ? 'পদবি' : 'Designation'}
                </label>
                <select
                  id="mpo-preset-select"
                  value={mpoPresetId}
                  onChange={(e) => handleMpoPresetChange(e.target.value)}
                  className={inputClass}
                >
                  {MPO_DESIGNATION_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {bn ? p.shortTitleBn : p.shortTitleEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="mpo-allowance-mode" className={labelClass}>
                  {bn ? 'ভাতার কাঠামো' : 'Allowance Structure'}
                </label>
                <select
                  id="mpo-allowance-mode"
                  value={mpoAllowanceMode}
                  onChange={(e) =>
                    handleMpoAllowanceModeChange(e.target.value as MpoAllowancePolicyMode)
                  }
                  className={inputClass}
                >
                  <option value="mpo_fixed_current">
                    {bn
                      ? 'বর্তমান এমপিও (১৫% ভাড়া, ৳৫০০)'
                      : 'Current MPO (15% Rent, ৳500)'}
                  </option>
                  <option value="gazette_2026_full">
                    {bn ? 'সরকারি গেজেট ২০২৬ হার' : 'Govt Gazette 2026 Rates'}
                  </option>
                </select>
              </div>
            </div>
          )}

          {/* Core Grade & Step Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="grade-select" className={labelClass}>
                {bn ? 'বেতন গ্রেড' : 'Pay Grade'}
              </label>
              <select
                id="grade-select"
                value={gradeId}
                onChange={(e) => handleGradeChange(e.target.value)}
                className={inputClass}
              >
                {NATIONAL_PAY_SCALE_2026_TABLE.map((row) => (
                  <option key={row.gradeId} value={row.gradeId}>
                    {formatCompactGradeOption(row, locale)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="step-select" className={labelClass}>
                {bn ? 'বর্তমান ধাপ (২০১৫ স্কেল)' : 'Current Step (2015 Scale)'}
              </label>
              <select
                id="step-select"
                value={safeStep2015}
                onChange={(e) => setStep2015OneBased(Number(e.target.value))}
                className={inputClass}
              >
                {gradeRow.steps2015.map((amt, idx) => (
                  <option key={idx + 1} value={idx + 1}>
                    {formatCompactStepOption(idx + 1, amt, locale)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date of Birth + Location / Festival Bonus Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="dob-input" className={labelClass}>
                {bn ? 'জন্ম তারিখ' : 'Date of Birth'}
              </label>
              <input
                id="dob-input"
                type="date"
                value={dobIso}
                min="1960-01-01"
                max="2008-12-31"
                onChange={(e) => setDobIso(e.target.value)}
                data-testid="dob-input"
                className={inputClass}
              />
              {dobInfo.isValid ? (
                <p
                  data-testid="dob-derived-readout"
                  className="mt-1.5 text-xs font-medium text-slate-600"
                >
                  {bn
                    ? `বয়স: ${dobInfo.ageSummaryBn} · অবসর: ${dobInfo.retirementDateBn}`
                    : `Age: ${dobInfo.ageSummaryEn} · Retires: ${dobInfo.retirementDateEn}`}
                  {(mode === 'govt' || mpoAllowanceMode === 'gazette_2026_full') &&
                    dobInfo.isOverFiftyForMedical && (
                      <span className="ml-1.5 font-semibold text-emerald-700">
                        {bn ? '(চিকিৎসা ৳৪,০০০)' : '(Medical ৳4,000)'}
                      </span>
                    )}
                </p>
              ) : (
                <p
                  role="alert"
                  className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-red-700"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{bn ? dobInfo.errorBn : dobInfo.errorEn}</span>
                </p>
              )}
            </div>

            {mode === 'govt' || mpoAllowanceMode === 'gazette_2026_full' ? (
              <div>
                <label htmlFor="location-select" className={labelClass}>
                  {bn ? 'কর্মস্থল' : 'Posting Location'}
                </label>
                <select
                  id="location-select"
                  value={location}
                  onChange={(e) => setLocation(e.target.value as PayScale2026LocationTier)}
                  className={inputClass}
                >
                  <option value="dhaka_city_corp">
                    {formatCompactLocationOption('dhaka_city_corp', locale)}
                  </option>
                  <option value="other_city_savar_coxs">
                    {formatCompactLocationOption('other_city_savar_coxs', locale)}
                  </option>
                  <option value="other_places">
                    {formatCompactLocationOption('other_places', locale)}
                  </option>
                </select>
              </div>
            ) : (
              <div>
                <label htmlFor="mpo-festival-select" className={labelClass}>
                  {bn ? 'উৎসব ভাতা' : 'Festival Bonus'}
                </label>
                <select
                  id="mpo-festival-select"
                  value={mpoFestivalRatio}
                  onChange={(e) => setMpoFestivalRatio(Number(e.target.value) as 50 | 100)}
                  className={inputClass}
                >
                  <option value={50}>
                    {bn ? '৫০% (বর্তমান এমপিও হার)' : '50% (Current MPO Rate)'}
                  </option>
                  <option value={100}>
                    {bn ? '১০০% (সরকারি সমতা তুলনা)' : '100% (Govt Parity Comparison)'}
                  </option>
                </select>
              </div>
            )}
          </div>

          {/* Secondary Compact Row: Govt Retirement Age & Children OR MPO Gazette Comparison Options */}
          {mode === 'govt' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="retirement-age-select" className={labelClass}>
                  {bn ? 'অবসরের বয়স' : 'Retirement Age'}
                </label>
                <select
                  id="retirement-age-select"
                  value={retirementAgeYears}
                  onChange={(e) => setRetirementAgeYears(Number(e.target.value))}
                  className={inputClass}
                >
                  <option value={59}>{bn ? '৫৯ বছর (সাধারণ)' : '59 Years (General)'}</option>
                  <option value={60}>
                    {bn ? '৬০ বছর (মুক্তিযোদ্ধা)' : '60 Years (Freedom Fighter)'}
                  </option>
                </select>
              </div>

              <div>
                <label htmlFor="children-select" className={labelClass}>
                  {bn ? 'সন্তান সংখ্যা (শিক্ষা ভাতা)' : 'Children (Education Allowance)'}
                </label>
                <select
                  id="children-select"
                  value={childrenCount}
                  onChange={(e) => setChildrenCount(Number(e.target.value) as 0 | 1 | 2)}
                  className={inputClass}
                >
                  <option value={0}>{bn ? 'সন্তান নেই' : 'No Children'}</option>
                  <option value={1}>{bn ? '১ সন্তান (৳৫০০)' : '1 Child (৳500)'}</option>
                  <option value={2}>{bn ? '২ বা ততোধিক (৳১,০০০)' : '2 or More (৳1,000)'}</option>
                </select>
              </div>
            </div>
          ) : (
            mpoAllowanceMode === 'gazette_2026_full' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="mpo-festival-select-gaz" className={labelClass}>
                    {bn ? 'উৎসব ভাতা' : 'Festival Bonus'}
                  </label>
                  <select
                    id="mpo-festival-select-gaz"
                    value={mpoFestivalRatio}
                    onChange={(e) => setMpoFestivalRatio(Number(e.target.value) as 50 | 100)}
                    className={inputClass}
                  >
                    <option value={50}>
                      {bn ? '৫০% (বর্তমান এমপিও হার)' : '50% (Current MPO Rate)'}
                    </option>
                    <option value={100}>
                      {bn ? '১০০% (সরকারি সমতা তুলনা)' : '100% (Govt Parity Comparison)'}
                    </option>
                  </select>
                </div>
                <div>
                  <label htmlFor="mpo-children-select" className={labelClass}>
                    {bn ? 'সন্তান সংখ্যা (শিক্ষা ভাতা)' : 'Children (Education Allowance)'}
                  </label>
                  <select
                    id="mpo-children-select"
                    value={childrenCount}
                    onChange={(e) => setChildrenCount(Number(e.target.value) as 0 | 1 | 2)}
                    className={inputClass}
                  >
                    <option value={0}>{bn ? 'সন্তান নেই' : 'No Children'}</option>
                    <option value={1}>{bn ? '১ সন্তান (৳৫০০)' : '1 Child (৳500)'}</option>
                    <option value={2}>{bn ? '২ বা ততোধিক (৳১,০০০)' : '2 or More (৳1,000)'}</option>
                  </select>
                </div>
              </div>
            )
          )}

          {/* 6-Month Service Checkbox + Govt Extra Options Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={hasSixMonthsServiceOnJul2026}
                onChange={(e) => setHasSixMonthsServiceOnJul2026(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
              />
              <span>
                {bn ? '১ জুলাই ২০২৬-এ চাকরির বয়স ৬ মাস পূর্ণ' : '6+ months service on 1 Jul 2026'}
              </span>
            </label>

            {mode === 'govt' && (
              <button
                type="button"
                onClick={() => setShowExtraGovtOptions((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-700 hover:text-slate-900 transition"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>
                  {showExtraGovtOptions
                    ? bn
                      ? 'অতিরিক্ত অপশন লুকান'
                      : 'Hide Extra Options'
                    : bn
                    ? 'অতিরিক্ত ভাতা ও কর্তন'
                    : 'Extra Allowances & GPF'}
                </span>
              </button>
            )}
          </div>

          {/* Collapsible Govt Extra Options */}
          {mode === 'govt' && showExtraGovtOptions && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label htmlFor="gpf-select" className={labelClass}>
                    {bn ? 'জিপিএফ কর্তন' : 'GPF Deduction'}
                  </label>
                  <select
                    id="gpf-select"
                    value={gpfSubscriptionPercent}
                    onChange={(e) => setGpfSubscriptionPercent(Number(e.target.value))}
                    className={inputClass}
                  >
                    {[0, 5, 10, 15, 20, 25].map((pct) => (
                      <option key={pct} value={pct}>
                        {bn ? `${toBanglaDigits(pct)}%` : `${pct}%`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="zone-select" className={labelClass}>
                    {bn ? 'বিশেষ এলাকা ভাতা' : 'Special Area'}
                  </label>
                  <select
                    id="zone-select"
                    value={specialPostingZone}
                    onChange={(e) => setSpecialPostingZone(e.target.value as SpecialPostingZone)}
                    className={inputClass}
                  >
                    <option value="none">{bn ? 'প্রযোজ্য নয়' : 'None'}</option>
                    <option value="hill_district_hq">{bn ? 'পাহাড়ি জেলা সদর' : 'Hill District HQ'}</option>
                    <option value="hill_other_upazila">
                      {bn ? 'পাহাড়ি উপজেলা' : 'Hill Upazila'}
                    </option>
                    <option value="haor_island_char">
                      {bn ? 'হাওড় / দ্বীপ / চর' : 'Haor / Island / Char'}
                    </option>
                  </select>
                </div>

                <div>
                  <label htmlFor="special-child-select" className={labelClass}>
                    {bn ? 'বিশেষ চাহিদাসম্পন্ন সন্তান' : 'Special Needs Child'}
                  </label>
                  <select
                    id="special-child-select"
                    value={specialNeedsChildrenCount}
                    onChange={(e) =>
                      setSpecialNeedsChildrenCount(Number(e.target.value) as 0 | 1 | 2)
                    }
                    className={inputClass}
                  >
                    <option value={0}>{bn ? 'নেই' : 'None'}</option>
                    <option value={1}>{bn ? '১ জন (৳৩,০০০)' : '1 Child (৳3,000)'}</option>
                    <option value={2}>{bn ? '২ জন (৳৬,০০০)' : '2 Children (৳6,000)'}</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-700">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={livesInGovtQuarter}
                    onChange={(e) => setLivesInGovtQuarter(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-slate-900"
                  />
                  <span>{bn ? 'সরকারি বাসস্থান' : 'Govt Quarter'}</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasChargeAllowance}
                    onChange={(e) => setHasChargeAllowance(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-slate-900"
                  />
                  <span>{bn ? 'কার্যভার ভাতা' : 'Charge Allowance'}</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasWashingAllowance}
                    onChange={(e) => setHasWashingAllowance(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-slate-900"
                  />
                  <span>{bn ? 'ধোলাই ভাতা' : 'Washing Allowance'}</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasTrainingDeputation}
                    onChange={(e) => setHasTrainingDeputation(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-slate-900"
                  />
                  <span>{bn ? 'প্রশিক্ষণ প্রেষণ' : 'Training Deputation'}</span>
                </label>
              </div>
            </div>
          )}

          {/* Optional Salary Card Personalization Row (Name, Designation, Institution) */}
          <div className="border-t border-slate-200 pt-4">
            <div className="text-xs font-semibold text-slate-500 mb-2.5">
              {bn ? 'স্যালারি কার্ডের তথ্য (ঐচ্ছিক)' : 'Salary Card Details (Optional)'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="employee-name-input" className="sr-only">
                  {bn ? 'নাম' : 'Name'}
                </label>
                <input
                  id="employee-name-input"
                  data-testid="employee-name-input"
                  type="text"
                  value={employeeName}
                  onChange={(e) => setEmployeeName(e.target.value)}
                  placeholder={bn ? 'আপনার নাম' : 'Your name'}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="employee-designation-input" className="sr-only">
                  {bn ? 'পদবি' : 'Designation'}
                </label>
                <input
                  id="employee-designation-input"
                  data-testid="employee-designation-input"
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  placeholder={bn ? 'পদবি' : 'Designation'}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="employee-workplace-input" className="sr-only">
                  {bn ? 'প্রতিষ্ঠান / কর্মস্থল' : 'Institution / Office'}
                </label>
                <input
                  id="employee-workplace-input"
                  data-testid="employee-workplace-input"
                  type="text"
                  value={workplace}
                  onChange={(e) => setWorkplace(e.target.value)}
                  placeholder={bn ? 'প্রতিষ্ঠান / কর্মস্থল' : 'Institution / Office'}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Crisp Live Summary Strip & Primary Action */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="text-xs sm:text-sm font-semibold text-slate-600">
                  {mode === 'mpo'
                    ? bn
                      ? 'মাসিক নিট ব্যাংক প্রাপ্য (১০% কর্তন বাদে)'
                      : 'Net Monthly Bank Pay (After 10% Deduction)'
                    : bn
                    ? 'মাসিক মোট বেতন ও ভাতা (২০২৬ স্কেল)'
                    : 'Monthly Gross Salary (2026 Scale)'}
                </div>
                <div
                  data-testid="live-headline-salary"
                  className="mt-1 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 tabular-nums"
                >
                  {fmtMoney(liveHeadlineAmount, locale)}
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-600 tabular-nums">
                  <span className="whitespace-nowrap">
                    {bn ? 'মূল' : 'Basic'}:{' '}
                    <strong className="text-slate-900">{fmtMoney(liveBasic2026, locale)}</strong>
                  </span>
                  <span className="whitespace-nowrap">
                    {bn ? 'বাড়ি ভাড়া' : 'House Rent'}:{' '}
                    <strong className="text-slate-900">{fmtMoney(liveHouseRent, locale)}</strong>
                  </span>
                  <span className="whitespace-nowrap">
                    {bn ? 'চিকিৎসা' : 'Medical'}:{' '}
                    <strong className="text-slate-900">{fmtMoney(liveMedical, locale)}</strong>
                  </span>
                  {mode === 'mpo' && (
                    <span className="whitespace-nowrap text-red-700 font-semibold">
                      {bn ? 'কর্তন' : 'Deduction'}: -{fmtMoney(liveMpoDeduction, locale)}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={!dobInfo.isValid}
                data-testid="open-salary-card-btn"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm sm:text-base font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>{bn ? 'স্যালারি কার্ড দেখুন' : 'View Salary Card'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Single Optional Collapsed Gazette / Circular Reference Accordion */}
      <GazetteReferenceAccordion mode={mode} locale={locale} />

      {/* Rich Pure-Language Editorial Reference & Methodology */}
      <PayScaleEditorialGuide mode={mode} locale={locale} onNavigate={onNavigate} />

      {/* Official Salary Card & Statement Modal */}
      <SalaryCardModal
        isOpen={isCardModalOpen}
        onClose={() => setIsCardModalOpen(false)}
        locale={locale}
        mode={mode}
        govtResult={govtResult}
        mpoResult={mpoResult}
        timeline={timeline}
        meta={exportMeta}
        employeeName={employeeName}
        designation={designation}
        workplace={workplace}
        onEmployeeNameChange={setEmployeeName}
        onDesignationChange={setDesignation}
        onWorkplaceChange={setWorkplace}
        customLogoDataUrl={customLogoDataUrl}
        onCustomLogoChange={setCustomLogoDataUrl}
      />
        </>
      )}
    </div>
  );
}
