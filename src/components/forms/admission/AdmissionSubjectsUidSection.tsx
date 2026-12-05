/**
 * Admission Form Sections 7 & 8:
 * - Step 6 (PDF Page 3): Fees, All 40 Section-8 Subject Checkboxes with Versioned NCTB Rules &
 *   Override Conflict Detection, Attachments, 3x3 Verification, Office Use & Head Approval.
 * - Step 7 (PDF Pages 4 & 5): BANBEIS UID Supplementary Form (mobile-first labelled row editors!)
 *   and Admit Card / Admission Confirmation overrides.
 */

import React, { useMemo } from 'react';
import { AlertTriangle, Info, RotateCcw } from 'lucide-react';
import { type AdmissionFormData } from '../../../data/admissionFormSchema';
import {
  PAGE3_CHECKBOX_INVENTORY_COUNTS,
  PAGE3_SUBJECT_INVENTORY,
  computeSubjectPreset,
  resolveSubjectsWithOverrides,
} from '../../../data/admissionSubjectRules';
import { ThreePartDateSelect } from '../SharedFormControls';
import { getDhakaToday } from '../../../utils/dhakaTime';

export interface AdmissionSubjectsUidSectionProps {
  activeSection: 6 | 7;
  formData: AdmissionFormData;
  setFormData: React.Dispatch<React.SetStateAction<AdmissionFormData>>;
  locale: 'bn' | 'en';
  onPreviewPage: (pageIndex: number) => void;
}

const INPUT_CLASS =
  'w-full min-h-[44px] px-3 py-2 text-sm text-[#151B18] bg-white border border-[#CBD5D0] rounded-lg focus:outline-none focus:border-[#075F53] focus:ring-2 focus:ring-[#075F53]/20';
const LABEL_CLASS = 'block text-xs font-semibold text-[#151B18] mb-1';

function toggleValue(list: string[], item: string): string[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

export const AdmissionSubjectsUidSection: React.FC<AdmissionSubjectsUidSectionProps> = ({
  activeSection,
  formData,
  setFormData,
  locale,
  onPreviewPage,
}) => {
  const isBn = locale === 'bn';
  const currentYear = useMemo(() => getDhakaToday().year, []);

  // Versioned NCTB subject rule computation & conflict check
  const ruleContext = useMemo(
    () => ({
      academicYear: formData.academicYear,
      gradeId: formData.gradeId,
      class9Group: formData.class9Group,
      religion: formData.religion,
    }),
    [formData.academicYear, formData.gradeId, formData.class9Group, formData.religion]
  );

  const computedPreset = useMemo(() => computeSubjectPreset(ruleContext), [ruleContext]);

  const overrideResolution = useMemo(
    () =>
      resolveSubjectsWithOverrides(
        computedPreset,
        ruleContext,
        formData.subjectOverrides,
        formData.religionSubjectManualOverride
      ),
    [computedPreset, ruleContext, formData.subjectOverrides, formData.religionSubjectManualOverride]
  );

  const toggleSubjectWithOverride = (
    bucketField: 'compulsorySubjects' | 'groupElectiveSubjects' | 'continuousSubjects' | 'optionalFourthSubjects',
    subjectId: string
  ) => {
    setFormData((prev) => {
      const currentlyChecked = prev[bucketField].includes(subjectId);
      const nextChecked = !currentlyChecked;
      return {
        ...prev,
        [bucketField]: nextChecked
          ? [...prev[bucketField], subjectId]
          : prev[bucketField].filter((x) => x !== subjectId),
        subjectOverrides: {
          ...prev.subjectOverrides,
          [subjectId]: nextChecked,
        },
      };
    });
  };

  const handleSelectClass9Group = (group: '' | 'science' | 'humanities' | 'business') => {
    setFormData((prev) => {
      const nextCtx = {
        academicYear: prev.academicYear,
        gradeId: prev.gradeId,
        class9Group: group,
        religion: prev.religion,
      };
      const preset = computeSubjectPreset(nextCtx);
      const resolved = resolveSubjectsWithOverrides(
        preset,
        nextCtx,
        prev.subjectOverrides,
        prev.religionSubjectManualOverride
      );
      return {
        ...prev,
        class9Group: group,
        compulsorySubjects: resolved.compulsorySubjects,
        religionSubject: resolved.religionSubject,
        groupElectiveSubjects: resolved.groupElectiveSubjects,
        continuousSubjects: resolved.continuousSubjects,
        optionalFourthSubjects: resolved.optionalFourthSubjects,
      };
    });
  };

  const resetConflictingOverrides = () => {
    setFormData((prev) => {
      const nextOverrides = { ...prev.subjectOverrides };
      for (const id of overrideResolution.conflictingOverrideIds) {
        delete nextOverrides[id];
      }
      const resolved = resolveSubjectsWithOverrides(
        computedPreset,
        ruleContext,
        nextOverrides,
        prev.religionSubjectManualOverride
      );
      return {
        ...prev,
        subjectOverrides: nextOverrides,
        compulsorySubjects: resolved.compulsorySubjects,
        religionSubject: resolved.religionSubject,
        groupElectiveSubjects: resolved.groupElectiveSubjects,
        continuousSubjects: resolved.continuousSubjects,
        optionalFourthSubjects: resolved.optionalFourthSubjects,
      };
    });
  };

  const resetAllSubjectsToPreset = () => {
    setFormData((prev) => ({
      ...prev,
      subjectOverrides: {},
      religionSubjectManualOverride: undefined,
      compulsorySubjects: [...computedPreset.compulsorySubjects],
      religionSubject: computedPreset.religionSubject,
      groupElectiveSubjects: [...computedPreset.groupElectiveSubjects],
      continuousSubjects: [...computedPreset.continuousSubjects],
      optionalFourthSubjects: [...computedPreset.optionalFourthSubjects],
    }));
  };

  const compulsoryItems = PAGE3_SUBJECT_INVENTORY.filter((i) => i.bucket === 'compulsory');
  const religionItems = PAGE3_SUBJECT_INVENTORY.filter((i) => i.bucket === 'religion');
  const continuousItems = PAGE3_SUBJECT_INVENTORY.filter((i) => i.bucket === 'continuous');
  const optionalItems = PAGE3_SUBJECT_INVENTORY.filter((i) => i.bucket === 'optional_fourth');
  const scienceItems = PAGE3_SUBJECT_INVENTORY.filter(
    (i) => i.bucket === 'group_elective' && i.applicableGroup === 'science'
  );
  const humanitiesItems = PAGE3_SUBJECT_INVENTORY.filter(
    (i) => i.bucket === 'group_elective' && i.applicableGroup === 'humanities'
  );
  const businessItems = PAGE3_SUBJECT_INVENTORY.filter(
    (i) => i.bucket === 'group_elective' && i.applicableGroup === 'business'
  );

  // ================= STEP 6: FEES, SUBJECTS, VERIFICATION & OFFICE (PAGE 3) =================
  if (activeSection === 6) {
    return (
      <div className="space-y-5">
        {/* Section 7: Admission Fees */}
        <div className="p-4 bg-[#F5F7F6] border border-[#D9E2DE] rounded-xl space-y-3">
          <h3 className="text-sm font-bold text-[#151B18]">
            {isBn ? '৭. ভর্তি ফি সংক্রান্ত তথ্য' : '7. Admission Fee Details'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label htmlFor="feeFormAmount" className={LABEL_CLASS}>
                {isBn ? 'ভর্তি ফরম ফি' : 'Form Fee'}
              </label>
              <input
                id="feeFormAmount"
                type="text"
                inputMode="numeric"
                value={formData.feeFormAmount}
                onChange={(e) => setFormData((p) => ({ ...p, feeFormAmount: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="feeAdmissionAmount" className={LABEL_CLASS}>
                {isBn ? 'ভর্তি ফি' : 'Admission Fee'}
              </label>
              <input
                id="feeAdmissionAmount"
                type="text"
                inputMode="numeric"
                value={formData.feeAdmissionAmount}
                onChange={(e) => setFormData((p) => ({ ...p, feeAdmissionAmount: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="feeMiscAmount" className={LABEL_CLASS}>
                {isBn ? 'আইসিটি / বিবিধ ফি' : 'ICT / Misc Fee'}
              </label>
              <input
                id="feeMiscAmount"
                type="text"
                inputMode="numeric"
                value={formData.feeMiscAmount}
                onChange={(e) => setFormData((p) => ({ ...p, feeMiscAmount: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="feeTotalAmount" className={LABEL_CLASS}>
                {isBn ? 'মোট নির্ধারিত ফি' : 'Total Prescribed Fee'}
              </label>
              <input
                id="feeTotalAmount"
                type="text"
                inputMode="numeric"
                value={formData.feeTotalAmount}
                onChange={(e) => setFormData((p) => ({ ...p, feeTotalAmount: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="feePaidAmount" className={LABEL_CLASS}>
                {isBn ? 'ভর্তি ফি বাবদ জমা (টাকা)' : 'Amount Paid (BDT)'}
              </label>
              <input
                id="feePaidAmount"
                type="text"
                inputMode="numeric"
                value={formData.feePaidAmount}
                onChange={(e) => setFormData((p) => ({ ...p, feePaidAmount: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <span className={LABEL_CLASS}>{isBn ? 'পরিশোধের মাধ্যম' : 'Payment Method'}</span>
              <div className="flex flex-wrap gap-3 pt-2 text-xs">
                {(
                  [
                    ['cash', 'নগদ', 'Cash'],
                    ['bank', 'ব্যাংক', 'Bank'],
                    ['mobile_banking', 'মোবাইল ব্যাংকিং', 'Mobile Banking'],
                  ] as const
                ).map(([v, bn, en]) => (
                  <label key={v} className="inline-flex items-center gap-1.5 min-h-[32px]">
                    <input
                      type="radio"
                      name="payMethod"
                      checked={formData.feePaymentMethod === v}
                      onChange={() => setFormData((p) => ({ ...p, feePaymentMethod: v }))}
                      className="accent-[#075F53]"
                    />
                    <span>{isBn ? bn : en}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="feeReceiptNo" className={LABEL_CLASS}>
                {isBn ? 'রশিদ / ট্রানজেকশন নং' : 'Receipt / Transaction No.'}
              </label>
              <input
                id="feeReceiptNo"
                type="text"
                value={formData.feeReceiptNo}
                onChange={(e) => setFormData((p) => ({ ...p, feeReceiptNo: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>
          </div>
        </div>

        {/* Section 8: All 40 Subject Checkboxes (with Versioned NCTB Rules) */}
        <div className="p-4 bg-[#F5F7F6] border border-[#D9E2DE] rounded-xl space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#151B18]">
                {isBn
                  ? `৮. পঠিতব্য বিষয়সমূহ (বোর্ড কোডসহ — ${PAGE3_CHECKBOX_INVENTORY_COUNTS.section8Subjects}টি বিষয় ঘর স্বাধীনভাবে এডিটযোগ্য)`
                  : `8. Subjects with Board Codes (All ${PAGE3_CHECKBOX_INVENTORY_COUNTS.section8Subjects} Section-8 controls independently editable)`}
              </h3>
              <p className="text-[11px] text-[#4E5B55] mt-0.5">
                {isBn
                  ? `পৃষ্ঠা ৩-এ মোট ${PAGE3_CHECKBOX_INVENTORY_COUNTS.totalPage3Checkboxes}টি চেকবক্স রয়েছে (${PAGE3_CHECKBOX_INVENTORY_COUNTS.section8Subjects}টি বিষয় + ১৯টি ফি/সংযুক্তি/যাচাই/কমিটি)। প্রতিটি টিক ম্যানুয়ালি দেওয়া বা তোলা যাবে।`
                  : `Page 3 contains ${PAGE3_CHECKBOX_INVENTORY_COUNTS.totalPage3Checkboxes} total checkboxes (${PAGE3_CHECKBOX_INVENTORY_COUNTS.section8Subjects} in Section 8 + 19 in Fees/Attachments/Verification/Committee). Every mark is individually editable.`}
              </p>
            </div>
            <button
              type="button"
              onClick={resetAllSubjectsToPreset}
              className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1 text-xs font-semibold bg-white border border-[#CBD5D0] rounded-lg text-[#151B18] hover:bg-[#EEF2F0]"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#075F53]" />
              <span>{isBn ? 'এনসিটিবি প্রিসেট পুনরায় প্রয়োগ' : 'Reapply NCTB Preset'}</span>
            </button>
          </div>

          {/* Versioned Curriculum Notice */}
          <div
            data-testid="nctb-rule-notice"
            className={`p-3 rounded-lg border text-xs flex items-start gap-2 ${
              computedPreset.cohort === 'unsupported'
                ? 'bg-amber-50 border-amber-300 text-amber-950'
                : 'bg-white border-[#CBD5D0] text-[#151B18]'
            }`}
          >
            {computedPreset.cohort === 'unsupported' ? (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
            ) : (
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#075F53]" />
            )}
            <span>{isBn ? computedPreset.noticeBn : computedPreset.noticeEn}</span>
          </div>

          {/* Conflict Review Banner */}
          {overrideResolution.conflictingOverrideIds.length > 0 && (
            <div
              role="alert"
              data-testid="subject-conflict-banner"
              className="p-3 bg-amber-50 border border-amber-300 rounded-lg text-xs text-amber-950 flex flex-wrap items-center justify-between gap-2"
            >
              <div className="flex items-start gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <span>
                  {isBn
                    ? `শ্রেণি বা বিভাগ পরিবর্তনের ফলে আপনার ${overrideResolution.conflictingOverrideIds.length}টি ম্যানুয়াল বিষয় নির্বাচন বর্তমান শ্রেণি/বিভাগের সাথে মিলছে না — যাচাই করুন।`
                    : `${overrideResolution.conflictingOverrideIds.length} manual subject override(s) conflict with the current class or group — please review.`}
                </span>
              </div>
              <button
                type="button"
                onClick={resetConflictingOverrides}
                className="px-2.5 py-1 rounded bg-amber-700 text-white font-semibold"
              >
                {isBn ? 'অসামঞ্জস্যপূর্ণ টিক সরান' : 'Clear Conflicting Marks'}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {/* Column 1: Compulsory & Religion */}
            <div className="space-y-3 bg-white p-3 rounded-lg border border-[#D9E2DE]">
              <div>
                <div className="font-bold mb-1.5 text-[#151B18]">
                  {isBn ? 'আবশ্যিক বিষয়সমূহ' : 'Compulsory Subjects'}
                </div>
                <div className="space-y-1.5">
                  {compulsoryItems.map((item) => {
                    const isConflict = overrideResolution.conflictingOverrideIds.includes(item.id);
                    return (
                      <label
                        key={item.id}
                        className={`flex items-center gap-2 min-h-[30px] ${
                          isConflict ? 'text-amber-900 font-semibold' : ''
                        }`}
                      >
                        <input
                          type="checkbox"
                          data-testid={`subj-${item.id}`}
                          checked={formData.compulsorySubjects.includes(item.id)}
                          onChange={() => toggleSubjectWithOverride('compulsorySubjects', item.id)}
                          className="w-4 h-4 accent-[#075F53]"
                        />
                        <span>{isBn ? item.labelBn : item.labelEn}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 border-t border-[#E6ECE9]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-[#151B18]">
                    {isBn ? 'ধর্ম ও নৈতিক শিক্ষা' : 'Religion & Moral Education'}
                  </span>
                  {formData.religionSubject && (
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((p) => ({
                          ...p,
                          religionSubject: '',
                          religionSubjectManualOverride: '',
                        }))
                      }
                      className="text-[11px] text-[#4E5B55] underline"
                    >
                      {isBn ? 'মুছুন' : 'Clear'}
                    </button>
                  )}
                </div>
                <div className="space-y-1.5">
                  {religionItems.map((item) => (
                    <label key={item.id} className="flex items-center gap-2 min-h-[30px]">
                      <input
                        type="radio"
                        name="religionSubject"
                        data-testid={`subj-${item.id}`}
                        checked={formData.religionSubject === item.id}
                        onChange={() =>
                          setFormData((p) => ({
                            ...p,
                            religionSubject: item.id as AdmissionFormData['religionSubject'],
                            religionSubjectManualOverride: item.id as AdmissionFormData['religionSubject'],
                          }))
                        }
                        className="w-4 h-4 accent-[#075F53]"
                      />
                      <span>{isBn ? item.labelBn : item.labelEn}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Column 2: Class 9 Groups & 14 Electives */}
            <div className="space-y-3 bg-white p-3 rounded-lg border border-[#D9E2DE]">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#151B18]">
                  {isBn ? 'বিভাগ ও ঐচ্ছিক বিষয় (৯ম শ্রেণি)' : 'Groups & Electives (Class 9)'}
                </span>
                {formData.class9Group && (
                  <button
                    type="button"
                    onClick={() => handleSelectClass9Group('')}
                    className="text-[11px] text-[#4E5B55] underline"
                  >
                    {isBn ? 'মুছুন' : 'Clear'}
                  </button>
                )}
              </div>

              {(
                [
                  { grp: 'science' as const, bn: 'বিজ্ঞান বিভাগ', en: 'Science Group', items: scienceItems },
                  { grp: 'humanities' as const, bn: 'মানবিক বিভাগ', en: 'Humanities Group', items: humanitiesItems },
                  { grp: 'business' as const, bn: 'ব্যবসায় শিক্ষা বিভাগ', en: 'Business Studies Group', items: businessItems },
                ] as const
              ).map((block) => (
                <div key={block.grp} className="space-y-1.5 pb-2 border-b last:border-b-0 border-[#EEF2F0]">
                  <label className="flex items-center gap-2 font-semibold text-[#151B18] min-h-[30px]">
                    <input
                      type="radio"
                      name="class9Group"
                      data-testid={`subj-group-${block.grp}`}
                      checked={formData.class9Group === block.grp}
                      onChange={() => handleSelectClass9Group(block.grp)}
                      className="w-4 h-4 accent-[#075F53]"
                    />
                    <span>{isBn ? block.bn : block.en}</span>
                  </label>
                  <div className="pl-5 space-y-1">
                    {block.items.map((item) => {
                      const isConflict = overrideResolution.conflictingOverrideIds.includes(item.id);
                      return (
                        <label
                          key={item.id}
                          className={`flex items-center gap-2 min-h-[28px] ${
                            isConflict ? 'text-amber-900 font-semibold' : ''
                          }`}
                        >
                          <input
                            type="checkbox"
                            data-testid={`subj-${item.id}`}
                            checked={formData.groupElectiveSubjects.includes(item.id)}
                            onChange={() =>
                              toggleSubjectWithOverride('groupElectiveSubjects', item.id)
                            }
                            className="w-4 h-4 accent-[#075F53]"
                          />
                          <span>{isBn ? item.labelBn : item.labelEn}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Column 3: Continuous Assessment & Optional 4th */}
            <div className="space-y-3 bg-white p-3 rounded-lg border border-[#D9E2DE]">
              <div>
                <div className="font-bold mb-1.5 text-[#151B18]">
                  {isBn ? 'ধারাবাহিক মূল্যায়ন / ঐচ্ছিক' : 'Continuous Assessment / Electives'}
                </div>
                <div className="space-y-1.5">
                  {continuousItems.map((item) => (
                    <label key={item.id} className="flex items-center gap-2 min-h-[30px]">
                      <input
                        type="checkbox"
                        data-testid={`subj-${item.id}`}
                        checked={formData.continuousSubjects.includes(item.id)}
                        onChange={() => toggleSubjectWithOverride('continuousSubjects', item.id)}
                        className="w-4 h-4 accent-[#075F53]"
                      />
                      <span>{isBn ? item.labelBn : item.labelEn}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-[#E6ECE9]">
                <div className="font-bold mb-1.5 text-[#151B18]">
                  {isBn ? 'ঐচ্ছিক / ৪র্থ বিষয় (শিক্ষার্থী নিজে নির্বাচন করবে)' : 'Optional / 4th Subject (User Choice)'}
                </div>
                <div className="space-y-1.5">
                  {optionalItems.map((item) => {
                    const isConflict = overrideResolution.conflictingOverrideIds.includes(item.id);
                    return (
                      <label
                        key={item.id}
                        className={`flex items-center gap-2 min-h-[30px] ${
                          isConflict ? 'text-amber-900 font-semibold' : ''
                        }`}
                      >
                        <input
                          type="checkbox"
                          data-testid={`subj-${item.id}`}
                          checked={formData.optionalFourthSubjects.includes(item.id)}
                          onChange={() =>
                            toggleSubjectWithOverride('optionalFourthSubjects', item.id)
                          }
                          className="w-4 h-4 accent-[#075F53]"
                        />
                        <span>{isBn ? item.labelBn : item.labelEn}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Attachments & Document Verification */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 bg-[#F5F7F6] border border-[#D9E2DE] rounded-xl space-y-2">
            <h3 className="text-sm font-bold text-[#151B18]">
              {isBn ? 'সংযুক্তিসমূহ (টিক দিন)' : 'Required Attachments'}
            </h3>
            {(
              [
                ['brn_cert', 'অনলাইন জন্ম নিবন্ধন সনদ', 'Online Birth Registration Certificate'],
                ['father_nid', 'পিতার NID ফটোকপি', 'Father’s NID Photocopy'],
                ['mother_nid', 'মাতার NID ফটোকপি', 'Mother’s NID Photocopy'],
                ['tc_cert', 'পূর্ববর্তী প্রতিষ্ঠানের ছাড়পত্র/প্রত্যয়ন', 'Transfer / Testimonial Certificate'],
                ['passport_photos', 'পাসপোর্ট সাইজ ছবি (২ কপি)', 'Passport-Size Photos (2 copies)'],
              ] as const
            ).map(([k, bn, en]) => (
              <label key={k} className="flex items-center gap-2 min-h-[32px]">
                <input
                  type="checkbox"
                  checked={formData.attachments.includes(k)}
                  onChange={() =>
                    setFormData((p) => ({ ...p, attachments: toggleValue(p.attachments, k) }))
                  }
                  className="w-4 h-4 accent-[#075F53]"
                />
                <span>{isBn ? bn : en}</span>
              </label>
            ))}
          </div>

          <div className="p-4 bg-[#F5F7F6] border border-[#D9E2DE] rounded-xl space-y-2.5">
            <h3 className="text-sm font-bold text-[#151B18]">
              {isBn
                ? 'ডকুমেন্ট যাচাই প্রতিবেদন (অফিসের জন্য ঐচ্ছিক)'
                : 'Document Verification Matrix (Optional / Office Use)'}
            </h3>
            {(
              [
                ['verifyBrnBilingual', '১. জন্ম নিবন্ধন বাংলা ও ইংরেজি ভার্সন', '1. BRN Bengali & English Match'],
                ['verifyFatherNidMatch', '২. পিতার এনআইডির সাথে জন্ম নিবন্ধন', '2. Father NID vs Student BRN'],
                ['verifyMotherNidMatch', '৩. মাতার এনআইডির সাথে জন্ম নিবন্ধন', '3. Mother NID vs Student BRN'],
              ] as const
            ).map(([field, bn, en]) => (
              <div key={field} className="space-y-1">
                <div className="font-semibold text-[#151B18]">{isBn ? bn : en}</div>
                <div className="flex flex-wrap items-center gap-3">
                  {(
                    [
                      ['matched', 'মিল আছে', 'Matched'],
                      ['mismatched', 'মিল নেই', 'Mismatch'],
                      ['unverified', 'যাচাই হয়নি', 'Unverified'],
                    ] as const
                  ).map(([val, optBn, optEn]) => (
                    <label key={val} className="inline-flex items-center gap-1 min-h-[30px]">
                      <input
                        type="radio"
                        name={field}
                        checked={formData[field] === val}
                        onChange={() => setFormData((p) => ({ ...p, [field]: val }))}
                        className="accent-[#075F53]"
                      />
                      <span>{isBn ? optBn : optEn}</span>
                    </label>
                  ))}
                  {formData[field] && (
                    <button
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, [field]: '' }))}
                      className="text-[11px] text-[#4E5B55] underline"
                    >
                      {isBn ? 'মুছুন' : 'Clear'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Office Use & Head Approval */}
        <div className="p-4 bg-[#F5F7F6] border border-[#D9E2DE] rounded-xl space-y-3">
          <h3 className="text-sm font-bold text-[#151B18]">
            {isBn
              ? 'দাপ্তরিক ব্যবহারের জন্য (ভর্তি পরীক্ষা ও প্রধান শিক্ষকের অনুমোদন — ঐচ্ছিক)'
              : 'Office Use, Admission Test & Head Approval (Optional)'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label htmlFor="admissionTestRoll" className={LABEL_CLASS}>
                {isBn ? 'ভর্তি পরীক্ষার রোল' : 'Admission Test Roll'}
              </label>
              <input
                id="admissionTestRoll"
                type="text"
                value={formData.admissionTestRoll}
                onChange={(e) => setFormData((p) => ({ ...p, admissionTestRoll: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="admissionTestMarks" className={LABEL_CLASS}>
                {isBn ? 'প্রাপ্ত নম্বর' : 'Marks Obtained'}
              </label>
              <input
                id="admissionTestMarks"
                type="text"
                value={formData.admissionTestMarks}
                onChange={(e) => setFormData((p) => ({ ...p, admissionTestMarks: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="admissionMeritPosition" className={LABEL_CLASS}>
                {isBn ? 'মেরিট পজিশন' : 'Merit Position'}
              </label>
              <input
                id="admissionMeritPosition"
                type="text"
                value={formData.admissionMeritPosition}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, admissionMeritPosition: e.target.value }))
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="admissionTestRemark" className={LABEL_CLASS}>
                {isBn ? 'মন্তব্য' : 'Remarks'}
              </label>
              <input
                id="admissionTestRemark"
                type="text"
                value={formData.admissionTestRemark}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, admissionTestRemark: e.target.value }))
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#D9E2DE]">
            <div>
              <span className={LABEL_CLASS}>
                {isBn ? 'ভর্তি কমিটির সুপারিশ' : 'Committee Recommendation'}
              </span>
              <div className="flex gap-3 pt-2 text-xs">
                <label className="inline-flex items-center gap-1.5 min-h-[30px]">
                  <input
                    type="radio"
                    name="committeeDecision"
                    checked={formData.committeeDecision === 'eligible'}
                    onChange={() => setFormData((p) => ({ ...p, committeeDecision: 'eligible' }))}
                    className="accent-[#075F53]"
                  />
                  <span>{isBn ? 'অনুমোদন যোগ্য' : 'Eligible'}</span>
                </label>
                <label className="inline-flex items-center gap-1.5 min-h-[30px]">
                  <input
                    type="radio"
                    name="committeeDecision"
                    checked={formData.committeeDecision === 'ineligible'}
                    onChange={() => setFormData((p) => ({ ...p, committeeDecision: 'ineligible' }))}
                    className="accent-[#075F53]"
                  />
                  <span>{isBn ? 'অযোগ্য' : 'Ineligible'}</span>
                </label>
              </div>
            </div>
            <div>
              <label htmlFor="assignedClassRoll" className={LABEL_CLASS}>
                {isBn ? 'নির্ধারিত শ্রেণি রোল (ভর্তি রোল থেকে আলাদা)' : 'Assigned Class Roll (Distinct from Exam Roll)'}
              </label>
              <input
                id="assignedClassRoll"
                type="text"
                value={formData.assignedClassRoll}
                onChange={(e) => setFormData((p) => ({ ...p, assignedClassRoll: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="approvalAcademicYear" className={LABEL_CLASS}>
                {isBn ? 'অনুমোদিত শিক্ষাবর্ষ' : 'Approved Academic Year'}
              </label>
              <input
                id="approvalAcademicYear"
                type="text"
                value={formData.approvalAcademicYear}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, approvalAcademicYear: e.target.value }))
                }
                placeholder={String(currentYear)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="admittedClass" className={LABEL_CLASS}>
                {isBn ? 'ভর্তিকৃত শ্রেণি' : 'Admitted Class'}
              </label>
              <input
                id="admittedClass"
                type="text"
                value={formData.admittedClass}
                onChange={(e) => setFormData((p) => ({ ...p, admittedClass: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="admittedGroup" className={LABEL_CLASS}>
                {isBn ? 'ভর্তিকৃত বিভাগ' : 'Admitted Group'}
              </label>
              <input
                id="admittedGroup"
                type="text"
                value={formData.admittedGroup}
                onChange={(e) => setFormData((p) => ({ ...p, admittedGroup: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="admittedSection" className={LABEL_CLASS}>
                {isBn ? 'ভর্তিকৃত শাখা' : 'Admitted Section'}
              </label>
              <input
                id="admittedSection"
                type="text"
                value={formData.admittedSection}
                onChange={(e) => setFormData((p) => ({ ...p, admittedSection: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ================= STEP 7: PAGE 4 UID & PAGE 5 ADMIT / CONFIRMATION =================
  return (
    <div className="space-y-5">
      {/* Page 4: UID Supplementary */}
      <div className="p-4 bg-[#F5F7F6] border border-[#D9E2DE] rounded-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#151B18]">
            {isBn
              ? 'পৃষ্ঠা ৪ · ইউনিক আইডি (UID) সম্পূরক তথ্য (ব্যানবেইস IEIMS)'
              : 'Page 4 · UID Supplementary Data (BANBEIS IEIMS)'}
          </h3>
          <button
            type="button"
            onClick={() => onPreviewPage(3)}
            className="text-xs font-semibold text-[#075F53] underline"
          >
            {isBn ? 'পৃষ্ঠা ৪ দেখুন' : 'Preview Page 4'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="uidFirstAdmissionClass" className={LABEL_CLASS}>
              {isBn ? 'প্রথম ভর্তির শ্রেণি' : 'First Admission Class'}
            </label>
            <input
              id="uidFirstAdmissionClass"
              type="text"
              value={formData.uidFirstAdmissionClass}
              onChange={(e) =>
                setFormData((p) => ({ ...p, uidFirstAdmissionClass: e.target.value }))
              }
              className={INPUT_CLASS}
            />
          </div>

          <ThreePartDateSelect
            idPrefix="uid-first-adm-date"
            label={isBn ? 'প্রথম ভর্তির তারিখ' : 'First Admission Date'}
            locale={locale}
            value={formData.uidFirstAdmissionDate}
            minYear={currentYear - 15}
            maxYear={currentYear}
            onChange={(next) => setFormData((p) => ({ ...p, uidFirstAdmissionDate: next }))}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          {(
            [
              ['uidTransferIn', 'ট্রান্সফার ইন', 'Transfer In'],
              ['uidRepeater', 'রিপিটার', 'Repeater'],
              ['uidMeritScholarship', 'মেধাবৃত্তি প্রাপ্ত', 'Merit Scholarship'],
              ['uidOtherScholarship', 'অন্যান্য বৃত্তি', 'Other Scholarship'],
            ] as const
          ).map(([field, bn, en]) => (
            <div key={field} className="p-2.5 bg-white border border-[#D9E2DE] rounded-lg">
              <span className={LABEL_CLASS}>{isBn ? bn : en}</span>
              <div className="flex gap-3 pt-1">
                <label className="inline-flex items-center gap-1 min-h-[30px]">
                  <input
                    type="radio"
                    name={field}
                    checked={formData[field] === 'yes'}
                    onChange={() => setFormData((p) => ({ ...p, [field]: 'yes' }))}
                    className="accent-[#075F53]"
                  />
                  <span>{isBn ? 'হ্যাঁ' : 'Yes'}</span>
                </label>
                <label className="inline-flex items-center gap-1 min-h-[30px]">
                  <input
                    type="radio"
                    name={field}
                    checked={formData[field] === 'no'}
                    onChange={() => setFormData((p) => ({ ...p, [field]: 'no' }))}
                    className="accent-[#075F53]"
                  />
                  <span>{isBn ? 'না' : 'No'}</span>
                </label>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs pt-2 border-t border-[#D9E2DE]">
          <label className="inline-flex items-center gap-1.5 font-semibold min-h-[32px]">
            <input
              type="checkbox"
              checked={formData.uidEveningShift}
              onChange={(e) =>
                setFormData((p) => ({ ...p, uidEveningShift: e.target.checked }))
              }
              className="w-4 h-4 accent-[#075F53]"
            />
            <span>{isBn ? 'অতিরিক্ত শিফট: সান্ধ্য' : 'Extra Shift: Evening'}</span>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold">{isBn ? 'অতিরিক্ত গ্রুপ:' : 'Extra Stream:'}</span>
            {(
              [
                ['vocational', 'কারিগরি', 'Vocational'],
                ['general', 'সাধারণ', 'General'],
                ['hifzul_quran', 'হিফযুল কোরআন', 'Hifzul Quran'],
                ['mujabbbid', 'মুযাব্বিদ', 'Mujabbid'],
              ] as const
            ).map(([v, bn, en]) => (
              <label key={v} className="inline-flex items-center gap-1 min-h-[30px]">
                <input
                  type="radio"
                  name="uidExtraGroup"
                  checked={formData.uidExtraGroup === v}
                  onChange={() => setFormData((p) => ({ ...p, uidExtraGroup: v }))}
                  className="accent-[#075F53]"
                />
                <span>{isBn ? bn : en}</span>
              </label>
            ))}
          </div>
        </div>

        {/* 5 Prior Exam Rows — Labelled Row Editors (Zero Mobile Horizontal Overflow!) */}
        <div className="space-y-2.5">
          <div className={LABEL_CLASS}>
            {isBn ? 'পূর্ববর্তী শ্রেণি পরীক্ষার ফলাফল (৫টি ধাপ)' : 'Previous Class Examination Results (5 Rows)'}
          </div>
          <div className="space-y-2.5">
            {formData.uidPriorExams.map((row, idx) => (
              <div
                key={row.examLabel}
                className="p-3 bg-white border border-[#D9E2DE] rounded-lg space-y-2"
              >
                <div className="text-xs font-bold text-[#075F53]">{row.examLabel}</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {(
                    [
                      ['roll', 'রোল', 'Roll'],
                      ['schoolName', 'প্রতিষ্ঠান', 'School'],
                      ['eiin', 'EIIN', 'EIIN'],
                      ['board', 'বোর্ড', 'Board'],
                      ['gpa', 'জিপিএ', 'GPA'],
                      ['passYear', 'সাল', 'Year'],
                    ] as const
                  ).map(([col, bn, en]) => (
                    <div key={col}>
                      <label
                        htmlFor={`uid-exam-${idx}-${col}`}
                        className="block text-[11px] font-medium text-[#4E5B55] mb-0.5"
                      >
                        {isBn ? bn : en}
                      </label>
                      <input
                        id={`uid-exam-${idx}-${col}`}
                        type="text"
                        value={row[col]}
                        onChange={(e) => {
                          const next = [
                            ...formData.uidPriorExams,
                          ] as AdmissionFormData['uidPriorExams'];
                          next[idx] = { ...next[idx], [col]: e.target.value };
                          setFormData((p) => ({ ...p, uidPriorExams: next }));
                        }}
                        className="w-full min-h-[38px] px-2.5 py-1 text-xs border border-[#CBD5D0] rounded-lg bg-white"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 10 Subject Marks Rows — Labelled Row Cards */}
        <div className="space-y-2">
          <div className={LABEL_CLASS}>
            {isBn ? 'পূর্ববর্তী পরীক্ষার বিষয়ভিত্তিক নম্বর (১–১০)' : 'Subject-Wise Marks from Previous Exam (1–10)'}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {formData.uidSubjectMarks.map((row, idx) => (
              <div
                key={idx}
                className="p-2.5 bg-white border border-[#D9E2DE] rounded-lg space-y-1.5"
              >
                <div className="text-[11px] font-bold text-[#4E5B55]">
                  {isBn ? `বিষয় ${idx + 1}` : `Subject ${idx + 1}`}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5">
                  <input
                    type="text"
                    aria-label={isBn ? `বিষয় ${idx + 1} নাম` : `Subject ${idx + 1} name`}
                    placeholder={isBn ? 'বিষয়ের নাম' : 'Subject name'}
                    value={row.subjectName}
                    onChange={(e) => {
                      const next = [...formData.uidSubjectMarks];
                      next[idx] = { ...next[idx], subjectName: e.target.value };
                      setFormData((p) => ({ ...p, uidSubjectMarks: next }));
                    }}
                    className="sm:col-span-6 min-h-[38px] px-2.5 py-1 text-xs bg-white border border-[#CBD5D0] rounded-lg"
                  />
                  <input
                    type="text"
                    aria-label={isBn ? `বিষয় ${idx + 1} নম্বর` : `Subject ${idx + 1} marks`}
                    placeholder={isBn ? 'নম্বর' : 'Marks'}
                    value={row.marks}
                    onChange={(e) => {
                      const next = [...formData.uidSubjectMarks];
                      next[idx] = { ...next[idx], marks: e.target.value };
                      setFormData((p) => ({ ...p, uidSubjectMarks: next }));
                    }}
                    className="sm:col-span-3 min-h-[38px] px-2.5 py-1 text-xs bg-white border border-[#CBD5D0] rounded-lg"
                  />
                  <input
                    type="text"
                    aria-label={isBn ? `বিষয় ${idx + 1} জিপি` : `Subject ${idx + 1} GP`}
                    placeholder="GP"
                    value={row.gradePoint}
                    onChange={(e) => {
                      const next = [...formData.uidSubjectMarks];
                      next[idx] = { ...next[idx], gradePoint: e.target.value };
                      setFormData((p) => ({ ...p, uidSubjectMarks: next }));
                    }}
                    className="sm:col-span-3 min-h-[38px] px-2.5 py-1 text-xs bg-white border border-[#CBD5D0] rounded-lg"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Co-curricular, Hobbies & Achievements */}
        <div className="space-y-3 text-xs pt-2 border-t border-[#D9E2DE]">
          <div>
            <span className={LABEL_CLASS}>
              {isBn ? '৪. কো-কারিকুলার কার্যক্রম' : '4. Co-Curricular Activities'}
            </span>
            <div className="flex flex-wrap gap-2.5 pt-1">
              {(
                [
                  ['scout', 'স্কাউট', 'Scout'],
                  ['girl_guide', 'গার্লস গাইড', 'Girl Guide'],
                  ['bncc', 'বিএনসিসি', 'BNCC'],
                  ['red_crescent', 'রেড ক্রিসেন্ট', 'Red Crescent'],
                  ['cabinet', 'স্টুডেন্টস কেবিনেট', 'Student Cabinet'],
                  ['health', 'স্বাস্থ্যসেবা', 'Health Service'],
                  ['counseling', 'কাউন্সেলিং', 'Counseling'],
                  ['annual_sports', 'বার্ষিক ক্রীড়া/সাংস্কৃতিক', 'Annual Sports/Culture'],
                  ['ball_games', 'ফুটবল/ক্রিকেট/ভলিবল/কাবাডি', 'Football/Cricket/Kabaddi'],
                  ['science_fair', 'বিজ্ঞান মেলা', 'Science Fair'],
                  ['tree_planting', 'বৃক্ষরোপণ', 'Tree Planting'],
                  ['blood_donation', 'রক্তদান', 'Blood Donation'],
                  ['debate', 'বিতর্ক', 'Debate'],
                  ['hamd_naat', 'হামদ-নাত/কেরাত/আযান', 'Hamd-Naat/Qirat'],
                ] as const
              ).map(([k, bn, en]) => (
                <label key={k} className="inline-flex items-center gap-1.5 min-h-[30px]">
                  <input
                    type="checkbox"
                    checked={formData.uidCocurricular.includes(k)}
                    onChange={() =>
                      setFormData((p) => ({
                        ...p,
                        uidCocurricular: toggleValue(p.uidCocurricular, k),
                      }))
                    }
                    className="accent-[#075F53]"
                  />
                  <span>{isBn ? bn : en}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <span className={LABEL_CLASS}>{isBn ? 'শিক্ষার্থীর শখ' : 'Student Hobbies'}</span>
            <div className="flex flex-wrap gap-2.5 pt-1">
              {(
                [
                  ['agri', 'কৃষিকাজ', 'Agriculture'],
                  ['reading', 'বইপড়া', 'Reading'],
                  ['drawing', 'চিত্রাঙ্কন', 'Drawing'],
                  ['writing', 'কবিতা/গল্পলেখা', 'Creative Writing'],
                  ['recitation', 'আবৃত্তি', 'Recitation'],
                  ['dance', 'নৃত্য', 'Dance'],
                  ['music', 'সঙ্গীত', 'Music'],
                  ['essay', 'রচনা', 'Essay'],
                  ['gardening', 'বাগান করা', 'Gardening'],
                  ['social', 'জনসেবা', 'Social Service'],
                  ['acting', 'অভিনয়', 'Acting'],
                  ['riding', 'রাইডিং', 'Riding'],
                  ['travel', 'ভ্রমণ', 'Travel'],
                  ['trekking', 'ট্রেকিং', 'Trekking'],
                  ['swimming', 'সাঁতার', 'Swimming'],
                  ['other', 'অন্যান্য', 'Other'],
                ] as const
              ).map(([k, bn, en]) => (
                <label key={k} className="inline-flex items-center gap-1.5 min-h-[30px]">
                  <input
                    type="checkbox"
                    checked={formData.uidHobbies.includes(k)}
                    onChange={() =>
                      setFormData((p) => ({
                        ...p,
                        uidHobbies: toggleValue(p.uidHobbies, k),
                      }))
                    }
                    className="accent-[#075F53]"
                  />
                  <span>{isBn ? bn : en}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {(
              [
                ['uidLitCultureLevel', 'uidLitCultureAward', 'সাহিত্য ও সংস্কৃতি', 'Literature & Culture'],
                ['uidSportsCreativeLevel', 'uidSportsCreativeAward', 'ক্রীড়া ও সৃজনশীলতা', 'Sports & Creativity'],
              ] as const
            ).map(([lvlField, awardField, bn, en]) => (
              <div key={lvlField} className="p-3 bg-white border border-[#D9E2DE] rounded-lg space-y-2">
                <div className="font-semibold text-[#151B18]">{isBn ? bn : en}</div>
                <select
                  aria-label={isBn ? bn : en}
                  value={formData[lvlField]}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      [lvlField]: e.target.value as AdmissionFormData[typeof lvlField],
                    }))
                  }
                  className={INPUT_CLASS}
                >
                  <option value="">{isBn ? 'অংশগ্রহণের স্তর নির্বাচন' : 'Select participation level'}</option>
                  <option value="own_school">{isBn ? 'নিজ প্রতিষ্ঠান' : 'Own School'}</option>
                  <option value="upazila">{isBn ? 'উপজেলা' : 'Upazila'}</option>
                  <option value="district">{isBn ? 'জেলা' : 'District'}</option>
                  <option value="division">{isBn ? 'বিভাগ' : 'Division'}</option>
                  <option value="national">{isBn ? 'জাতীয়' : 'National'}</option>
                  <option value="international">{isBn ? 'আন্তর্জাতিক' : 'International'}</option>
                </select>
                <div className="flex items-center gap-3">
                  <span>{isBn ? 'সনদ/পুরস্কার:' : 'Award/Cert:'}</span>
                  <label className="inline-flex items-center gap-1 min-h-[28px]">
                    <input
                      type="radio"
                      name={awardField}
                      checked={formData[awardField] === 'yes'}
                      onChange={() => setFormData((p) => ({ ...p, [awardField]: 'yes' }))}
                      className="accent-[#075F53]"
                    />
                    <span>{isBn ? 'হ্যাঁ' : 'Yes'}</span>
                  </label>
                  <label className="inline-flex items-center gap-1 min-h-[28px]">
                    <input
                      type="radio"
                      name={awardField}
                      checked={formData[awardField] === 'no'}
                      onChange={() => setFormData((p) => ({ ...p, [awardField]: 'no' }))}
                      className="accent-[#075F53]"
                    />
                    <span>{isBn ? 'না' : 'No'}</span>
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Page 5: Admit Card & Admission Confirmation Specific Fields */}
      <div className="p-4 bg-[#F5F7F6] border border-[#D9E2DE] rounded-xl space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#151B18]">
            {isBn
              ? 'পৃষ্ঠা ৫ · ভর্তি পরীক্ষার প্রবেশপত্র ও ভর্তি নিশ্চায়নপত্র'
              : 'Page 5 · Admit Card & Admission Confirmation Slip'}
          </h3>
          <button
            type="button"
            onClick={() => onPreviewPage(4)}
            className="text-xs font-semibold text-[#075F53] underline"
          >
            {isBn ? 'পৃষ্ঠা ৫ দেখুন' : 'Preview Page 5'}
          </button>
        </div>
        <p className="text-xs text-[#4E5B55]">
          {isBn
            ? 'শিক্ষার্থী, পিতা-মাতা, ৩৫:৪৫ পাসপোর্ট ছবি, ফরম নং, শিক্ষাবর্ষ, শিফট (একক/প্রভাতি/দিবা), ফি ও রশিদ স্বয়ংক্রিয়ভাবে যুক্ত হবে।'
            : 'Student, parents, 35:45 portrait photo, form number, academic year, shift (Single/Morning/Day), fees, and receipt sync automatically.'}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="admitExamDateDay" className={LABEL_CLASS}>
              {isBn ? 'পরীক্ষার তারিখ ও বার' : 'Exam Date & Day'}
            </label>
            <input
              id="admitExamDateDay"
              type="text"
              value={formData.admitExamDateDay}
              onChange={(e) => setFormData((p) => ({ ...p, admitExamDateDay: e.target.value }))}
              placeholder={isBn ? '১৫/০১/২০২৬, বৃহস্পতিবার' : '15/01/2026, Thursday'}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="admitExamTime" className={LABEL_CLASS}>
              {isBn ? 'পরীক্ষার সময়' : 'Exam Time'}
            </label>
            <input
              id="admitExamTime"
              type="text"
              value={formData.admitExamTime}
              onChange={(e) => setFormData((p) => ({ ...p, admitExamTime: e.target.value }))}
              placeholder={isBn ? 'সকাল ১০:০০ ঘটিকা' : '10:00 AM'}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="admitExamCentreRoom" className={LABEL_CLASS}>
              {isBn ? 'পরীক্ষা কেন্দ্র ও কক্ষ নং' : 'Exam Centre & Room'}
            </label>
            <input
              id="admitExamCentreRoom"
              type="text"
              value={formData.admitExamCentreRoom}
              onChange={(e) =>
                setFormData((p) => ({ ...p, admitExamCentreRoom: e.target.value }))
              }
              placeholder={isBn ? 'কক্ষ নং ১০২' : 'Room 102'}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="admitMobileOverride" className={LABEL_CLASS}>
              {isBn ? 'প্রবেশপত্র মোবাইল (ঐচ্ছিক ওভাররাইড)' : 'Admit Card Mobile Override'}
            </label>
            <input
              id="admitMobileOverride"
              type="text"
              inputMode="tel"
              value={formData.admitMobileOverride}
              onChange={(e) => setFormData((p) => ({ ...p, admitMobileOverride: e.target.value }))}
              placeholder={isBn ? 'ফাঁকা রাখলে পিতা/মাতার নম্বর বসবে' : 'Defaults to parent mobile'}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="confirmStudentId" className={LABEL_CLASS}>
              {isBn ? 'স্টুডেন্ট আইডি (যদি থাকে)' : 'Student ID (if assigned)'}
            </label>
            <input
              id="confirmStudentId"
              type="text"
              value={formData.confirmStudentId}
              onChange={(e) => setFormData((p) => ({ ...p, confirmStudentId: e.target.value }))}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="confirmEsifNo" className={LABEL_CLASS}>
              {isBn ? 'eSIF নং (যদি থাকে)' : 'eSIF No. (if assigned)'}
            </label>
            <input
              id="confirmEsifNo"
              type="text"
              value={formData.confirmEsifNo}
              onChange={(e) => setFormData((p) => ({ ...p, confirmEsifNo: e.target.value }))}
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
