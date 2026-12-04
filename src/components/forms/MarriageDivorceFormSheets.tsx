import React from 'react';
import type { FormDefinition } from '../../data/formRegistry';
import type { UniversalFormValues } from '../../utils/universalFormExporter';
import { A4_LOGICAL_HEIGHT, A4_LOGICAL_WIDTH } from './UpobrittiVectorDocument';

interface MarriageDivorceSheetsProps {
  form: FormDefinition;
  values: UniversalFormValues;
  forPrint?: boolean;
}

function v(values: UniversalFormValues, key: string): string {
  return (values.fields[key] || '').trim();
}

function DottedFill({
  text,
  minWidth = '110px',
  bold = true,
  mono = false,
}: {
  text: string;
  minWidth?: string;
  bold?: boolean;
  mono?: boolean;
}) {
  if (text) {
    return (
      <span
        className={`inline border-b border-dotted border-[#0F172A] px-1 leading-snug ${
          bold ? 'font-bold text-[#0F172A]' : 'font-medium text-[#0F172A]'
        } ${mono ? 'font-mono tabular-nums' : ''}`}
      >
        {text}
      </span>
    );
  }
  return (
    <span
      className={`inline-block border-b border-dotted border-[#0F172A] px-1.5 leading-snug align-baseline ${
        bold ? 'font-bold text-[#0F172A]' : 'font-medium text-[#0F172A]'
      } ${mono ? 'font-mono tabular-nums' : ''}`}
      style={{ minWidth }}
    >
      {'\u00A0'}
    </span>
  );
}

function PageWrapper({
  children,
  forPrint,
  className = '',
  padding = '34px 44px 28px',
}: {
  children: React.ReactNode;
  forPrint: boolean;
  className?: string;
  padding?: string;
}) {
  return (
    <div
      className={`bg-white text-[#0F172A] font-bengali select-none flex flex-col justify-between ${
        forPrint ? 'upobritti-a4-page' : 'border border-[#CBD5E1] shadow-2xs'
      } ${className}`}
      style={{
        width: `${A4_LOGICAL_WIDTH}px`,
        minHeight: `${A4_LOGICAL_HEIGHT}px`,
        padding,
        boxSizing: 'border-box',
      }}
    >
      {children}
    </div>
  );
}

// ============================================================================
// 1. Bangladesh Form No. 1601 (Form 'ঘ') — Official 2-Page Nikahnama (25 Clauses)
// ============================================================================
function Nikahnama1601Sheets({
  values,
  forPrint,
}: {
  values: UniversalFormValues;
  forPrint: boolean;
}) {
  const page1Clauses: Array<{ num: string; label: string; value: string; multi?: boolean }> = [
    {
      num: '১।',
      label: 'ওয়ার্ড, শহর/ইউনিয়ন, তহসিল, থানা ও জেলার নাম যেখানে বিবাহ কার্য নিষ্পন্ন হইয়াছে :',
      value: v(values, 'clause1_place'),
    },
    {
      num: '২।',
      label: 'নিজ নিজ বাসস্থানসহ বর ও তাহার পিতা এবং মাতার নাম :',
      value: v(values, 'clause2_groomDetails'),
      multi: true,
    },
    {
      num: '৩।',
      label: 'বরের বয়স :',
      value: v(values, 'clause3_groomAge'),
    },
    {
      num: '৪।',
      label: 'নিজ নিজ বাসস্থানসহ কন্যা ও তাহার পিতা এবং মাতার নাম :',
      value: v(values, 'clause4_brideDetails'),
      multi: true,
    },
    {
      num: '৫।',
      label: 'কন্যা কুমারী, বিধবা অথবা তালাকপ্রাপ্ত নারী কি না? :',
      value: v(values, 'clause5_brideStatus'),
    },
    {
      num: '৬।',
      label: 'কন্যার বয়স :',
      value: v(values, 'clause6_brideAge'),
    },
    {
      num: '৭।',
      label:
        'কন্যা কর্তৃক উকিল নিযুক্ত হইলে ঐ উকিলের নাম এবং তাহার পিতা ও মাতার নামসহ বাসস্থানের ঠিকানা :',
      value: v(values, 'clause7_brideVakil'),
      multi: true,
    },
    {
      num: '৮।',
      label:
        'পিতার নাম, বাসস্থান ও কন্যার সহিত সম্পর্কের বর্ণনাসহ কন্যার উকিল নিয়োগে সাক্ষীদের নাম :',
      value: [
        v(values, 'clause8_brideVakilWitness1')
          ? `(১) ${v(values, 'clause8_brideVakilWitness1')}`
          : '',
        v(values, 'clause8_brideVakilWitness2')
          ? `(২) ${v(values, 'clause8_brideVakilWitness2')}`
          : '',
      ]
        .filter(Boolean)
        .join('\n'),
      multi: true,
    },
    {
      num: '৯।',
      label:
        'বর কর্তৃক উকিল নিযুক্ত হইলে ঐ উকিলের নাম এবং তাহার পিতা ও মাতার নামসহ বাসস্থানের ঠিকানা :',
      value: v(values, 'clause9_groomVakil'),
    },
    {
      num: '১০।',
      label: 'পিতা ও মাতার নাম ও বাসস্থানসহ বরের উকিল নিয়োগের সাক্ষীদের নাম :',
      value: [
        v(values, 'clause10_groomVakilWitness1')
          ? `(১) ${v(values, 'clause10_groomVakilWitness1')}`
          : '',
        v(values, 'clause10_groomVakilWitness2')
          ? `(২) ${v(values, 'clause10_groomVakilWitness2')}`
          : '',
      ]
        .filter(Boolean)
        .join('  |  '),
    },
    {
      num: '১১।',
      label: 'বিবাহের সাক্ষীদের নাম, তাহাদের পিতা ও মাতার নাম এবং বাসস্থানের ঠিকানা :',
      value: [
        v(values, 'clause11_marriageWitness1')
          ? `(১) ${v(values, 'clause11_marriageWitness1')}`
          : '',
        v(values, 'clause11_marriageWitness2')
          ? `(২) ${v(values, 'clause11_marriageWitness2')}`
          : '',
      ]
        .filter(Boolean)
        .join('\n'),
      multi: true,
    },
    {
      num: '১২।',
      label: 'যে তারিখে বিবাহের কথাবার্তা ঠিক হইয়াছিল সেই তারিখ :',
      value: v(values, 'clause12_settlementDate'),
    },
    {
      num: '১৩।',
      label: 'দেন মোহরের পরিমাণ :',
      value: v(values, 'clause13_denmohor'),
    },
    {
      num: '১৪।',
      label:
        'দেন মোহরের কি পরিমাণ মুয়াজ্জল (তাৎক্ষণিক) এবং কি পরিমাণ মু’অজ্জল (বিলম্বিত) :',
      value: v(values, 'clause14_promptDeferred'),
    },
    {
      num: '১৫।',
      label:
        'বিবাহের সময় দেন মোহরের কোন অংশ পরিশোধ করা হইয়াছে কি না? যদি হইয়া থাকে তবে উহার পরিমাণ কত? :',
      value: v(values, 'clause15_paidAtMarriage'),
    },
  ];

  const page2Clauses: Array<{ num: string; label: string; value: string; multi?: boolean }> = [
    {
      num: '১৬।',
      label:
        'বিশেষ বিবরণ ও পক্ষগণের মধ্যে চুক্তিসূত্রে নির্ণীত মূল্যসহ কোন সম্পত্তি সম্পূর্ণ দেন মোহর বা উহার অংশ বিশেষের পরিবর্তে প্রদত্ত হইয়াছে কি না? :',
      value: v(values, 'clause16_propertyInLieu'),
    },
    {
      num: '১৭।',
      label: 'বিশেষ শর্তাদি থাকিলে তাহা :',
      value: v(values, 'clause17_specialConditions'),
      multi: true,
    },
    {
      num: '১৮।',
      label:
        'স্বামী স্ত্রীকে তালাক প্রদানের ক্ষমতা অর্পণ করিয়াছে কি না? করিয়া থাকিলে কি কি শর্তে? :',
      value: v(values, 'clause18_delegatedDivorce'),
      multi: true,
    },
    {
      num: '১৯।',
      label: 'স্বামীর তালাক প্রদানের অধিকার কোন প্রকারে খর্ব হইয়াছে কি না? :',
      value: v(values, 'clause19_husbandRightCurtailed'),
    },
    {
      num: '২০।',
      label:
        'বিবাহের সময় দেন মোহর, খোরপোষ ইত্যাদি সম্পর্কে কোন দলিল করা হইয়াছে কি না? হইয়া থাকিলে উহার সংক্ষিপ্ত বিবরণ :',
      value: v(values, 'clause20_dowerDeed'),
    },
    {
      num: '২১।',
      label:
        'বরের কোন স্ত্রী বর্তমানে আছে কি না এবং থাকিলে ১৯৬১ সালের মুসলিম পারিবারিক আইন অধ্যাদেশ অনুযায়ী অন্য বিবাহে আবদ্ধ হইবার জন্য সালিশি কাউন্সিলের অনুমতি লইয়াছে কি না? :',
      value: v(values, 'clause21_existingWife'),
    },
    {
      num: '২২।',
      label:
        'অন্য বিবাহে আবদ্ধ হইবার জন্য বর সালিশি কাউন্সিল হইতে যে অনুমতিপত্র পাইয়াছে তাহার নম্বর ও তারিখ :',
      value: v(values, 'clause22_councilPermission'),
    },
    {
      num: '২৩।',
      label: 'যে ব্যক্তির দ্বারা বিবাহ পড়ান হইয়াছে তাহার নাম ও তাহার পিতা এবং মাতার নাম :',
      value: v(values, 'clause23_officiant'),
    },
    {
      num: '২৪।',
      label: 'বিবাহ রেজিস্ট্রি করার তারিখ :',
      value: v(values, 'clause24_regDate'),
    },
  ];

  const feeAmount = v(values, 'clause25_feeAmount');
  const feeWords = v(values, 'clause25_feeWords');
  const copyFor = v(values, 'copyFor') || 'কনের জন্য/বরের জন্য';

  return (
    <div className={forPrint ? '' : 'flex flex-col gap-6'}>
      {/* PAGE 1: Clauses 1 - 15 */}
      <PageWrapper forPrint={forPrint} padding="26px 40px 22px">
        <div>
          <div className="flex items-start justify-between text-[12px] leading-snug">
            <div className="font-semibold">বাংলাদেশ ফরম নং-১৬০১ (ফরম ‘ঘ’)</div>
            <div className="text-right">
              <div className="font-semibold">সত্যায়িত প্রতিলিপি</div>
              <div className="text-[11.5px] text-[#334155]">{copyFor}</div>
            </div>
          </div>

          <div className="text-center mt-1 pb-2.5 border-b border-[#0F172A]">
            <h2 className="text-[22px] font-bold tracking-wide text-[#0F172A]">নিকাহ্‌নামা</h2>
            <div className="text-[12px] font-medium text-[#1E293B]">
              [বিধি ২৭ (১) (ক) দ্রষ্টব্য]
            </div>
            <div className="text-[11.5px] text-[#334155] mt-0.5">
              মুসলিম বিবাহ ও তালাক (নিবন্ধন) বিধিমালা, ২০০৯ এর বিধি ২৮ (১) (ক) অনুযায়ী বিবাহ ফরম
            </div>
          </div>

          <div className="mt-2.5 space-y-2 text-[12.5px] leading-[1.55]">
            {page1Clauses.map((clause) => (
              <div key={clause.num} className="flex items-start gap-1.5">
                <span className="font-bold shrink-0 w-[26px]">{clause.num}</span>
                <div className="flex-1 min-w-0">
                  <span className="text-[#1E293B]">{clause.label} </span>
                  <span
                    className={`border-b border-dotted border-[#0F172A] px-1 font-semibold text-[#0F172A] whitespace-pre-wrap break-words ${
                      clause.multi ? 'block mt-0.5 min-h-[22px]' : 'inline-block min-w-[200px]'
                    }`}
                  >
                    {clause.value || '\u00A0'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-[11px] text-[#475569]">
          <span>পৃষ্ঠা ১ (২) — বাংলাদেশ ফরম নং-১৬০১</span>
          <span className="font-sans">Form Prepared by VibeDesk.si</span>
        </div>
      </PageWrapper>

      {/* PAGE 2: Clauses 16 - 25 + 3x3 Signature Grid */}
      <PageWrapper forPrint={forPrint} padding="26px 40px 22px">
        <div>
          <div className="text-center text-[13px] font-bold pb-2 border-b border-[#CBD5E1]">
            ২
          </div>

          <div className="mt-3 space-y-2.5 text-[12.5px] leading-[1.6]">
            {page2Clauses.map((clause) => (
              <div key={clause.num} className="flex items-start gap-1.5">
                <span className="font-bold shrink-0 w-[26px]">{clause.num}</span>
                <div className="flex-1 min-w-0">
                  <span className="text-[#1E293B]">{clause.label} </span>
                  <span
                    className={`border-b border-dotted border-[#0F172A] px-1 font-semibold text-[#0F172A] whitespace-pre-wrap break-words ${
                      clause.multi ? 'block mt-0.5 min-h-[26px]' : 'inline-block min-w-[180px]'
                    }`}
                  >
                    {clause.value || '\u00A0'}
                  </span>
                </div>
              </div>
            ))}

            {/* Clause 25 */}
            <div className="flex items-start gap-1.5 pt-0.5">
              <span className="font-bold shrink-0 w-[26px]">২৫।</span>
              <div className="flex-1">
                <span>পরিশোধিত রেজিস্ট্রি ফিস : </span>
                <DottedFill text={feeAmount} minWidth="95px" mono />
                <span> /= টাকা (কথায় </span>
                <DottedFill text={feeWords} minWidth="240px" />
                <span> টাকা মাত্র)।</span>
              </div>
            </div>
          </div>

          {/* 3x3 Official Signature Matrix */}
          <div className="mt-8 grid grid-cols-3 gap-x-6 gap-y-8 text-center text-[11.5px] font-semibold text-[#0F172A]">
            <div>
              <div className="h-9 border-b border-dotted border-[#0F172A]" />
              <div className="mt-1">বরের স্বাক্ষর</div>
            </div>
            <div>
              <div className="h-9 border-b border-dotted border-[#0F172A]" />
              <div className="mt-1">বরের উকিলের স্বাক্ষর</div>
            </div>
            <div>
              <div className="h-9 border-b border-dotted border-[#0F172A]" />
              <div className="mt-1 leading-tight">বরের উকিল নিয়োগের ব্যাপারে সাক্ষীর স্বাক্ষর</div>
            </div>

            <div>
              <div className="h-9 border-b border-dotted border-[#0F172A]" />
              <div className="mt-1">কন্যার স্বাক্ষর</div>
            </div>
            <div>
              <div className="h-9 border-b border-dotted border-[#0F172A]" />
              <div className="mt-1">কন্যার উকিলের স্বাক্ষর</div>
            </div>
            <div>
              <div className="h-9 border-b border-dotted border-[#0F172A]" />
              <div className="mt-1 leading-tight">কন্যার উকিল নিয়োগের ব্যাপারে সাক্ষীর স্বাক্ষর</div>
            </div>

            <div className="text-left">
              <div className="text-[11px] font-semibold mb-1 text-center">বিবাহের সাক্ষীর স্বাক্ষর</div>
              <div className="border-b border-dotted border-[#0F172A] py-1 text-[11px]">(১)</div>
              <div className="border-b border-dotted border-[#0F172A] py-1 mt-1 text-[11px]">(২)</div>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-[74px] h-[44px] border border-[#0F172A] flex items-center justify-center text-[11px] text-[#475569] mb-1">
                সীল
              </div>
              <div className="w-full border-t border-dotted border-[#0F172A] pt-1 leading-tight">
                নিকাহ রেজিস্ট্রারের স্বাক্ষর ও সীল
              </div>
            </div>

            <div className="flex flex-col justify-end">
              <div className="h-11 border-b border-dotted border-[#0F172A]" />
              <div className="mt-1 leading-tight">
                যে ব্যক্তি দ্বারা বিবাহ পড়ানো হইয়াছে তাহার স্বাক্ষর
              </div>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-[#CBD5E1] text-center space-y-0.5">
          <div className="text-[10.5px] text-[#334155]">
            [বাংলাদেশ ফরম ও প্রকাশনা অফিসের মুদ্রণাদেশ নং-৪৩/২০১২-২০১৩, তারিখ: ২০-০৩-২০১৩ অনুযায়ী নমুনা কাঠামো।]
          </div>
          <div className="text-[10.5px] text-[#64748B] font-sans">
            পৃষ্ঠা ২ (২) · Form Prepared by VibeDesk.si
          </div>
        </div>
      </PageWrapper>
    </div>
  );
}

// ============================================================================
// 2. Bangladesh Form No. 1605-B — Talak-e-Tafweez Register Book 4/D (2 Pages, 11 Cols)
// ============================================================================
function Talak1605BSheets({
  values,
  forPrint,
}: {
  values: UniversalFormValues;
  forPrint: boolean;
}) {
  return (
    <div className={forPrint ? '' : 'flex flex-col gap-6'}>
      {/* PAGE 1: Columns 1 - 5 */}
      <PageWrapper forPrint={forPrint} padding="30px 36px 24px">
        <div>
          <div className="text-[12.5px] font-bold">বাংলাদেশ ফরম নং ১৬০৫ বি</div>
          <h2 className="text-center text-[15px] font-bold leading-snug mt-2 px-4">
            তালাকে-তফউইজের ডি চিহ্নিত ৪ নং রেজিস্টারী বহির দাখেলার নকল যাহা বেঙ্গল কাউন্সিলের
            ১৮৭৬ সালের ১ নং আইনের ১২, ১৫ কিম্বা ২২ দফামতে দেওয়া যায়
          </h2>

          <table className="w-full border-collapse mt-4 border border-[#0F172A] text-[12px]">
            <thead>
              <tr className="bg-[#F8FAFC] text-center align-top">
                <th className="border border-[#0F172A] p-2 w-[9%] font-semibold leading-snug">
                  ক্রমিক নম্বর
                </th>
                <th className="border border-[#0F172A] p-2 w-[22%] font-semibold leading-snug">
                  স্বামী ও তাঁহার বাপের নাম এবং তাঁহাদের সাকিন
                </th>
                <th className="border border-[#0F172A] p-2 w-[22%] font-semibold leading-snug">
                  স্ত্রী ও তাঁহার বাপের নাম এবং তাঁহাদের সাকিন
                </th>
                <th className="border border-[#0F172A] p-2 w-[24%] font-semibold leading-snug">
                  মুসলমান রেজিস্ট্রারের সম্মুখে যে ব্যক্তি স্ত্রীকে সনাক্ত করে তাহার ও তাহার বাপের নাম,
                  সাকিন এবং স্ত্রীর সহিত আত্মীয়তার বিবরণ
                </th>
                <th className="border border-[#0F172A] p-2 w-[23%] font-semibold leading-snug">
                  স্বামীকে তালাক দিবার ক্ষমতা স্ত্রীকে অর্পণ করা হইয়াছে ইহা প্রমাণের জন্য যে সকল দলিল
                  উপস্থিত করা হয় তাহাদের বিবরণ
                </th>
              </tr>
              <tr className="text-center font-bold bg-[#F8FAFC]">
                <td className="border border-[#0F172A] py-1">১</td>
                <td className="border border-[#0F172A] py-1">২</td>
                <td className="border border-[#0F172A] py-1">৩</td>
                <td className="border border-[#0F172A] py-1">৪</td>
                <td className="border border-[#0F172A] py-1">৫</td>
              </tr>
            </thead>
            <tbody>
              <tr className="align-top">
                <td className="border border-[#0F172A] p-2.5 h-[620px] font-bold text-center font-mono tabular-nums break-words">
                  {v(values, 'col1_serialNo')}
                </td>
                <td className="border border-[#0F172A] p-2.5 h-[620px] font-semibold whitespace-pre-wrap break-words leading-relaxed">
                  {v(values, 'col2_husbandDetails')}
                </td>
                <td className="border border-[#0F172A] p-2.5 h-[620px] font-semibold whitespace-pre-wrap break-words leading-relaxed">
                  {v(values, 'col3_wifeDetails')}
                </td>
                <td className="border border-[#0F172A] p-2.5 h-[620px] font-semibold whitespace-pre-wrap break-words leading-relaxed">
                  {v(values, 'col4_identifierDetails')}
                </td>
                <td className="border border-[#0F172A] p-2.5 h-[620px] font-semibold whitespace-pre-wrap break-words leading-relaxed">
                  {v(values, 'col5_proofDocuments')}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="pt-6 space-y-4">
          <div className="flex items-end justify-between gap-10 text-[12px] font-semibold">
            <div className="w-[45%]">
              <div className="h-9 border-b border-dotted border-[#0F172A]" />
              <div className="mt-1">যে স্ত্রীলোক তালাক দিয়াছেন তাহার দস্তখত</div>
            </div>
            <div className="w-[48%] text-right">
              <div className="h-9 border-b border-dotted border-[#0F172A]" />
              <div className="mt-1">
                যে স্ত্রীলোক তালাক দিয়াছেন তাঁহাকে যে সনাক্ত করেন তাহার দস্তখত
              </div>
            </div>
          </div>
          <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-[11px] text-[#64748B]">
            <span>পৃষ্ঠা ১ (২) — বাংলাদেশ ফরম নং ১৬০৫ বি</span>
            <span className="font-sans">Form Prepared by VibeDesk.si</span>
          </div>
        </div>
      </PageWrapper>

      {/* PAGE 2: Columns 6 - 11 */}
      <PageWrapper forPrint={forPrint} padding="30px 36px 24px">
        <div>
          <div className="flex items-center justify-between text-[12px] font-bold">
            <span>বাংলাদেশ ফরম নং ১৬০৫ বি (অবশিষ্ট অংশ)</span>
            <span>পৃষ্ঠা ২</span>
          </div>

          <table className="w-full border-collapse mt-4 border border-[#0F172A] text-[12px]">
            <thead>
              <tr className="bg-[#F8FAFC] text-center align-top">
                <th className="border border-[#0F172A] p-2 w-[16%] font-semibold leading-snug">
                  তালাকে-তফউইজের তারিখ (ইংরেজি ও বাংলা সন অনুযায়ী)
                </th>
                <th className="border border-[#0F172A] p-2 w-[14%] font-semibold leading-snug">
                  মহরাণা
                </th>
                <th className="border border-[#0F172A] p-2 w-[18%] font-semibold leading-snug">
                  যে গ্রাম ও শহরে, থানার এলাকায় ও জেলায় তালাকে-তফউইজ হয় তাহার নাম
                </th>
                <th className="border border-[#0F172A] p-2 w-[16%] font-semibold leading-snug">
                  যে ব্যক্তির ঘরে তালাকে-তফউইজ হয় তাহার নাম ও তাহার বাপের নাম
                </th>
                <th className="border border-[#0F172A] p-2 w-[22%] font-semibold leading-snug">
                  তালাকে-তফউইজের সাক্ষী থাকিলে তাহাদের নাম ও তাহাদের বাপের নাম এবং তাঁহাদের সাকিন
                </th>
                <th className="border border-[#0F172A] p-2 w-[14%] font-semibold leading-snug">
                  রেজিস্টারী করিবার তারিখ (ইংরেজি পঞ্জির হিসাব মত)
                </th>
              </tr>
              <tr className="text-center font-bold bg-[#F8FAFC]">
                <td className="border border-[#0F172A] py-1">৬</td>
                <td className="border border-[#0F172A] py-1">৭</td>
                <td className="border border-[#0F172A] py-1">৮</td>
                <td className="border border-[#0F172A] py-1">৯</td>
                <td className="border border-[#0F172A] py-1">১০</td>
                <td className="border border-[#0F172A] py-1">১১</td>
              </tr>
            </thead>
            <tbody>
              <tr className="align-top">
                <td className="border border-[#0F172A] p-2.5 h-[660px] font-semibold whitespace-pre-wrap break-words leading-relaxed">
                  {v(values, 'col6_tafweezDate')}
                </td>
                <td className="border border-[#0F172A] p-2.5 h-[660px] font-semibold whitespace-pre-wrap break-words leading-relaxed">
                  {v(values, 'col7_dower')}
                </td>
                <td className="border border-[#0F172A] p-2.5 h-[660px] font-semibold whitespace-pre-wrap break-words leading-relaxed">
                  {v(values, 'col8_placeOfTafweez')}
                </td>
                <td className="border border-[#0F172A] p-2.5 h-[660px] font-semibold whitespace-pre-wrap break-words leading-relaxed">
                  {v(values, 'col9_houseOwner')}
                </td>
                <td className="border border-[#0F172A] p-2.5 h-[660px] font-semibold whitespace-pre-wrap break-words leading-relaxed">
                  {v(values, 'col10_witnesses')}
                </td>
                <td className="border border-[#0F172A] p-2.5 h-[660px] font-bold text-center font-mono tabular-nums break-words">
                  {v(values, 'col11_regDate')}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="pt-6 space-y-4">
          <div className="flex items-end justify-between gap-10 text-[12px] font-semibold">
            <div className="w-[46%]">
              <div className="h-9 border-b border-dotted border-[#0F172A]" />
              <div className="mt-1">স্ত্রীলোক শিয়া হইলে তালাকের সাক্ষীদ্বয়ের দস্তখত</div>
            </div>
            <div className="w-[44%] text-right">
              <div className="h-9 border-b border-dotted border-[#0F172A]" />
              <div className="mt-1">মুসলমান রেজিস্ট্রারের দস্তখত ও সীল</div>
            </div>
          </div>
          <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-[11px] text-[#64748B]">
            <span>পৃষ্ঠা ২ (২) — বাংলাদেশ ফরম নং ১৬০৫ বি</span>
            <span className="font-sans">Form Prepared by VibeDesk.si</span>
          </div>
        </div>
      </PageWrapper>
    </div>
  );
}

// ============================================================================
// 3. Husband Divorce Notice (Section 7(1) — Muslim Family Laws Ordinance 1961)
// ============================================================================
function HusbandDivorceNoticeSheet({
  values,
  forPrint,
}: {
  values: UniversalFormValues;
  forPrint: boolean;
}) {
  return (
    <PageWrapper forPrint={forPrint} padding="44px 52px 32px">
      <div>
        <div className="text-center">
          <h2 className="text-[24px] font-bold text-[#0F172A] tracking-tight">
            ১৯৬১ ইং সালের মুসলিম পারিবারিক আইন
          </h2>
          <div className="text-[14px] font-medium text-[#1E293B] mt-1">
            (৮নং অধ্যাদেশ, ৫২ নং আইন এর ৭(১) ধারা মতে)
          </div>
          <div className="inline-block mt-3.5 px-7 py-2 border-2 border-[#0F172A] rounded-lg text-[19px] font-bold text-[#0F172A]">
            স্বামী কর্তৃক তালাকের নোটিশ
          </div>
        </div>

        <div className="flex items-start justify-between gap-6 mt-7 text-[14px]">
          <div className="flex-1">
            <div className="font-semibold">বরাবর,</div>
            <div className="mt-1">
              <DottedFill text={v(values, 'recipientAddress')} minWidth="320px" />
            </div>
          </div>
          <div className="shrink-0 text-right">
            <span className="font-semibold">তারিখ: </span>
            <DottedFill text={v(values, 'noticeDate')} minWidth="130px" mono />
          </div>
        </div>

        {/* Main Statutory Body */}
        <div className="mt-7 text-[14.5px] leading-[2.15] text-left text-[#0F172A]">
          যথাযথ সম্মান পূর্বক আমি নিম্ন স্বাক্ষরকারী{' '}
          <DottedFill text={v(values, 'husbandName')} minWidth="240px" />, পিতা:{' '}
          <DottedFill text={v(values, 'husbandFather')} minWidth="185px" />, মাতা:{' '}
          <DottedFill text={v(values, 'husbandMother')} minWidth="185px" />, ঠিকানা:{' '}
          <DottedFill text={v(values, 'husbandAddress')} minWidth="420px" />, জানাইতেছি যে, বিগত{' '}
          <DottedFill text={v(values, 'marriageDate')} minWidth="125px" mono /> খ্রি. তারিখে
          নিকাহনামা মূলে আপনি{' '}
          <DottedFill text={v(values, 'wifeName')} minWidth="240px" />, পিতা:{' '}
          <DottedFill text={v(values, 'wifeFather')} minWidth="185px" />, মাতা:{' '}
          <DottedFill text={v(values, 'wifeMother')} minWidth="185px" />, ঠিকানা:{' '}
          <DottedFill text={v(values, 'wifeAddress')} minWidth="420px" />, এর সহিত আমার বিবাহ হয়।
          বিবাহের পর হইতে আপনি আমাকে{' '}
          <DottedFill text={v(values, 'divorceReason')} minWidth="450px" /> যাহা শরীয়তের
          পরিপন্থী। অদ্য <DottedFill text={v(values, 'noticeDate')} minWidth="125px" mono /> খ্রি.
          তারিখে আমি নিম্ন স্বাক্ষরকারী স্বেচ্ছায়, স্বজ্ঞানে, সুস্থ মস্তিষ্কে অন্যের বিনা প্ররোচনায়
          আপনি <DottedFill text={v(values, 'wifeName')} minWidth="210px" /> কে{' '}
          <DottedFill text={v(values, 'talakCount')} minWidth="85px" /> তালাকে বায়েন প্রদান করিয়া
          বৈবাহিক সম্পর্ক ছিন্ন করিলাম।
        </div>

        <p className="mt-4 text-[14.5px] leading-[1.95] text-left text-[#0F172A]">
          তাই ১৯৬১ সালের মুসলিম পারিবারিক আইন এর ৭(১) ধারামতে আপনাকে উক্ত মর্মে অবহিত করানো হইল।
          যথাসময়ে আমাদের উভয়ের মাঝে পরিস্থিতির উন্নতি না হইলে অদ্য হইতে ৯০ দিন পর চূড়ান্ত ভাবে
          তালাক কার্যকর হইবে।
        </p>

        {/* Two-column Copies & Signer/Witnesses */}
        <div className="mt-9 grid grid-cols-2 gap-10 text-[13.5px]">
          <div>
            <div className="font-bold text-[14.5px] mb-3 underline underline-offset-4">
              অবগতির জন্য অনুলিপি প্রেরণ করা হইল:
            </div>
            <div className="space-y-3">
              <div className="flex items-start gap-2">
                <span className="font-bold">১।</span>
                <span className="flex-1 border-b border-dotted border-[#0F172A] min-h-[22px] font-medium">
                  {v(values, 'copy1') || '\u00A0'}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold">২।</span>
                <span className="flex-1 border-b border-dotted border-[#0F172A] min-h-[22px] font-medium">
                  {v(values, 'copy2') || '\u00A0'}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold">৩।</span>
                <span className="flex-1 border-b border-dotted border-[#0F172A] min-h-[22px] font-medium">
                  {v(values, 'copy3') || '\u00A0'}
                </span>
              </div>
            </div>
          </div>

          <div>
            <div className="font-bold text-[14.5px] text-center mb-2">নিবেদক</div>
            <div className="h-[44px] flex items-end justify-center pb-1">
              {values.signatureDataUrl && (
                <img
                  src={values.signatureDataUrl}
                  alt="Signature"
                  className="max-h-full max-w-[160px] object-contain"
                />
              )}
            </div>
            <div className="flex items-center gap-2 text-[13.5px]">
              <span className="font-bold shrink-0">টিপসহি/স্বাক্ষর :</span>
              <span className="flex-1 border-b border-dotted border-[#0F172A] min-h-[18px]" />
            </div>

            <div className="mt-5">
              <div className="font-bold text-[14px] mb-2">সাক্ষী:</div>
              <div className="space-y-2.5 text-[13px]">
                <div className="flex items-start gap-2">
                  <span className="font-bold">১।</span>
                  <span className="flex-1 border-b border-dotted border-[#0F172A] min-h-[20px]">
                    {v(values, 'witness1') || '\u00A0'}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold">২।</span>
                  <span className="flex-1 border-b border-dotted border-[#0F172A] min-h-[20px]">
                    {v(values, 'witness2') || '\u00A0'}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold">৩।</span>
                  <span className="flex-1 border-b border-dotted border-[#0F172A] min-h-[20px]">
                    {v(values, 'witness3') || '\u00A0'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between text-[11px] text-[#64748B]">
        <span>১৯৬১ সালের মুসলিম পারিবারিক আইন · ধারা ৭(১)</span>
        <span className="font-sans">Form Prepared by VibeDesk.si</span>
      </div>
    </PageWrapper>
  );
}

// ============================================================================
// 4. Wife Divorce Notice (Section 7(1) & Kabinnama Clause 18 — Talak-e-Tafweez)
// ============================================================================
function WifeDivorceNoticeSheet({
  values,
  forPrint,
}: {
  values: UniversalFormValues;
  forPrint: boolean;
}) {
  const wifeAddr = [
    v(values, 'wifePermanentAddress'),
    v(values, 'wifePresentAddress') ? `হাল সাং: ${v(values, 'wifePresentAddress')}` : '',
  ]
    .filter(Boolean)
    .join('; ');
  const husbandAddr = [
    v(values, 'husbandPermanentAddress'),
    v(values, 'husbandPresentAddress') ? `হাল সাং: ${v(values, 'husbandPresentAddress')}` : '',
  ]
    .filter(Boolean)
    .join('; ');

  return (
    <PageWrapper forPrint={forPrint} padding="38px 50px 28px">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="w-[150px]" />
          <div className="text-center flex-1">
            <h2 className="text-[22px] font-bold text-[#0F172A] leading-tight">
              ১৯৬১ ইং সালের মুসলিম পারিবারিক আইন
            </h2>
            <div className="text-[13.5px] font-medium text-[#1E293B] mt-1">
              (৮নং অধ্যাদেশ, ৫২ নং আইন এর ৭(১) ধারা মতে)
            </div>
          </div>
          <div className="w-[155px] text-[12px] space-y-1 text-[#1E293B]">
            <div className="flex items-center gap-1">
              <span className="font-semibold shrink-0">বালাম নং-</span>
              <span className="flex-1 border-b border-dotted border-[#0F172A] font-mono font-bold text-center">
                {v(values, 'balamNo') || '\u00A0'}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-semibold shrink-0">পৃষ্ঠা নং-</span>
              <span className="flex-1 border-b border-dotted border-[#0F172A] font-mono font-bold text-center">
                {v(values, 'pageNo') || '\u00A0'}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-semibold shrink-0">তারিখ:-</span>
              <span className="flex-1 border-b border-dotted border-[#0F172A] font-mono font-bold text-center">
                {v(values, 'noticeDate') || '\u00A0'}
              </span>
            </div>
          </div>
        </div>

        <div className="text-center mt-4">
          <div className="inline-block px-7 py-1.5 border-2 border-[#0F172A] rounded-md text-[18.5px] font-bold text-[#0F172A]">
            স্ত্রী কর্তৃক তালাক গ্রহণের নোটিশ
          </div>
        </div>

        <div className="mt-5 text-[14px]">
          <div className="font-semibold">বরাবর / জনাব,</div>
          <div className="mt-1">
            <DottedFill text={v(values, 'recipientAddress')} minWidth="420px" />
          </div>
        </div>

        <div className="mt-5 text-[14px] leading-[2.08] text-left text-[#0F172A]">
          যথাযথ সম্মান পূর্বক আমি নিম্ন স্বাক্ষরকারিণী{' '}
          <DottedFill text={v(values, 'wifeName')} minWidth="230px" />, পিতা:{' '}
          <DottedFill text={v(values, 'wifeFather')} minWidth="180px" />, মাতা:{' '}
          <DottedFill text={v(values, 'wifeMother')} minWidth="180px" />, ঠিকানা:{' '}
          <DottedFill text={wifeAddr} minWidth="420px" />, জানাইতেছি যে, বিগত{' '}
          <DottedFill text={v(values, 'marriageDate')} minWidth="120px" mono /> খ্রি. তারিখে
          নিকাহনামা মূলে আপনি{' '}
          <DottedFill text={v(values, 'husbandName')} minWidth="230px" />, পিতা:{' '}
          <DottedFill text={v(values, 'husbandFather')} minWidth="180px" />, মাতা:{' '}
          <DottedFill text={v(values, 'husbandMother')} minWidth="180px" />, ঠিকানা:{' '}
          <DottedFill text={husbandAddr} minWidth="420px" />, এর সহিত আমার বিবাহ হয়। বিবাহের পর
          হইতে আপনি আমাকে <DottedFill text={v(values, 'divorceReason')} minWidth="430px" />, যাহা
          নিকাহনামার ১৮ নং কলামের পরিপন্থী। অদ্য{' '}
          <DottedFill text={v(values, 'noticeDate')} minWidth="120px" mono /> খ্রি. তারিখে আমি
          নিম্ন স্বাক্ষরকারিণী স্বেচ্ছায়, স্বজ্ঞানে, সুস্থ মস্তিষ্কে অন্যের বিনা প্ররোচনায়
          নিকাহনামার ১৮ নং কলামের প্রাপ্ত ক্ষমতাবলে নিজ নফসের উপর তালাকে তাফউইজ গ্রহণ করার মনস্থ
          করিয়া আপনাকে নোটিশ প্রদান করিলাম।
        </div>

        <p className="mt-3.5 text-[14px] leading-[1.9] text-left text-[#0F172A]">
          তাই ১৯৬১ সালের মুসলিম পারিবারিক আইন ৮নং অধ্যাদেশ, ৫২ নং আইন এর ৭(১) ধারামতে আপনাকে উক্ত
          মর্মে অবহিত করানো হইল। যথাসময়ে আমাদের উভয়ের মাঝে পরিস্থিতির উন্নতি না হইলে অদ্য হইতে ৯০
          দিন পর চূড়ান্ত ভাবে তালাক কার্যকর হইবে।
        </p>

        {/* Boxed Footer matching traditional Bangladesh notice */}
        <div className="mt-7 border border-[#0F172A] grid grid-cols-2 text-[13px]">
          <div className="p-4 border-r border-[#0F172A]">
            <div className="font-bold text-[13.5px] mb-3">
              অবগতির জন্য অনুলিপি প্রেরণ করা হইল:
            </div>
            <div className="space-y-2.5">
              <div className="flex items-start gap-2">
                <span className="font-bold">১।</span>
                <span className="flex-1 border-b border-dotted border-[#0F172A] min-h-[20px]">
                  {v(values, 'copy1') || '\u00A0'}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold">২।</span>
                <span className="flex-1 border-b border-dotted border-[#0F172A] min-h-[20px]">
                  {v(values, 'copy2') || '\u00A0'}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold">৩।</span>
                <span className="flex-1 border-b border-dotted border-[#0F172A] min-h-[20px]">
                  {v(values, 'copy3') || '\u00A0'}
                </span>
              </div>
            </div>
          </div>

          <div className="p-4">
            <div className="font-bold text-[13.5px]">নিবেদিকা,</div>
            <div className="h-[36px] flex items-end justify-center pb-0.5">
              {values.signatureDataUrl && (
                <img
                  src={values.signatureDataUrl}
                  alt="Signature"
                  className="max-h-full max-w-[150px] object-contain"
                />
              )}
            </div>
            <div className="flex items-center gap-2 text-[13px]">
              <span className="font-bold shrink-0">টিপসহি/স্বাক্ষর:</span>
              <span className="flex-1 border-b border-dotted border-[#0F172A] min-h-[16px]" />
            </div>

            <div className="mt-3.5">
              <div className="font-bold text-[13px] mb-1.5">সাক্ষী:</div>
              <div className="space-y-1.5 text-[12.5px]">
                <div className="flex items-start gap-2">
                  <span className="font-bold">১।</span>
                  <span className="flex-1 border-b border-dotted border-[#0F172A] min-h-[18px]">
                    {v(values, 'witness1') || '\u00A0'}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold">২।</span>
                  <span className="flex-1 border-b border-dotted border-[#0F172A] min-h-[18px]">
                    {v(values, 'witness2') || '\u00A0'}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold">৩।</span>
                  <span className="flex-1 border-b border-dotted border-[#0F172A] min-h-[18px]">
                    {v(values, 'witness3') || '\u00A0'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-[11px] text-[#64748B]">
        <span>তালাকে তাফউইজ · নিকাহনামার ১৮ নং কলাম ও ধারা ৭(১)</span>
        <span className="font-sans">Form Prepared by VibeDesk.si</span>
      </div>
    </PageWrapper>
  );
}

// ============================================================================
// 5 & 6. Bangladesh Gazette (April 7, 2025) Bilingual Form 'ঘ ১' & Form 'ছ ১'
// ============================================================================
function GazetteBilingualCertificateSheet({
  values,
  forPrint,
  variant,
}: {
  values: UniversalFormValues;
  forPrint: boolean;
  variant: 'marriage-certificate-d1' | 'divorce-certificate-g1';
}) {
  const isMarriage = variant === 'marriage-certificate-d1';
  const gazettePageNo = isMarriage ? '৩৩৫৬' : '৩৩৫৭';
  const formBn = isMarriage ? 'ফরম ‘ঘ ১’' : 'ফরম ‘ছ ১’';
  const formEn = isMarriage ? "Form 'D 1'" : "Form 'G 1'";
  const ruleBn = isMarriage
    ? '[মুসলিম বিবাহ ও তালাক (নিবন্ধন) বিধিমালা, ২০০৯ এর বিধি ২৭ (১ক) (ক) দ্রষ্টব্য]'
    : '[মুসলিম বিবাহ ও তালাক (নিবন্ধন) বিধিমালা, ২০০৯ এর বিধি ২৭ (১ক) (খ) দ্রষ্টব্য]';
  const ruleEn = isMarriage
    ? '[See rule 27(1a) (a) of The Muslim Marriages and Divorces (Registration) Rules, 2009]'
    : '[See rule 27(1a) (b) of The Muslim Marriages and Divorces (Registration) Rules, 2009]';
  const titleBn = isMarriage ? 'বিবাহ সনদ' : 'তালাক সনদ';
  const titleEn = isMarriage ? 'Certificate of Marriage' : 'Certificate of Divorce';

  const partyFields = [
    { bn: 'বর', en: 'Bridegroom', bBn: 'কনে', bEn: 'Bride', gKey: 'groomName', bKey: 'brideName' },
    { bn: 'পিতা', en: 'Father', bBn: 'পিতা', bEn: 'Father', gKey: 'groomFather', bKey: 'brideFather' },
    { bn: 'মাতা', en: 'Mother', bBn: 'মাতা', bEn: 'Mother', gKey: 'groomMother', bKey: 'brideMother' },
    {
      bn: 'ঠিকানা',
      en: 'Address',
      bBn: 'ঠিকানা',
      bEn: 'Address',
      gKey: 'groomAddress',
      bKey: 'brideAddress',
    },
    {
      bn: 'জন্ম তারিখ',
      en: 'Date of birth',
      bBn: 'জন্ম তারিখ',
      bEn: 'Date of birth',
      gKey: 'groomDob',
      bKey: 'brideDob',
      mono: true,
    },
  ];

  const marriageRegRows = [
    { bn: 'বিবাহ সম্পাদনের তারিখ', en: 'Date of marriage', key: 'marriageDate' },
    {
      bn: 'বিবাহ নিবন্ধনের তারিখ',
      en: 'Date of registration of marriage',
      key: 'marriageRegDate',
    },
    { bn: 'নিবন্ধন নম্বর', en: 'Registration number', key: 'regNumber' },
    { bn: 'বহি নম্বর (প্রযোজ্য ক্ষেত্রে)', en: 'Book number (If applicable)', key: 'bookNumber' },
    {
      bn: 'ভলিউম নম্বর (প্রযোজ্য ক্ষেত্রে)',
      en: 'Volume number (If applicable)',
      key: 'volumeNumber',
    },
    { bn: 'পৃষ্ঠা নম্বর', en: 'Page number', key: 'pageNumber' },
    { bn: 'সাল', en: 'Year', key: 'year' },
  ];

  const divorceRegPairs = [
    [
      { bn: 'বিবাহ সম্পাদনের তারিখ', en: 'Date of marriage', key: 'marriageDate' },
      {
        bn: 'বিবাহ নিবন্ধনের তারিখ',
        en: 'Date of registration of marriage',
        key: 'marriageRegDate',
      },
    ],
    [
      { bn: 'তালাক ঘোষণার তারিখ', en: 'Date of pronouncement of divorce', key: 'divorcePronouncedDate' },
      { bn: 'তালাক কার্যকরের তারিখ', en: 'Date of divorce effected', key: 'divorceEffectedDate' },
    ],
    [
      { bn: 'তালাক নিবন্ধনের তারিখ', en: 'Date of registration of divorce', key: 'divorceRegDate' },
      { bn: 'নিবন্ধন নম্বর', en: 'Registration number', key: 'regNumber' },
    ],
    [
      { bn: 'বহি নম্বর (প্রযোজ্য ক্ষেত্রে)', en: 'Book number (If applicable)', key: 'bookNumber' },
      {
        bn: 'ভলিউম নম্বর (প্রযোজ্য ক্ষেত্রে)',
        en: 'Volume number (If applicable)',
        key: 'volumeNumber',
      },
    ],
    [
      { bn: 'পৃষ্ঠা নম্বর', en: 'Page number', key: 'pageNumber' },
      { bn: 'সাল', en: 'Year', key: 'year' },
    ],
  ];

  return (
    <PageWrapper forPrint={forPrint} padding="30px 46px 24px">
      <div>
        {/* Gazette Running Head with Double Rule */}
        <div className="flex items-baseline justify-between pb-1.5 border-b-4 border-double border-[#0F172A] text-[14px] font-semibold">
          <span>{isMarriage ? gazettePageNo : '\u00A0'}</span>
          <span>বাংলাদেশ গেজেট, অতিরিক্ত, এপ্রিল ৭, ২০২৫</span>
          <span>{!isMarriage ? gazettePageNo : '\u00A0'}</span>
        </div>

        {/* Top-Right Form Code */}
        <div className="text-right mt-2 leading-tight">
          <div className="text-[13.5px] font-bold">{formBn}</div>
          <div className="text-[12.5px] font-serif font-semibold">{formEn}</div>
        </div>

        {/* Official Centered Bilingual Header */}
        <div className="text-center -mt-3">
          <div className="text-[15px] font-bold">গণপ্রজাতন্ত্রী বাংলাদেশ সরকার</div>
          <div className="text-[13.5px] font-serif font-bold">
            Government of the People&apos;s Republic of Bangladesh
          </div>
          <div className="text-[14.5px] font-bold mt-0.5">নিকাহ রেজিস্ট্রারের কার্যালয়</div>
          <div className="text-[13px] font-serif font-semibold">
            The office of the Nikah Registrar
          </div>

          <div className="mt-2.5 max-w-[430px] mx-auto text-left text-[12.5px] space-y-1">
            <div className="flex items-baseline gap-1.5">
              <span className="font-semibold shrink-0">অধিক্ষেত্র / Jurisdiction:</span>
              <span className="flex-1 border-b border-dotted border-[#0F172A] font-bold px-1">
                {v(values, 'jurisdiction') || '\u00A0'}
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-semibold shrink-0">ঠিকানা / Address:</span>
              <span className="flex-1 border-b border-dotted border-[#0F172A] font-bold px-1">
                {v(values, 'officeAddress') || '\u00A0'}
              </span>
            </div>
          </div>

          <div className="mt-3 text-[12px] font-semibold text-[#1E293B]">{ruleBn}</div>
          <div className="text-[11.5px] font-serif font-semibold text-[#1E293B]">{ruleEn}</div>

          <div className="mt-2.5 inline-block border-b-2 border-[#0F172A] pb-0.5 px-4">
            <div className="text-[17px] font-bold leading-tight">{titleBn}</div>
            <div className="text-[13.5px] font-serif font-bold leading-tight">{titleEn}</div>
          </div>
        </div>

        {/* Issue Number & Date of Issue */}
        <div className="mt-4 flex items-start justify-between gap-8 text-[12.5px]">
          <div className="flex-1">
            <div className="flex items-baseline gap-1.5">
              <span className="font-bold shrink-0">ইস্যু নম্বর:</span>
              <span className="flex-1 border-b border-dotted border-[#0F172A] font-mono font-bold px-1">
                {v(values, 'issueNumber') || '\u00A0'}
              </span>
            </div>
            <div className="text-[11px] font-serif text-[#334155]">(Issue number)</div>
          </div>
          <div className="flex-1">
            <div className="flex items-baseline gap-1.5">
              <span className="font-bold shrink-0">ইস্যুর তারিখ:</span>
              <span className="flex-1 border-b border-dotted border-[#0F172A] font-mono font-bold px-1">
                {v(values, 'issueDate') || '\u00A0'}
              </span>
            </div>
            <div className="text-[11px] font-serif text-[#334155]">(Date of issue)</div>
          </div>
        </div>

        {/* Side-by-Side Bridegroom & Bride Section */}
        <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-2.5 text-[12.5px]">
          {partyFields.map((row) => (
            <React.Fragment key={row.gKey}>
              <div className="flex items-start gap-2">
                <div className="w-[82px] shrink-0 leading-tight">
                  <div className="font-bold">{row.bn}</div>
                  <div className="text-[11px] font-serif text-[#334155]">{row.en}</div>
                </div>
                <span className="font-bold">:</span>
                <div
                  className={`flex-1 border-b border-dotted border-[#0F172A] min-h-[26px] pb-0.5 leading-snug break-words ${
                    row.mono ? 'font-mono font-bold tabular-nums' : 'font-bold'
                  }`}
                >
                  {v(values, row.gKey) || '\u00A0'}
                </div>
              </div>

              <div className="flex items-start gap-2">
                <div className="w-[82px] shrink-0 leading-tight">
                  <div className="font-bold">{row.bBn}</div>
                  <div className="text-[11px] font-serif text-[#334155]">{row.bEn}</div>
                </div>
                <span className="font-bold">:</span>
                <div
                  className={`flex-1 border-b border-dotted border-[#0F172A] min-h-[26px] pb-0.5 leading-snug break-words ${
                    row.mono ? 'font-mono font-bold tabular-nums' : 'font-bold'
                  }`}
                >
                  {v(values, row.bKey) || '\u00A0'}
                </div>
              </div>
            </React.Fragment>
          ))}
        </div>

        {/* Lower Registration Block */}
        {isMarriage ? (
          <div className="mt-6 max-w-[520px] mx-auto space-y-2.5 text-[12.5px]">
            {marriageRegRows.map((row) => (
              <div key={row.key} className="flex items-center gap-3">
                <div className="w-[245px] shrink-0 leading-tight">
                  <div className="font-bold">{row.bn}</div>
                  <div className="text-[11px] font-serif text-[#334155]">{row.en}</div>
                </div>
                <span className="font-bold">:</span>
                <div className="flex-1 border-b border-dotted border-[#0F172A] font-mono font-bold tabular-nums px-1.5 pb-0.5 min-h-[22px]">
                  {v(values, row.key) || '\u00A0'}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-x-7 gap-y-2.5 text-[12px]">
            {divorceRegPairs.map((pair, idx) => (
              <React.Fragment key={idx}>
                {pair.map((item) => (
                  <div key={item.key} className="flex items-center gap-2">
                    <div className="w-[168px] shrink-0 leading-tight">
                      <div className="font-bold">{item.bn}</div>
                      <div className="text-[10.5px] font-serif text-[#334155]">{item.en}</div>
                    </div>
                    <span className="font-bold">:</span>
                    <div className="flex-1 border-b border-dotted border-[#0F172A] font-mono font-bold tabular-nums px-1 pb-0.5 min-h-[22px]">
                      {v(values, item.key) || '\u00A0'}
                    </div>
                  </div>
                ))}
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Bottom-Right Official Registrar Signature */}
        <div className="mt-9 flex justify-end">
          <div className="w-[260px] text-center text-[12px] leading-snug">
            <div className="h-9 border-b border-dotted border-[#0F172A] mb-1" />
            <div className="font-bold">স্বাক্ষর / Signature</div>
            {v(values, 'registrarNameMobile') && (
              <div className="font-bold text-[#0F172A] mt-1">
                {v(values, 'registrarNameMobile')}
              </div>
            )}
            <div className="mt-0.5 text-[#334155]">নিকাহ রেজিস্ট্রারের নাম</div>
            <div className="font-serif text-[11px] text-[#334155]">
              (Name of the Nikah Registrar)
            </div>
            <div className="text-[#334155]">মোবাইল নম্বর ও সীল</div>
            <div className="font-serif text-[11px] text-[#334155]">
              (Mobile number and Seal)
            </div>
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-[10.5px] text-[#64748B]">
        <span>বাংলাদেশ গেজেট (৭ এপ্রিল ২০২৫) · {formBn} ({formEn})</span>
        <span className="font-sans">Form Prepared by VibeDesk.si</span>
      </div>
    </PageWrapper>
  );
}

// ============================================================================
// 7. Classic English Divorce Certificate (Kazi Office / Embassy Format)
// ============================================================================
function EnglishDivorceCertificateSheet({
  values,
  forPrint,
}: {
  values: UniversalFormValues;
  forPrint: boolean;
}) {
  const firstRel = v(values, 'firstPartyRelation') || 'DAUGHTER OF';
  const secondRel = v(values, 'secondPartyRelation') || 'SON OF';

  return (
    <PageWrapper forPrint={forPrint} padding="28px" className="font-serif">
      {/* Ornate Double Frame */}
      <div className="border-[3px] border-[#0F172A] p-1.5 flex-1 flex flex-col">
        <div className="border border-[#0F172A] px-10 py-10 flex-1 flex flex-col justify-between relative">
          <div>
            {/* Formal Institutional Title */}
            <div className="text-center space-y-1.5">
              <div className="text-[17px] font-bold tracking-[0.06em] text-[#0F172A] uppercase">
                GOVERNMENT OF THE PEOPLE&apos;S REPUBLIC OF BANGLADESH
              </div>
              <div className="text-[14px] font-semibold tracking-[0.04em] text-[#1E293B] uppercase">
                OFFICE OF THE MUSLIM MARRIAGE REGISTRAR &amp; QAZI
              </div>
              <div className="text-[13px] font-semibold tracking-[0.18em] text-[#334155] uppercase">
                BANGLADESH
              </div>
              <div className="pt-5">
                <h2 className="inline-block text-[25px] font-bold tracking-[0.12em] uppercase border-b-2 border-[#0F172A] pb-1 px-6">
                  DIVORCE CERTIFICATE
                </h2>
              </div>
            </div>

            {/* Structured English Certification Paragraph */}
            <div className="mt-10 text-[15px] leading-[2.35] text-left text-[#0F172A]">
              This is to certify that{' '}
              <DottedFill text={v(values, 'firstPartyName')} minWidth="240px" />{' '}
              <span className="font-semibold">{firstRel}</span>{' '}
              <DottedFill text={v(values, 'firstPartyFather')} minWidth="230px" />, MOTHER:{' '}
              <DottedFill text={v(values, 'firstPartyMother')} minWidth="220px" />, OF{' '}
              <DottedFill text={v(values, 'firstPartyAddress')} minWidth="440px" /> has legally
              effected <span className="font-bold">Divorce</span> to{' '}
              <DottedFill text={v(values, 'secondPartyName')} minWidth="240px" />{' '}
              <span className="font-semibold">{secondRel}</span>{' '}
              <DottedFill text={v(values, 'secondPartyFather')} minWidth="230px" />, MOTHER:{' '}
              <DottedFill text={v(values, 'secondPartyMother')} minWidth="220px" />, OF{' '}
              <DottedFill text={v(values, 'secondPartyAddress')} minWidth="440px" /> by sound and
              written notice dated{' '}
              <DottedFill text={v(values, 'noticeDate')} minWidth="125px" mono />, Divorce Date{' '}
              <DottedFill text={v(values, 'divorceDate')} minWidth="125px" mono />, and registered
              in my office on{' '}
              <DottedFill text={v(values, 'registeredDate')} minWidth="125px" mono />, Serial No.{' '}
              <DottedFill text={v(values, 'serialNo')} minWidth="80px" mono />, Book No.{' '}
              <DottedFill text={v(values, 'bookNo')} minWidth="95px" mono />, Page No.{' '}
              <DottedFill text={v(values, 'pageNo')} minWidth="80px" mono />, in the year of{' '}
              <DottedFill text={v(values, 'regYear')} minWidth="85px" mono />.
            </div>
          </div>

          {/* Issue Date & Registrar Signature */}
          <div className="pt-12">
            <div className="flex items-end justify-between gap-8 text-[14px]">
              <div>
                <span className="font-semibold">Date of issue: </span>
                <DottedFill text={v(values, 'issueDate')} minWidth="135px" mono />
              </div>

              <div className="w-[290px] text-center">
                <div className="h-10 border-b border-[#0F172A] mb-1.5" />
                <div className="font-bold text-[13.5px]">
                  Muslim Marriage &amp; Divorce Registrar &amp; Qazi
                </div>
                {v(values, 'registrarOfficeInfo') && (
                  <div className="text-[12.5px] text-[#334155] mt-0.5">
                    {v(values, 'registrarOfficeInfo')}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 pt-3 border-t border-[#E2E8F0] text-center text-[10.5px] text-[#64748B] font-sans">
              Certificate Draft Prepared via VibeDesk.si · Requires Licensed Qazi Seal &amp; Signature
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}

// ============================================================================
// Dispatcher Component
// ============================================================================
export function MarriageDivorceFormSheets({
  form,
  values,
  forPrint = false,
}: MarriageDivorceSheetsProps) {
  switch (form.templateVariant) {
    case 'nikahnama-1601':
      return <Nikahnama1601Sheets values={values} forPrint={forPrint} />;
    case 'talak-tafweez-1605b':
      return <Talak1605BSheets values={values} forPrint={forPrint} />;
    case 'husband-divorce-notice-7-1':
      return <HusbandDivorceNoticeSheet values={values} forPrint={forPrint} />;
    case 'wife-divorce-notice-7-1':
      return <WifeDivorceNoticeSheet values={values} forPrint={forPrint} />;
    case 'marriage-certificate-d1':
      return (
        <GazetteBilingualCertificateSheet
          values={values}
          forPrint={forPrint}
          variant="marriage-certificate-d1"
        />
      );
    case 'divorce-certificate-g1':
      return (
        <GazetteBilingualCertificateSheet
          values={values}
          forPrint={forPrint}
          variant="divorce-certificate-g1"
        />
      );
    case 'divorce-certificate-en':
      return <EnglishDivorceCertificateSheet values={values} forPrint={forPrint} />;
    default:
      return null;
  }
}
