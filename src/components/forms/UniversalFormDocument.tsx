import React from 'react';
import { FormDefinition } from '../../data/formRegistry';
import { getFieldsForFormSeed } from '../../data/bangladeshFormsCatalog';
import {
  BD_GOV_LOGO_URL,
  PMEAT_LOGO_URL,
  A4_LOGICAL_WIDTH,
  A4_LOGICAL_HEIGHT,
} from './UpobrittiVectorDocument';
import type { UniversalFormValues } from '../../utils/universalFormExporter';
import { isMarriageDivorceTemplate } from '../../data/marriageDivorceFormsData';
import { MarriageDivorceFormSheets } from './MarriageDivorceFormSheets';

interface UniversalFormDocumentProps {
  form: FormDefinition;
  values: UniversalFormValues;
  forPrint?: boolean;
}

export function UniversalFormSheet({
  form,
  values,
  forPrint = false,
}: UniversalFormDocumentProps) {
  if (isMarriageDivorceTemplate(form.templateVariant)) {
    return <MarriageDivorceFormSheets form={form} values={values} forPrint={forPrint} />;
  }

  const fields = getFieldsForFormSeed(form.seed);
  const showBdLogo = form.logoMode === 'bd-govt' || form.logoMode === 'pmeat';
  const showPmeatLogo = form.logoMode === 'pmeat';

  return (
    <div
      className={`bg-white text-[#0F172A] font-bengali select-none flex flex-col justify-between ${
        forPrint ? 'upobritti-a4-page' : 'border border-[#CBD5E1] shadow-2xs'
      }`}
      style={{
        width: `${A4_LOGICAL_WIDTH}px`,
        minHeight: `${A4_LOGICAL_HEIGHT}px`,
        padding: '34px 44px 26px',
        boxSizing: 'border-box',
      }}
    >
      <div>
        {/* Official Centered Header */}
        <div className="relative pb-4 border-b-2 border-[#0F172A] min-h-[118px] flex flex-col items-center justify-center text-center">
          {showBdLogo && (
            <img
              src={BD_GOV_LOGO_URL}
              alt="গণপ্রজাতন্ত্রী বাংলাদেশ সরকার"
              className="w-[62px] h-[62px] object-contain absolute left-0 top-0"
            />
          )}
          {showPmeatLogo && !form.supportsPhoto && (
            <img
              src={PMEAT_LOGO_URL}
              alt="প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্ট"
              className="w-[62px] h-[62px] object-contain absolute right-0 top-0"
            />
          )}

          {form.supportsPhoto && (
            <div className="w-[92px] h-[108px] border border-[#0F172A] bg-white absolute right-0 top-1 flex items-center justify-center overflow-hidden">
              {values.photoDataUrl ? (
                <img
                  src={values.photoDataUrl}
                  alt="Applicant"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[11px] text-[#64748B] leading-snug px-1 text-center">
                  আবেদনকারীর সত্যায়িত ছবি
                </span>
              )}
            </div>
          )}

          <div className={form.supportsPhoto ? 'px-28' : 'px-20'}>
            {form.logoMode !== 'none' && (
              <div className="text-[16px] font-bold text-[#0F172A]">
                গণপ্রজাতন্ত্রী বাংলাদেশ সরকার
              </div>
            )}
            <div className="text-[13.5px] font-semibold text-[#334155] mt-0.5">
              {form.authority}
            </div>
            <h2 className="text-[18px] font-bold text-[#0F172A] mt-2 leading-snug">
              {form.bengaliTitle}
            </h2>
            {form.formCode && (
              <div className="text-[12px] font-semibold text-[#475569] mt-0.5">
                ফরম পরিচিতি: {form.formCode}
              </div>
            )}
          </div>
        </div>

        {/* Structured Form Table */}
        <table className="w-full border-collapse mt-4 text-[14px]">
          <tbody>
            {fields.map((field) => {
              const val = (values.fields[field.key] || '').trim();
              return (
                <tr key={field.key} className="border border-[#0F172A]">
                  <th className="w-[33%] text-left font-semibold bg-[#F8FAFC] border-r border-[#0F172A] px-3 py-2 align-middle text-[13.5px] leading-snug">
                    {field.labelBn}
                  </th>
                  <td
                    className={`px-3 py-2 align-middle bg-white leading-snug ${
                      field.type === 'textarea' ? 'min-h-[50px]' : ''
                    } ${field.mono ? 'font-mono tabular-nums font-bold text-[14.5px]' : 'font-bold text-[14.5px]'}`}
                  >
                    {val ? (
                      <span className="whitespace-pre-wrap break-words">{val}</span>
                    ) : (
                      <span className="inline-block h-5" />
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Signature & Footer */}
      <div className="pt-8 space-y-5">
        <p className="text-[12.5px] text-[#334155]">
          উপরে প্রদত্ত সকল তথ্য আমার জ্ঞান ও বিশ্বাসমতে সত্য ও নির্ভুল।
        </p>

        <div className="flex items-end justify-between gap-6 pt-3">
          <div className="text-[13px] font-semibold">
            তারিখ: ....................................
          </div>

          {form.supportsSignature && (
            <div className="flex flex-col items-center">
              <div className="h-[42px] w-[170px] flex items-end justify-center pb-1">
                {values.signatureDataUrl && (
                  <img
                    src={values.signatureDataUrl}
                    alt="Applicant signature"
                    className="max-h-full max-w-full object-contain"
                  />
                )}
              </div>
              <div className="w-[210px] border-t border-[#0F172A] pt-1 text-center text-[13px] font-semibold">
                আবেদনকারীর স্বাক্ষর ও সীল (প্রযোজ্য হলে)
              </div>
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-[#E2E8F0] text-center">
          <div className="text-[12px] font-bold text-[#334155]">পৃষ্ঠা ১ (১)</div>
          <div className="text-[11px] font-medium text-[#64748B] font-sans mt-0.5">
            Form Filled by VibeDesk.si
          </div>
        </div>
      </div>
    </div>
  );
}
