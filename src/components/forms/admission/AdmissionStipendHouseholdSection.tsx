/**
 * Admission Form Section 5 (Stipend, Account Owner, BB Scheduled Banks/MFS/BEFTN Routing)
 * & Section 6 (Household Socioeconomic Assessment — All 8 Rows with Provenance & Rural/Urban Presets).
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Building, CheckCircle2, Info, Landmark, Smartphone } from 'lucide-react';
import {
  type AdmissionFormData,
  resolveAccountOwnerEnglishName,
} from '../../../data/admissionFormSchema';
import {
  HOUSEHOLD_RULE_TABLE,
  type HouseholdFieldKey,
  type HouseholdPresetContext,
  applyHouseholdPresetSwitch,
} from '../../../data/admissionHouseholdRules';
import {
  type BdBankBranchRecord,
  type BdBankBranchShard,
  type BdMfsProvider,
  type BdScheduledBank,
  findBankByNameOrId,
  loadBranchesForBank,
  loadMfsProviders,
  loadScheduledBanks,
  searchBranches,
  validateBeftnRoutingNumber,
} from '../../../utils/bangladeshBankService';
import {
  DigitIdInput,
  ScriptAwareNameInput,
  validateAccountNumber,
} from '../SharedFormControls';

export interface AdmissionStipendHouseholdSectionProps {
  formData: AdmissionFormData;
  setFormData: React.Dispatch<React.SetStateAction<AdmissionFormData>>;
  locale: 'bn' | 'en';
}

const INPUT_CLASS =
  'w-full min-h-[44px] px-3 py-2 text-sm text-[#151B18] bg-white border border-[#CBD5D0] rounded-lg focus:outline-none focus:border-[#075F53] focus:ring-2 focus:ring-[#075F53]/20 disabled:bg-[#F5F7F6] disabled:text-[#64748B]';
const LABEL_CLASS = 'block text-xs font-semibold text-[#151B18] mb-1';

function toggleValue(list: string[], item: string): string[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

const EDU_LABELS: Record<string, { bn: string; en: string }> = {
  illiterate: { bn: 'নিরক্ষর', en: 'Illiterate' },
  primary: { bn: 'প্রাথমিক', en: 'Primary' },
  secondary: { bn: 'মাধ্যমিক', en: 'Secondary' },
  hsc: { bn: 'উচ্চ মাধ্যমিক', en: 'HSC' },
  graduate_plus: { bn: 'স্নাতক বা তদূর্ধ্ব', en: 'Graduate+' },
};

export const AdmissionStipendHouseholdSection: React.FC<AdmissionStipendHouseholdSectionProps> = ({
  formData,
  setFormData,
  locale,
}) => {
  const isBn = locale === 'bn';

  // Lazy-loaded Bangladesh Bank scheduled banks & MFS rosters (fetched only when this section mounts)
  const [banks, setBanks] = useState<BdScheduledBank[]>([]);
  const [banksEffectiveDate, setBanksEffectiveDate] = useState<string>('');
  const [mfsProviders, setMfsProviders] = useState<BdMfsProvider[]>([]);
  const [branchShard, setBranchShard] = useState<BdBankBranchShard | null>(null);
  const [branchLoading, setBranchLoading] = useState(false);
  const [branchSearch, setBranchSearch] = useState('');
  const [pendingOwnerSwitch, setPendingOwnerSwitch] = useState<'' | 'father' | 'mother' | 'student' | null>(null);
  const branchSeqRef = useRef(0);

  useEffect(() => {
    let active = true;
    loadScheduledBanks()
      .then((res) => {
        if (active) {
          setBanks(res.banks);
          setBanksEffectiveDate(res.effectiveDate);
        }
      })
      .catch(() => {});
    loadMfsProviders()
      .then((res) => {
        if (active) setMfsProviders(res.providers);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Lazy-load per-bank BEFTN routing branch shard when a bank is selected
  useEffect(() => {
    if (
      formData.financialServiceType === 'mobile_banking' ||
      !formData.bankId
    ) {
      setBranchShard(null);
      setBranchLoading(false);
      return;
    }
    const seq = ++branchSeqRef.current;
    const controller = new AbortController();
    setBranchLoading(true);
    loadBranchesForBank(formData.bankId, { signal: controller.signal })
      .then((shard) => {
        if (seq !== branchSeqRef.current) return;
        setBranchShard(shard);
        setBranchLoading(false);
      })
      .catch(() => {
        if (seq !== branchSeqRef.current) return;
        setBranchShard(null);
        setBranchLoading(false);
      });
    return () => {
      controller.abort();
    };
  }, [formData.bankId, formData.financialServiceType]);

  const filteredBranches = useMemo(() => {
    if (!branchShard) return [];
    return searchBranches(branchShard.branches, branchSearch);
  }, [branchShard, branchSearch]);

  const routingValidation = useMemo(
    () => validateBeftnRoutingNumber(formData.bankRoutingNo),
    [formData.bankRoutingNo]
  );

  // ---------- Stipend Checkbox Toggle ----------
  const handleToggleAssistance = (code: string) => {
    setFormData((prev) => {
      let nextList: string[];
      if (code === 'none') {
        nextList = prev.specialAssistance.includes('none') ? [] : ['none'];
      } else {
        const withoutNone = prev.specialAssistance.filter((x) => x !== 'none');
        nextList = toggleValue(withoutNone, code);
      }
      return {
        ...prev,
        specialAssistance: nextList,
        stipendTouched: true,
      };
    });
  };

  // ---------- Account Owner Switching (Protects Unsaved Account Details) ----------
  const applyOwnerSwitch = (nextOwner: '' | 'father' | 'mother' | 'student') => {
    setPendingOwnerSwitch(null);
    setFormData((prev) => {
      const ownerEn = resolveAccountOwnerEnglishName(prev, nextOwner);
      return {
        ...prev,
        accountOwner: nextOwner,
        accountHolderName: ownerEn,
        accountHolderManuallyEdited: false,
        // Clear previous owner's account details when switching owners
        accountNumber: '',
        bankId: '',
        bankOrMfsName: '',
        bankBranch: '',
        agentOutletName: '',
        bankRoutingNo: '',
      };
    });
    setBranchSearch('');
  };

  const handleSelectOwner = (nextOwner: '' | 'father' | 'mother' | 'student') => {
    if (nextOwner === formData.accountOwner) return;
    const hasAccountEdits = Boolean(
      formData.accountNumber.trim() ||
        formData.bankOrMfsName.trim() ||
        formData.bankBranch.trim() ||
        formData.bankRoutingNo.trim() ||
        formData.accountHolderManuallyEdited
    );
    if (formData.accountOwner && hasAccountEdits) {
      setPendingOwnerSwitch(nextOwner);
      return;
    }
    applyOwnerSwitch(nextOwner);
  };

  const ownerSourceEnglishName = useMemo(
    () => resolveAccountOwnerEnglishName(formData, formData.accountOwner),
    [formData]
  );

  // ---------- Financial Channel & Bank/MFS Selection ----------
  const handleServiceTypeChange = (nextType: '' | 'online_bank' | 'agent_bank' | 'mobile_banking') => {
    setFormData((prev) => ({
      ...prev,
      financialServiceType: nextType,
      bankId: '',
      bankOrMfsName: '',
      bankBranch: '',
      agentOutletName: '',
      bankRoutingNo: '',
    }));
    setBranchSearch('');
  };

  const handleBankInput = (raw: string) => {
    if (formData.financialServiceType === 'mobile_banking') {
      const matchedMfs = mfsProviders.find(
        (m) =>
          m.id === raw ||
          m.nameEn.toLowerCase() === raw.trim().toLowerCase() ||
          m.nameBn === raw.trim()
      );
      setFormData((prev) => ({
        ...prev,
        bankId: matchedMfs?.id || '',
        bankOrMfsName: matchedMfs ? (isBn ? matchedMfs.nameBn : matchedMfs.nameEn) : raw,
        bankBranch: '',
        agentOutletName: '',
        bankRoutingNo: '',
      }));
      return;
    }

    const matchedBank = findBankByNameOrId(banks, raw);
    setFormData((prev) => {
      const bankChanged = matchedBank ? matchedBank.id !== prev.bankId : raw !== prev.bankOrMfsName;
      return {
        ...prev,
        bankId: matchedBank?.id || '',
        bankOrMfsName: matchedBank ? (isBn ? matchedBank.nameBn : matchedBank.nameEn) : raw,
        // Changing bank ALWAYS clears stale branch, outlet, and routing selection!
        bankBranch: bankChanged ? '' : prev.bankBranch,
        agentOutletName: bankChanged ? '' : prev.agentOutletName,
        bankRoutingNo: bankChanged ? '' : prev.bankRoutingNo,
      };
    });
    setBranchSearch('');
  };

  const handleSelectBranch = (branch: BdBankBranchRecord) => {
    setFormData((prev) => ({
      ...prev,
      bankBranch: isBn
        ? `${branch.branchNameBn}, ${branch.districtBn}`
        : `${branch.branchNameEn}, ${branch.districtEn}`,
      bankRoutingNo: branch.routingNumber,
    }));
  };

  // ---------- Household Field Updaters with Provenance Tracking ----------
  const updateHouseholdField = <K extends HouseholdFieldKey>(
    field: K,
    val: AdmissionFormData[K]
  ) => {
    setFormData((prev) => {
      const isEmpty = Array.isArray(val) ? val.length === 0 : !String(val || '').trim();
      return {
        ...prev,
        [field]: val,
        householdMeta: {
          ...prev.householdMeta,
          [field]: isEmpty
            ? { provenance: 'unknown', confirmed: false }
            : { provenance: 'manual_override', confirmed: true },
        },
      };
    });
  };

  const confirmSuggestion = (field: HouseholdFieldKey) => {
    setFormData((prev) => ({
      ...prev,
      householdMeta: {
        ...prev.householdMeta,
        [field]: { provenance: 'confirmed_suggestion', confirmed: true },
      },
    }));
  };

  const confirmAllSuggestions = () => {
    setFormData((prev) => {
      const nextMeta = { ...prev.householdMeta };
      (Object.keys(nextMeta) as HouseholdFieldKey[]).forEach((k) => {
        if (nextMeta[k]?.provenance === 'preset_suggestion' && !nextMeta[k].confirmed) {
          nextMeta[k] = { provenance: 'confirmed_suggestion', confirmed: true };
        }
      });
      return { ...prev, householdMeta: nextMeta };
    });
  };

  const handlePresetSwitch = (preset: HouseholdPresetContext) => {
    setFormData((prev) => {
      const { nextValues, nextMeta } = applyHouseholdPresetSwitch(prev, prev.householdMeta, preset);
      return {
        ...nextValues,
        householdPreset: preset,
        householdMeta: nextMeta,
      };
    });
  };

  const renderFieldBadge = (field: HouseholdFieldKey, hasValue: boolean) => {
    const meta = formData.householdMeta[field];
    if (meta?.provenance === 'preset_suggestion' && !meta.confirmed) {
      return (
        <span className="inline-flex items-center gap-1.5">
          <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-amber-100 text-amber-900">
            {isBn ? 'নিশ্চিত করুন' : 'Confirm'}
          </span>
          <button
            type="button"
            onClick={() => confirmSuggestion(field)}
            data-testid={`confirm-hh-${field}`}
            className="text-[11px] font-semibold text-[#075F53] underline underline-offset-2 hover:text-[#054A41]"
          >
            {isBn ? 'সঠিক' : 'Confirm'}
          </button>
        </span>
      );
    }
    if (!hasValue) {
      return (
        <span className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-slate-100 text-slate-600">
          {isBn ? 'তথ্য দিন' : 'Add info'}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700">
        <CheckCircle2 className="w-3 h-3" />
        {isBn ? 'নিশ্চিত' : 'Confirmed'}
      </span>
    );
  };

  const unconfirmedSuggestionCount = useMemo(
    () =>
      Object.values(formData.householdMeta).filter(
        (m) => m.provenance === 'preset_suggestion' && !m.confirmed
      ).length,
    [formData.householdMeta]
  );

  const fatherEduText = formData.father.education
    ? EDU_LABELS[formData.father.education]?.[isBn ? 'bn' : 'en']
    : isBn
      ? 'সেকশন ৩-এ দেওয়া হয়নি'
      : 'Not entered in Section 3';
  const motherEduText = formData.mother.education
    ? EDU_LABELS[formData.mother.education]?.[isBn ? 'bn' : 'en']
    : isBn
      ? 'সেকশন ৩-এ দেওয়া হয়নি'
      : 'Not entered in Section 3';

  return (
    <div className="space-y-6">
      {/* ================= SECTION 5: STIPEND & FINANCIAL ACCOUNT (HSP-MIS) ================= */}
      <div className="p-4 bg-[#F5F7F6] border border-[#D9E2DE] rounded-xl space-y-4">
        <div>
          <h3 className="text-sm font-bold text-[#151B18]">
            {isBn
              ? '৫. বিশেষ সহায়তা ও উপবৃত্তি (HSP-MIS) — আবেদনের ঐচ্ছিক তথ্য'
              : '5. Special Assistance & Stipend (HSP-MIS) — Application Request'}
          </h3>
          <p className="text-xs text-[#4E5B55] mt-0.5">
            {isBn
              ? 'এটি কেবল আবেদনের পছন্দ নির্দেশ করে — উপবৃত্তি অনুমোদন বা যোগ্যতা যাচাই বিদ্যালয় ও সংশ্লিষ্ট কর্তৃপক্ষ করবে।'
              : 'Records the applicant’s request only — stipend eligibility, verification, and award remain with the school and authorities.'}
          </p>
        </div>

        {/* Assistance Checkboxes */}
        <div className="space-y-2">
          <div className={LABEL_CLASS}>
            {isBn ? 'বিশেষ সহায়তা / বৃত্তির আবেদন' : 'Financial Assistance Selection'}
          </div>
          {formData.gender === 'female' && !formData.stipendTouched && formData.specialAssistance.includes('hsp') && (
            <p className="text-[11px] text-[#075F53] flex items-center gap-1">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isBn
                  ? 'ছাত্রী নির্বাচিত থাকায় “উপবৃত্তি” আবেদনের ঘরটি প্রাথমিকভাবে চিহ্নিত করা হয়েছে — প্রয়োজনে টিক তুলে দিন।'
                  : 'Stipend is pre-selected as an editable request for female students — uncheck anytime if not applying.'}
              </span>
            </p>
          )}
          <div className="flex flex-wrap gap-3 text-xs">
            {(
              [
                ['none', 'প্রযোজ্য নয়', 'Not Applicable'],
                ['hsp', 'উপবৃত্তি (HSP-MIS)', 'Stipend (HSP-MIS)'],
                ['free_studentship', 'বিনা বেতনে অধ্যয়ন', 'Full Free Studentship'],
                ['half_fee', 'অর্ধ-বেতন সুবিধা', 'Half-Fee Concession'],
                ['poor_fund', 'দরিদ্র তহবিল সহায়তা', 'Poor Fund Assistance'],
              ] as const
            ).map(([code, bn, en]) => (
              <label
                key={code}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 bg-white border border-[#CBD5D0] rounded-lg cursor-pointer"
              >
                <input
                  type="checkbox"
                  data-testid={`stipend-opt-${code}`}
                  checked={formData.specialAssistance.includes(code)}
                  onChange={() => handleToggleAssistance(code)}
                  className="w-4 h-4 accent-[#075F53]"
                />
                <span>{isBn ? bn : en}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Account Owner Selector */}
        <div className="pt-3 border-t border-[#D9E2DE] space-y-3">
          <div>
            <span className={LABEL_CLASS}>
              {isBn ? 'ব্যাংক / মোবাইল ব্যাংকিং হিসাবের মালিক' : 'Account Owner (Linked to Entered Person)'}
            </span>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['father', 'পিতা', 'Father'],
                  ['mother', 'মাতা', 'Mother'],
                  ['student', 'শিক্ষার্থী (স্কুল ব্যাংকিং)', 'Student (School Banking)'],
                ] as const
              ).map(([val, bn, en]) => (
                <button
                  key={val}
                  type="button"
                  data-testid={`account-owner-${val}`}
                  onClick={() => handleSelectOwner(val)}
                  aria-pressed={formData.accountOwner === val}
                  className={`min-h-[40px] px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                    formData.accountOwner === val
                      ? 'bg-[#075F53] text-white border-[#075F53]'
                      : 'bg-white text-[#151B18] border-[#CBD5D0] hover:bg-[#EEF2F0]'
                  }`}
                >
                  {isBn ? bn : en}
                </button>
              ))}
              {formData.accountOwner && (
                <button
                  type="button"
                  onClick={() => handleSelectOwner('')}
                  className="min-h-[40px] px-2.5 text-xs text-[#4E5B55] underline"
                >
                  {isBn ? 'মুছুন' : 'Clear'}
                </button>
              )}
            </div>
          </div>

          {pendingOwnerSwitch !== null && (
            <div
              role="alert"
              className="p-3 bg-amber-50 border border-amber-300 rounded-lg text-xs text-amber-950 space-y-2"
            >
              <p>
                {isBn
                  ? 'হিসাবের মালিক পরিবর্তন করলে আগের ব্যক্তির হিসাব নম্বর, ব্যাংক ও শাখার তথ্য মুছে যাবে। আপনি কি নিশ্চিত?'
                  : 'Switching the account owner clears the previous person’s bank, branch, and account number to prevent mix-ups. Continue?'}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  data-testid="confirm-owner-switch"
                  onClick={() => applyOwnerSwitch(pendingOwnerSwitch)}
                  className="px-3 py-1.5 rounded bg-amber-700 text-white font-semibold"
                >
                  {isBn ? 'হ্যাঁ, মালিক পরিবর্তন করুন' : 'Yes, Switch Owner'}
                </button>
                <button
                  type="button"
                  onClick={() => setPendingOwnerSwitch(null)}
                  className="px-3 py-1.5 rounded bg-white border border-amber-300 text-amber-900 font-medium"
                >
                  {isBn ? 'বাতিল' : 'Cancel'}
                </button>
              </div>
            </div>
          )}

          {/* Account Holder Name (ENGLISH ONLY — zero silent transliteration!) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <ScriptAwareNameInput
                id="field-accountHolderName"
                label={
                  isBn
                    ? 'হিসাবধারীর নাম (ইংরেজিতে — ব্যাংক রেকর্ড অনুযায়ী)'
                    : 'Account Holder Name (English — as on Bank Record)'
                }
                script="en"
                locale={locale}
                uppercaseHint
                value={formData.accountHolderName}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    accountHolderName: val,
                    accountHolderManuallyEdited: true,
                  }))
                }
                placeholder="e.g. MD. ABDUL KARIM"
                hint={
                  formData.accountOwner && !ownerSourceEnglishName && !formData.accountHolderName.trim()
                    ? isBn
                      ? 'নির্বাচিত ব্যক্তির ইংরেজি নাম আগে পূরণ করা হয়নি — এখানে একবার ইংরেজিতে লিখুন (স্বয়ংক্রিয় বানান অনুমান করা হয় না)।'
                      : 'The selected person’s English name is blank — enter the exact English bank-record name once (never auto-transliterated).'
                    : isBn
                      ? 'নির্বাচিত মালিকের ইংরেজি নাম অনুসরণ করে; ব্যাংক রেকর্ডে ভিন্ন বানান থাকলে সম্পাদনা করুন।'
                      : 'Follows the selected owner’s English name; edit if the bank record spelling differs.'
                }
              />
            </div>

            <div>
              <DigitIdInput
                id="field-accountNumber"
                label={
                  isBn
                    ? 'হিসাব নম্বর (১১–১৭ ডিজিট, শুরুর ০ অক্ষুণ্ণ থাকবে)'
                    : 'Account Number (11–17 ASCII digits, leading zeroes kept)'
                }
                locale={locale}
                value={formData.accountNumber}
                validator={validateAccountNumber}
                placeholder="01712345678 / 0012345678901"
                onChange={(val) =>
                  setFormData((prev) => ({ ...prev, accountNumber: val }))
                }
                hint={
                  isBn
                    ? 'এনআইডি বা মোবাইল থেকে স্বয়ংক্রিয়ভাবে হিসাব নম্বর নেওয়া হয় না — প্রকৃত হিসাব নম্বর লিখুন।'
                    : 'Never inferred from NID or phone number — enter exact bank/MFS account digits.'
                }
              />
            </div>
          </div>

          {/* Payment Channel */}
          <div className="space-y-2">
            <span className={LABEL_CLASS}>
              {isBn ? 'আর্থিক সেবার ধরন' : 'Financial Service Channel'}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  ['online_bank', 'অনলাইন / কোর ব্যাংকিং', 'Online / Core Banking', Landmark],
                  ['agent_bank', 'এজেন্ট ব্যাংকিং', 'Agent Banking', Building],
                  ['mobile_banking', 'মোবাইল ব্যাংকিং (MFS)', 'Mobile Banking (MFS)', Smartphone],
                ] as const
              ).map(([code, bn, en, Icon]) => (
                <button
                  key={code}
                  type="button"
                  data-testid={`fin-channel-${code}`}
                  onClick={() => handleServiceTypeChange(code)}
                  aria-pressed={formData.financialServiceType === code}
                  className={`flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                    formData.financialServiceType === code
                      ? 'bg-[#075F53] text-white border-[#075F53]'
                      : 'bg-white text-[#151B18] border-[#CBD5D0] hover:bg-[#EEF2F0]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{isBn ? bn : en}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Bank / MFS Searchable Selection */}
          {formData.financialServiceType && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label htmlFor="field-bankOrMfsName" className={LABEL_CLASS}>
                  {formData.financialServiceType === 'mobile_banking'
                    ? isBn
                      ? `মোবাইল ব্যাংকিং সেবাদাতা (${mfsProviders.length || 13}টি BB অনুমোদিত)`
                      : `MFS Provider (${mfsProviders.length || 13} BB-recognized)`
                    : isBn
                      ? `ব্যাংকের নাম (${banks.length || 61}টি তফসিলি ব্যাংক)`
                      : `Scheduled Bank (${banks.length || 61} current BB roster)`}
                </label>
                <input
                  id="field-bankOrMfsName"
                  data-testid="input-bank-or-mfs"
                  list={
                    formData.financialServiceType === 'mobile_banking'
                      ? 'bd-mfs-providers-list'
                      : 'bd-scheduled-banks-list'
                  }
                  type="text"
                  value={formData.bankOrMfsName}
                  onChange={(e) => handleBankInput(e.target.value)}
                  placeholder={
                    formData.financialServiceType === 'mobile_banking'
                      ? isBn
                        ? 'যেমন: বিকাশ / নগদ / রকেট / উপায়'
                        : 'e.g. bKash, Nagad, Rocket, Upay'
                      : isBn
                        ? 'ব্যাংকের নাম খুঁজুন বা লিখুন (যেমন: সোনালী / ডাচ-বাংলা)'
                        : 'Search or type bank (e.g. Sonali Bank, Dutch-Bangla)'
                  }
                  className={INPUT_CLASS}
                />
                <datalist id="bd-scheduled-banks-list">
                  {banks.map((b) => (
                    <option
                      key={b.id}
                      value={isBn ? b.nameBn : b.nameEn}
                      label={`${b.nameBn} — ${b.nameEn}`}
                    />
                  ))}
                </datalist>
                <datalist id="bd-mfs-providers-list">
                  {mfsProviders.map((m) => (
                    <option
                      key={m.id}
                      value={isBn ? m.nameBn : m.nameEn}
                      label={`${m.nameBn} (${m.nameEn}) — ${m.sponsorBank}`}
                    />
                  ))}
                </datalist>
                {banksEffectiveDate && (
                  <p className="mt-1 text-[11px] text-[#4E5B55]">
                    {formData.financialServiceType === 'mobile_banking'
                      ? isBn
                        ? `বাংলাদেশ ব্যাংক অনুমোদিত MFS তালিকা (${banksEffectiveDate}); ম্যানুয়াল এন্ট্রি চালু আছে।`
                        : `BB-recognized MFS roster (${banksEffectiveDate}); manual entry supported.`
                      : isBn
                        ? `বাংলাদেশ ব্যাংক তফসিলি ব্যাংক তালিকা (${banksEffectiveDate})।`
                        : `Current Bangladesh Bank scheduled bank roster (${banksEffectiveDate}).`}
                  </p>
                )}
              </div>

              {/* Branch & 9-digit BEFTN Routing (Online Bank & Agent Bank only) */}
              {formData.financialServiceType !== 'mobile_banking' && (
                <>
                  <div>
                    <label htmlFor="field-bankBranch" className={LABEL_CLASS}>
                      {formData.financialServiceType === 'agent_bank'
                        ? isBn
                          ? 'সার্ভিসিং ব্যাংক শাখার নাম'
                          : 'Servicing Bank Branch Name'
                        : isBn
                          ? 'শাখার নাম ও অবস্থান'
                          : 'Branch Name & Location'}
                      {branchLoading && (
                        <span className="ml-1.5 text-[10px] font-normal text-slate-500">
                          {isBn ? '(শাখা লোড হচ্ছে...)' : '(loading branches...)'}
                        </span>
                      )}
                    </label>
                    <input
                      id="field-bankBranch"
                      data-testid="input-bank-branch"
                      type="text"
                      value={formData.bankBranch}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, bankBranch: e.target.value }));
                        setBranchSearch(e.target.value);
                      }}
                      placeholder={
                        isBn
                          ? 'শাখার নাম, জেলা বা ৯-ডিজিট রাউটিং দিয়ে খুঁজুন/লিখুন'
                          : 'Search by branch, district, or 9-digit routing / type manually'
                      }
                      className={INPUT_CLASS}
                    />
                    {branchShard && filteredBranches.length > 0 && (
                      <div className="mt-1.5 max-h-36 overflow-y-auto rounded-lg border border-[#CBD5D0] bg-white divide-y divide-slate-100">
                        {filteredBranches.slice(0, 6).map((br) => (
                          <button
                            key={br.routingNumber}
                            type="button"
                            onClick={() => handleSelectBranch(br)}
                            className="w-full px-2.5 py-1.5 text-left text-xs hover:bg-[#F5F7F6] flex items-center justify-between gap-2"
                          >
                            <span className="font-medium text-[#151B18] truncate">
                              {isBn
                                ? `${br.branchNameBn}, ${br.districtBn}`
                                : `${br.branchNameEn}, ${br.districtEn}`}
                            </span>
                            <span className="font-mono text-[11px] text-[#075F53] shrink-0">
                              {br.routingNumber}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                    {formData.bankId && !branchLoading && !branchShard && (
                      <p className="mt-1 text-[11px] text-[#4E5B55]">
                        {isBn
                          ? 'এই ব্যাংকের শাখা তালিকা অফলাইন বান্ডেলে যুক্ত নেই — শাখার নাম ও ৯-ডিজিট রাউটিং নিজে লিখুন।'
                          : 'Verified branch shard not bundled for this bank — enter branch and optional 9-digit routing manually.'}
                      </p>
                    )}
                  </div>

                  {formData.financialServiceType === 'agent_bank' && (
                    <div>
                      <label htmlFor="field-agentOutletName" className={LABEL_CLASS}>
                        {isBn
                          ? 'এজেন্ট ব্যাংকিং আউটলেট / বুথের নাম (শাখা থেকে আলাদা)'
                          : 'Agent Banking Outlet Name (Distinct from Servicing Branch)'}
                      </label>
                      <input
                        id="field-agentOutletName"
                        type="text"
                        value={formData.agentOutletName}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, agentOutletName: e.target.value }))
                        }
                        placeholder={isBn ? 'যেমন: নাঙ্গলকোট বাজার এজেন্ট আউটলেট' : 'e.g. Nangalkot Bazar Agent Outlet'}
                        className={INPUT_CLASS}
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor="field-bankRoutingNo" className={LABEL_CLASS}>
                      {isBn
                        ? 'BEFTN রাউটিং নম্বর (ঐচ্ছিক, ঠিক ৯ ডিজিট — ফিলাপ ডেটা)'
                        : 'BEFTN Routing Number (Optional, exact 9 digits — filler metadata)'}
                    </label>
                    <input
                      id="field-bankRoutingNo"
                      data-testid="input-bank-routing"
                      type="text"
                      inputMode="numeric"
                      value={formData.bankRoutingNo}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, bankRoutingNo: e.target.value }))
                      }
                      placeholder="e.g. 200191638"
                      aria-invalid={!routingValidation.valid}
                      className={`${INPUT_CLASS} font-mono tabular-nums ${
                        !routingValidation.valid ? 'border-red-400' : ''
                      }`}
                    />
                    {!routingValidation.valid ? (
                      <p role="alert" className="mt-1 text-xs text-red-700 flex items-start gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{isBn ? routingValidation.messageBn : routingValidation.messageEn}</span>
                      </p>
                    ) : (
                      <p className="mt-1 text-[11px] text-[#4E5B55]">
                        {isBn
                          ? '৯ ডিজিটের BEFTN রাউটিং নম্বর ও বাংলাদেশ ব্যাংকের শাখা রিপোর্টিং কোড এক নয়; এটি কেবল ফিলাপ ডেটা হিসেবে সংরক্ষিত থাকে।'
                          : '9-digit BEFTN routing is distinct from BB reporting branch codes; kept as filler metadata (not printed on sheets without a routing slot).'}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ================= SECTION 6: HOUSEHOLD ASSESSMENT (ALL 8 ROWS) ================= */}
      <div className="p-4 bg-[#F5F7F6] border border-[#D9E2DE] rounded-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#151B18]">
              {isBn
                ? '৬. পরিবারের আর্থ-সামাজিক মূল্যায়ন (৮টি সারি — প্রতিটি স্বাধীনভাবে এডিটযোগ্য)'
                : '6. Household Socioeconomic Assessment (All 8 Rows — Independently Editable)'}
            </h3>
            <p className="text-xs text-[#4E5B55] mt-0.5">
              {isBn
                ? 'গ্রামীণ বা শহুরে প্রিসেট থেকে কেবল সম্ভাব্য সাজেশন দেখানো হয় — “নিশ্চিত করুন” না চাপলে বা নিজে না লিখলে কোনো অনুমান PDF-এ প্রিন্ট হবে না।'
                : 'Rural/Urban presets offer provisional context suggestions only — unconfirmed suggestions are NEVER printed to the PDF.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <span className="text-xs font-semibold text-[#4E5B55]">
              {isBn ? 'প্রেক্ষাপট:' : 'Context:'}
            </span>
            {(
              [
                ['rural', 'গ্রামীণ (ডিফল্ট)', 'Rural (Default)'],
                ['urban', 'শহুরে', 'Urban'],
              ] as const
            ).map(([preset, bn, en]) => (
              <button
                key={preset}
                type="button"
                data-testid={`hh-preset-${preset}`}
                onClick={() => handlePresetSwitch(preset)}
                aria-pressed={formData.householdPreset === preset}
                className={`min-h-[38px] px-3 py-1 text-xs font-semibold rounded-lg border transition-colors ${
                  formData.householdPreset === preset
                    ? 'bg-[#075F53] text-white border-[#075F53]'
                    : 'bg-white text-[#151B18] border-[#CBD5D0] hover:bg-[#EEF2F0]'
                }`}
              >
                {isBn ? bn : en}
              </button>
            ))}
          </div>
        </div>

        {unconfirmedSuggestionCount > 0 && (
          <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
            <span>
              {isBn
                ? `${unconfirmedSuggestionCount}টি ঘরে প্রিসেট সাজেশন রয়েছে — যাচাই করে নিশ্চিত করলে তবেই PDF-এ প্রিন্ট হবে।`
                : `${unconfirmedSuggestionCount} field(s) hold unconfirmed preset suggestions — confirm or edit them to include in the PDF.`}
            </span>
            <button
              type="button"
              data-testid="confirm-all-hh-suggestions"
              onClick={confirmAllSuggestions}
              className="px-2.5 py-1 rounded bg-[#075F53] text-white font-semibold"
            >
              {isBn ? 'সব সাজেশন নিশ্চিত করুন' : 'Confirm All Suggestions'}
            </button>
          </div>
        )}

        {/* 8 Labelled Row Cards (Mobile-native single column, zero horizontal scroll!) */}
        <div className="space-y-3 text-xs">
          {/* Row 01 */}
          <div className="p-3 bg-white border border-[#D9E2DE] rounded-lg space-y-3">
            <div className="font-bold text-[#151B18]">
              {isBn ? 'সারি ০১ · পরিবারের সদস্য ও উপার্জনকারী' : 'Row 01 · Household Members & Earners'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label htmlFor="hhTotalMembers" className="font-semibold text-[#151B18]">
                    {isBn ? 'মোট সদস্য সংখ্যা' : 'Total Members'}
                  </label>
                  {renderFieldBadge('hhTotalMembers', Boolean(formData.hhTotalMembers.trim()))}
                </div>
                <input
                  id="hhTotalMembers"
                  type="text"
                  inputMode="numeric"
                  value={formData.hhTotalMembers}
                  onChange={(e) => updateHouseholdField('hhTotalMembers', e.target.value)}
                  placeholder={isBn ? 'যেমন: ৫' : 'e.g. 5'}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-[#151B18]">
                    {isBn ? 'আয়ক্ষম সদস্য' : 'Earning Members'}
                  </span>
                  {renderFieldBadge('hhEarningMembers', Boolean(formData.hhEarningMembers))}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {(
                    [
                      ['1', '১ জন', '1'],
                      ['2', '২ জন', '2'],
                      ['3_plus', '৩+ জন', '3+'],
                    ] as const
                  ).map(([val, bn, en]) => (
                    <label key={val} className="inline-flex items-center gap-1.5 min-h-[34px]">
                      <input
                        type="radio"
                        name="hhEarningMembers"
                        checked={formData.hhEarningMembers === val}
                        onChange={() => updateHouseholdField('hhEarningMembers', val)}
                        className="accent-[#075F53]"
                      />
                      <span>{isBn ? bn : en}</span>
                    </label>
                  ))}
                  {formData.hhEarningMembers && (
                    <button
                      type="button"
                      onClick={() => updateHouseholdField('hhEarningMembers', '')}
                      className="text-[11px] text-[#4E5B55] underline"
                    >
                      {isBn ? 'ফাঁকা' : 'Clear'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Row 02 */}
          <div className="p-3 bg-white border border-[#D9E2DE] rounded-lg space-y-3">
            <div className="font-bold text-[#151B18]">
              {isBn ? 'সারি ০২ · অধ্যয়নরত ভাই-বোন ও অন্যান্য বৃত্তি' : 'Row 02 · School-Going Siblings & Other Scholarship'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-[#151B18]">
                    {isBn ? 'অধ্যয়নরত ভাই-বোন (সকল প্রতিষ্ঠান)' : 'School-Going Siblings (All Schools)'}
                  </span>
                  {renderFieldBadge('hhStudyingSiblings', Boolean(formData.hhStudyingSiblings))}
                </div>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {(
                    [
                      ['none', 'নেই', 'None'],
                      ['1', '১ জন', '1'],
                      ['2', '২ জন', '2'],
                      ['2_plus', '২+ জন', '2+'],
                    ] as const
                  ).map(([val, bn, en]) => (
                    <label key={val} className="inline-flex items-center gap-1.5 min-h-[34px]">
                      <input
                        type="radio"
                        name="hhStudyingSiblings"
                        checked={formData.hhStudyingSiblings === val}
                        onChange={() => updateHouseholdField('hhStudyingSiblings', val)}
                        className="accent-[#075F53]"
                      />
                      <span>{isBn ? bn : en}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-[#151B18]">
                    {isBn ? 'অন্য কোনো সরকারি/বেসরকারি বৃত্তি' : 'Other Scholarship Received'}
                  </span>
                  {renderFieldBadge('hhOtherScholarship', Boolean(formData.hhOtherScholarship))}
                </div>
                <div className="flex gap-3 pt-1">
                  {(
                    [
                      ['yes', 'হ্যাঁ', 'Yes'],
                      ['no', 'না', 'No'],
                    ] as const
                  ).map(([val, bn, en]) => (
                    <label key={val} className="inline-flex items-center gap-1.5 min-h-[34px]">
                      <input
                        type="radio"
                        name="hhOtherScholarship"
                        checked={formData.hhOtherScholarship === val}
                        onChange={() => updateHouseholdField('hhOtherScholarship', val)}
                        className="accent-[#075F53]"
                      />
                      <span>{isBn ? bn : en}</span>
                    </label>
                  ))}
                  {formData.hhOtherScholarship && (
                    <button
                      type="button"
                      onClick={() => updateHouseholdField('hhOtherScholarship', '')}
                      className="text-[11px] text-[#4E5B55] underline"
                    >
                      {isBn ? 'ফাঁকা' : 'Clear'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Row 03 */}
          <div className="p-3 bg-white border border-[#D9E2DE] rounded-lg space-y-3">
            <div className="font-bold text-[#151B18]">
              {isBn ? 'সারি ০৩ · বার্ষিক আয় ও ব্যয় (পিতা-মাতার আয় থেকে অনুমান করা হয় না)' : 'Row 03 · Annual Household Income & Expense (Never Auto-Guessed)'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-[#151B18]">
                    {isBn ? 'মোট বার্ষিক আয়' : 'Annual Income Bracket'}
                  </span>
                  {renderFieldBadge('hhAnnualIncomeBand', Boolean(formData.hhAnnualIncomeBand))}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {(
                    [
                      ['under_1l', '<১ লক্ষ', '< 1 Lakh'],
                      ['1_2l', '১–২ লক্ষ', '1–2 Lakh'],
                      ['2_3l', '২–৩ লক্ষ', '2–3 Lakh'],
                      ['3l_plus', '৩ লক্ষ+', '3 Lakh+'],
                    ] as const
                  ).map(([val, bn, en]) => (
                    <label key={val} className="inline-flex items-center gap-1.5 min-h-[34px]">
                      <input
                        type="radio"
                        name="hhAnnualIncomeBand"
                        checked={formData.hhAnnualIncomeBand === val}
                        onChange={() => updateHouseholdField('hhAnnualIncomeBand', val)}
                        className="accent-[#075F53]"
                      />
                      <span>{isBn ? bn : en}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label htmlFor="hhAnnualExpense" className="font-semibold text-[#151B18]">
                    {isBn ? 'আনুমানিক বার্ষিক ব্যয় (টাকা)' : 'Estimated Annual Expense (BDT)'}
                  </label>
                  {renderFieldBadge('hhAnnualExpense', Boolean(formData.hhAnnualExpense.trim()))}
                </div>
                <input
                  id="hhAnnualExpense"
                  type="text"
                  inputMode="numeric"
                  value={formData.hhAnnualExpense}
                  onChange={(e) => updateHouseholdField('hhAnnualExpense', e.target.value)}
                  placeholder={isBn ? 'যেমন: ১৮০০০০' : 'e.g. 180000'}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </div>

          {/* Row 04 */}
          <div className="p-3 bg-white border border-[#D9E2DE] rounded-lg space-y-3">
            <div className="font-bold text-[#151B18]">
              {isBn ? 'সারি ০৪ · জমির পরিমাণ ও ক্ষুদ্রঋণ' : 'Row 04 · Land Ownership & Microcredit'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-[#151B18]">
                    {isBn ? 'বসতভিটা/জমি (শতাংশ)' : 'Land Ownership (Decimals)'}
                  </span>
                  {renderFieldBadge('hhLandBand', Boolean(formData.hhLandBand))}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {(
                    [
                      ['landless', 'ভূমিহীন', 'Landless'],
                      ['1_5', '১–৫ শতাংশ', '1–5 dec'],
                      ['6_10', '৬–১০ শতাংশ', '6–10 dec'],
                      ['10_plus', '১০+ শতাংশ', '10+ dec'],
                    ] as const
                  ).map(([val, bn, en]) => (
                    <label key={val} className="inline-flex items-center gap-1.5 min-h-[34px]">
                      <input
                        type="radio"
                        name="hhLandBand"
                        checked={formData.hhLandBand === val}
                        onChange={() => updateHouseholdField('hhLandBand', val)}
                        className="accent-[#075F53]"
                      />
                      <span>{isBn ? bn : en}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-[#151B18]">
                    {isBn ? 'ক্ষুদ্রঋণ / এনজিও ঋণ' : 'Microcredit / NGO Loan'}
                  </span>
                  {renderFieldBadge('hhMicrocredit', Boolean(formData.hhMicrocredit))}
                </div>
                <div className="flex gap-3 pt-1">
                  {(
                    [
                      ['yes', 'হ্যাঁ', 'Yes'],
                      ['no', 'না', 'No'],
                    ] as const
                  ).map(([val, bn, en]) => (
                    <label key={val} className="inline-flex items-center gap-1.5 min-h-[34px]">
                      <input
                        type="radio"
                        name="hhMicrocredit"
                        checked={formData.hhMicrocredit === val}
                        onChange={() => updateHouseholdField('hhMicrocredit', val)}
                        className="accent-[#075F53]"
                      />
                      <span>{isBn ? bn : en}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Row 05 */}
          <div className="p-3 bg-white border border-[#D9E2DE] rounded-lg space-y-3">
            <div className="font-bold text-[#151B18]">
              {isBn ? 'সারি ০৫ · বসতবাড়ির ধরন ও কক্ষ সংখ্যা' : 'Row 05 · Housing Type & Room Count'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-[#151B18]">
                    {isBn ? 'বাড়ির ধরন' : 'House Structure'}
                  </span>
                  {renderFieldBadge('hhHouseType', Boolean(formData.hhHouseType))}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {(
                    [
                      ['pucca', 'পাকা', 'Pucca'],
                      ['semi_pucca', 'আধা-পাকা', 'Semi-Pucca'],
                      ['tin', 'টিনশেড', 'Tin-shed'],
                      ['kacha', 'কাঁচা', 'Kacha'],
                    ] as const
                  ).map(([val, bn, en]) => (
                    <label key={val} className="inline-flex items-center gap-1.5 min-h-[34px]">
                      <input
                        type="radio"
                        name="hhHouseType"
                        data-testid={`hh-house-${val}`}
                        checked={formData.hhHouseType === val}
                        onChange={() => updateHouseholdField('hhHouseType', val)}
                        className="accent-[#075F53]"
                      />
                      <span>{isBn ? bn : en}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label htmlFor="hhRoomCount" className="font-semibold text-[#151B18]">
                    {isBn ? 'কক্ষ সংখ্যা' : 'Number of Rooms'}
                  </label>
                  {renderFieldBadge('hhRoomCount', Boolean(formData.hhRoomCount.trim()))}
                </div>
                <input
                  id="hhRoomCount"
                  type="text"
                  inputMode="numeric"
                  value={formData.hhRoomCount}
                  onChange={(e) => updateHouseholdField('hhRoomCount', e.target.value)}
                  placeholder={isBn ? 'যেমন: ২' : 'e.g. 2'}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </div>

          {/* Row 06 */}
          <div className="p-3 bg-white border border-[#D9E2DE] rounded-lg space-y-3">
            <div className="font-bold text-[#151B18]">
              {isBn ? 'সারি ০৬ · স্যানিটেশন, পানীয় জল ও ইলেকট্রনিক্স' : 'Row 06 · Sanitation, Water & Electronics'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-[#151B18]">{isBn ? 'টয়লেট' : 'Toilet'}</span>
                  {renderFieldBadge('hhToiletType', Boolean(formData.hhToiletType))}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {(
                    [
                      ['pucca', 'পাকা', 'Pucca'],
                      ['semi_pucca', 'আধা-পাকা', 'Semi-Pucca'],
                      ['kacha', 'কাঁচা', 'Kacha'],
                    ] as const
                  ).map(([val, bn, en]) => (
                    <label key={val} className="inline-flex items-center gap-1 min-h-[34px]">
                      <input
                        type="radio"
                        name="hhToiletType"
                        checked={formData.hhToiletType === val}
                        onChange={() => updateHouseholdField('hhToiletType', val)}
                        className="accent-[#075F53]"
                      />
                      <span>{isBn ? bn : en}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-[#151B18]">{isBn ? 'পানীয় জল' : 'Water Source'}</span>
                  {renderFieldBadge('hhWaterSource', Boolean(formData.hhWaterSource))}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {(
                    [
                      ['tubewell', 'নলকূপ', 'Tubewell'],
                      ['supply', 'সাপ্লাই', 'Supply'],
                      ['other', 'অন্যান্য', 'Other'],
                    ] as const
                  ).map(([val, bn, en]) => (
                    <label key={val} className="inline-flex items-center gap-1 min-h-[34px]">
                      <input
                        type="radio"
                        name="hhWaterSource"
                        checked={formData.hhWaterSource === val}
                        onChange={() => updateHouseholdField('hhWaterSource', val)}
                        className="accent-[#075F53]"
                      />
                      <span>{isBn ? bn : en}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-[#151B18]">{isBn ? 'ইলেকট্রনিক্স' : 'Electronics'}</span>
                  {renderFieldBadge('hhElectronics', formData.hhElectronics.length > 0)}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {(
                    [
                      ['tv', 'টিভি', 'TV'],
                      ['fridge', 'ফ্রিজ', 'Fridge'],
                      ['computer', 'কম্পিউটার', 'Computer'],
                      ['none', 'নেই', 'None'],
                    ] as const
                  ).map(([val, bn, en]) => (
                    <label key={val} className="inline-flex items-center gap-1 min-h-[34px]">
                      <input
                        type="checkbox"
                        checked={formData.hhElectronics.includes(val)}
                        onChange={() =>
                          updateHouseholdField(
                            'hhElectronics',
                            val === 'none'
                              ? formData.hhElectronics.includes('none')
                                ? []
                                : ['none']
                              : toggleValue(
                                  formData.hhElectronics.filter((x) => x !== 'none'),
                                  val
                                )
                          )
                        }
                        className="accent-[#075F53]"
                      />
                      <span>{isBn ? bn : en}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Row 07 */}
          <div className="p-3 bg-white border border-[#D9E2DE] rounded-lg space-y-3">
            <div className="font-bold text-[#151B18]">
              {isBn
                ? 'সারি ০৭ · ভৌগোলিক এলাকা, দুরারোগ্য ব্যাধি ও পিতা-মাতার শিক্ষা'
                : 'Row 07 · Geographic Area, Chronic Illness & Parents’ Education'}
            </div>
            <div className="p-2 rounded bg-[#F5F7F6] text-[11px] text-[#4E5B55]">
              {isBn
                ? `পিতা-মাতার শিক্ষা (ধাপ ৩ থেকে পুনর্ব্যবহৃত): পিতা — ${fatherEduText} | মাতা — ${motherEduText}`
                : `Parents’ education (reused from Step 3): Father — ${fatherEduText} | Mother — ${motherEduText}`}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-[#151B18]">
                    {isBn ? 'ভৌগোলিক এলাকা' : 'Geographic Area'}
                  </span>
                  {renderFieldBadge('hhGeoArea', Boolean(formData.hhGeoArea))}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {(
                    [
                      ['plain', 'সমতল', 'Plain'],
                      ['hill', 'পাহাড়ি', 'Hill'],
                      ['haor', 'হাওর', 'Haor'],
                      ['char', 'চর', 'Char'],
                      ['coastal', 'উপকূলীয়', 'Coastal'],
                    ] as const
                  ).map(([val, bn, en]) => (
                    <label key={val} className="inline-flex items-center gap-1 min-h-[34px]">
                      <input
                        type="radio"
                        name="hhGeoArea"
                        checked={formData.hhGeoArea === val}
                        onChange={() => updateHouseholdField('hhGeoArea', val)}
                        className="accent-[#075F53]"
                      />
                      <span>{isBn ? bn : en}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-[#151B18]">
                    {isBn ? 'পরিবারে দুরারোগ্য ব্যাধি' : 'Chronic Illness in Family'}
                  </span>
                  {renderFieldBadge('hhChronicDisease', Boolean(formData.hhChronicDisease))}
                </div>
                <div className="flex gap-3 pt-1">
                  {(
                    [
                      ['yes', 'হ্যাঁ', 'Yes'],
                      ['no', 'না', 'No'],
                    ] as const
                  ).map(([val, bn, en]) => (
                    <label key={val} className="inline-flex items-center gap-1 min-h-[34px]">
                      <input
                        type="radio"
                        name="hhChronicDisease"
                        checked={formData.hhChronicDisease === val}
                        onChange={() => updateHouseholdField('hhChronicDisease', val)}
                        className="accent-[#075F53]"
                      />
                      <span>{isBn ? bn : en}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Row 08 */}
          <div className="p-3 bg-white border border-[#D9E2DE] rounded-lg space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-[#151B18]">
                {isBn
                  ? 'সারি ০৮ · সরকারি সামাজিক নিরাপত্তা কার্ড / ভাতা'
                  : 'Row 08 · Government Social Safety-Net Cards / Allowances'}
              </span>
              {renderFieldBadge('hhSafetyNetCards', formData.hhSafetyNetCards.length > 0)}
            </div>
            <div className="flex flex-wrap gap-2.5 pt-1">
              {(
                [
                  ['vgd', 'ভিজিডি', 'VGD'],
                  ['vgf', 'ভিজিএফ', 'VGF'],
                  ['old_widow', 'বয়স্ক/বিধবা ভাতা', 'Old-Age / Widow Allowance'],
                  ['family_tcb', 'ফ্যামিলি কার্ড (TCB)', 'TCB Family Card'],
                  ['farmer', 'কৃষক কার্ড', 'Farmer Card'],
                  ['none', 'নেই', 'None'],
                ] as const
              ).map(([val, bn, en]) => (
                <label key={val} className="inline-flex items-center gap-1.5 min-h-[34px]">
                  <input
                    type="checkbox"
                    checked={formData.hhSafetyNetCards.includes(val)}
                    onChange={() =>
                      updateHouseholdField(
                        'hhSafetyNetCards',
                        val === 'none'
                          ? formData.hhSafetyNetCards.includes('none')
                            ? []
                            : ['none']
                          : toggleValue(
                              formData.hhSafetyNetCards.filter((x) => x !== 'none'),
                              val
                            )
                      )
                    }
                    className="accent-[#075F53]"
                  />
                  <span>{isBn ? bn : en}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <details className="text-[11px] text-[#4E5B55] pt-1">
          <summary className="cursor-pointer font-semibold text-[#151B18]">
            {isBn
              ? `আর্থ-সামাজিক তথ্য উৎস ও হিসাব বিধি (${HOUSEHOLD_RULE_TABLE.length}টি ঘর)`
              : `View household derivation rules & provenance policy (${HOUSEHOLD_RULE_TABLE.length} fields)`}
          </summary>
          <ul className="mt-2 space-y-1 list-disc pl-4">
            {HOUSEHOLD_RULE_TABLE.map((r) => (
              <li key={r.field}>
                <span className="font-semibold">{isBn ? r.labelBn : r.labelEn}:</span>{' '}
                {isBn ? r.calculationNoteBn : r.calculationNoteEn}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </div>
  );
};
