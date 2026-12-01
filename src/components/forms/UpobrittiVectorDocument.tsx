import React from 'react';
import { UpobrittiFormData } from '../../data/upobrittiSchema';

export const BD_GOV_LOGO_URL = '/assets/aistudio/BD_Gov_Logo_e9b1de9b.png';
export const PMEAT_LOGO_URL = '/assets/aistudio/images_42faf54e.png';

export const A4_LOGICAL_WIDTH = 794;
export const A4_LOGICAL_HEIGHT = 1123;

interface UpobrittiVectorPageProps {
  pageIndex: number; // 0..4
  data: UpobrittiFormData;
  isPrint?: boolean;
}

function TickBox({ checked, label }: { checked: boolean; label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      {label && <span className="text-[#0F172A]">{label}</span>}
      <span
        className={`inline-flex items-center justify-center w-[19px] h-[19px] border-[1.45px] shrink-0 transition-colors ${
          checked
            ? 'border-[#1E3A8A] bg-[#EEF2FF]'
            : 'border-[#0F172A] bg-white'
        }`}
      >
        {checked && (
          <svg
            viewBox="0 0 16 16"
            className="w-[14px] h-[14px] text-[#1E3A8A]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="3.2 8.5 6.8 12 13 4.5" />
          </svg>
        )}
      </span>
    </span>
  );
}

function InlineFieldBox({
  value,
  placeholder,
  mono = false,
  className = '',
  heightClass = 'min-h-[35px]',
}: {
  value?: string;
  placeholder?: string;
  mono?: boolean;
  className?: string;
  heightClass?: string;
}) {
  const trimmed = value?.trim() || '';
  return (
    <div
      className={`border-[1.25px] border-[#0F172A] bg-white px-2.5 py-0.5 flex items-center overflow-hidden ${heightClass} ${className}`}
    >
      {trimmed ? (
        <span
          className={`text-[15px] leading-[1.2] font-bold text-[#0F172A] truncate ${
            mono ? 'font-mono tracking-tight tabular-nums' : 'font-bengali'
          }`}
        >
          {trimmed}
        </span>
      ) : placeholder ? (
        <span className="text-[11.5px] text-[#94A3B8] font-bengali w-full text-center">
          {placeholder}
        </span>
      ) : null}
    </div>
  );
}

function SurveyInlineOption({
  selected,
  label,
}: {
  selected: boolean;
  label: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded-[999px] transition-colors ${
        selected
          ? 'border-[1.45px] border-[#1E3A8A] bg-[#EEF2FF] text-[#1E3A8A] font-bold'
          : 'text-[#0F172A]'
      }`}
    >
      {selected && (
        <svg
          viewBox="0 0 14 14"
          className="w-[11.5px] h-[11.5px] shrink-0 text-[#1E3A8A]"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="2.5 7.5 5.5 10.5 11.5 3.5" />
        </svg>
      )}
      <span>{label}</span>
    </span>
  );
}

function PageSignatureFooter({
  pageNumberBn,
  guardianSigUrl,
  studentSigUrl,
  showSignatures = true,
  compact = false,
}: {
  pageNumberBn: string;
  guardianSigUrl?: string;
  studentSigUrl?: string;
  showSignatures?: boolean;
  compact?: boolean;
}) {
  return (
    <div className={compact ? 'mt-auto pt-1.5' : 'mt-auto pt-2'}>
      {showSignatures && (
        <div className="flex items-end justify-between gap-8 px-1 pb-1.5">
          <div className="w-[210px] flex flex-col items-start">
            <div className="h-[32px] w-[155px] flex items-end justify-start mb-1">
              {guardianSigUrl && (
                <img
                  src={guardianSigUrl}
                  alt="অভিভাবকের স্বাক্ষর"
                  className="max-h-[32px] max-w-[155px] object-contain"
                />
              )}
            </div>
            <div className="text-[12.5px] font-bold text-[#0F172A]">
              অভিভাবকের স্বাক্ষর/টিপসই
            </div>
          </div>

          <div className="w-[230px] flex flex-col items-end">
            <div className="h-[32px] w-[155px] flex items-end justify-end mb-1">
              {studentSigUrl && (
                <img
                  src={studentSigUrl}
                  alt="শিক্ষার্থীর স্বাক্ষর"
                  className="max-h-[32px] max-w-[155px] object-contain"
                />
              )}
            </div>
            <div className="text-[12.5px] font-bold text-[#0F172A]">
              আবেদনকারী শিক্ষার্থীর স্বাক্ষর
            </div>
          </div>
        </div>
      )}

      <div className="text-center pt-1.5 border-t border-[#E2E8F0]">
        <div className="text-[12.5px] font-bold text-[#0F172A]">
          পৃষ্ঠা {pageNumberBn} (৫)
        </div>
        <div className="text-[10.5px] font-medium text-[#475569] tracking-[0.01em] mt-0.5 font-sans">
          Form Filled by VibeDesk.si
        </div>
      </div>
    </div>
  );
}

export function UpobrittiVectorPage({
  pageIndex,
  data,
  isPrint = false,
}: UpobrittiVectorPageProps) {
  const sheetBaseClass = `upobritti-a4-page bg-white text-[#0F172A] font-bengali select-none flex flex-col box-border overflow-hidden ${
    isPrint ? '' : 'border border-[#CBD5E1]'
  }`;

  const styleSize: React.CSSProperties = {
    width: `${A4_LOGICAL_WIDTH}px`,
    height: `${A4_LOGICAL_HEIGHT}px`,
    padding: pageIndex === 0 ? '28px 44px 22px 44px' : '32px 44px 22px 44px',
  };

  // Institution verification fields stay blank unless explicitly toggled ON
  const showOfficeFields = Boolean(data.includeInstitutionOfficeSection);
  const officeNameDisplay = showOfficeFields ? data.schoolOfficeName : '';
  const officeEiinDisplay = showOfficeFields ? data.schoolEiin : '';
  const committeeVerdictDisplay = showOfficeFields ? data.committeeRecommendation : '';

  if (pageIndex === 0) {
    return (
      <div className={sheetBaseClass} style={styleSize} data-page-index={0}>
        {/* Top Official Government Header (True full-width centerline) */}
        <div className="relative flex items-start justify-between gap-3">
          <div className="w-[74px] h-[74px] flex items-center justify-center shrink-0">
            <img
              src={BD_GOV_LOGO_URL}
              alt="গণপ্রজাতন্ত্রী বাংলাদেশ সরকার"
              className="w-[72px] h-[72px] object-contain"
            />
          </div>

          <div className="flex-1 text-center leading-[1.35]">
            <div className="text-[15.5px] font-semibold text-[#0F172A]">
              গণপ্রজাতন্ত্রী বাংলাদেশ সরকার
            </div>
            <div className="text-[15.5px] font-bold text-[#0F172A]">
              প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্ট
            </div>
            <div className="text-[14.5px] font-semibold text-[#0F172A]">
              সমন্বিত উপবৃত্তি কর্মসূচি
            </div>
            <div className="text-[13px] text-[#0F172A]">
              বাড়ি-৪৪, সড়ক-১২/এ, ধানমন্ডি, ঢাকা
            </div>
          </div>

          <div className="w-[74px] h-[74px] flex items-center justify-center shrink-0">
            <img
              src={PMEAT_LOGO_URL}
              alt="প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্ট লোগো"
              className="w-[72px] h-[72px] object-contain"
            />
          </div>
        </div>

        {/* True-Centered Title + Session + Personal Info Header with Right-Anchored Photo Box */}
        <div className="relative mt-1.5 min-h-[118px]">
          <div className="text-center">
            <h2 className="inline-block text-[18.5px] font-bold text-[#0F172A] border-b-[1.6px] border-[#0F172A] pb-0.5 font-bengali">
              উপবৃত্তির আবেদন ফরম
            </h2>
          </div>

          <div className="mt-3 pr-[112px] flex items-center gap-2 text-[13.5px]">
            <span className="font-semibold text-[#0F172A]">
              ভর্তির শিক্ষাবর্ষ/সেশন:
            </span>
            <span className="min-w-[168px] px-2.5 py-0.5 border-b border-dotted border-[#64748B] text-[15.5px] font-bold text-[#0F172A]">
              {data.session || ''}
            </span>
          </div>

          <div className="text-center mt-3.5">
            <span className="inline-block text-[15.5px] font-bold text-[#0F172A] border-b-[1.4px] border-[#0F172A] pb-0.5">
              শিক্ষার্থীর ব্যক্তিগত তথ্য
            </span>
          </div>

          {/* Student Photo Box (Right-anchored so titles stay 100% center-aligned) */}
          <div className="absolute right-0 top-[2px] w-[100px] h-[116px] border-[1.25px] border-[#475569] bg-white flex items-center justify-center overflow-hidden">
            {data.studentPhotoDataUrl ? (
              <img
                src={data.studentPhotoDataUrl}
                alt="আবেদনকারী শিক্ষার্থীর ছবি"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center text-[11.5px] leading-[1.35] text-[#64748B] px-1">
                আবেদনকারী
                <br />
                শিক্ষার্থীর ছবি
              </div>
            )}
          </div>
        </div>

        {/* Personal Info Grid Matching Official Box Geometry with Larger Print-Grade Fields */}
        <div className="mt-3 space-y-[8.5px] text-[13px]">
          {/* Row 1: Board Reg No */}
          <div className="flex items-center gap-2">
            <span className="w-[196px] shrink-0 font-medium text-[#0F172A]">
              শিক্ষার্থীর বোর্ড রেজিস্ট্রেশন নম্বর:
            </span>
            <InlineFieldBox value={data.boardRegNo} mono className="flex-1" heightClass="h-[34px]" />
          </div>

          {/* Row 2: Current Class */}
          <div className="flex items-center gap-2">
            <span className="w-[146px] shrink-0 font-medium text-[#0F172A]">
              শিক্ষার্থীর বর্তমান শ্রেণি:
            </span>
            <InlineFieldBox value={data.currentClass} className="w-[192px]" heightClass="h-[34px]" />
          </div>

          {/* Row 3: Birth Cert + DOB */}
          <div className="grid grid-cols-12 gap-2 items-center">
            <div className="col-span-7 flex items-center gap-2">
              <span className="w-[104px] shrink-0 font-medium leading-[1.2]">
                শিক্ষার্থীর জন্ম সনদ নম্বর:
              </span>
              <InlineFieldBox
                value={data.birthCertNo}
                placeholder="(১৭ ডিজিট)"
                mono
                className="flex-1"
                heightClass="h-[38px]"
              />
            </div>
            <div className="col-span-5 flex items-center gap-2">
              <span className="w-[78px] shrink-0 font-medium leading-[1.2]">
                শিক্ষার্থীর জন্ম তারিখ:
              </span>
              <InlineFieldBox
                value={data.studentDob}
                mono
                className="flex-1"
                heightClass="h-[38px]"
              />
            </div>
          </div>

          {/* Row 4: Name (BN) + Name (EN) */}
          <div className="grid grid-cols-12 gap-2 items-center">
            <div className="col-span-6 flex items-center gap-2">
              <span className="w-[86px] shrink-0 font-medium leading-[1.2]">
                শিক্ষার্থীর নাম (বাংলা):
              </span>
              <InlineFieldBox
                value={data.studentNameBn}
                className="flex-1"
                heightClass="h-[38px]"
              />
            </div>
            <div className="col-span-6 flex items-center gap-2">
              <span className="w-[86px] shrink-0 font-medium leading-[1.2]">
                শিক্ষার্থীর নাম (ইংরেজি):
              </span>
              <InlineFieldBox
                value={data.studentNameEn}
                className="flex-1"
                heightClass="h-[38px]"
              />
            </div>
          </div>

          {/* Row 5: Gender Checkboxes */}
          <div className="pt-0.5 space-y-1">
            <div className="font-semibold text-[#0F172A]">
              শিক্ষার্থীর জেন্ডার (টিক চিহ্ন দিন):
            </div>
            <div className="flex flex-wrap items-center gap-5 pl-1 text-[13.5px]">
              <TickBox label="ছেলে" checked={data.gender === 'male'} />
              <TickBox label="মেয়ে" checked={data.gender === 'female'} />
              <div className="inline-flex items-center gap-2">
                <TickBox label="তৃতীয় লিঙ্গ" checked={data.gender === 'third'} />
                <span className="text-[12px] text-[#334155]">
                  (তৃতীয় লিঙ্গ হলে প্রমাণপত্র সংযুক্ত করতে হবে)
                </span>
              </div>
            </div>
          </div>

          {/* Row 6: Birthplace + Nationality */}
          <div className="grid grid-cols-12 gap-2 items-center">
            <div className="col-span-6 flex items-center gap-2">
              <span className="w-[110px] shrink-0 font-medium">
                শিক্ষার্থীর জন্মস্থান:
              </span>
              <InlineFieldBox
                value={data.birthPlace}
                className="flex-1"
                heightClass="h-[35px]"
              />
            </div>
            <div className="col-span-6 flex items-center gap-2">
              <span className="w-[114px] shrink-0 font-medium">
                শিক্ষার্থীর জাতীয়তা:
              </span>
              <InlineFieldBox
                value={data.nationality || 'বাংলাদেশী'}
                className="flex-1"
                heightClass="h-[35px]"
              />
            </div>
          </div>

          {/* Row 7: Religion + Occupation */}
          <div className="grid grid-cols-12 gap-2 items-center">
            <div className="col-span-6 flex items-center gap-2">
              <span className="w-[92px] shrink-0 font-medium">
                শিক্ষার্থীর ধর্ম:
              </span>
              <InlineFieldBox
                value={data.religion}
                className="flex-1"
                heightClass="h-[35px]"
              />
            </div>
            <div className="col-span-6 flex items-center gap-2">
              <span className="w-[54px] shrink-0 font-medium">পেশা:</span>
              <InlineFieldBox
                value={data.occupation || 'শিক্ষার্থী'}
                className="flex-1"
                heightClass="h-[35px]"
              />
            </div>
          </div>
        </div>

        {/* Father Section */}
        <div className="mt-3.5 space-y-[8px] text-[13px]">
          <div className="font-bold text-[14px] text-[#0F172A]">পিতার তথ্য:</div>
          <div className="grid grid-cols-12 gap-2 items-center">
            <div className="col-span-7 flex items-center gap-2">
              <span className="w-[100px] shrink-0 font-medium">পিতার এনআইডি:</span>
              <InlineFieldBox
                value={data.fatherNid}
                placeholder="(১০ অথবা ১৭ ডিজিট)"
                mono
                className="flex-1"
                heightClass="h-[38px]"
              />
            </div>
            <div className="col-span-5 flex items-center gap-2">
              <span className="w-[72px] shrink-0 font-medium leading-[1.2]">
                পিতার জন্ম তারিখ:
              </span>
              <InlineFieldBox
                value={data.fatherDob}
                mono
                className="flex-1"
                heightClass="h-[38px]"
              />
            </div>
          </div>
          <div className="grid grid-cols-12 gap-2 items-center">
            <div className="col-span-6 flex items-center gap-2">
              <span className="w-[74px] shrink-0 font-medium leading-[1.2]">
                পিতার নাম (বাংলা):
              </span>
              <InlineFieldBox
                value={data.fatherNameBn}
                className="flex-1"
                heightClass="h-[38px]"
              />
            </div>
            <div className="col-span-6 flex items-center gap-2">
              <span className="w-[74px] shrink-0 font-medium leading-[1.2]">
                পিতার নাম (ইংরেজি):
              </span>
              <InlineFieldBox
                value={data.fatherNameEn}
                className="flex-1"
                heightClass="h-[38px]"
              />
            </div>
          </div>
        </div>

        {/* Mother Section */}
        <div className="mt-3.5 space-y-[8px] text-[13px]">
          <div className="font-bold text-[14px] text-[#0F172A]">মাতার তথ্য:</div>
          <div className="grid grid-cols-12 gap-2 items-center">
            <div className="col-span-7 flex items-center gap-2">
              <span className="w-[100px] shrink-0 font-medium">মাতার এনআইডি:</span>
              <InlineFieldBox
                value={data.motherNid}
                placeholder="(১০ অথবা ১৭ ডিজিট)"
                mono
                className="flex-1"
                heightClass="h-[38px]"
              />
            </div>
            <div className="col-span-5 flex items-center gap-2">
              <span className="w-[72px] shrink-0 font-medium leading-[1.2]">
                মাতার জন্ম তারিখ:
              </span>
              <InlineFieldBox
                value={data.motherDob}
                mono
                className="flex-1"
                heightClass="h-[38px]"
              />
            </div>
          </div>
          <div className="grid grid-cols-12 gap-2 items-center">
            <div className="col-span-6 flex items-center gap-2">
              <span className="w-[74px] shrink-0 font-medium leading-[1.2]">
                মাতার নাম (বাংলা):
              </span>
              <InlineFieldBox
                value={data.motherNameBn}
                className="flex-1"
                heightClass="h-[38px]"
              />
            </div>
            <div className="col-span-6 flex items-center gap-2">
              <span className="w-[74px] shrink-0 font-medium leading-[1.2]">
                মাতার নাম (ইংরেজি):
              </span>
              <InlineFieldBox
                value={data.motherNameEn}
                className="flex-1"
                heightClass="h-[38px]"
              />
            </div>
          </div>
        </div>

        {/* Guardian Section */}
        <div className="mt-3.5 space-y-1.5 text-[13px]">
          <div>
            <span className="inline-block font-bold text-[14px] text-[#0F172A] border-b-[1.3px] border-[#0F172A]">
              অভিভাবকের তথ্য:
            </span>
          </div>
          <div className="font-medium text-[#0F172A]">
            শিক্ষার্থীর অভিভাবক কে (টিক চিহ্ন দিন):
          </div>
          <div className="flex flex-wrap items-center gap-8 pl-1 text-[13.5px]">
            <TickBox label="পিতা" checked={data.guardianType === 'father'} />
            <TickBox label="মাতা" checked={data.guardianType === 'mother'} />
            <TickBox label="অন্যান্য অভিভাবক" checked={data.guardianType === 'other'} />
          </div>
          <p className="text-[12.2px] leading-[1.48] text-[#1E293B]">
            (অন্যান্য অভিভাবক বলতে কেবল মাত্র পিতা ও মাতার মৃত্যুজনিত কারণে আপন ভাই/বোন/দাদা/দাদী/নানা/নানী-কে বুঝাবে এবং সে ক্ষেত্রে শিক্ষার্থীর নিজ নামীয় স্কুল ব্যাংকিং হিসাব খুলতে হবে)।
          </p>
        </div>

        <PageSignatureFooter
          pageNumberBn="১"
          guardianSigUrl={data.guardianSignatureDataUrl}
          studentSigUrl={data.studentSignatureDataUrl}
          compact
        />
      </div>
    );
  }

  if (pageIndex === 1) {
    return (
      <div className={sheetBaseClass} style={styleSize} data-page-index={1}>
        <p className="text-[13.5px] font-medium text-[#0F172A] mb-2">
          উপবৃত্তির অর্থ প্রাপ্তির জন্য অভিভাবক হিসাবে যাকে নির্বাচিত করা হয়েছে তার তথ্য নিম্নে প্রদান করুন
        </p>

        {/* Guardian Table (Large print-grade values with clean A4 fit) */}
        <table className="w-full table-fixed border-collapse border-[1.25px] border-[#0F172A] text-[13px]">
          <tbody>
            <tr>
              <td className="border border-[#0F172A] px-3 py-1.5 w-[26%] leading-[1.2] font-medium h-[42px]">
                অভিভাবকের এনআইডি:
                <br />
                <span className="text-[11.5px]">(১০ অথবা ১৭ ডিজিট)</span>
              </td>
              <td className="border border-[#0F172A] px-3 py-1.5 w-[35%] font-mono tabular-nums text-[15px] font-bold text-[#0F172A]">
                {data.guardianNid}
              </td>
              <td className="border border-[#0F172A] px-3 py-1.5 w-[14%] leading-[1.2] font-medium">
                জন্ম তারিখ:
              </td>
              <td className="border border-[#0F172A] px-3 py-1.5 w-[25%] font-mono tabular-nums text-[15px] font-bold text-[#0F172A]">
                {data.guardianDob}
              </td>
            </tr>
            <tr>
              <td className="border border-[#0F172A] px-3 py-1.5 font-medium h-[36px]">
                নাম (বাংলা):
              </td>
              <td
                colSpan={3}
                className="border border-[#0F172A] px-3 py-1.5 text-[15.5px] font-bold text-[#0F172A]"
              >
                {data.guardianNameBn}
              </td>
            </tr>
            <tr>
              <td className="border border-[#0F172A] px-3 py-1.5 font-medium h-[36px]">
                নাম (ইংরেজি):
              </td>
              <td
                colSpan={3}
                className="border border-[#0F172A] px-3 py-1.5 text-[15px] font-bold text-[#0F172A]"
              >
                {data.guardianNameEn}
              </td>
            </tr>
            <tr>
              <td className="border border-[#0F172A] px-3 py-1.5 font-medium h-[36px]">
                মোবাইল নম্বর
              </td>
              <td className="border border-[#0F172A] px-3 py-1.5 font-mono tabular-nums text-[15px] font-bold text-[#0F172A]">
                {data.guardianMobile}
              </td>
              <td className="border border-[#0F172A] px-3 py-1.5 font-medium">
                পেশা:
              </td>
              <td className="border border-[#0F172A] px-3 py-1.5 text-[15px] font-bold text-[#0F172A]">
                {data.guardianOccupation}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Payment Selection Checkboxes */}
        <div className="mt-3 space-y-2 text-[13px]">
          <div>
            <span className="inline-block font-bold text-[14.5px] border-b-[1.35px] border-[#0F172A]">
              পেমেন্ট সংক্রান্ত তথ্য:
            </span>
          </div>

          <div className="space-y-1">
            <div className="font-semibold text-[#0F172A]">
              শিক্ষার্থী নিম্নোক্ত কোন্ হিসাবধারীর নামে উপবৃত্তির অর্থ পেতে ইচ্ছুক (টিক চিহ্ন দিন):
            </div>
            <div className="flex flex-wrap items-center gap-6 pl-1 text-[13.5px]">
              <TickBox label="পিতার নামীয় হিসাব" checked={data.accountHolderType === 'father'} />
              <TickBox label="মাতার নামীয় হিসাব" checked={data.accountHolderType === 'mother'} />
              <TickBox
                label="নিজ নামীয় স্কুল ব্যাংকিং হিসাব"
                checked={data.accountHolderType === 'student_school_bank'}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="font-semibold text-[#0F172A]">
              শিক্ষার্থী নিম্নোক্ত কোন্ আর্থিক সেবার মাধ্যমে উপবৃত্তির অর্থ পেতে ইচ্ছুক (টিক চিহ্ন দিন):
            </div>
            <div className="flex flex-wrap items-center gap-5 pl-1 text-[13.5px]">
              <TickBox
                label="ব্যাংক একাউন্ট/স্কুল ব্যাংকিং একাউন্ট"
                checked={data.financialServiceType === 'bank'}
              />
              <TickBox
                label="এজেন্ট ব্যাংকিং একাউন্ট"
                checked={data.financialServiceType === 'agent_bank'}
              />
              <TickBox
                label="মোবাইল ব্যাংকিং একাউন্ট"
                checked={data.financialServiceType === 'mobile_bank'}
              />
            </div>
          </div>
        </div>

        {/* Online Bank Table */}
        <div className="mt-3">
          <div className="text-[13.5px] font-bold mb-1">
            অনলাইন ব্যাংক একাউন্ট (জেনারেল ব্যাংকিং/স্কুল ব্যাংকিং):
          </div>
          <table className="w-full table-fixed border-collapse border-[1.25px] border-[#0F172A] text-[13px]">
            <tbody>
              <tr>
                <td className="border border-[#0F172A] px-3 py-1.5 w-[45%] font-medium h-[36px]">
                  ব্যাংকের নাম:
                </td>
                <td className="border border-[#0F172A] px-3 py-1.5 w-[55%] text-[15px] font-bold">
                  {data.bankName}
                </td>
              </tr>
              <tr>
                <td className="border border-[#0F172A] px-3 py-1.5 font-medium h-[36px]">
                  শাখার নাম:
                </td>
                <td className="border border-[#0F172A] px-3 py-1.5 text-[15px] font-bold">
                  {data.bankBranch}
                </td>
              </tr>
              <tr>
                <td className="border border-[#0F172A] px-3 py-1.5 font-medium h-[36px]">
                  একাউন্টধারীর নাম:
                </td>
                <td className="border border-[#0F172A] px-3 py-1.5 text-[15px] font-bold">
                  {data.bankAccountHolder}
                </td>
              </tr>
              <tr>
                <td className="border border-[#0F172A] px-3 py-1.5 font-medium h-[36px]">
                  ব্যাংক একাউন্ট নম্বর (১৩ থেকে ১৭ সংখ্যা):
                </td>
                <td className="border border-[#0F172A] px-3 py-1.5 font-mono tabular-nums text-[15px] font-bold">
                  {data.bankAccountNumber}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Agent Bank Table */}
        <div className="mt-2.5">
          <div className="text-[13.5px] font-bold leading-[1.3] mb-1">
            অথবা
            <br />
            এজেন্ট ব্যাংকিং একাউন্ট,
          </div>
          <table className="w-full table-fixed border-collapse border-[1.25px] border-[#0F172A] text-[13px]">
            <tbody>
              <tr>
                <td className="border border-[#0F172A] px-3 py-1.5 w-[45%] font-medium h-[36px]">
                  ব্যাংকের নাম:
                </td>
                <td className="border border-[#0F172A] px-3 py-1.5 w-[55%] text-[15px] font-bold">
                  {data.agentBankName}
                </td>
              </tr>
              <tr>
                <td className="border border-[#0F172A] px-3 py-1.5 font-medium h-[36px]">
                  শাখার নাম (স্ব স্ব ব্যাংকের এজেন্ট ব্যাংকিং):
                </td>
                <td className="border border-[#0F172A] px-3 py-1.5 text-[15px] font-bold">
                  {data.agentBranchName}
                </td>
              </tr>
              <tr>
                <td className="border border-[#0F172A] px-3 py-1.5 font-medium h-[36px]">
                  একাউন্টধারীর নাম:
                </td>
                <td className="border border-[#0F172A] px-3 py-1.5 text-[15px] font-bold">
                  {data.agentAccountHolder}
                </td>
              </tr>
              <tr>
                <td className="border border-[#0F172A] px-3 py-1.5 font-medium h-[36px]">
                  এজেন্ট ব্যাংকিং একাউন্ট নম্বর (১৩ থেকে ১৭ সংখ্যা):
                </td>
                <td className="border border-[#0F172A] px-3 py-1.5 font-mono tabular-nums text-[15px] font-bold">
                  {data.agentAccountNumber}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Mobile Bank Table */}
        <div className="mt-2.5">
          <div className="text-[13.5px] font-bold leading-[1.3] mb-1">
            অথবা
            <br />
            মোবাইল ব্যাংকিং একাউন্ট,
          </div>
          <table className="w-full table-fixed border-collapse border-[1.25px] border-[#0F172A] text-[13px]">
            <tbody>
              <tr>
                <td className="border border-[#0F172A] px-3 py-1.5 w-[45%] font-medium h-[36px]">
                  মোবাইল ব্যাংকিং এর নাম:
                </td>
                <td className="border border-[#0F172A] px-3 py-1.5 w-[55%] text-[15px] font-bold">
                  {data.mobileBankName}
                </td>
              </tr>
              <tr>
                <td className="border border-[#0F172A] px-3 py-1.5 leading-[1.2] font-medium h-[42px]">
                  মোবাইল ব্যাংকিং একাউন্ট নম্বর (১১ সংখ্যা):
                  <br />
                  <span className="text-[11.5px]">
                    (অভিভাবকের এনআইডি দিয়ে একাউন্ট খুলতে হবে)
                  </span>
                </td>
                <td className="border border-[#0F172A] px-3 py-1.5 font-mono tabular-nums text-[15.5px] font-bold">
                  {data.mobileBankNumber}
                </td>
              </tr>
              <tr>
                <td className="border border-[#0F172A] px-3 py-1.5 font-medium h-[36px]">
                  একাউন্টধারীর নাম:
                </td>
                <td className="border border-[#0F172A] px-3 py-1.5 text-[15px] font-bold">
                  {data.mobileAccountHolder}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <PageSignatureFooter
          pageNumberBn="২"
          guardianSigUrl={data.guardianSignatureDataUrl}
          studentSigUrl={data.studentSignatureDataUrl}
          compact
        />
      </div>
    );
  }

  if (pageIndex === 2) {
    return (
      <div className={sheetBaseClass} style={styleSize} data-page-index={2}>
        {/* Permanent Address */}
        <div>
          <div className="text-[13.5px] font-bold mb-1.5">শিক্ষার্থীর স্থায়ী ঠিকানা:</div>
          <table className="w-full table-fixed border-collapse border-[1.25px] border-[#0F172A] text-[12.5px]">
            <tbody>
              <tr>
                <td className="border border-[#0F172A] px-2.5 py-2 w-[18%] font-medium h-[40px]">বিভাগ</td>
                <td className="border border-[#0F172A] px-2.5 py-2 w-[29%] text-[14.5px] font-bold">{data.permDivision}</td>
                <td className="border border-[#0F172A] px-2.5 py-2 w-[23%] leading-[1.2] font-medium">ইউনিয়ন/ পৌরসভা/ সিটি কর্পোরেশন</td>
                <td className="border border-[#0F172A] px-2.5 py-2 w-[30%] text-[14.5px] font-bold">{data.permUnion}</td>
              </tr>
              <tr>
                <td className="border border-[#0F172A] px-2.5 py-2 font-medium h-[36px]">জেলা</td>
                <td className="border border-[#0F172A] px-2.5 py-2 text-[14.5px] font-bold">{data.permDistrict}</td>
                <td className="border border-[#0F172A] px-2.5 py-2 font-medium">ওয়ার্ড নং</td>
                <td className="border border-[#0F172A] px-2.5 py-2 font-mono tabular-nums text-[14.5px] font-bold">{data.permWard}</td>
              </tr>
              <tr>
                <td className="border border-[#0F172A] px-2.5 py-2 font-medium h-[36px]">উপজেলা/থানা</td>
                <td className="border border-[#0F172A] px-2.5 py-2 text-[14.5px] font-bold">{data.permUpazila}</td>
                <td className="border border-[#0F172A] px-2.5 py-2 font-medium">গ্রাম/বাসার নম্বর</td>
                <td className="border border-[#0F172A] px-2.5 py-2 text-[14.5px] font-bold">{data.permVillage}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Present Address */}
        <div className="mt-3">
          <div className="text-[13.5px] font-bold mb-1.5">শিক্ষার্থীর বর্তমান ঠিকানা:</div>
          <table className="w-full table-fixed border-collapse border-[1.25px] border-[#0F172A] text-[12.5px]">
            <tbody>
              <tr>
                <td className="border border-[#0F172A] px-2.5 py-2 w-[18%] font-medium h-[40px]">বিভাগ</td>
                <td className="border border-[#0F172A] px-2.5 py-2 w-[29%] text-[14.5px] font-bold">{data.presDivision}</td>
                <td className="border border-[#0F172A] px-2.5 py-2 w-[23%] leading-[1.2] font-medium">ইউনিয়ন/ পৌরসভা/ সিটি কর্পোরেশন</td>
                <td className="border border-[#0F172A] px-2.5 py-2 w-[30%] text-[14.5px] font-bold">{data.presUnion}</td>
              </tr>
              <tr>
                <td className="border border-[#0F172A] px-2.5 py-2 font-medium h-[36px]">জেলা</td>
                <td className="border border-[#0F172A] px-2.5 py-2 text-[14.5px] font-bold">{data.presDistrict}</td>
                <td className="border border-[#0F172A] px-2.5 py-2 font-medium">ওয়ার্ড নং</td>
                <td className="border border-[#0F172A] px-2.5 py-2 font-mono tabular-nums text-[14.5px] font-bold">{data.presWard}</td>
              </tr>
              <tr>
                <td className="border border-[#0F172A] px-2.5 py-2 font-medium h-[36px]">উপজেলা/থানা</td>
                <td className="border border-[#0F172A] px-2.5 py-2 text-[14.5px] font-bold">{data.presUpazila}</td>
                <td className="border border-[#0F172A] px-2.5 py-2 font-medium">গ্রাম/বাসার নম্বর</td>
                <td className="border border-[#0F172A] px-2.5 py-2 text-[14.5px] font-bold">{data.presVillage}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Academic Info */}
        <div className="mt-3">
          <div className="text-[13.5px] font-bold mb-1.5">শিক্ষার্থীর বর্তমান শিক্ষাগত তথ্য:</div>
          <table className="w-full table-fixed border-collapse border-[1.25px] border-[#0F172A] text-[12.5px]">
            <tbody>
              <tr>
                <td className="border border-[#0F172A] px-2.5 py-2 w-[18%] font-medium h-[36px]">বিভাগ</td>
                <td className="border border-[#0F172A] px-2.5 py-2 w-[29%] text-[14.5px] font-bold">{data.eduDivision}</td>
                <td className="border border-[#0F172A] px-2.5 py-2 w-[23%] font-medium">গ্রুপ/বিভাগ</td>
                <td className="border border-[#0F172A] px-2.5 py-2 w-[30%] text-[14.5px] font-bold">{data.eduGroup}</td>
              </tr>
              <tr>
                <td className="border border-[#0F172A] px-2.5 py-2 font-medium h-[36px]">জেলা</td>
                <td className="border border-[#0F172A] px-2.5 py-2 text-[14.5px] font-bold">{data.eduDistrict}</td>
                <td className="border border-[#0F172A] px-2.5 py-2 font-medium">শাখা</td>
                <td className="border border-[#0F172A] px-2.5 py-2 text-[14.5px] font-bold">{data.eduSection}</td>
              </tr>
              <tr>
                <td className="border border-[#0F172A] px-2.5 py-2 font-medium h-[36px]">উপজেলা/থানা</td>
                <td className="border border-[#0F172A] px-2.5 py-2 text-[14.5px] font-bold">{data.eduUpazila}</td>
                <td className="border border-[#0F172A] px-2.5 py-2 font-medium">শ্রেণি রোল</td>
                <td className="border border-[#0F172A] px-2.5 py-2 font-mono tabular-nums text-[14.5px] font-bold">{data.eduRoll}</td>
              </tr>
              <tr>
                <td className="border border-[#0F172A] px-2.5 py-2 leading-[1.2] font-medium h-[40px]">
                  বর্তমান শিক্ষা প্রতিষ্ঠানের নাম
                </td>
                <td colSpan={3} className="border border-[#0F172A] px-2.5 py-2 text-[15px] font-bold">
                  {data.institutionName}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Socioeconomic Section Header */}
        <div className="text-center mt-3.5 mb-2.5">
          <span className="inline-block text-[14.5px] font-bold border-b-[1.4px] border-[#0F172A]">
            “আবেদনকারীর পরিবারের আর্থিক অবস্থা সংক্রান্ত তথ্য”
          </span>
        </div>

        {/* Questions 01 - 10 Verbatim Layout with Balanced Spacing */}
        <div className="space-y-2 text-[12.4px] leading-[1.48] text-[#0F172A]">
          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">০১।</span>
            <div>
              আবেদনকারীর পড়ালেখার খরচ কে বহন করে?{' '}
              <SurveyInlineOption selected={data.q01 === 'পিতা'} label="পিতা" />/
              <SurveyInlineOption selected={data.q01 === 'মাতা'} label="মাতা" />/
              <SurveyInlineOption selected={data.q01 === 'অন্যান্য অভিভাবক'} label="অন্যান্য অভিভাবক" />{' '}
              <span>
                (অন্যান্য অভিভাবক বলতে কেবল মাত্র পিতা ও মাতার মৃত্যুজনিত কারণে আপন ভাই/বোন/দাদা/দাদী/নানা/নানী-কে বুঝাবে)।
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">০২।</span>
            <div>
              আবেদনকারীর পিতা-মাতা কি জীবিত?{' '}
              <SurveyInlineOption selected={data.q02 === 'দুই জনই জীবিত'} label="দুই জনই জীবিত" />/
              <SurveyInlineOption selected={data.q02 === 'শুধু মা জীবিত'} label="শুধু মা জীবিত" />/
              <SurveyInlineOption selected={data.q02 === 'শুধু বাবা জীবিত'} label="শুধু বাবা জীবিত" />/
              <SurveyInlineOption selected={data.q02 === 'কেউ জীবিত নেই'} label="কেউ জীবিত নেই" />{' '}
              <span>(পিতা মাতা কেউ জীবিত না থাকলে প্রমাণপত্র সংযুক্ত করতে হবে)।</span>
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">০৩।</span>
            <div>
              আবেদনকারীর পিতার শিক্ষাগত যোগ্যতা:{' '}
              <SurveyInlineOption selected={data.q03 === 'নিরক্ষর'} label="নিরক্ষর" />/
              <SurveyInlineOption selected={data.q03 === 'প্রাথমিক'} label="প্রাথমিক" />/
              <SurveyInlineOption selected={data.q03 === 'মাধ্যমিক'} label="মাধ্যমিক" />/
              <SurveyInlineOption selected={data.q03 === 'উচ্চ মাধ্যমিক'} label="উচ্চ মাধ্যমিক" />/
              <SurveyInlineOption selected={data.q03 === 'স্নাতক ও তদূর্ধ্ব'} label="স্নাতক ও তদূর্ধ্ব" />{' '}
              <span>(পিতা মৃত হলেও শিক্ষাগত যোগ্যতা নির্বাচন করতে হবে)।</span>
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">০৪।</span>
            <div>
              আবেদনকারীর মাতার শিক্ষাগত যোগ্যতা:{' '}
              <SurveyInlineOption selected={data.q04 === 'নিরক্ষর'} label="নিরক্ষর" />/
              <SurveyInlineOption selected={data.q04 === 'প্রাথমিক'} label="প্রাথমিক" />/
              <SurveyInlineOption selected={data.q04 === 'মাধ্যমিক'} label="মাধ্যমিক" />/
              <SurveyInlineOption selected={data.q04 === 'উচ্চ মাধ্যমিক'} label="উচ্চ মাধ্যমিক" />/
              <SurveyInlineOption selected={data.q04 === 'স্নাতক ও তদূর্ধ্ব'} label="স্নাতক ও তদূর্ধ্ব" />{' '}
              <span>(মাতা মৃত হলেও শিক্ষাগত যোগ্যতা নির্বাচন করতে হবে)।</span>
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">০৫।</span>
            <div>
              আবেদনকারীর কত জন ভাই/বোন শিক্ষা প্রতিষ্ঠানে অধ্যয়নরত আছে?{' '}
              <SurveyInlineOption selected={data.q05 === '১ জন'} label="১ জন" />/
              <SurveyInlineOption selected={data.q05 === '২ জন'} label="২ জন" />/
              <SurveyInlineOption selected={data.q05 === '২ জনের অধিক'} label="২ জনের অধিক" />/
              <SurveyInlineOption selected={data.q05 === 'কেউ না'} label="কেউ না" />।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">০৬।</span>
            <div>
              আবেদনকারী কি অন্য কোনো উৎস থেকে উপবৃত্তি/শিক্ষাভাতা পান?{' '}
              (<SurveyInlineOption selected={data.q06 === 'হ্যাঁ'} label="হ্যাঁ" />/
              <SurveyInlineOption selected={data.q06 === 'না'} label="না" />)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">০৭।</span>
            <div>
              আবেদনকারীর কি কোনো শারীরিক প্রতিবন্ধিতার কার্ড আছে?{' '}
              (<SurveyInlineOption selected={data.q07 === 'হ্যাঁ'} label="হ্যাঁ" />/
              <SurveyInlineOption selected={data.q07 === 'না'} label="না" />) (হ্যাঁ হলে প্রমাণপত্র দিতে হবে)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">০৮।</span>
            <div>
              আবেদনকারী কি জন্মগতভাবে/দীর্ঘমেয়াদী কোনো রোগে ভুগছেন?{' '}
              (<SurveyInlineOption selected={data.q08 === 'হ্যাঁ'} label="হ্যাঁ" />/
              <SurveyInlineOption selected={data.q08 === 'না'} label="না" />) (হ্যাঁ হলে প্রমাণপত্র দিতে হবে)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">০৯।</span>
            <div>
              আবেদনকারীর পিতা/মাতা/অভিভাবকের কি কোনো শারীরিক প্রতিবন্ধিতার কার্ড আছে?{' '}
              (<SurveyInlineOption selected={data.q09 === 'হ্যাঁ'} label="হ্যাঁ" />/
              <SurveyInlineOption selected={data.q09 === 'না'} label="না" />) (হ্যাঁ হলে প্রমাণপত্র দিতে হবে)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">১০।</span>
            <div>
              আবেদনকারীর পিতা/মাতা/অভিভাবক কি জন্মগতভাবে/দীর্ঘমেয়াদী কোনো রোগে ভুগছেন?{' '}
              (<SurveyInlineOption selected={data.q10 === 'হ্যাঁ'} label="হ্যাঁ" />/
              <SurveyInlineOption selected={data.q10 === 'না'} label="না" />) (হ্যাঁ হলে প্রমাণপত্র দিতে হবে)।
            </div>
          </div>
        </div>

        <PageSignatureFooter
          pageNumberBn="৩"
          guardianSigUrl={data.guardianSignatureDataUrl}
          studentSigUrl={data.studentSignatureDataUrl}
          compact
        />
      </div>
    );
  }

  if (pageIndex === 3) {
    return (
      <div className={sheetBaseClass} style={styleSize} data-page-index={3}>
        {/* Questions 11 - 30 Verbatim Layout */}
        <div className="space-y-1.5 text-[12px] leading-[1.38] text-[#0F172A]">
          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">১১।</span>
            <div>
              পিতা-মাতা ব্যতীত পরিবারের অন্য কোনো সদস্য জন্মগতভাবে/দীর্ঘমেয়াদী শারীরিক/মানসিক রোগে ভুগছেন?{' '}
              (<SurveyInlineOption selected={data.q11 === 'হ্যাঁ'} label="হ্যাঁ" />/
              <SurveyInlineOption selected={data.q11 === 'না'} label="না" />) (হ্যাঁ হলে প্রমাণপত্র দিতে হবে)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">১২।</span>
            <div>
              আবেদনকারীর পিতা/মাতা/অভিভাবকের পেশা কি?{' '}
              (<SurveyInlineOption selected={data.q12 === 'চাকুরি'} label="চাকুরি" />/
              <SurveyInlineOption selected={data.q12 === 'কৃষি'} label="কৃষি" />/
              <SurveyInlineOption selected={data.q12 === 'ব্যবসা'} label="ব্যবসা" />/
              <SurveyInlineOption selected={data.q12 === 'অন্যান্য'} label="অন্যান্য" />/
              <SurveyInlineOption selected={data.q12 === 'কর্মহীন'} label="কর্মহীন" />)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">১৩।</span>
            <div>
              আবেদনকারীর পিতা/মাতা/অভিভাবক বিদেশে কর্মরত কিনা?{' '}
              (<SurveyInlineOption selected={data.q13 === 'হ্যাঁ'} label="হ্যাঁ" />/
              <SurveyInlineOption selected={data.q13 === 'না'} label="না" />)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">১৪।</span>
            <div>
              আবেদনকারীর পিতা/মাতা/অভিভাবকের আয়ের উৎস কোথায়?{' '}
              (<SurveyInlineOption selected={data.q14 === 'শহরে'} label="শহরে" />/
              <SurveyInlineOption selected={data.q14 === 'গ্রামে'} label="গ্রামে" />)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">১৫।</span>
            <div>
              আবেদনকারীর পরিবারের বার্ষিক আয়ের পরিমাণ কত?{' '}
              (<SurveyInlineOption selected={data.q15 === '১ লক্ষের নিম্নে'} label="১ লক্ষের নিম্নে" />/
              <SurveyInlineOption selected={data.q15 === '১ লক্ষ থেকে ২ লক্ষ'} label="১ লক্ষ থেকে ২ লক্ষ" />/
              <SurveyInlineOption selected={data.q15 === '২ লক্ষ থেকে ৩ লক্ষ'} label="২ লক্ষ থেকে ৩ লক্ষ" />/
              <SurveyInlineOption selected={data.q15 === '৩ লক্ষের অধিক'} label="৩ লক্ষের অধিক" />)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">১৬।</span>
            <div>
              আবেদনকারীর পরিবারের উপার্জনরত সদস্য সংখ্যা কত জন?{' '}
              (<SurveyInlineOption selected={data.q16 === '০১ জন'} label="০১ জন" />/
              <SurveyInlineOption selected={data.q16 === '০২ জন'} label="০২ জন" />/
              <SurveyInlineOption selected={data.q16 === '০৩ জন'} label="০৩ জন" />/
              <SurveyInlineOption selected={data.q16 === '০৩ জনের অধিক'} label="০৩ জনের অধিক" />)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">১৭।</span>
            <div>
              আবেদনকারীর পরিবারের সদস্য সংখ্যা কত জন?{' '}
              (<SurveyInlineOption selected={data.q17 === '৩ জন'} label="৩ জন" />/
              <SurveyInlineOption selected={data.q17 === '৪ জন'} label="৪ জন" />/
              <SurveyInlineOption selected={data.q17 === '৫ জন'} label="৫ জন" />/
              <SurveyInlineOption selected={data.q17 === '৬ জন'} label="৬ জন" />)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">১৮।</span>
            <div>
              আবেদনকারী কোন এলাকার শিক্ষা প্রতিষ্ঠানে অধ্যয়নরত?{' '}
              (<SurveyInlineOption selected={data.q18 === 'পাহাড়ি'} label="পাহাড়ি" />/
              <SurveyInlineOption selected={data.q18 === 'হাওড়'} label="হাওড়" />/
              <SurveyInlineOption selected={data.q18 === 'চর'} label="চর" />/
              <SurveyInlineOption selected={data.q18 === 'উপকূলীয়'} label="উপকূলীয়" />/
              <SurveyInlineOption selected={data.q18 === 'সমতল'} label="সমতল" />)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">১৯।</span>
            <div>
              আবেদনকারী কি বাংলাদেশের ক্ষুদ্র নৃ-গোষ্ঠী পরিবারের সদস্য?{' '}
              (<SurveyInlineOption selected={data.q19 === 'হ্যাঁ'} label="হ্যাঁ" />/
              <SurveyInlineOption selected={data.q19 === 'না'} label="না" />){' '}
              (হ্যাঁ হলে ক্ষুদ্র নৃ-গোষ্ঠীর নাম{' '}
              <span className="inline-block min-w-[78px] border-b border-dotted border-[#0F172A] px-1 font-bold text-[#1E3A8A]">
                {data.q19EthnicName || ''}
              </span>
              )।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">২০।</span>
            <div>
              আবেদনকারীর বসতঘরে কয়টি কক্ষ আছে?{' '}
              (<SurveyInlineOption selected={data.q20 === 'একটি'} label="একটি" />/
              <SurveyInlineOption selected={data.q20 === 'দুইটি'} label="দুইটি" />/
              <SurveyInlineOption selected={data.q20 === 'তিনটি'} label="তিনটি" />/
              <SurveyInlineOption selected={data.q20 === 'তিনটির অধিক'} label="তিনটির অধিক" />)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">২১।</span>
            <div>
              আবেদনকারীর বসতঘর কি ধরনের?{' '}
              (<SurveyInlineOption selected={data.q21 === 'পাকা'} label="পাকা" />/
              <SurveyInlineOption selected={data.q21 === 'সেমিপাকা'} label="সেমিপাকা" />/
              <SurveyInlineOption selected={data.q21 === 'টিন'} label="টিন" />/
              <SurveyInlineOption selected={data.q21 === 'কাঁচা'} label="কাঁচা" />)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">২২।</span>
            <div>
              আবেদনকারীর বাড়িতে কোন্ ধরনের টয়লেট আছে?{' '}
              (<SurveyInlineOption selected={data.q22 === 'পাকা'} label="পাকা" />/
              <SurveyInlineOption selected={data.q22 === 'সেমি পাকা'} label="সেমি পাকা" />/
              <SurveyInlineOption selected={data.q22 === 'কাঁচা'} label="কাঁচা" />)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">২৩।</span>
            <div>
              বসতঘরে কোন্ ধরনের ইলেকট্রনিক্স দ্রব্য ব্যবহার করে?{' '}
              (<SurveyInlineOption selected={data.q23 === 'ল্যাপটপ'} label="ল্যাপটপ" />/
              <SurveyInlineOption selected={data.q23 === 'কম্পিউটার'} label="কম্পিউটার" />/
              <SurveyInlineOption selected={data.q23 === 'টিভি'} label="টিভি" />/
              <SurveyInlineOption selected={data.q23 === 'ফ্রিজ'} label="ফ্রিজ" />/
              <SurveyInlineOption selected={data.q23 === 'কোনটি না'} label="কোনটি না" />)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">২৪।</span>
            <div>
              আবেদনকারীর পরিবারের খাবার পানির উৎস কি?{' '}
              (<SurveyInlineOption selected={data.q24 === 'সাপ্লাই'} label="সাপ্লাই" />/
              <SurveyInlineOption selected={data.q24 === 'টিউবওয়েল'} label="টিউবওয়েল" />/
              <SurveyInlineOption selected={data.q24 === 'অন্যান্য উৎস'} label="অন্যান্য উৎস" />)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">২৫।</span>
            <div>
              আবেদনকারীর পরিবারের বার্ষিক ব্যয় কত?{' '}
              (<SurveyInlineOption selected={data.q25 === '১ লক্ষের নিম্নে'} label="১ লক্ষের নিম্নে" />/
              <SurveyInlineOption selected={data.q25 === '১ লক্ষ থেকে ২ লক্ষ'} label="১ লক্ষ থেকে ২ লক্ষ" />/
              <SurveyInlineOption selected={data.q25 === '২ লক্ষ থেকে ৩ লক্ষ'} label="২ লক্ষ থেকে ৩ লক্ষ" />/
              <SurveyInlineOption selected={data.q25 === '৩ লক্ষের অধিক'} label="৩ লক্ষের অধিক" />)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">২৬।</span>
            <div>
              আবেদনকারীর পিতা/মাতার মোট জমির পরিমাণ কত?{' '}
              (<SurveyInlineOption selected={data.q26 === 'ভূমিহীন'} label="ভূমিহীন" />/
              <SurveyInlineOption selected={data.q26 === '১-৫ শতাংশ'} label="১-৫ শতাংশ" />/
              <SurveyInlineOption selected={data.q26 === '৬-১০ শতাংশ'} label="৬-১০ শতাংশ" />/
              <SurveyInlineOption selected={data.q26 === '১০ শতাংশের অধিক'} label="১০ শতাংশের অধিক" />)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">২৭।</span>
            <div>
              পিতা/মাতা/অভিভাবকের কি কোন ক্ষুদ্র ঋণ / কিস্তি ঋণ আছে?{' '}
              (<SurveyInlineOption selected={data.q27 === 'হ্যাঁ'} label="হ্যাঁ" />/
              <SurveyInlineOption selected={data.q27 === 'না'} label="না" />)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">২৮।</span>
            <div>
              আবেদনকারীর পিতা/মাতার কোন্ ধরনের কার্ড আছে?{' '}
              (<SurveyInlineOption selected={data.q28 === 'ভিজিডি কার্ড'} label="ভিজিডি কার্ড" />/
              <SurveyInlineOption selected={data.q28 === 'ভিজিএফ কার্ড'} label="ভিজিএফ কার্ড" />/
              <SurveyInlineOption selected={data.q28 === 'বয়স্ক ভাতার কার্ড'} label="বয়স্ক ভাতার কার্ড" />/
              <SurveyInlineOption selected={data.q28 === 'বিধবা ভাতার কার্ড'} label="বিধবা ভাতার কার্ড" />/
              <SurveyInlineOption selected={data.q28 === 'স্বামী পরিত্যক্তা কার্ড'} label="স্বামী পরিত্যক্তা কার্ড" />/
              <SurveyInlineOption selected={data.q28 === 'ফ্যামিলি কার্ড'} label="ফ্যামিলি কার্ড" />/
              <SurveyInlineOption selected={data.q28 === 'টিসিবি কার্ড'} label="টিসিবি কার্ড" />/
              <SurveyInlineOption selected={data.q28 === 'কৃষক কার্ড'} label="কৃষক কার্ড" />/
              <SurveyInlineOption selected={data.q28 === 'কোনো কার্ড নেই'} label="কোনো কার্ড নেই" />){' '}
              (কার্ড থাকলে প্রমাণপত্র দিতে হবে)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">২৯।</span>
            <div>
              আবেদনকারী কি বীর মুক্তিযোদ্ধার সন্তান?{' '}
              (<SurveyInlineOption selected={data.q29 === 'হ্যাঁ'} label="হ্যাঁ" />/
              <SurveyInlineOption selected={data.q29 === 'না'} label="না" />) (হ্যাঁ হলে বীর মুক্তিযোদ্ধার প্রমাণপত্র দিতে হবে)।
            </div>
          </div>

          <div className="flex gap-2">
            <span className="font-bold w-[24px] shrink-0">৩০।</span>
            <div>
              আবেদনকারী কি জুলাইযোদ্ধা?{' '}
              (<SurveyInlineOption selected={data.q30 === 'হ্যাঁ'} label="হ্যাঁ" />/
              <SurveyInlineOption selected={data.q30 === 'না'} label="না" />) (হ্যাঁ হলে জুলাইযোদ্ধার প্রমাণপত্র দিতে হবে)।
            </div>
          </div>
        </div>

        {/* Signatures directly after Q30 (matching original form order) */}
        <div className="flex items-end justify-between gap-8 px-1 mt-3.5 mb-2.5">
          <div className="w-[210px]">
            <div className="h-[28px] w-[150px] flex items-end justify-start mb-1">
              {data.guardianSignatureDataUrl && (
                <img
                  src={data.guardianSignatureDataUrl}
                  alt="অভিভাবকের স্বাক্ষর"
                  className="max-h-[28px] max-w-[150px] object-contain"
                />
              )}
            </div>
            <div className="text-[12.5px] font-bold">অভিভাবকের স্বাক্ষর/টিপসই</div>
          </div>
          <div className="w-[230px] flex flex-col items-end">
            <div className="h-[28px] w-[150px] flex items-end justify-end mb-1">
              {data.studentSignatureDataUrl && (
                <img
                  src={data.studentSignatureDataUrl}
                  alt="শিক্ষার্থীর স্বাক্ষর"
                  className="max-h-[28px] max-w-[150px] object-contain"
                />
              )}
            </div>
            <div className="text-[12.5px] font-bold">আবেদনকারী শিক্ষার্থীর স্বাক্ষর</div>
          </div>
        </div>

        {/* Institution Table (Blank by default unless includeInstitutionOfficeSection is ON) */}
        <table className="w-full table-fixed border-collapse border-[1.25px] border-[#0F172A] text-[13px]">
          <tbody>
            <tr>
              <td className="border border-[#0F172A] px-3 py-2.5 w-[28%] font-medium h-[40px]">
                শিক্ষা প্রতিষ্ঠানের নাম:
              </td>
              <td className="border border-[#0F172A] px-3 py-2.5 w-[72%] text-[15px] font-bold">
                {officeNameDisplay}
              </td>
            </tr>
            <tr>
              <td className="border border-[#0F172A] px-3 py-2.5 font-medium h-[40px]">
                EIIN নম্বর:
              </td>
              <td className="border border-[#0F172A] px-3 py-2.5 font-mono tabular-nums text-[15px] font-bold">
                {officeEiinDisplay}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Committee Verification (Blank by default for student submissions) */}
        <div className="mt-3.5 space-y-2 text-[13px]">
          <div className="font-bold text-[#0F172A]">
            শিক্ষা প্রতিষ্ঠান পর্যায়ে আবেদনপত্র যাচাই বাছাই কমিটির সুপারিশ ও স্বাক্ষর:
          </div>

          <div className="space-y-1.5 pl-4">
            <div className="flex items-center gap-4">
              <span className="w-[285px]">ক) HSP-MIS এ এন্ট্রির জন্য সুপারিশ যোগ্য</span>
              <TickBox checked={committeeVerdictDisplay === 'eligible'} />
              <span className="text-[12px] text-[#334155]">টিক চিহ্ন দিন</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="w-[285px]">খ) HSP-MIS এ এন্ট্রির জন্য সুপারিশের অযোগ্য</span>
              <TickBox checked={committeeVerdictDisplay === 'ineligible'} />
              <span className="text-[12px] text-[#334155]">টিক চিহ্ন দিন</span>
            </div>
          </div>
        </div>

        {/* 3-Column Verification Committee Signatures */}
        <div className="grid grid-cols-3 gap-4 text-center text-[12px] font-semibold text-[#0F172A] mt-7">
          <div>
            <div>সভাপতি (শিক্ষা প্রতিষ্ঠান প্রধান)</div>
            <div className="text-[11.5px] font-normal">আবেদনপত্র যাচাই বাছাই কমিটি</div>
          </div>
          <div>
            <div>সদস্য (অভিভাবক/ শিক্ষক প্রতিনিধি)</div>
            <div className="text-[11.5px] font-normal">আবেদনপত্র যাচাই বাছাই কমিটি</div>
          </div>
          <div>
            <div>সদস্য সচিব (শ্রেণি শিক্ষক)</div>
            <div className="text-[11.5px] font-normal">আবেদনপত্র যাচাই বাছাই কমিটি</div>
          </div>
        </div>

        <PageSignatureFooter
          pageNumberBn="৪"
          showSignatures={false}
          compact
        />
      </div>
    );
  }

  // Page 5 (Official Mandatory Instructions — Balanced full-A4 vertical flow)
  return (
    <div className={sheetBaseClass} style={styleSize} data-page-index={4}>
      <div className="text-center mt-10 mb-10">
        <h2 className="inline-block text-[18px] font-bold text-[#0F172A] border-b-[1.6px] border-[#0F172A] pb-1 font-bengali">
          উপবৃত্তির অর্থ প্রাপ্তির লক্ষ্যে নিম্নবর্ণিত নির্দেশনাবলী আবশ্যিকভাবে অনুসরণ করতে হবে
        </h2>
      </div>

      <ol className="space-y-9 text-[15.5px] leading-[1.95] text-[#0F172A] px-2">
        <li className="flex gap-3.5">
          <span className="font-bold shrink-0">১।</span>
          <p>
            জেনারেল ব্যাংকিং এর ক্ষেত্রে পিতা/মাতার মধ্যে যাকে অভিভাবক হিসাবে নির্বাচন করা হবে তাঁর নামে একাউন্ট খুলতে হবে এবং একাউন্টধারীর নাম হিসাবে অভিভাবকের নাম দিতে হবে। স্কুল ব্যাংকিং একাউন্ট এর ক্ষেত্রে শিক্ষার্থীর নামে একাউন্ট খুলতে হবে এবং একাউন্টধারীর নাম হিসাবে শিক্ষার্থীর নিজের নাম দিতে হবে।
          </p>
        </li>
        <li className="flex gap-3.5">
          <span className="font-bold shrink-0">২।</span>
          <p>
            পিতা ও মাতা কেউ জীবিত না থাকলে অন্যান্য অভিভাবক হিসাবে আপন ভাই/বোন/দাদা/দাদী/নানা/নানী-কে নির্বাচন করলে শিক্ষার্থীর নিজ নামীয় একাউন্ট হিসাবে অনলাইন স্কুল ব্যাংকিং একাউন্ট খুলতে হবে এবং একাউন্টধারীর নাম হিসাবে শিক্ষার্থীর নিজের নাম দিতে হবে।
          </p>
        </li>
        <li className="flex gap-3.5">
          <span className="font-bold shrink-0">৩।</span>
          <p>
            এজেন্ট ব্যাংকিং এর ক্ষেত্রে শিক্ষার্থীর নামে একাউন্ট খুললে একাউন্টধারীর নাম হিসাবে শিক্ষার্থীর নাম লিখতে হবে অথবা পিতা/মাতার মধ্যে যাকে অভিভাবক হিসাবে নির্বাচন করা হবে তাঁর নামে একাউন্ট খুললে পিতা/মাতার নাম একাউন্টধারীর নাম হিসাবে লিখতে হবে।
          </p>
        </li>
        <li className="flex gap-3.5">
          <span className="font-bold shrink-0">৪।</span>
          <p>
            মোবাইল ব্যাংকিং এর ক্ষেত্রে পিতা/মাতার মধ্যে যাকে অভিভাবক হিসাবে নির্বাচন করা হবে তাঁর এনআইডি দিয়ে সংশ্লিষ্ট সিম রেজিস্ট্রেশন এবং একাউন্ট খুলতে হবে এবং একাউন্টধারীর নাম হিসাবে পিতা/মাতার নাম লিখতে হবে।
          </p>
        </li>
        <li className="flex gap-3.5">
          <span className="font-bold shrink-0">৫।</span>
          <p>
            “৯ম শ্রেণিতে বিশেষ ক্ষেত্রে” বলতে সমন্বিত উপবৃত্তি কর্মসূচির আওতাবহির্ভূত প্রতিষ্ঠান থেকে ৮ম শ্রেণি উত্তীর্ণ হয়ে ৯ম শ্রেণিতে ভর্তি হওয়া শিক্ষার্থী অথবা ৬ষ্ঠ শ্রেণিতে এন্ট্রি না হওয়া শিক্ষার্থী কিংবা ৬ষ্ঠ শ্রেণিতে এন্ট্রি করা সত্ত্বেও উপবৃত্তির জন্য নির্বাচিত না হওয়া শিক্ষার্থী যারা ৮ম শ্রেণি উত্তীর্ণ হয়ে ৯ম শ্রেণিতে ভর্তি হয়েছে তাদের বোঝাবে।
          </p>
        </li>
      </ol>

      <div className="mt-14 mx-auto max-w-[650px] border-[1.4px] border-[#0F172A] px-6 py-4 text-center text-[15.5px] leading-[1.55] font-bold text-[#0F172A]">
        উপবৃত্তির জন্য শিক্ষার্থীর তথ্য HSP-MIS এ এন্ট্রি/আবেদন করলেই উপবৃত্তি প্রাপ্তির নিশ্চয়তা প্রদান করে না
      </div>

      <PageSignatureFooter pageNumberBn="৫" showSignatures={false} />
    </div>
  );
}

export function UpobrittiPrintSheets({ data }: { data: UpobrittiFormData }) {
  return (
    <div className="hidden print:block print-only-sheets" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((idx) => (
        <UpobrittiVectorPage key={idx} pageIndex={idx} data={data} isPrint />
      ))}
    </div>
  );
}
