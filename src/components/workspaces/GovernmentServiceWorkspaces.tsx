import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  CalendarDays,
  FileText,
} from 'lucide-react';
import { ToolDefinition } from '../../data/toolRegistry';
import { GovernmentSourceRecord } from '../../data/governmentServiceSources';
import {
  calculateEPassportFeeAndChecklist,
  EPassportApplicantAgeBand,
  EPassportPageCount,
  EPassportValidityYears,
  EPassportDeliveryType,
  EPassportApplicationType,
  EPassportProfessionCategory,
  calculateLandMutationAndKhatianCost,
  LandAcquisitionBasis,
  calculateBdElectricityBill,
  BdElectricityDistributionUtility,
  BdMeterPhaseType,
  calculateBrtaDrivingLicenceFee,
  BrtaLicenceServiceCategory,
  calculateRjscRegistrationFee,
  RjscAuthorizedCapitalTier,
  evaluatePoliceClearanceReadiness,
  evaluateOldAgeAllowanceEligibility,
  evaluateBdrisCorrectionReadiness,
  calculateBdWorkingDayDeadline,
  CitizenReadinessModuleId,
} from '../../utils/governmentServiceLogic';
import { numberToWordsBn, numberToWordsEn } from '../../utils/banglaAndPolicyLogic';

interface GovernmentServiceWorkspacesProps {
  tool: ToolDefinition;
}

function OfficialSourceProvenanceFooter({ source }: { source: GovernmentSourceRecord }) {
  return (
    <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-semibold text-[#0F172A]">
          <ShieldCheck className="w-4 h-4 text-[#0D9488] shrink-0" />
          <span>
            Official Source: {source.authority} ({source.authorityBn})
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={source.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#075F53] hover:underline whitespace-nowrap"
          >
            <span>Official Portal ({new URL(source.officialUrl).hostname})</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          {source.secondaryPortalUrl && (
            <a
              href={source.secondaryPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#0D9488] hover:underline whitespace-nowrap"
            >
              <span>{new URL(source.secondaryPortalUrl).hostname}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#64748B]">
        <span>Source ID: <strong className="font-mono text-[#0F172A]">{source.id}</strong></span>
        <span aria-hidden="true">·</span>
        <span>Schedule: {source.sectionOrSchedule}</span>
        <span aria-hidden="true">·</span>
        <span>Effective From: <strong className="font-mono text-[#0F172A]">{source.effectiveFrom}</strong></span>
        <span aria-hidden="true">·</span>
        <span>Last Verified: <strong className="font-mono text-[#059669]">{source.verifiedAt}</strong></span>
      </div>

      <p className="text-[11px] text-[#64748B] leading-relaxed pt-1 border-t border-[#E2E8F0]">
        <strong className="text-[#0F172A]">Independent Tool &amp; Zero-PII Notice:</strong> VibeDesk is an independent browser utility and is not affiliated with any government authority. This planner never asks for your NID number, passport number, or personal identity records, and all calculations run locally in your browser.
      </p>
    </div>
  );
}

export function GovernmentServiceWorkspaces({ tool }: GovernmentServiceWorkspacesProps) {
  // 1. e-Passport Fee & Document Planner State
  const [epAgeBand, setEpAgeBand] = useState<EPassportApplicantAgeBand>('age_18_to_64');
  const [epPages, setEpPages] = useState<EPassportPageCount>(48);
  const [epValidity, setEpValidity] = useState<EPassportValidityYears>(10);
  const [epDelivery, setEpDelivery] = useState<EPassportDeliveryType>('regular');
  const [epAppType, setEpAppType] = useState<EPassportApplicationType>('new');
  const [epProfession, setEpProfession] = useState<EPassportProfessionCategory>('general');
  const [epExactMatch, setEpExactMatch] = useState<boolean>(true);

  // 2. Land Mutation, Khatian & Mouza Map Cost State
  const [mutIncludeCase, setMutIncludeCase] = useState<boolean>(true);
  const [mutCases, setMutCases] = useState<number>(1);
  const [mutBasis, setMutBasis] = useState<LandAcquisitionBasis>('deed_purchase');
  const [mutKhatianCount, setMutKhatianCount] = useState<number>(1);
  const [mutMapCount, setMutMapCount] = useState<number>(0);
  const [mutIncludeCourier, setMutIncludeCourier] = useState<boolean>(false);

  // 3. BERC Electricity Bill & Connection State
  const [elecUtility, setElecUtility] = useState<BdElectricityDistributionUtility>('DESCO');
  const [elecUnitsKwh, setElecUnitsKwh] = useState<number>(250);
  const [elecLoadKw, setElecLoadKw] = useState<number>(2);
  const [elecPhase, setElecPhase] = useState<BdMeterPhaseType>('single_phase');
  const [elecMeterRent, setElecMeterRent] = useState<number>(0);

  // 4. BRTA Driving Licence & RJSC State
  const [brtaRjscTab, setBrtaRjscTab] = useState<'brta' | 'rjsc'>('brta');
  const [brtaCategory, setBrtaCategory] = useState<BrtaLicenceServiceCategory>('smart_card_non_prof_10yr');
  const [brtaIncludeLearner, setBrtaIncludeLearner] = useState<boolean>(false);
  const [brtaIncludePostal, setBrtaIncludePostal] = useState<boolean>(true);
  const [rjscCapitalTier, setRjscCapitalTier] = useState<RjscAuthorizedCapitalTier>('up_to_10_lakh');
  const [rjscNamesCount, setRjscNamesCount] = useState<number>(1);

  // 5. Citizen Service Readiness, Eligibility & Working-Day Deadline State
  const [readinessTab, setReadinessTab] = useState<CitizenReadinessModuleId>('police_clearance');
  // 5a. Police Clearance
  const [pccValidPassport, setPccValidPassport] = useState<boolean>(true);
  const [pccMonthsLeft, setPccMonthsLeft] = useState<number>(18);
  const [pccAddressMatch, setPccAddressMatch] = useState<boolean>(true);
  const [pccAbroad, setPccAbroad] = useState<boolean>(false);
  const [pccEmbassyAttested, setPccEmbassyAttested] = useState<boolean>(true);
  // 5b. BDRIS Correction
  const [bdris17Digit, setBdris17Digit] = useState<boolean>(true);
  const [bdrisFixName, setBdrisFixName] = useState<boolean>(true);
  const [bdrisFixDob, setBdrisFixDob] = useState<boolean>(false);
  const [bdrisFixAddr, setBdrisFixAddr] = useState<boolean>(false);
  const [bdrisBilingual, setBdrisBilingual] = useState<boolean>(true);
  // 5c. Old Age Allowance
  const [oaaGender, setOaaGender] = useState<'male' | 'female'>('male');
  const [oaaAge, setOaaAge] = useState<number>(66);
  const [oaaIncome, setOaaIncome] = useState<number>(7500);
  const [oaaPensioner, setOaaPensioner] = useState<boolean>(false);
  const [oaaOtherGrant, setOaaOtherGrant] = useState<boolean>(false);
  // 5d. Working-Day Deadline
  const [dlStartIso, setDlStartIso] = useState<string>('2026-12-10');
  const [dlWorkingDays, setDlWorkingDays] = useState<number>(15);

  // ==========================================
  // 1. BANGLADESH E-PASSPORT FEE & DOCUMENT PLANNER
  // ==========================================
  if (tool.id === 'epassport-fee-calculator') {
    const res = calculateEPassportFeeAndChecklist({
      ageBand: epAgeBand,
      pages: epPages,
      validityYears: epValidity,
      deliveryType: epDelivery,
      applicationType: epAppType,
      professionCategory: epProfession,
      hasExactIdentityMatch: epExactMatch,
    });

    return (
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
          <div>
            <label htmlFor="ep-age-band" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Applicant Age Group (বয়সসীমা)
            </label>
            <select
              id="ep-age-band"
              value={epAgeBand}
              onChange={(e) => setEpAgeBand(e.target.value as EPassportApplicantAgeBand)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#E2E8F0] rounded-lg font-medium"
            >
              <option value="under_6">Under 6 Years (৬ বছরের কম — 3R Photo + BRC)</option>
              <option value="age_6_to_17">6 to 17 Years (৬–১৭ বছর — 5-Yr / 48-Pg Only)</option>
              <option value="age_18_to_64">18 to 64 Years (১৮–৬৪ বছর — 5 or 10 Years)</option>
              <option value="age_65_plus">65+ Years (৬৫+ বছর — 5-Yr / 48-Pg Only)</option>
            </select>
          </div>

          <div>
            <label htmlFor="ep-pages" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Passport Booklet Pages (পৃষ্ঠা সংখ্যা)
            </label>
            <select
              id="ep-pages"
              value={epPages}
              onChange={(e) => setEpPages(Number(e.target.value) as EPassportPageCount)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#E2E8F0] rounded-lg font-medium"
            >
              <option value={48}>48 Pages (৪৮ পৃষ্ঠা — Standard)</option>
              <option value={64}>64 Pages (৬৪ পৃষ্ঠা — Frequent Traveler)</option>
            </select>
          </div>

          <div>
            <label htmlFor="ep-validity" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Validity Period (মেয়াদ)
            </label>
            <select
              id="ep-validity"
              value={epValidity}
              onChange={(e) => setEpValidity(Number(e.target.value) as EPassportValidityYears)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#E2E8F0] rounded-lg font-medium"
            >
              <option value={5}>5 Years Validity (৫ বছর মেয়াদী)</option>
              <option value={10}>10 Years Validity (১০ বছর মেয়াদী — Ages 18–64)</option>
            </select>
          </div>

          <div>
            <label htmlFor="ep-delivery" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Delivery Speed (ডেলিভারির ধরন)
            </label>
            <select
              id="ep-delivery"
              value={epDelivery}
              onChange={(e) => setEpDelivery(e.target.value as EPassportDeliveryType)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#E2E8F0] rounded-lg font-medium"
            >
              <option value="regular">Regular (১৫ কর্মদিবস / 15 Working Days)</option>
              <option value="express">Express (৭ কর্মদিবস / 7 Working Days)</option>
              <option value="super_express">Super Express (২ কর্মদিবস / 2 Working Days)</option>
            </select>
          </div>

          <div>
            <label htmlFor="ep-app-type" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Application Type (আবেদনের ধরন)
            </label>
            <select
              id="ep-app-type"
              value={epAppType}
              onChange={(e) => setEpAppType(e.target.value as EPassportApplicationType)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#E2E8F0] rounded-lg font-medium"
            >
              <option value="new">New e-Passport (নতুন আবেদন)</option>
              <option value="reissue">Reissue / Renewal (মেয়াদ উত্তীর্ণ / নবায়ন)</option>
              <option value="lost_damaged">Lost or Stolen Passport (হারানো পাসপোর্ট)</option>
            </select>
          </div>

          <div>
            <label htmlFor="ep-profession" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Applicant Profession (পেশা)
            </label>
            <select
              id="ep-profession"
              value={epProfession}
              onChange={(e) => setEpProfession(e.target.value as EPassportProfessionCategory)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#E2E8F0] rounded-lg font-medium"
            >
              <option value="general">Private / Business / General Citizen</option>
              <option value="govt_autonomous">Government / Autonomous Employee (GO / NOC)</option>
              <option value="student">Student (শিক্ষার্থী)</option>
              <option value="minor_child">Minor Child (অপ্রাপ্তবয়স্ক শিশু)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <label className="inline-flex items-center gap-2 font-medium text-[#0F172A] cursor-pointer">
            <input
              type="checkbox"
              checked={epExactMatch}
              onChange={(e) => setEpExactMatch(e.target.checked)}
              className="w-4 h-4 accent-[#075F53] rounded"
            />
            <span>Name, Parents’ Names, and DOB match exactly across NID/BRC and previous passport</span>
          </label>
          <a
            href="/forms/epassport-application-guide/"
            className="inline-flex items-center gap-1 font-semibold text-[#075F53] hover:underline"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Open e-Passport Form Practice Filler (/forms/)</span>
          </a>
        </div>

        {/* Official Age-Validity Guardrail Banner */}
        {res.status === 'invalid_combination' && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-[#D97706]/10 border border-[#D97706]/30 space-y-2 text-xs text-[#92400E]"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" />
              <div>
                <p className="font-bold text-[#0F172A]">
                  Official DIP Age Restriction: 48-Page, 5-Year Validity Required
                </p>
                <p className="mt-0.5">{res.invalidReason}</p>
              </div>
            </div>
            {res.recommendedAlternative && (
              <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[#0F172A]">
                  Showing official fee for permitted 48-Page, 5-Year schedule: ৳{res.recommendedAlternative.totalBdt.toLocaleString()}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEpPages(48);
                    setEpValidity(5);
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-[#075F53] hover:bg-[#054A41] rounded-lg"
                >
                  Apply Permitted 48-Page / 5-Year Option
                </button>
              </div>
            )}
          </div>
        )}

        {/* Fee Breakdown Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-xl border border-[#075F53]/30 bg-[#075F53]/5">
            <span className="text-xs font-semibold text-[#075F53]">
              Total Payable Fee (১৫% ভ্যাটসহ মোট ফি)
            </span>
            <div className="text-3xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
              ৳{res.totalFeeBdt.toLocaleString()}
            </div>
            <p className="text-[11px] text-[#475569] mt-1">
              {numberToWordsBn(res.totalFeeBdt, true)} ({numberToWordsEn(res.totalFeeBdt, true)})
            </p>
          </div>

          <div className="p-5 rounded-xl border border-[#E2E8F0] bg-white">
            <span className="text-xs font-medium text-[#64748B]">
              Net Passport Base Fee (মূল ফি)
            </span>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
              ৳{res.baseFeeBdt.toLocaleString()}
            </div>
            <p className="text-[11px] text-[#64748B] mt-1">
              Excludes 15% statutory VAT
            </p>
          </div>

          <div className="p-5 rounded-xl border border-[#E2E8F0] bg-white">
            <span className="text-xs font-medium text-[#64748B]">
              Included 15% VAT (১৫% সরকারি ভ্যাট)
            </span>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#059669] mt-1">
              ৳{res.vatAmountBdt.toLocaleString()}
            </div>
            <p className="text-[11px] text-[#64748B] mt-1">
              {res.deliveryTimelineText}
            </p>
          </div>
        </div>

        {/* Required Documents Checklist */}
        <div className="border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-[#0F172A]">
              Required Documents Checklist (প্রয়োজনীয় কাগজপত্রের তালিকা)
            </h3>
            <span className="text-[11px] text-[#64748B]">
              Tailored for {epAgeBand.replace(/_/g, ' ')} · {epAppType.toUpperCase()}
            </span>
          </div>
          <ul className="divide-y divide-[#E2E8F0]">
            {res.checklist.map((item) => (
              <li key={item.id} className="p-4 flex items-start justify-between gap-4 hover:bg-[#F8FAFC]">
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#0F172A]">{item.title}</div>
                  <div className="text-xs text-[#475569]">{item.titleBn}</div>
                  <div className="text-[11px] text-[#64748B]">{item.conditionNote}</div>
                </div>
                <span className="text-[11px] font-mono font-semibold text-[#0F172A] uppercase shrink-0">
                  {item.requirementLevel}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <OfficialSourceProvenanceFooter source={res.source} />
      </div>
    );
  }

  // ==========================================
  // 2. LAND MUTATION (NAMJARI), KHATIAN & MOUZA MAP COST PLANNER
  // ==========================================
  if (tool.id === 'mutation-khatian-fee-calculator') {
    const res = calculateLandMutationAndKhatianCost({
      includeMutationApplication: mutIncludeCase,
      mutationCaseCount: mutCases,
      acquisitionBasis: mutBasis,
      extraCertifiedKhatianCount: mutKhatianCount,
      mouzaMapSheetCount: mutMapCount,
      includePostalCourierEstimate: mutIncludeCourier,
    });

    return (
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
          <div>
            <label htmlFor="mut-cases" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              e-Mutation Cases (ই-নামজারি আবেদন সংখ্যা)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={mutIncludeCase}
                onChange={(e) => setMutIncludeCase(e.target.checked)}
                aria-label="Include e-Mutation Application"
                className="w-4 h-4 accent-[#075F53] rounded"
              />
              <input
                id="mut-cases"
                type="number"
                min={1}
                max={20}
                disabled={!mutIncludeCase}
                value={mutCases}
                onChange={(e) => setMutCases(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg disabled:opacity-50"
              />
            </div>
          </div>

          <div>
            <label htmlFor="mut-basis" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Ownership Acquisition Basis (মালিকানার সূত্র)
            </label>
            <select
              id="mut-basis"
              value={mutBasis}
              onChange={(e) => setMutBasis(e.target.value as LandAcquisitionBasis)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#E2E8F0] rounded-lg font-medium"
            >
              <option value="deed_purchase">Saf Kabala Purchase Deed (সাফ কবলা দলিল)</option>
              <option value="inheritance_warish">Inheritance / Warish (ওয়ারিশ সূত্রে)</option>
              <option value="gift_heba">Heba / Gift Deed (হেবা বা দানপত্র)</option>
              <option value="court_decree">Court Decree (আদালতের ডিক্রি)</option>
            </select>
          </div>

          <div>
            <label htmlFor="mut-khatian-copies" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              e-Porcha Khatian Copies (খতিয়ান কপি · ৳100)
            </label>
            <input
              id="mut-khatian-copies"
              type="number"
              min={0}
              max={50}
              value={mutKhatianCount}
              onChange={(e) => setMutKhatianCount(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg"
            />
          </div>

          <div>
            <label htmlFor="mut-map-sheets" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Mouza Map Sheets (মৌজা ম্যাপ শিট · ৳520)
            </label>
            <input
              id="mut-map-sheets"
              type="number"
              min={0}
              max={50}
              value={mutMapCount}
              onChange={(e) => setMutMapCount(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <label className="inline-flex items-center gap-2 font-medium text-[#0F172A] cursor-pointer">
            <input
              type="checkbox"
              checked={mutIncludeCourier}
              onChange={(e) => setMutIncludeCourier(e.target.checked)}
              className="w-4 h-4 accent-[#075F53] rounded"
            />
            <span>Include optional Bangladesh Post courier home delivery estimate for Khatian/Map</span>
          </label>
          <span className="text-[#64748B]">
            Citizen Charter Timeline: <strong className="text-[#0F172A] font-mono">{res.standardTimelineWorkingDays} Working Days</strong>
          </span>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-[#075F53]/30 bg-[#075F53]/5">
            <span className="text-xs font-semibold text-[#075F53]">
              Total Statutory Govt Fee (মোট সরকারি ফি)
            </span>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
              ৳{res.statutoryTotalBdt.toLocaleString()}
            </div>
            <p className="text-[11px] text-[#475569] mt-1">
              {numberToWordsBn(res.statutoryTotalBdt, true)}
            </p>
          </div>

          <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
            <span className="text-xs text-[#64748B]">Stage 1: Application Filing (আবেদন ফি)</span>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
              ৳{res.initialFilingPayableBdt.toLocaleString()}
            </div>
            <p className="text-[11px] text-[#64748B] mt-1">Court Fee ৳20 + Notice Fee ৳50</p>
          </div>

          <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
            <span className="text-xs text-[#64748B]">Stage 2: Post-Approval DCR (ডিসিআর ফি)</span>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#059669] mt-1">
              ৳{res.postApprovalDcrPayableBdt.toLocaleString()}
            </div>
            <p className="text-[11px] text-[#64748B] mt-1">Record Fee ৳1,000 + Khatian ৳100</p>
          </div>

          <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
            <span className="text-xs text-[#64748B]">e-Porcha Khatian &amp; Mouza Map</span>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
              ৳{res.khatianAndMapSubtotalBdt.toLocaleString()}
            </div>
            <p className="text-[11px] text-[#64748B] mt-1">
              {res.optionalCourierEstimateBdt > 0
                ? `+ ৳${res.optionalCourierEstimateBdt} optional postal courier`
                : 'Digital / Office collection'}
            </p>
          </div>
        </div>

        {/* Itemized Fee Table */}
        <div className="border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#0F172A]">
            Official Ministry of Land Fee Breakdown (ফি বিভাজন)
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-white border-b border-[#E2E8F0] text-[#64748B]">
                <tr>
                  <th className="py-2.5 px-4">Fee Head</th>
                  <th className="py-2.5 px-4">Payment Stage</th>
                  <th className="py-2.5 px-4 text-right">Amount (BDT)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {res.lineItems.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-2.5 px-4">
                      <div className="font-semibold text-[#0F172A]">{item.label}</div>
                      <div className="text-[#64748B]">{item.labelBn}</div>
                    </td>
                    <td className="py-2.5 px-4 text-[#475569]">{item.paymentStage}</td>
                    <td className="py-2.5 px-4 text-right font-mono font-bold tabular-nums text-[#0F172A]">
                      ৳{item.totalAmountBdt.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Required Attachments */}
        <div className="border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#0F172A]">
            Required Documents for e-Mutation ({mutBasis.replace(/_/g, ' ')})
          </div>
          <ul className="divide-y divide-[#E2E8F0]">
            {res.checklist.map((doc) => (
              <li key={doc.id} className="p-3.5 text-xs space-y-0.5">
                <div className="font-semibold text-[#0F172A]">{doc.title}</div>
                <div className="text-[#475569]">{doc.titleBn}</div>
                <div className="text-[11px] text-[#64748B]">{doc.conditionNote}</div>
              </li>
            ))}
          </ul>
        </div>

        <OfficialSourceProvenanceFooter source={res.source} />
      </div>
    );
  }

  // ==========================================
  // 3. BANGLADESH ELECTRICITY BILL & CONNECTION COST CALCULATOR
  // ==========================================
  if (tool.id === 'electricity-bill-calculator') {
    const res = calculateBdElectricityBill({
      utility: elecUtility,
      monthlyUnitsKwh: elecUnitsKwh,
      sanctionedLoadKw: elecLoadKw,
      phaseType: elecPhase,
      meterRentBdt: elecMeterRent,
      estimateNewConnection: true,
    });

    return (
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
          <div>
            <label htmlFor="elec-utility" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Distribution Utility (বিতরণ সংস্থা)
            </label>
            <select
              id="elec-utility"
              value={elecUtility}
              onChange={(e) => setElecUtility(e.target.value as BdElectricityDistributionUtility)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#E2E8F0] rounded-lg font-medium"
            >
              <option value="DESCO">DESCO (Dhaka Electric Supply)</option>
              <option value="DPDC">DPDC (Dhaka Power Distribution)</option>
              <option value="BPDB">BPDB (পিডিবি)</option>
              <option value="NESCO">NESCO (Rajshahi &amp; Rangpur)</option>
              <option value="WZPDCL">WZPDCL (West Zone)</option>
              <option value="BREB_Palli_Bidyut">BREB / Palli Bidyut (পল্লী বিদ্যুৎ)</option>
            </select>
          </div>

          <div>
            <label htmlFor="elec-units" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Monthly Consumed Units (kWh / ইউনিট)
            </label>
            <input
              id="elec-units"
              type="number"
              min={0}
              step={5}
              value={elecUnitsKwh}
              onChange={(e) => setElecUnitsKwh(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg"
            />
          </div>

          <div>
            <label htmlFor="elec-load" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Sanctioned Load (অনুমোদিত লোড · kW)
            </label>
            <input
              id="elec-load"
              type="number"
              min={1}
              max={50}
              value={elecLoadKw}
              onChange={(e) => setElecLoadKw(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg"
            />
          </div>

          <div>
            <label htmlFor="elec-phase" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Meter Phase (সিঙ্গেল / থ্রি-ফেজ)
            </label>
            <select
              id="elec-phase"
              value={elecPhase}
              onChange={(e) => setElecPhase(e.target.value as BdMeterPhaseType)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#E2E8F0] rounded-lg font-medium"
            >
              <option value="single_phase">Single-Phase (230V Residential)</option>
              <option value="three_phase">Three-Phase (400V Residential)</option>
            </select>
          </div>

          <div>
            <label htmlFor="elec-meter-rent" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Optional Meter Rent (মিটার ভাড়া · ৳)
            </label>
            <input
              id="elec-meter-rent"
              type="number"
              min={0}
              max={500}
              value={elecMeterRent}
              onChange={(e) => setElecMeterRent(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg"
            />
          </div>
        </div>

        {/* Summary Bill Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-[#075F53]/30 bg-[#075F53]/5">
            <span className="text-xs font-semibold text-[#075F53]">
              Estimated Monthly Bill (মোট বিদ্যুৎ বিল)
            </span>
            <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
              ৳{res.totalEstimatedMonthlyBillBdt.toLocaleString()}
            </div>
            <p className="text-[11px] text-[#475569] mt-1">
              Effective Avg: ৳{res.averageCostPerUnitBdt}/kWh
            </p>
          </div>

          <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
            <span className="text-xs text-[#64748B]">Pure Energy Charge (এনার্জি চার্জ)</span>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
              ৳{res.energyChargeBdt.toFixed(2)}
            </div>
            <p className="text-[11px] text-[#64748B] mt-1">
              {res.isLifelineApplicable ? 'Lifeline Slab (≤50 kWh)' : 'Telescopic LT-A Slabs'}
            </p>
          </div>

          <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
            <span className="text-xs text-[#64748B]">Demand Charge (ডিমান্ড চার্জ · ৳42/kW)</span>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
              ৳{res.demandChargeBdt.toFixed(2)}
            </div>
            <p className="text-[11px] text-[#64748B] mt-1">
              For {elecLoadKw} kW sanctioned load
            </p>
          </div>

          <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
            <span className="text-xs text-[#64748B]">5% Statutory VAT (৫% ভ্যাট)</span>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#059669] mt-1">
              ৳{res.vatAmountBdt.toFixed(2)}
            </div>
            <p className="text-[11px] text-[#64748B] mt-1">
              On ৳{res.subtotalBeforeVatBdt.toFixed(2)} billed subtotal
            </p>
          </div>
        </div>

        {/* Slab-by-Slab Breakdown Table */}
        <div className="border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#0F172A]">
            BERC LT-A Residential Slab-by-Slab Calculation ({elecUtility})
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left font-mono tabular-nums">
              <thead className="bg-white border-b border-[#E2E8F0] text-[#64748B]">
                <tr>
                  <th className="py-2.5 px-4 font-sans">Tariff Slab</th>
                  <th className="py-2.5 px-4 text-right">Consumed Units (kWh)</th>
                  <th className="py-2.5 px-4 text-right">Rate / Unit (BDT)</th>
                  <th className="py-2.5 px-4 text-right">Slab Charge (BDT)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {res.slabBreakdown.map((row) => (
                  <tr key={row.slabLabel} className="hover:bg-[#F8FAFC]">
                    <td className="py-2 px-4 font-sans font-medium text-[#0F172A]">{row.slabLabel}</td>
                    <td className="py-2 px-4 text-right">{row.unitsInSlabKwh} kWh</td>
                    <td className="py-2 px-4 text-right">৳{row.ratePerUnitBdt.toFixed(2)}</td>
                    <td className="py-2 px-4 text-right font-bold text-[#0F172A]">
                      ৳{row.slabChargeBdt.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* New Connection Official Security Deposit Estimate */}
        <div className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold text-[#0F172A]">
              New Connection Statutory Security Deposit Estimate ({res.connectionEstimate.phaseLabel})
            </h3>
            <span className="font-mono font-bold text-sm text-[#075F53]">
              Official Utility Deposit: ৳{res.connectionEstimate.totalOfficialUtilityDepositBdt.toLocaleString()}
            </span>
          </div>
          <p className="text-[#475569]">
            Security Deposit: ৳{res.connectionEstimate.securityDepositPerKwBdt}/kW × {res.connectionEstimate.sanctionedLoadKw} kW ={' '}
            <strong className="font-mono">৳{res.connectionEstimate.totalSecurityDepositBdt.toLocaleString()}</strong> + Application/Inspection Fee{' '}
            <strong className="font-mono">৳{res.connectionEstimate.applicationAndInspectionFeeBdt}</strong>.
          </p>
          <p className="text-[11px] text-[#64748B]">{res.connectionEstimate.variableExclusionsNote}</p>
        </div>

        <OfficialSourceProvenanceFooter source={res.source} />
      </div>
    );
  }

  // ==========================================
  // 4. BRTA DRIVING LICENCE & RJSC REGISTRATION FEE CALCULATOR
  // ==========================================
  if (tool.id === 'brta-rjsc-fee-calculator') {
    const brtaRes = calculateBrtaDrivingLicenceFee(
      brtaCategory,
      brtaIncludeLearner,
      brtaIncludePostal
    );
    const rjscRes = calculateRjscRegistrationFee(rjscCapitalTier, rjscNamesCount);

    return (
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setBrtaRjscTab('brta')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
                brtaRjscTab === 'brta'
                  ? 'bg-[#075F53] text-white'
                  : 'bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0]'
              }`}
            >
              BRTA Smart Card Driving Licence Fees
            </button>
            <button
              type="button"
              onClick={() => setBrtaRjscTab('rjsc')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
                brtaRjscTab === 'rjsc'
                  ? 'bg-[#075F53] text-white'
                  : 'bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0]'
              }`}
            >
              RJSC Name Clearance &amp; Company Registration
            </button>
          </div>
          <span className="text-xs text-[#64748B]">
            {brtaRjscTab === 'brta'
              ? 'Official BRTA Service Portal (bsp.brta.gov.bd) Schedule'
              : 'Official RJSC (roc.gov.bd) Companies Act Schedule'}
          </span>
        </div>

        {brtaRjscTab === 'brta' ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] items-end">
              <div>
                <label htmlFor="brta-cat" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Driving Licence Application Type
                </label>
                <select
                  id="brta-cat"
                  value={brtaCategory}
                  onChange={(e) => setBrtaCategory(e.target.value as BrtaLicenceServiceCategory)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#E2E8F0] rounded-lg font-medium"
                >
                  <option value="smart_card_non_prof_10yr">
                    Non-Professional Smart Card (১০ বছর মেয়াদী অপেশাদার — ৳4,542)
                  </option>
                  <option value="smart_card_prof_5yr">
                    Professional Smart Card (৫ বছর মেয়াদী পেশাদার — ৳2,817)
                  </option>
                  <option value="learner_1_cat">
                    Learner Licence — 1 Category (১ ক্যাটাগরি লার্নার — ৳518)
                  </option>
                  <option value="learner_2_cat">
                    Learner Licence — 2 Categories (২ ক্যাটাগরি লার্নার — ৳748)
                  </option>
                  <option value="renewal_non_prof_10yr">
                    Non-Professional 10-Yr Renewal (অপেশাদার নবায়ন — ৳4,212)
                  </option>
                  <option value="renewal_prof_5yr">
                    Professional 5-Yr Renewal (পেশাদার নবায়ন — ৳2,487)
                  </option>
                </select>
              </div>

              <div className="pb-1.5">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0F172A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={brtaIncludeLearner}
                    onChange={(e) => setBrtaIncludeLearner(e.target.checked)}
                    className="w-4 h-4 accent-[#075F53] rounded"
                  />
                  <span>Add 2-Category Learner Fee (+৳748)</span>
                </label>
              </div>

              <div className="pb-1.5">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0F172A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={brtaIncludePostal}
                    onChange={(e) => setBrtaIncludePostal(e.target.checked)}
                    className="w-4 h-4 accent-[#075F53] rounded"
                  />
                  <span>Include Smart Card Postal Delivery (+৳60)</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl border border-[#075F53]/30 bg-[#075F53]/5">
                <span className="text-xs font-semibold text-[#075F53]">
                  Total BRTA Portal Payable (১৫% ভ্যাটসহ)
                </span>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
                  ৳{brtaRes.totalBrtaPortalPayableBdt.toLocaleString()}
                </div>
                <p className="text-[11px] text-[#475569] mt-1">{brtaRes.validityLabel}</p>
              </div>

              <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
                <span className="text-xs text-[#64748B]">Net BRTA Base Fee (মূল ফি)</span>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
                  ৳{brtaRes.baseFeeBdt.toLocaleString()}
                </div>
                <p className="text-[11px] text-[#64748B] mt-1">Before 15% VAT</p>
              </div>

              <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
                <span className="text-xs text-[#64748B]">15% Statutory VAT (১৫% ভ্যাট)</span>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#059669] mt-1">
                  ৳{brtaRes.vatAmountBdt.toLocaleString()}
                </div>
                <p className="text-[11px] text-[#64748B] mt-1">
                  {brtaRes.postalDeliveryFeeBdt > 0 ? '+ ৳60 Postal Courier' : 'No postal courier'}
                </p>
              </div>

              <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
                <span className="text-xs text-[#64748B]">Separate Hospital Dope Test Fee</span>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
                  ৳{brtaRes.separateDopeTestHospitalFeeEstimateBdt.toLocaleString()}
                </div>
                <p className="text-[11px] text-[#64748B] mt-1">Paid directly at designated hospital</p>
              </div>
            </div>

            <div className="border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#0F172A]">
                BRTA Required Documents Checklist ({brtaRes.serviceLabelBn})
              </div>
              <ul className="divide-y divide-[#E2E8F0]">
                {brtaRes.checklist.map((doc) => (
                  <li key={doc.id} className="p-3.5 text-xs space-y-0.5">
                    <div className="font-semibold text-[#0F172A]">{doc.title}</div>
                    <div className="text-[#475569]">{doc.titleBn}</div>
                    <div className="text-[11px] text-[#64748B]">{doc.conditionNote}</div>
                  </li>
                ))}
              </ul>
            </div>

            <OfficialSourceProvenanceFooter source={brtaRes.source} />
          </>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <div>
                <label htmlFor="rjsc-cap" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Authorized Share Capital Tier (অনুমোদিত মূলধন স্তর)
                </label>
                <select
                  id="rjsc-cap"
                  value={rjscCapitalTier}
                  onChange={(e) => setRjscCapitalTier(e.target.value as RjscAuthorizedCapitalTier)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#E2E8F0] rounded-lg font-medium"
                >
                  <option value="up_to_10_lakh">Up to BDT 10 Lakh (১০ লক্ষ টাকা পর্যন্ত)</option>
                  <option value="above_10_lakh_to_30_lakh">BDT 10 Lakh – 30 Lakh (৩০ লক্ষ টাকা পর্যন্ত)</option>
                  <option value="above_30_lakh_to_50_lakh">BDT 30 Lakh – 50 Lakh (৫০ লক্ষ টাকা পর্যন্ত)</option>
                  <option value="above_50_lakh_to_1_crore">BDT 50 Lakh – 1 Crore (১ কোটি টাকা পর্যন্ত)</option>
                  <option value="above_1_crore_to_3_crore">BDT 1 Crore – 3 Crore (৩ কোটি টাকা পর্যন্ত)</option>
                </select>
              </div>

              <div>
                <label htmlFor="rjsc-names" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Proposed Company Names for Clearance (৳600 + 15% VAT / Name)
                </label>
                <input
                  id="rjsc-names"
                  type="number"
                  min={1}
                  max={5}
                  value={rjscNamesCount}
                  onChange={(e) => setRjscNamesCount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl border border-[#075F53]/30 bg-[#075F53]/5">
                <span className="text-xs font-semibold text-[#075F53]">
                  Total Statutory RJSC &amp; Stamp Cost
                </span>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
                  ৳{rjscRes.totalStatutoryRjscCostBdt.toLocaleString()}
                </div>
                <p className="text-[11px] text-[#475569] mt-1">Includes 15% VAT &amp; Stamp Duty</p>
              </div>

              <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
                <span className="text-xs text-[#64748B]">Name Clearance (With 15% VAT)</span>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
                  ৳{(rjscRes.nameClearanceBaseBdt + rjscRes.nameClearanceVatBdt).toLocaleString()}
                </div>
                <p className="text-[11px] text-[#64748B] mt-1">
                  Base ৳{rjscRes.nameClearanceBaseBdt} + VAT ৳{rjscRes.nameClearanceVatBdt}
                </p>
              </div>

              <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
                <span className="text-xs text-[#64748B]">RJSC Filing &amp; Reg Fee (+15% VAT)</span>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
                  ৳{(rjscRes.registrationAndFilingFeeBaseBdt + rjscRes.registrationAndFilingVatBdt).toLocaleString()}
                </div>
                <p className="text-[11px] text-[#64748B] mt-1">
                  Base ৳{rjscRes.registrationAndFilingFeeBaseBdt} + VAT ৳{rjscRes.registrationAndFilingVatBdt}
                </p>
              </div>

              <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
                <span className="text-xs text-[#64748B]">MoA / AoA Govt Stamp Duty</span>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#059669] mt-1">
                  ৳{rjscRes.govtStampDutyBdt.toLocaleString()}
                </div>
                <p className="text-[11px] text-[#64748B] mt-1">Treasury Stamp (VAT-exempt)</p>
              </div>
            </div>

            <OfficialSourceProvenanceFooter source={rjscRes.source} />
          </>
        )}
      </div>
    );
  }

  // ==========================================
  // 5. CITIZEN SERVICE READINESS, ELIGIBILITY & WORKING-DAY DEADLINE CHECKER
  // ==========================================
  if (tool.id === 'govt-service-readiness-checker') {
    const pccRes = evaluatePoliceClearanceReadiness({
      hasValidPassport: pccValidPassport,
      passportRemainingMonths: pccMonthsLeft,
      addressMatchesPoliceJurisdiction: pccAddressMatch,
      applicantCurrentlyAbroad: pccAbroad,
      hasEmbassyAttestedPassportCopy: pccEmbassyAttested,
    });

    const bdrisRes = evaluateBdrisCorrectionReadiness({
      is17DigitOnlineRecord: bdris17Digit,
      correctionTargets: {
        correctSelfOrParentName: bdrisFixName,
        correctDateOfBirth: bdrisFixDob,
        correctAddressOrOther: bdrisFixAddr,
      },
      requestBilingualCertificateCopy: bdrisBilingual,
    });

    const oaaRes = evaluateOldAgeAllowanceEligibility({
      gender: oaaGender,
      ageYears: oaaAge,
      annualPersonalIncomeBdt: oaaIncome,
      isGovernmentPensioner: oaaPensioner,
      receivesOtherRecurringGovtCashAllowance: oaaOtherGrant,
    });

    const dlRes = calculateBdWorkingDayDeadline(dlStartIso, dlWorkingDays);

    return (
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        {/* Service Module Selector */}
        <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-4">
          {[
            { id: 'police_clearance' as const, label: 'Police Clearance (৳500 Challan)' },
            { id: 'bdris_correction' as const, label: 'BDRIS Birth Correction (জন্ম নিবন্ধন সংশোধন)' },
            { id: 'old_age_allowance' as const, label: 'Old Age Allowance (বয়স্ক ভাতা যাচাই)' },
            { id: 'mofa_attestation_bmet' as const, label: 'MOFA Attestation & BMET / Fire-DoE' },
            { id: 'working_day_deadline' as const, label: 'Govt Working-Day Deadline (কর্মদিবস হিসাব)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setReadinessTab(tab.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors ${
                readinessTab === tab.id
                  ? 'bg-[#075F53] text-white'
                  : 'bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 5A. POLICE CLEARANCE READINESS */}
        {readinessTab === 'police_clearance' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <div>
                <label htmlFor="pcc-months" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Passport Remaining Validity (Months · পাসপোর্টের মেয়াদ)
                </label>
                <input
                  id="pcc-months"
                  type="number"
                  min={0}
                  max={120}
                  value={pccMonthsLeft}
                  onChange={(e) => setPccMonthsLeft(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg"
                />
              </div>

              <div className="flex flex-col justify-center space-y-2 text-xs">
                <label className="inline-flex items-center gap-2 font-medium text-[#0F172A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pccValidPassport}
                    onChange={(e) => setPccValidPassport(e.target.checked)}
                    className="w-4 h-4 accent-[#075F53] rounded"
                  />
                  <span>Applicant holds an active Bangladeshi Passport</span>
                </label>
                <label className="inline-flex items-center gap-2 font-medium text-[#0F172A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pccAddressMatch}
                    onChange={(e) => setPccAddressMatch(e.target.checked)}
                    className="w-4 h-4 accent-[#075F53] rounded"
                  />
                  <span>Present or Permanent address is inside verifying Thana</span>
                </label>
              </div>

              <div className="flex flex-col justify-center space-y-2 text-xs">
                <label className="inline-flex items-center gap-2 font-medium text-[#0F172A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pccAbroad}
                    onChange={(e) => setPccAbroad(e.target.checked)}
                    className="w-4 h-4 accent-[#075F53] rounded"
                  />
                  <span>Applicant is currently residing abroad (প্রবাসী)</span>
                </label>
                {pccAbroad && (
                  <label className="inline-flex items-center gap-2 font-medium text-[#0F172A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pccEmbassyAttested}
                      onChange={(e) => setPccEmbassyAttested(e.target.checked)}
                      className="w-4 h-4 accent-[#075F53] rounded"
                    />
                    <span>Passport bio-page attested by BD Embassy / High Commission</span>
                  </label>
                )}
              </div>
            </div>

            <div
              className={`p-5 rounded-xl border ${
                pccRes.outcome === 'potentially_meets_published_conditions'
                  ? 'bg-[#059669]/5 border-[#059669]/30'
                  : 'bg-[#D97706]/10 border-[#D97706]/30'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-start gap-2 min-w-0">
                  {pccRes.outcome === 'potentially_meets_published_conditions' ? (
                    <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
                  )}
                  <span className="text-sm font-bold text-[#0F172A] break-words min-w-0">
                    {pccRes.outcomeBadgeLabel}{' '}
                    <span className="font-mono text-xs font-normal text-[#475569] break-all">
                      ({pccRes.outcome})
                    </span>
                  </span>
                </div>
                <span className="text-xs font-mono font-bold text-[#0F172A] break-words">
                  Statutory Fee: ৳{pccRes.statutoryFeeBdt} · {pccRes.challanOrPortalCode}
                </span>
              </div>
              <p className="text-xs text-[#475569] mt-2">{pccRes.summaryExplanation}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {pccRes.checkedConditions.map((c) => (
                <div key={c.id} className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs space-y-1">
                  <div className="flex items-center justify-between font-semibold text-[#0F172A]">
                    <span>{c.conditionLabel}</span>
                    <span className={c.passed ? 'text-[#059669]' : 'text-[#DC2626]'}>
                      {c.passed ? 'PASS' : 'CHECK'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#64748B]">{c.detail}</p>
                </div>
              ))}
            </div>

            <OfficialSourceProvenanceFooter source={pccRes.source} />
          </div>
        )}

        {/* 5B. BDRIS BIRTH CERTIFICATE CORRECTION */}
        {readinessTab === 'bdris_correction' && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2">
                <span className="font-semibold text-[#0F172A] block">
                  1. Birth Record Format (নিবন্ধনের ধরন)
                </span>
                <label className="inline-flex items-center gap-2 font-medium text-[#0F172A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bdris17Digit}
                    onChange={(e) => setBdris17Digit(e.target.checked)}
                    className="w-4 h-4 accent-[#075F53] rounded"
                  />
                  <span>I have a 17-Digit Online BDRIS Birth Registration Number</span>
                </label>
                <label className="inline-flex items-center gap-2 font-medium text-[#0F172A] cursor-pointer block">
                  <input
                    type="checkbox"
                    checked={bdrisBilingual}
                    onChange={(e) => setBdrisBilingual(e.target.checked)}
                    className="w-4 h-4 accent-[#075F53] rounded"
                  />
                  <span>Include Bilingual (Bangla &amp; English) Certificate Reprint (+৳100)</span>
                </label>
              </div>

              <div className="space-y-2">
                <span className="font-semibold text-[#0F172A] block">
                  2. Fields to Correct (সংশোধনের বিষয়)
                </span>
                <label className="inline-flex items-center gap-2 font-medium text-[#0F172A] cursor-pointer block">
                  <input
                    type="checkbox"
                    checked={bdrisFixDob}
                    onChange={(e) => setBdrisFixDob(e.target.checked)}
                    className="w-4 h-4 accent-[#075F53] rounded"
                  />
                  <span>Date of Birth Correction (জন্ম তারিখ সংশোধন · ৳100)</span>
                </label>
                <label className="inline-flex items-center gap-2 font-medium text-[#0F172A] cursor-pointer block">
                  <input
                    type="checkbox"
                    checked={bdrisFixName}
                    onChange={(e) => setBdrisFixName(e.target.checked)}
                    className="w-4 h-4 accent-[#075F53] rounded"
                  />
                  <span>Self / Father / Mother Name Correction (নাম সংশোধন · ৳50)</span>
                </label>
                <label className="inline-flex items-center gap-2 font-medium text-[#0F172A] cursor-pointer block">
                  <input
                    type="checkbox"
                    checked={bdrisFixAddr}
                    onChange={(e) => setBdrisFixAddr(e.target.checked)}
                    className="w-4 h-4 accent-[#075F53] rounded"
                  />
                  <span>Address / Other Information Correction (ঠিকানা সংশোধন · ৳50)</span>
                </label>
              </div>
            </div>

            <div className="p-5 rounded-xl border border-[#075F53]/30 bg-[#075F53]/5 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-xs font-semibold text-[#075F53] break-words block">
                  {bdrisRes.outcomeBadgeLabel}{' '}
                  <span className="font-mono font-normal break-all">({bdrisRes.outcome})</span>
                </span>
                <p className="text-xs text-[#0F172A] mt-1">{bdrisRes.summaryExplanation}</p>
              </div>
              {bdrisRes.statutoryFeeBdt !== null && (
                <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A]">
                  ৳{bdrisRes.statutoryFeeBdt}
                </div>
              )}
            </div>

            <div className="border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#0F172A]">
                Supporting Evidence Required on bdris.gov.bd
              </div>
              <ul className="divide-y divide-[#E2E8F0]">
                {bdrisRes.requiredDocuments.map((doc) => (
                  <li key={doc.id} className="p-3.5 text-xs space-y-0.5">
                    <div className="font-semibold text-[#0F172A]">{doc.title}</div>
                    <div className="text-[#475569]">{doc.titleBn}</div>
                    <div className="text-[11px] text-[#64748B]">{doc.conditionNote}</div>
                  </li>
                ))}
              </ul>
            </div>

            <OfficialSourceProvenanceFooter source={bdrisRes.source} />
          </div>
        )}

        {/* 5C. OLD AGE ALLOWANCE PRELIMINARY ELIGIBILITY */}
        {readinessTab === 'old_age_allowance' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <div>
                <label htmlFor="oaa-gender" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Citizen Gender (লিঙ্গ · মিনিমাম বয়স: পুরুষ ৬৫, নারী ৬২)
                </label>
                <select
                  id="oaa-gender"
                  value={oaaGender}
                  onChange={(e) => setOaaGender(e.target.value as 'male' | 'female')}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#E2E8F0] rounded-lg font-medium"
                >
                  <option value="male">Male Citizen (পুরুষ — Statutory Min 65 Years)</option>
                  <option value="female">Female Citizen (নারী — Statutory Min 62 Years)</option>
                </select>
              </div>

              <div>
                <label htmlFor="oaa-age" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Completed Age on NID (বয়স - বছর)
                </label>
                <input
                  id="oaa-age"
                  type="number"
                  min={18}
                  max={120}
                  value={oaaAge}
                  onChange={(e) => setOaaAge(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg"
                />
              </div>

              <div>
                <label htmlFor="oaa-income" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Estimated Annual Personal Income (বার্ষিক আয় · BDT)
                </label>
                <input
                  id="oaa-income"
                  type="number"
                  min={0}
                  step={500}
                  value={oaaIncome}
                  onChange={(e) => setOaaIncome(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-xs">
              <label className="inline-flex items-center gap-2 font-medium text-[#0F172A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={oaaPensioner}
                  onChange={(e) => setOaaPensioner(e.target.checked)}
                  className="w-4 h-4 accent-[#075F53] rounded"
                />
                <span>Receives a regular Government Employee Pension</span>
              </label>
              <label className="inline-flex items-center gap-2 font-medium text-[#0F172A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={oaaOtherGrant}
                  onChange={(e) => setOaaOtherGrant(e.target.checked)}
                  className="w-4 h-4 accent-[#075F53] rounded"
                />
                <span>Receives another recurring government cash grant / VGD card</span>
              </label>
            </div>

            <div
              className={`p-5 rounded-xl border ${
                oaaRes.outcome === 'potentially_meets_published_conditions'
                  ? 'bg-[#059669]/5 border-[#059669]/30'
                  : 'bg-[#DC2626]/5 border-[#DC2626]/30'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#0F172A] break-words min-w-0">
                  {oaaRes.outcomeBadgeLabel}{' '}
                  <span className="font-mono text-xs font-normal text-[#475569] break-all">
                    ({oaaRes.outcome})
                  </span>
                </span>
                <span className="text-xs font-mono text-[#059669] font-semibold">
                  Application Fee: Free (BDT 0)
                </span>
              </div>
              <p className="text-xs text-[#475569] mt-2 leading-relaxed">{oaaRes.summaryExplanation}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {oaaRes.checkedConditions.map((c) => (
                <div key={c.id} className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs space-y-1">
                  <div className="flex items-center justify-between font-semibold text-[#0F172A]">
                    <span>{c.conditionLabel}</span>
                    <span className={c.passed ? 'text-[#059669]' : 'text-[#DC2626]'}>
                      {c.passed ? 'MET' : 'NOT MET'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#64748B]">{c.detail}</p>
                </div>
              ))}
            </div>

            <OfficialSourceProvenanceFooter source={oaaRes.source} />
          </div>
        )}

        {/* 5D. MOFA DOCUMENT ATTESTATION, BMET MIGRANT & FIRE/DOE BUSINESS CHECKLIST */}
        {readinessTab === 'mofa_attestation_bmet' && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-2">
                <h3 className="font-bold text-[#0F172A]">
                  1. MOFA Document Attestation Sequence (পররাষ্ট্র মন্ত্রণালয় সত্যায়ন)
                </h3>
                <ol className="list-decimal list-inside space-y-1.5 text-[#475569]">
                  <li>Issuing Education Board / University Registrar verification of original transcript &amp; certificate.</li>
                  <li>Ministry of Education (MoE) or University Grants Commission (UGC) endorsement.</li>
                  <li>Ministry of Foreign Affairs (MOFA) Consular Section / Online Apostille submission (mofa.gov.bd).</li>
                  <li>Foreign Embassy / High Commission legalization (if non-Apostille destination country).</li>
                </ol>
              </div>

              <div className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-2">
                <h3 className="font-bold text-[#0F172A]">
                  2. BMET / WEWB Migrant Departure Readiness (প্রবাসী কর্মী ছাড়পত্র)
                </h3>
                <ul className="list-disc list-inside space-y-1.5 text-[#475569]">
                  <li>Passport with minimum 6 months validity + verified Employment Visa.</li>
                  <li>BMET Database Registration &amp; Pre-Departure Orientation (PDO) certificate.</li>
                  <li>GAMCA / Approved Medical Center Fitness Certificate &amp; Fingerprinting.</li>
                  <li>WEWB Wage Earners Welfare Board insurance &amp; BMET Smart Card clearance (bmet.gov.bd).</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-2">
                <h3 className="font-bold text-[#0F172A]">
                  3. Fire Licence &amp; DoE Environmental Clearance (FSCD / DoE)
                </h3>
                <ul className="list-disc list-inside space-y-1.5 text-[#475569]">
                  <li>Valid Trade Licence, TIN/BIN Certificate, and Ownership Deed / Rental Agreement.</li>
                  <li>Building Layout &amp; Fire Exit / Extinguisher Plan (for FSCD inspection at fireservice.gov.bd).</li>
                  <li>DoE Industry Category Self-Check (ecc.doe.gov.bd): Green, Orange-A, Orange-B, or Red (EMP/EIA required for Orange-B &amp; Red).</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* 5E. BANGLADESH GOVERNMENT WORKING-DAY DEADLINE CALCULATOR */}
        {readinessTab === 'working_day_deadline' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] items-end">
              <div>
                <label htmlFor="dl-start" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Application / Biometric Submission Date
                </label>
                <input
                  id="dl-start"
                  type="date"
                  value={dlStartIso}
                  onChange={(e) => setDlStartIso(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg"
                />
              </div>

              <div>
                <label htmlFor="dl-days" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Citizen Charter Working Days (কর্মদিবস)
                </label>
                <input
                  id="dl-days"
                  type="number"
                  min={1}
                  max={180}
                  value={dlWorkingDays}
                  onChange={(e) => setDlWorkingDays(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E2E8F0] rounded-lg"
                />
              </div>

              <div className="flex flex-wrap gap-1.5 pb-0.5">
                {[
                  { label: 'e-Passport Express (7d)', days: 7 },
                  { label: 'e-Passport Regular (15d)', days: 15 },
                  { label: 'e-Mutation (28d)', days: 28 },
                ].map((preset) => (
                  <button
                    key={preset.days}
                    type="button"
                    onClick={() => setDlWorkingDays(preset.days)}
                    className="px-2.5 py-1.5 text-[11px] font-semibold bg-white border border-[#E2E8F0] hover:border-[#075F53] rounded-lg text-[#0F172A]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {dlRes.valid && (
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl border border-[#075F53]/30 bg-[#075F53]/5">
                  <span className="text-xs font-semibold text-[#075F53] flex items-center gap-1">
                    <CalendarDays className="w-3.5 h-3.5" />
                    <span>Expected Completion Date</span>
                  </span>
                  <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
                    {dlRes.expectedCompletionDateIso}
                  </div>
                  <p className="text-[11px] text-[#475569] mt-1">
                    {dlRes.expectedCompletionDayName} (Asia/Dhaka Sun–Thu Week)
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
                  <span className="text-xs text-[#64748B]">Working Days Counted</span>
                  <div className="text-2xl font-bold font-mono tabular-nums text-[#059669] mt-1">
                    {dlRes.workingDaysAdded} days
                  </div>
                  <p className="text-[11px] text-[#64748B] mt-1">Sunday–Thursday office days</p>
                </div>

                <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
                  <span className="text-xs text-[#64748B]">Fri–Sat Weekends Skipped</span>
                  <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
                    {dlRes.weekendDaysSkipped} days
                  </div>
                  <p className="text-[11px] text-[#64748B] mt-1">Official Bangladesh weekend</p>
                </div>

                <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
                  <span className="text-xs text-[#64748B]">Total Calendar Days</span>
                  <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-1">
                    {dlRes.totalCalendarDaysElapsed} days
                  </div>
                  <p className="text-[11px] text-[#64748B] mt-1">
                    {dlRes.publicHolidaysSkipped.length} gazetted holiday(s) skipped
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return null;
}
