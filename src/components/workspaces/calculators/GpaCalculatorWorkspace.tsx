import React, { useState, useEffect } from 'react';
import { useSiteLocale } from '../../../context/LocaleContext';
import { Plus, Trash2, AlertCircle } from 'lucide-react';
import {
  calculateBdBoardGpa,
  calculateUniversityCgpa,
  BdBoardLetterGrade,
  BdBoardSubjectInput,
  UniversityCourseInput,
  UNIVERSITY_4_SCALE_GRADES,
} from '../../../utils/banglaAndPolicyLogic';
import {
  NuProgramType,
  NuYearEntry,
  getNuPresetYears,
  calculateNuYearWiseCgpa,
} from '../../../utils/batch1CalculatorLogic';
import {
  formatLocalizedNumber,
  toBanglaDigits,
} from '../../../utils/numberFormat';
import { CalculatorShell, CalcModeTab, CalcRelatedLink } from './CalculatorShell';

type GpaMode = 'board' | 'university' | 'nu';
const VALID_MODES: GpaMode[] = ['board', 'university', 'nu'];

const GPA_MODES: CalcModeTab[] = [
  { id: 'board', labelBn: 'এসএসসি / এইচএসসি (৫.০০)', labelEn: 'SSC / HSC (5.00)' },
  { id: 'university', labelBn: 'বিশ্ববিদ্যালয় সিজিপিএ (৪.০০)', labelEn: 'University CGPA (4.00)' },
  { id: 'nu', labelBn: 'জাতীয় বিশ্ববিদ্যালয় (NU)', labelEn: 'National University (NU)' },
];

const RELATED_LINKS: CalcRelatedLink[] = [
  {
    path: '/calculators/age-calculator/',
    labelBn: 'বয়স ও চাকরির কাট-অফ ক্যালকুলেটর',
    labelEn: 'Age & Job Cutoff Calculator',
    noteBn: 'ভর্তি বা চাকরির বয়সসীমা যাচাই',
    noteEn: 'Admission & job circular age check',
  },
  {
    path: '/calculators/percentage/',
    labelBn: 'শতকরা (পার্সেন্টেজ) ক্যালকুলেটর',
    labelEn: 'Percentage Calculator',
    noteBn: 'নম্বরের শতকরা হার ও হাতে হিসাব',
    noteEn: 'Marks percentage & hand rules',
  },
  {
    path: '/calculators/average-calculator/',
    labelBn: 'গড় ও পরিসংখ্যান ক্যালকুলেটর',
    labelEn: 'Average & Median Calculator',
    noteBn: 'বিষয়ের নম্বরের গড় বের করুন',
    noteEn: 'Mean, median and range',
  },
];

function readInitialMode(): GpaMode {
  if (typeof window === 'undefined') return 'board';
  const param = new URLSearchParams(window.location.search).get('mode');
  if (param && VALID_MODES.includes(param as GpaMode)) return param as GpaMode;
  return 'board';
}

interface GpaCalculatorWorkspaceProps {
  onNavigate?: (path: string) => void;
}

export function GpaCalculatorWorkspace({ onNavigate }: GpaCalculatorWorkspaceProps) {
  const { locale: lang, setLocale: setLang } = useSiteLocale();
  const [mode, setMode] = useState<GpaMode>(readInitialMode);

  // Mode 1: SSC / HSC Board 5.00
  const [boardSubjects, setBoardSubjects] = useState<BdBoardSubjectInput[]>([
    { id: 's1', name: 'বাংলা', grade: 'A+' },
    { id: 's2', name: 'ইংরেজি', grade: 'A' },
    { id: 's3', name: 'গণিত', grade: 'A+' },
    { id: 's4', name: 'পদার্থবিজ্ঞান / সাধারণ বিজ্ঞান', grade: 'A+' },
    { id: 's5', name: 'রসায়ন / বাংলাদেশ ও বিশ্বপরিচয়', grade: 'A' },
    { id: 's6', name: 'তথ্য ও যোগাযোগ প্রযুক্তি (ICT)', grade: 'A+' },
    { id: 's7', name: 'জীববিজ্ঞান / ধর্ম', grade: 'A' },
    { id: 's-opt', name: 'উচ্চতর গণিত / কৃষিশিক্ষা (৪র্থ বিষয়)', grade: 'A+', isOptional4th: true },
  ]);

  // Mode 2: University 4.00 Semester & Cumulative
  const [uniCourses, setUniCourses] = useState<UniversityCourseInput[]>([
    { id: 'c1', name: 'কোর্স ১', credits: 3, gradePoint: 4.0 },
    { id: 'c2', name: 'কোর্স ২', credits: 3, gradePoint: 3.75 },
    { id: 'c3', name: 'কোর্স ৩', credits: 3, gradePoint: 3.5 },
    { id: 'c4', name: 'কোর্স ৪ (ল্যাব)', credits: 1.5, gradePoint: 4.0 },
  ]);
  const [prevCredits, setPrevCredits] = useState<number>(0);
  const [prevCgpa, setPrevCgpa] = useState<number>(0);

  // Mode 3: National University (NU) Honours / Degree / Masters
  const [nuProgram, setNuProgram] = useState<NuProgramType>('honours');
  const [nuYears, setNuYears] = useState<NuYearEntry[]>(() => getNuPresetYears('honours'));

  const handleModeSwitch = (nextId: string) => {
    const next = nextId as GpaMode;
    setMode(next);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (next === 'board') url.searchParams.delete('mode');
      else url.searchParams.set('mode', next);
      window.history.replaceState({}, '', `${url.pathname}${url.search}`);
    }
  };

  useEffect(() => {
    const onPop = () => setMode(readInitialMode());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const handleNuProgramChange = (program: NuProgramType) => {
    setNuProgram(program);
    setNuYears(getNuPresetYears(program));
  };

  const boardRes = calculateBdBoardGpa(boardSubjects);
  const uniRes = calculateUniversityCgpa(uniCourses, prevCredits, prevCgpa);
  const nuRes = calculateNuYearWiseCgpa(nuYears);
  const gradeOptions: BdBoardLetterGrade[] = ['A+', 'A', 'A-', 'B', 'C', 'D', 'F'];

  return (
    <CalculatorShell
      lang={lang}
      onLangChange={setLang}
      titleBn="জিপিএ ও সিজিপিএ ক্যালকুলেটর"
      titleEn="GPA & CGPA Calculator (SSC, HSC & NU)"
      breadcrumbBn="জিপিএ ক্যালকুলেটর"
      breadcrumbEn="GPA Calculator"
      modes={GPA_MODES}
      activeMode={mode}
      onModeChange={handleModeSwitch}
      onNavigate={onNavigate}
      relatedLinks={RELATED_LINKS}
      sourceNoteBn="গ্রেডিং নীতিমালা: আন্তঃশিক্ষা বোর্ড ৫.০০ স্কেল (৪র্থ বিষয়ে ২.০০-এর উপরের পয়েন্ট বোনাস হিসেবে যোগ হয় এবং সর্বোচ্চ জিপিএ ৫.০০) এবং ইউজিসি / জাতীয় বিশ্ববিদ্যালয় ৪.০০ ক্রেডিট-ভিত্তিক সিজিপিএ পদ্ধতি। বিভাগভেদে ক্রেডিট সংখ্যা ভিন্ন হলে আপনার ট্রান্সক্রিপ্ট অনুযায়ী ক্রেডিট পরিবর্তন করে নিন।"
      sourceNoteEn="Grading basis: Bangladesh Inter-Education Board 5.00 scale (4th subject bonus above 2.00, capped at 5.00) and UGC / National University 4.00 credit-weighted scale. Adjust credits per your department transcript."
    >
      {/* MODE 1: SSC / HSC BOARD 5.00 */}
      {mode === 'board' && (
        <div className="space-y-6">
          <div className="p-5 rounded-xl bg-[#EDF5F3] border border-[#075F53]/35 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-[#435652]">
                {lang === 'bn' ? 'মোট জিপিএ (৪র্থ বিষয়সহ)' : 'Overall GPA (With 4th Subject)'}
              </div>
              <div className="text-3xl font-bold tabular-nums text-[#182B29] mt-0.5">
                {formatLocalizedNumber(boardRes.gpaWithOptional, lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                <span className="text-lg font-semibold text-[#075F53]">({boardRes.overallGrade})</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-6 text-sm">
              <div>
                <div className="text-[#435652]">{lang === 'bn' ? '৪র্থ বিষয় ছাড়া' : 'Without 4th'}</div>
                <div className="text-lg font-bold tabular-nums text-[#182B29]">
                  {formatLocalizedNumber(boardRes.gpaWithoutOptional, lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
              <div>
                <div className="text-[#435652]">{lang === 'bn' ? '৪র্থ বিষয় বোনাস' : '4th Subject Bonus'}</div>
                <div className="text-lg font-bold tabular-nums text-[#075F53]">
                  +{formatLocalizedNumber(boardRes.optionalBonusAdded, lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
            </div>
          </div>

          {boardRes.hasFailedCompulsory && (
            <div role="alert" className="flex items-start gap-2.5 p-4 rounded-lg bg-[#FDF2F1] border border-[#9D3028]/35 text-[#9D3028] text-base font-medium">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {lang === 'bn'
                  ? `আবশ্যিক বিষয়ে (${boardRes.failedSubjects.join(', ')}) F গ্রেড থাকায় চূড়ান্ত ফলাফল F (০.০০)।`
                  : boardRes.policySummary}
              </span>
            </div>
          )}

          <div className="space-y-2.5">
            {boardSubjects.map((sub, idx) => (
              <div
                key={sub.id}
                className={`grid grid-cols-12 items-center gap-2.5 p-3 rounded-lg border ${
                  sub.isOptional4th
                    ? 'bg-[#EDF5F3]/60 border-[#075F53]/40'
                    : 'bg-[#F5F7F6] border-[#E3EAE8]'
                }`}
              >
                <div className="col-span-6 sm:col-span-7 flex items-center gap-2">
                  <span className="text-sm font-semibold tabular-nums text-[#435652] w-8 shrink-0">
                    {sub.isOptional4th ? (lang === 'bn' ? '৪র্থ' : '4th') : `${lang === 'bn' ? toBanglaDigits(idx + 1) : idx + 1}.`}
                  </span>
                  <input
                    type="text"
                    value={sub.name}
                    aria-label={`Subject ${idx + 1}`}
                    onChange={(e) =>
                      setBoardSubjects((prev) =>
                        prev.map((s) => (s.id === sub.id ? { ...s, name: e.target.value } : s))
                      )
                    }
                    className="w-full px-3 py-2 text-base bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[42px]"
                  />
                </div>
                <div className="col-span-4 sm:col-span-4">
                  <select
                    value={sub.grade}
                    aria-label={`Grade for ${sub.name}`}
                    onChange={(e) =>
                      setBoardSubjects((prev) =>
                        prev.map((s) =>
                          s.id === sub.id ? { ...s, grade: e.target.value as BdBoardLetterGrade } : s
                        )
                      )
                    }
                    className="w-full px-3 py-2 text-base font-semibold bg-[#FFFFFF] text-[#182B29] border border-[#C7D3D0] rounded-lg min-h-[42px]"
                  >
                    {gradeOptions.map((g) => (
                      <option key={g} value={g}>
                        {g} ({g === 'A+' ? '5.00' : g === 'A' ? '4.00' : g === 'A-' ? '3.50' : g === 'B' ? '3.00' : g === 'C' ? '2.00' : g === 'D' ? '1.00' : '0.00'})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2 sm:col-span-1 flex justify-end">
                  {!sub.isOptional4th && boardSubjects.filter((s) => !s.isOptional4th).length > 1 && (
                    <button
                      type="button"
                      onClick={() => setBoardSubjects((prev) => prev.filter((s) => s.id !== sub.id))}
                      aria-label={`Remove ${sub.name}`}
                      className="p-2 text-[#435652] hover:text-[#9D3028] rounded-lg min-h-[42px] min-w-[42px] flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              setBoardSubjects((prev) => {
                const comp = prev.filter((s) => !s.isOptional4th);
                const opt = prev.filter((s) => s.isOptional4th);
                return [
                  ...comp,
                  {
                    id: `s-${Date.now()}`,
                    name: lang === 'bn' ? `আবশ্যিক বিষয় ${toBanglaDigits(comp.length + 1)}` : `Compulsory Subject ${comp.length + 1}`,
                    grade: 'A',
                  },
                  ...opt,
                ];
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-base font-semibold text-[#075F53] bg-[#FFFFFF] border border-[#075F53] hover:bg-[#EDF5F3] rounded-lg min-h-[44px]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{lang === 'bn' ? 'নতুন বিষয় যোগ করুন' : 'Add Subject'}</span>
          </button>
        </div>
      )}

      {/* MODE 2: UNIVERSITY 4.00 SCALE */}
      {mode === 'university' && (
        <div className="space-y-6">
          <div className="p-5 rounded-xl bg-[#EDF5F3] border border-[#075F53]/35 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-[#435652]">
                {lang === 'bn' ? 'বর্তমান সেমিস্টার জিপিএ' : 'Current Semester GPA'}
              </div>
              <div className="text-3xl font-bold tabular-nums text-[#182B29] mt-0.5">
                {formatLocalizedNumber(uniRes.semesterGpa, lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                <span className="text-base font-normal text-[#435652]">/ {lang === 'bn' ? '৪.০০' : '4.00'}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-6 text-sm">
              <div>
                <div className="text-[#435652]">{lang === 'bn' ? 'সর্বমোট সিজিপিএ' : 'Cumulative CGPA'}</div>
                <div className="text-lg font-bold tabular-nums text-[#075F53]">
                  {formatLocalizedNumber(uniRes.cumulativeCgpa, lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
              <div>
                <div className="text-[#435652]">{lang === 'bn' ? 'মোট ক্রেডিট' : 'Total Credits'}</div>
                <div className="text-lg font-bold tabular-nums text-[#182B29]">
                  {formatLocalizedNumber(uniRes.totalCumulativeCredits, lang, { maximumFractionDigits: 2 })}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {uniCourses.map((course, idx) => (
              <div
                key={course.id}
                className="grid grid-cols-12 items-center gap-2.5 p-3 rounded-lg bg-[#F5F7F6] border border-[#E3EAE8]"
              >
                <div className="col-span-5">
                  <input
                    type="text"
                    value={course.name}
                    aria-label={`Course ${idx + 1} name`}
                    onChange={(e) =>
                      setUniCourses((prev) =>
                        prev.map((c) => (c.id === course.id ? { ...c, name: e.target.value } : c))
                      )
                    }
                    className="w-full px-3 py-2 text-base bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[42px]"
                  />
                </div>
                <div className="col-span-3">
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="12"
                    value={course.credits}
                    aria-label={`Credits for ${course.name}`}
                    onChange={(e) =>
                      setUniCourses((prev) =>
                        prev.map((c) => (c.id === course.id ? { ...c, credits: Number(e.target.value) } : c))
                      )
                    }
                    className="w-full px-3 py-2 text-base tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[42px]"
                  />
                </div>
                <div className="col-span-3">
                  <select
                    value={course.gradePoint}
                    aria-label={`Grade for ${course.name}`}
                    onChange={(e) =>
                      setUniCourses((prev) =>
                        prev.map((c) => (c.id === course.id ? { ...c, gradePoint: Number(e.target.value) } : c))
                      )
                    }
                    className="w-full px-2.5 py-2 text-base font-semibold bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[42px]"
                  >
                    {UNIVERSITY_4_SCALE_GRADES.map((g) => (
                      <option key={g.label} value={g.point}>
                        {g.point.toFixed(2)} ({g.label.split(' ')[0]})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-1 flex justify-end">
                  {uniCourses.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setUniCourses((prev) => prev.filter((c) => c.id !== course.id))}
                      aria-label={`Remove ${course.name}`}
                      className="p-2 text-[#435652] hover:text-[#9D3028] rounded-lg min-h-[42px] min-w-[42px] flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 pt-1">
            <button
              type="button"
              onClick={() =>
                setUniCourses((prev) => [
                  ...prev,
                  {
                    id: `c-${Date.now()}`,
                    name: lang === 'bn' ? `কোর্স ${toBanglaDigits(prev.length + 1)}` : `Course ${prev.length + 1}`,
                    credits: 3,
                    gradePoint: 3.75,
                  },
                ])
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-base font-semibold text-[#075F53] bg-[#FFFFFF] border border-[#075F53] hover:bg-[#EDF5F3] rounded-lg min-h-[44px]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'bn' ? 'কোর্স যোগ করুন' : 'Add Course'}</span>
            </button>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="prev-cr" className="block text-sm font-semibold text-[#435652] mb-1">
                  {lang === 'bn' ? 'পূর্বের ক্রেডিট' : 'Prev Credits'}
                </label>
                <input
                  id="prev-cr"
                  type="number"
                  min="0"
                  step="0.5"
                  value={prevCredits}
                  onChange={(e) => setPrevCredits(Number(e.target.value))}
                  className="w-28 px-3 py-2 text-base tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[42px]"
                />
              </div>
              <div>
                <label htmlFor="prev-cgpa" className="block text-sm font-semibold text-[#435652] mb-1">
                  {lang === 'bn' ? 'পূর্বের সিজিপিএ' : 'Prev CGPA'}
                </label>
                <input
                  id="prev-cgpa"
                  type="number"
                  min="0"
                  max="4"
                  step="0.01"
                  value={prevCgpa}
                  onChange={(e) => setPrevCgpa(Number(e.target.value))}
                  className="w-28 px-3 py-2 text-base tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[42px]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: NATIONAL UNIVERSITY (NU) HONOURS / DEGREE / MASTERS */}
      {mode === 'nu' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'honours', bn: 'অনার্স (৪ বছর)', en: 'Honours (4 Years)' },
                { id: 'degree', bn: 'ডিগ্রি পাস (৩ বছর)', en: 'Degree Pass (3 Years)' },
                { id: 'masters', bn: 'মাস্টার্স', en: 'Masters' },
              ] as const
            ).map((prog) => (
              <button
                key={prog.id}
                type="button"
                onClick={() => handleNuProgramChange(prog.id)}
                className={`px-4 py-2 text-base font-semibold rounded-lg border min-h-[44px] ${
                  nuProgram === prog.id
                    ? 'bg-[#075F53] text-[#FFFFFF] border-[#075F53]'
                    : 'bg-[#FFFFFF] text-[#182B29] border-[#C7D3D0]'
                }`}
              >
                {lang === 'bn' ? prog.bn : prog.en}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto border border-[#E3EAE8] rounded-xl">
            <table className="w-full text-left border-collapse text-base">
              <thead className="bg-[#F5F7F6] border-b border-[#E3EAE8] text-sm text-[#435652]">
                <tr>
                  <th className="py-3 px-4 font-semibold">{lang === 'bn' ? 'বর্ষ / পর্ব' : 'Year / Part'}</th>
                  <th className="py-3 px-4 font-semibold w-36">{lang === 'bn' ? 'মোট ক্রেডিট' : 'Credits'}</th>
                  <th className="py-3 px-4 font-semibold w-36">{lang === 'bn' ? 'প্রাপ্ত জিপিএ' : 'Year GPA'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3EAE8]">
                {nuYears.map((yr) => (
                  <tr key={yr.id} className="bg-[#FFFFFF]">
                    <td className="py-2.5 px-4 font-medium text-[#182B29]">
                      {lang === 'bn' ? yr.labelBn : yr.labelEn}
                    </td>
                    <td className="py-2.5 px-4">
                      <input
                        type="number"
                        min="0"
                        max="80"
                        step="1"
                        value={yr.credits}
                        aria-label={`${yr.labelEn} credits`}
                        onChange={(e) =>
                          setNuYears((prev) =>
                            prev.map((item) =>
                              item.id === yr.id ? { ...item, credits: Number(e.target.value) } : item
                            )
                          )
                        }
                        className="w-full px-3 py-2 text-base tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[42px]"
                      />
                    </td>
                    <td className="py-2.5 px-4">
                      <input
                        type="number"
                        min="0"
                        max="4"
                        step="0.01"
                        value={yr.gpa}
                        aria-label={`${yr.labelEn} GPA`}
                        onChange={(e) =>
                          setNuYears((prev) =>
                            prev.map((item) =>
                              item.id === yr.id ? { ...item, gpa: Number(e.target.value) } : item
                            )
                          )
                        }
                        className="w-full px-3 py-2 text-base tabular-nums bg-[#FFFFFF] border border-[#C7D3D0] rounded-lg min-h-[42px]"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div aria-live="polite" className="p-5 rounded-xl bg-[#EDF5F3] border border-[#075F53]/35 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-[#435652]">
                {lang === 'bn' ? 'জাতীয় বিশ্ববিদ্যালয় সমন্বিত সিজিপিএ' : 'NU Cumulative CGPA'}
              </div>
              <div className="text-3xl font-bold tabular-nums text-[#182B29] mt-0.5">
                {formatLocalizedNumber(nuRes.cgpa, lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                <span className="text-lg font-semibold text-[#075F53]">({nuRes.letterGrade})</span>
              </div>
              <div className="text-sm font-medium text-[#435652] mt-1">
                {lang === 'bn' ? nuRes.divisionBn : nuRes.divisionEn}
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-[#435652]">{lang === 'bn' ? 'মোট ক্রেডিট' : 'Total Credits'}</div>
              <div className="text-xl font-bold tabular-nums text-[#182B29]">
                {formatLocalizedNumber(nuRes.totalCredits, lang, { maximumFractionDigits: 2 })}
              </div>
            </div>
          </div>
        </div>
      )}
    </CalculatorShell>
  );
}
