import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Building2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileDown,
  Info,
  Loader2,
  Printer,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import {
  resolveRouteEffectiveLocale,
  useSiteLocale,
} from '../context/LocaleContext';
import {
  type AdmissionFormData,
  EMPTY_SCHOOL_PROFILE,
  GRADE_OPTIONS,
  type GradeId,
  type GuardianSelection,
  type ParentsVitalStatus,
  SECTION_PRESET_OPTIONS,
  SECTION_PRESET_OPTIONS_EN,
  type SchoolProfile,
  type ShiftOption,
  applyGenderStipendDefault,
  createEmptyAdmissionData,
  createInteractiveAdmissionData,
  createNextStudentForm,
  deleteSavedSchoolProfile,
  getGradeLabel,
  hasUnsavedStudentWork,
  loadSavedSchoolProfile,
  recomputeGuardianOnVitalStatusChange,
  resolveAccountOwnerEnglishName,
  saveSchoolProfile,
  toBengaliDigits,
  validateAdmissionForm,
} from '../data/admissionFormSchema';
import { BANGLADESH_OCCUPATIONS } from '../data/bangladeshOccupations';
import {
  computeSubjectPreset,
  resolveSubjectsWithOverrides,
} from '../data/admissionSubjectRules';
import {
  type StructuredAddressValue,
  migrateLegacyAddress,
} from '../utils/bangladeshAddressService';
import {
  getDhakaAcademicYearOptions,
  getDhakaToday,
  validateAcademicYearInput,
} from '../utils/dhakaTime';
import {
  type FormNumberResult,
  browserFormNumberStore,
} from '../utils/formNumberAllocator';
import {
  type PdfOverflowWarning,
  defaultBrowserAssetLoader,
  downloadPdfBytes,
  generateAdmissionPdfBytes,
  printPdfBytes,
} from '../utils/admissionPdfEngine';
import { AdmissionPdfPreview } from '../components/forms/AdmissionPdfPreview';
import { BangladeshAddressControl } from '../components/forms/BangladeshAddressControl';
import { PassportPhotoCropper } from '../components/forms/PassportPhotoCropper';
import {
  DigitIdInput,
  ScriptAwareNameInput,
  ThreePartDateSelect,
  validateBirthRegNo,
  validateParentNid,
} from '../components/forms/SharedFormControls';
import { AdmissionStipendHouseholdSection } from '../components/forms/admission/AdmissionStipendHouseholdSection';
import { AdmissionSubjectsUidSection } from '../components/forms/admission/AdmissionSubjectsUidSection';

interface AdmissionFormViewProps {
  onNavigate?: (path: string) => void;
}

interface SectionDef {
  id: string;
  pageIndex: number; // 0..4
  titleEn: string;
  titleBn: string;
  shortEn: string;
  shortBn: string;
}

const SECTIONS: SectionDef[] = [
  { id: 'school-app', pageIndex: 0, titleEn: 'School Profile & Application', titleBn: 'প্রতিষ্ঠান ও আবেদন তথ্য', shortEn: '1. School', shortBn: '১. প্রতিষ্ঠান' },
  { id: 'student', pageIndex: 0, titleEn: 'Student Information', titleBn: 'শিক্ষার্থীর মৌলিক তথ্য', shortEn: '2. Student', shortBn: '২. শিক্ষার্থী' },
  { id: 'parents', pageIndex: 0, titleEn: 'Parents & Guardian', titleBn: 'পিতা-মাতা ও অভিভাবক', shortEn: '3. Parents', shortBn: '৩. অভিভাবক' },
  { id: 'addresses', pageIndex: 1, titleEn: 'Permanent & Present Address', titleBn: 'স্থায়ী ও বর্তমান ঠিকানা', shortEn: '4. Address', shortBn: '৪. ঠিকানা' },
  { id: 'education', pageIndex: 1, titleEn: 'Previous School & Siblings', titleBn: 'পূর্ববর্তী শিক্ষা ও ভাই-বোন', shortEn: '5. Prior Study', shortBn: '৫. পূর্ববর্তী শিক্ষা' },
  { id: 'stipend', pageIndex: 1, titleEn: 'Stipend & Household Survey', titleBn: 'উপবৃত্তি ও আর্থ-সামাজিক তথ্য', shortEn: '6. Stipend', shortBn: '৬. উপবৃত্তি' },
  { id: 'fees-subjects', pageIndex: 2, titleEn: 'Fees, Subjects & Office Use', titleBn: 'ফি, বিষয়সমূহ ও দাপ্তরিক অংশ', shortEn: '7. Fees & P3', shortBn: '৭. ফি ও বিষয়' },
  { id: 'uid-slips', pageIndex: 3, titleEn: 'UID Form & Admit / Confirmation', titleBn: 'UID তথ্য ও প্রবেশপত্র (পৃষ্ঠা ৪-৫)', shortEn: '8. UID & Slips', shortBn: '৮. UID ও স্লিপ' },
];

const INPUT_CLASS =
  'w-full min-h-[44px] px-3 py-2 text-sm text-[#151B18] bg-white border border-[#CBD5D0] rounded-lg focus:outline-none focus:border-[#075F53] focus:ring-2 focus:ring-[#075F53]/20 disabled:bg-[#F5F7F6] disabled:text-[#64748B]';
const LABEL_CLASS = 'block text-xs font-semibold text-[#151B18] mb-1';

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

function toggleArrayValue(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export const AdmissionFormView: React.FC<AdmissionFormViewProps> = ({ onNavigate }) => {
  // Route starts in Bengali on first visit (!hasExplicitLocale); explicit header selection controls everything
  const { locale: siteLocale, hasExplicitLocale } = useSiteLocale();
  const effectiveLocale = resolveRouteEffectiveLocale(siteLocale, hasExplicitLocale, 'bn');
  const isBn = effectiveLocale === 'bn';

  // Freeze initial Dhaka year/date options at mount so crossing midnight NEVER resets user choices
  const dhakaNowRef = useRef<Date>(new Date());
  const currentDhakaYear = useMemo(() => getDhakaToday(dhakaNowRef.current).year, []);
  const academicYearOptions = useMemo(
    () => getDhakaAcademicYearOptions(dhakaNowRef.current),
    []
  );

  // Load saved school profile ONCE on mount (student fields always start clean with verified defaults)
  const initialProfileResult = useMemo(() => loadSavedSchoolProfile(), []);
  const [formData, setFormData] = useState<AdmissionFormData>(() =>
    createInteractiveAdmissionData(
      initialProfileResult.data ?? EMPTY_SCHOOL_PROFILE,
      dhakaNowRef.current
    )
  );
  const [hasSavedProfile, setHasSavedProfile] = useState<boolean>(
    Boolean(initialProfileResult.data && initialProfileResult.data.schoolNameBn)
  );
  const [rememberSchool, setRememberSchool] = useState<boolean>(
    Boolean(initialProfileResult.data && initialProfileResult.data.schoolNameBn)
  );
  const [storageNotice, setStorageNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    initialProfileResult.ok
      ? null
      : {
          type: 'err',
          text: isBn
            ? initialProfileResult.errorBn || ''
            : initialProfileResult.errorEn || '',
        }
  );

  // Non-destructively resolve saved legacy institution address IDs once on mount (never forces re-save)
  useEffect(() => {
    const saved = initialProfileResult.data;
    if (!saved || (!saved.district && !saved.upazilaThana)) return;
    if (saved.districtId && saved.upazilaId) return;
    let active = true;
    migrateLegacyAddress(
      {
        division: saved.division || '',
        district: saved.district || '',
        upazilaThana: saved.upazilaThana || '',
        postOfficeCode: saved.postOffice || '',
      },
      'bn'
    )
      .then((res) => {
        if (!active || res.matchedFields.length === 0) return;
        setFormData((prev) => ({
          ...prev,
          school: {
            ...prev.school,
            division: prev.school.division || res.migrated.division,
            divisionId: prev.school.divisionId || res.migrated.divisionId,
            districtId: prev.school.districtId || res.migrated.districtId,
            upazilaId: prev.school.upazilaId || res.migrated.upazilaId,
            postOfficeId: prev.school.postOfficeId || res.migrated.postOfficeId,
          },
        }));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [initialProfileResult]);

  // Navigation & Mobile Pane
  const [activeSection, setActiveSection] = useState<number>(0);
  const [previewPage, setPreviewPage] = useState<number>(0);
  const [mobilePane, setMobilePane] = useState<'form' | 'preview'>('form');
  const [confirmNextStudentOpen, setConfirmNextStudentOpen] = useState(false);

  // Atomic Form Numbering Status
  const [formNoStatus, setFormNoStatus] = useState<FormNumberResult | null>(null);
  const [manualDuplicateWarn, setManualDuplicateWarn] = useState(false);
  const [guardianNotice, setGuardianNotice] = useState<{ bn: string; en: string } | null>(null);

  // PDF Engine State (Exact same bytes rendered in preview, downloaded, and printed)
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [pdfWarnings, setPdfWarnings] = useState<PdfOverflowWarning[]>([]);
  const [pdfGenerating, setPdfGenerating] = useState<boolean>(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [pdfVersion, setPdfVersion] = useState<number>(0);
  const [exportBusy, setExportBusy] = useState<string | null>(null);

  const validationIssues = useMemo(
    () => validateAdmissionForm(formData, { now: dhakaNowRef.current }),
    [formData]
  );

  // Sync preview candidate form number automatically when in 'auto' mode (EIIN + Academic Year + Draft ID)
  useEffect(() => {
    if (formData.formNoMode !== 'auto') return;
    let active = true;
    browserFormNumberStore
      .peekNext(formData.school.eiin, formData.academicYear, formData.draftId)
      .then((res) => {
        if (!active) return;
        setFormNoStatus(res);
        setFormData((prev) => {
          if (prev.formNoMode !== 'auto') return prev;
          if (prev.formNo === res.formNo) return prev;
          return { ...prev, formNo: res.formNo };
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [formData.formNoMode, formData.school.eiin, formData.academicYear, formData.draftId]);

  // Check manual duplicate warning when user enters a manual form number
  useEffect(() => {
    if (formData.formNoMode !== 'manual' || !formData.formNo.trim()) {
      setManualDuplicateWarn(false);
      return;
    }
    let active = true;
    const timer = window.setTimeout(() => {
      browserFormNumberStore
        .checkDuplicate(
          formData.school.eiin,
          formData.academicYear,
          formData.formNo,
          formData.draftId
        )
        .then((res) => {
          if (active) setManualDuplicateWarn(res.isDuplicate);
        })
        .catch(() => {});
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [
    formData.formNoMode,
    formData.formNo,
    formData.school.eiin,
    formData.academicYear,
    formData.draftId,
  ]);

  // Debounced live PDF generation (outputs BN or EN vector template matching effectiveLocale!)
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setPdfGenerating(true);
      setPdfError(null);
      try {
        const result = await generateAdmissionPdfBytes(formData, defaultBrowserAssetLoader, {
          outputLocale: effectiveLocale,
        });
        if (!cancelled) {
          setPdfBytes(result.bytes);
          setPdfWarnings(result.warnings);
          setPdfGenerating(false);
        }
      } catch (err) {
        if (!cancelled) {
          setPdfError(err instanceof Error ? err.message : String(err));
          setPdfGenerating(false);
        }
      }
    }, 320);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [formData, effectiveLocale, pdfVersion]);

  const goToSection = useCallback((idx: number) => {
    const safe = Math.min(Math.max(0, idx), SECTIONS.length - 1);
    setActiveSection(safe);
    setPreviewPage(SECTIONS[safe].pageIndex);
  }, []);

  const jumpToField = useCallback(
    (fieldId: string, sectionOrPage?: number, isPage = false, domId?: string) => {
      const targetSection = isPage
        ? Math.max(0, SECTIONS.findIndex((s) => s.pageIndex === (sectionOrPage ?? 1) - 1))
        : sectionOrPage ?? 0;

      setMobilePane('form');
      goToSection(targetSection);
      window.setTimeout(() => {
        const el =
          (domId ? document.getElementById(domId) : null) ||
          document.querySelector<HTMLElement>(`[data-field-id="${fieldId}"]`) ||
          document.getElementById(`field-${fieldId.replace(/\./g, '-')}`);
        if (el) {
          el.focus();
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 80);
    },
    [goToSection]
  );

  // ---------- School Profile Handlers ----------
  const updateSchool = <K extends keyof SchoolProfile>(key: K, val: SchoolProfile[K]) => {
    setFormData((prev) => {
      const nextSchool = { ...prev.school, [key]: val };
      if (rememberSchool) {
        const res = saveSchoolProfile(nextSchool);
        if (!res.ok) {
          setStorageNotice({ type: 'err', text: isBn ? res.errorBn || '' : res.errorEn || '' });
        }
      }
      return { ...prev, school: nextSchool };
    });
  };

  const updateSchoolAddress = (next: StructuredAddressValue) => {
    setFormData((prev) => {
      const nextSchool: SchoolProfile = {
        ...prev.school,
        division: next.division,
        divisionId: next.divisionId,
        district: next.district,
        districtId: next.districtId,
        upazilaThana: next.upazilaThana,
        upazilaId: next.upazilaId,
        postOffice: next.postOfficeCode,
        postOfficeId: next.postOfficeId,
      };
      if (rememberSchool) {
        saveSchoolProfile(nextSchool);
      }
      return { ...prev, school: nextSchool };
    });
  };

  const handleSaveProfileClick = () => {
    const res = saveSchoolProfile(formData.school);
    if (res.ok) {
      setHasSavedProfile(true);
      setRememberSchool(true);
      setStorageNotice({
        type: 'ok',
        text: isBn
          ? 'প্রতিষ্ঠানের তথ্য ও লোগো এই ডিভাইসে সংরক্ষিত হয়েছে।'
          : 'School profile and logo saved on this device.',
      });
    } else {
      setStorageNotice({ type: 'err', text: isBn ? res.errorBn || '' : res.errorEn || '' });
    }
  };

  const handleDeleteProfileClick = () => {
    const res = deleteSavedSchoolProfile();
    if (res.ok) {
      setHasSavedProfile(false);
      setRememberSchool(false);
      setStorageNotice({
        type: 'ok',
        text: isBn
          ? 'এই ডিভাইস থেকে সংরক্ষিত প্রতিষ্ঠানের তথ্য মুছে ফেলা হয়েছে।'
          : 'Saved school profile removed from this device.',
      });
    } else {
      setStorageNotice({ type: 'err', text: isBn ? res.errorBn || '' : res.errorEn || '' });
    }
  };

  // ---------- Subject-Rule Coupled Updates (Grade / Academic Year / Religion) ----------
  const applySubjectRulesAfterContextChange = (
    prev: AdmissionFormData,
    patch: Partial<AdmissionFormData>
  ): AdmissionFormData => {
    const merged = { ...prev, ...patch };
    const ctx = {
      academicYear: merged.academicYear,
      gradeId: merged.gradeId,
      class9Group: merged.class9Group,
      religion: merged.religion,
    };
    const preset = computeSubjectPreset(ctx);
    const resolved = resolveSubjectsWithOverrides(
      preset,
      ctx,
      merged.subjectOverrides,
      merged.religionSubjectManualOverride
    );
    return {
      ...merged,
      compulsorySubjects: resolved.compulsorySubjects,
      religionSubject: resolved.religionSubject,
      groupElectiveSubjects: resolved.groupElectiveSubjects,
      continuousSubjects: resolved.continuousSubjects,
      optionalFourthSubjects: resolved.optionalFourthSubjects,
    };
  };

  const handleGradeChange = (nextGrade: GradeId) => {
    setFormData((prev) =>
      applySubjectRulesAfterContextChange(prev, {
        gradeId: nextGrade,
        requestedClass: getGradeLabel(nextGrade, 'bn'),
      })
    );
  };

  const handleAcademicYearChange = (nextYear: string) => {
    setFormData((prev) =>
      applySubjectRulesAfterContextChange(prev, {
        academicYear: nextYear,
      })
    );
  };

  const handleReligionChange = (nextRel: AdmissionFormData['religion']) => {
    setFormData((prev) =>
      applySubjectRulesAfterContextChange(prev, {
        religion: nextRel,
      })
    );
  };

  // ---------- Gender -> Female Stipend Editable Default ----------
  const handleGenderChange = (nextGender: AdmissionFormData['gender']) => {
    setFormData((prev) => ({
      ...prev,
      gender: nextGender,
      specialAssistance: applyGenderStipendDefault(
        prev.specialAssistance,
        prev.stipendTouched,
        nextGender
      ),
    }));
  };

  // ---------- Parental Vital Status -> Guardian Recomputation ----------
  const handleVitalStatusChange = (nextStatus: ParentsVitalStatus) => {
    setFormData((prev) => {
      const result = recomputeGuardianOnVitalStatusChange(
        prev.guardianSelection,
        prev.guardianManuallySelected,
        nextStatus
      );
      if (result.clearedIneligible && result.noticeBn && result.noticeEn) {
        setGuardianNotice({ bn: result.noticeBn, en: result.noticeEn });
      } else {
        setGuardianNotice(null);
      }
      return {
        ...prev,
        parentsVitalStatus: nextStatus,
        guardianSelection: result.guardianSelection,
        guardianManuallySelected: result.guardianManuallySelected,
      };
    });
  };

  const handleManualGuardianSelect = (choice: GuardianSelection) => {
    setGuardianNotice(null);
    setFormData((prev) => ({
      ...prev,
      guardianSelection: choice,
      guardianManuallySelected: true,
    }));
  };

  // ---------- Linked English Name Sync (Student / Father / Mother -> Account Holder) ----------
  const updateStudentNameEn = (val: string) => {
    setFormData((prev) => {
      const next = { ...prev, studentNameEn: val };
      if (prev.accountOwner === 'student' && !prev.accountHolderManuallyEdited) {
        next.accountHolderName = resolveAccountOwnerEnglishName(next, 'student');
      }
      return next;
    });
  };

  const updateFatherField = <K extends keyof AdmissionFormData['father']>(
    key: K,
    val: AdmissionFormData['father'][K]
  ) => {
    setFormData((prev) => {
      const nextFather = { ...prev.father, [key]: val };
      const next = { ...prev, father: nextFather };
      if (key === 'nameEn' && prev.accountOwner === 'father' && !prev.accountHolderManuallyEdited) {
        next.accountHolderName = resolveAccountOwnerEnglishName(next, 'father');
      }
      return next;
    });
  };

  const updateMotherField = <K extends keyof AdmissionFormData['mother']>(
    key: K,
    val: AdmissionFormData['mother'][K]
  ) => {
    setFormData((prev) => {
      const nextMother = { ...prev.mother, [key]: val };
      if (key === 'workplaceMode' && val === 'homemaker') {
        // Switching back to Homemaker clears stale employment details from active payload/print!
        nextMother.occupation = '';
        nextMother.monthlyIncome = '';
      }
      const next = { ...prev, mother: nextMother };
      if (key === 'nameEn' && prev.accountOwner === 'mother' && !prev.accountHolderManuallyEdited) {
        next.accountHolderName = resolveAccountOwnerEnglishName(next, 'mother');
      }
      return next;
    });
  };

  // ---------- Address Handlers (Shared BangladeshAddressControl) ----------
  const handlePermanentAddressChange = (next: StructuredAddressValue) => {
    setFormData((prev) => ({
      ...prev,
      permanentAddress: next,
      presentAddress: prev.presentSameAsPermanent ? { ...next } : prev.presentAddress,
    }));
  };

  const handlePresentAddressChange = (next: StructuredAddressValue) => {
    setFormData((prev) => ({
      ...prev,
      presentAddress: next,
    }));
  };

  const handleTogglePresentSame = (checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      presentSameAsPermanent: checked,
      presentAddress: { ...prev.permanentAddress },
    }));
  };

  // ---------- Next Student Reset (Preserves School Profile, Fresh Draft ID -> Next Seq Number) ----------
  const executeNextStudentReset = () => {
    setGuardianNotice(null);
    setManualDuplicateWarn(false);
    setFormData((prev) => createNextStudentForm(prev.school, new Date()));
    setConfirmNextStudentOpen(false);
    goToSection(0);
  };

  const handleNextStudentClick = () => {
    if (hasUnsavedStudentWork(formData)) {
      setConfirmNextStudentOpen(true);
    } else {
      executeNextStudentReset();
    }
  };

  // ---------- Commit Atomic Form Number & Validate Before Final Output ----------
  const prepareFinalOutputData = async (): Promise<AdmissionFormData | null> => {
    const blockingErrors = validationIssues.filter((i) => i.severity === 'error');
    if (blockingErrors.length > 0) {
      const first = blockingErrors[0];
      jumpToField(first.fieldId, first.sectionIndex, false, first.domId);
      return null;
    }

    let finalData = formData;
    if (formData.formNoMode === 'auto' && formData.school.eiin.trim()) {
      const committed = await browserFormNumberStore.commitAuto(
        formData.school.eiin,
        formData.academicYear,
        formData.draftId,
        formData.formNo
      );
      setFormNoStatus(committed);
      if (committed.formNo && committed.formNo !== formData.formNo) {
        finalData = { ...formData, formNo: committed.formNo };
        setFormData(finalData);
      }
    } else if (formData.formNoMode === 'manual' && formData.formNo.trim()) {
      const committed = await browserFormNumberStore.commitManual(
        formData.school.eiin,
        formData.academicYear,
        formData.draftId,
        formData.formNo
      );
      setFormNoStatus(committed);
      if (committed.duplicateWarning) {
        setManualDuplicateWarn(true);
      }
    }
    return finalData;
  };

  // ---------- 4 Unified Document Actions (Print / PDF / Blank / Next) ----------
  const handlePrintPdf = async () => {
    setExportBusy('print');
    try {
      const ready = await prepareFinalOutputData();
      if (!ready) return;
      const result = await generateAdmissionPdfBytes(ready, defaultBrowserAssetLoader, {
        outputLocale: effectiveLocale,
      });
      setPdfBytes(result.bytes);
      setPdfWarnings(result.warnings);
      printPdfBytes(result.bytes);
    } finally {
      setExportBusy(null);
    }
  };

  const handleDownloadFilled = async () => {
    setExportBusy('filled');
    try {
      const ready = await prepareFinalOutputData();
      if (!ready) return;
      const result = await generateAdmissionPdfBytes(ready, defaultBrowserAssetLoader, {
        outputLocale: effectiveLocale,
      });
      setPdfBytes(result.bytes);
      setPdfWarnings(result.warnings);
      const safeName = (ready.studentNameEn || ready.formNo || 'student-admission-form')
        .trim()
        .replace(/[^a-zA-Z0-9_-]+/g, '_')
        .slice(0, 48);
      downloadPdfBytes(
        result.bytes,
        `${safeName || 'student-admission-form'}-${effectiveLocale}.pdf`
      );
    } finally {
      setExportBusy(null);
    }
  };

  const handleDownloadBlank = async () => {
    setExportBusy('blank');
    try {
      const blankData = createEmptyAdmissionData(formData.school);
      const { bytes } = await generateAdmissionPdfBytes(blankData, defaultBrowserAssetLoader, {
        outputLocale: effectiveLocale,
      });
      downloadPdfBytes(bytes, `student-admission-form-blank-5-pages-${effectiveLocale}.pdf`);
    } finally {
      setExportBusy(null);
    }
  };

  const totalErrorCount = validationIssues.length + pdfWarnings.length;
  const academicYearValid =
    !formData.academicYear.trim() || validateAcademicYearInput(formData.academicYear);

  const introParagraph = isBn
    ? 'বাংলাদেশের মাধ্যমিক বিদ্যালয়ের ৫ পৃষ্ঠার স্কুল ভর্তি ফরম, বোর্ড রেজিস্ট্রেশন (eSIF), উপবৃত্তি তথ্য, UID সম্পূরক তথ্য ফরম এবং ভর্তি পরীক্ষার প্রবেশপত্র ও নিশ্চায়নপত্র অনলাইনে পূরণ করে আসল A4 PDF আকারে প্রিন্ট বা ডাউনলোড করুন। এটি কেবল ফরম প্রস্তুতি ও প্রিন্টের টুল — ভর্তি বা বোর্ডে সরাসরি অনলাইন আবেদন দাখিল করে না।'
    : 'Fill and print the 5-page Bangladesh secondary school admission form PDF (admission, eSIF registration, HSP-MIS stipend, BANBEIS UID supplementary form, admit card, and confirmation slip) directly in your browser. This tool prepares printable A4 paperwork locally and does not submit applications to any school or education board.';

  return (
    <div className="min-h-screen bg-[#F5F7F6] text-[#151B18]">
      {/* Breadcrumb, Title & 4-Action Responsive Toolbar (No local language button — site header controls language) */}
      <div className="bg-white border-b border-[#D9E2DE]">
        <div className="max-w-[1400px] mx-auto px-3 sm:px-6 py-3 sm:py-4">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-[#4E5B55] mb-1.5"
          >
            <button
              type="button"
              onClick={() => onNavigate?.('/')}
              className="hover:text-[#075F53] underline-offset-2 hover:underline"
            >
              {isBn ? 'হোম' : 'Home'}
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => onNavigate?.('/forms/')}
              className="hidden sm:inline hover:text-[#075F53] underline-offset-2 hover:underline"
            >
              {isBn ? 'সরকারি ও প্রাতিষ্ঠানিক ফরম' : 'Bangladesh Forms'}
            </button>
            <span aria-hidden="true" className="hidden sm:inline">
              /
            </span>
            <span className="text-[#151B18] font-medium sm:hidden" data-testid="mobile-breadcrumb">
              {isBn ? 'ভর্তি ফরম' : 'Admission'}
            </span>
            <span className="text-[#151B18] font-medium hidden sm:inline">
              {isBn ? 'শিক্ষার্থী ভর্তি ও নিবন্ধন ফরম' : 'Student Admission & Registration Form'}
            </span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
            <div className="max-w-3xl min-w-0">
              <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-[#151B18] leading-snug">
                {isBn
                  ? 'শিক্ষার্থী ভর্তি ও নিবন্ধন ফরম'
                  : 'Student Admission & Registration Form'}
              </h1>
              {/* Desktop intro above workspace; on mobile moved below workspace */}
              <p className="hidden lg:block mt-1.5 text-sm text-[#4E5B55] leading-relaxed">
                {introParagraph}
              </p>
            </div>

            {/* 4-Action Accessible Toolbar (Icon-only >=44px on mobile; concise single-word labels on sm+) */}
            <div
              role="toolbar"
              aria-label={isBn ? 'ফরম কার্যক্রম' : 'Document actions'}
              data-testid="admission-action-toolbar"
              className="flex items-center gap-2 shrink-0"
            >
              <button
                type="button"
                onClick={handlePrintPdf}
                disabled={exportBusy !== null}
                aria-label={isBn ? 'প্রিন্ট' : 'Print'}
                title={isBn ? '৫ পৃষ্ঠা প্রিন্ট (A4)' : 'Print 5-page A4 PDF'}
                data-testid="btn-print-pdf"
                className="inline-flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] px-3 sm:px-4 py-2 text-sm font-semibold bg-[#075F53] text-white rounded-lg hover:bg-[#064E44] active:scale-[0.98] disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12649A]"
              >
                {exportBusy === 'print' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Printer className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">{isBn ? 'প্রিন্ট' : 'Print'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadFilled}
                disabled={exportBusy !== null}
                aria-label={isBn ? 'পিডিএফ' : 'PDF'}
                title={isBn ? 'পূরণকৃত পিডিএফ ডাউনলোড' : 'Download filled PDF'}
                data-testid="btn-download-filled"
                className="inline-flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] px-3 sm:px-3.5 py-2 text-sm font-semibold bg-white text-[#151B18] border border-[#CBD5D0] rounded-lg hover:bg-[#F5F7F6] active:scale-[0.98] disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12649A]"
              >
                {exportBusy === 'filled' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4 text-[#075F53]" />
                )}
                <span className="hidden sm:inline">{isBn ? 'পিডিএফ' : 'PDF'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadBlank}
                disabled={exportBusy !== null}
                aria-label={isBn ? 'ফাঁকা' : 'Blank'}
                title={isBn ? 'ফাঁকা ৫ পৃষ্ঠার পিডিএফ' : 'Download blank 5-page PDF'}
                data-testid="btn-download-blank"
                className="inline-flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] px-3 sm:px-3.5 py-2 text-sm font-medium bg-white text-[#151B18] border border-[#CBD5D0] rounded-lg hover:bg-[#F5F7F6] active:scale-[0.98] disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12649A]"
              >
                {exportBusy === 'blank' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <FileDown className="w-4 h-4 text-[#4E5B55]" />
                )}
                <span className="hidden sm:inline">{isBn ? 'ফাঁকা' : 'Blank'}</span>
              </button>

              <button
                type="button"
                onClick={handleNextStudentClick}
                aria-label={isBn ? 'পরবর্তী' : 'Next'}
                title={isBn ? 'পরবর্তী নতুন শিক্ষার্থী শুরু করুন' : 'Start next student'}
                data-testid="btn-next-student"
                className="inline-flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] px-3 sm:px-3.5 py-2 text-sm font-semibold bg-[#F5F7F6] text-[#151B18] border border-[#CBD5D0] rounded-lg hover:bg-[#E8EFEC] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12649A]"
              >
                <UserPlus className="w-4 h-4 text-[#075F53]" />
                <span className="hidden sm:inline">{isBn ? 'পরবর্তী' : 'Next'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Bar for "পরবর্তী / Next" Student Reset */}
      {confirmNextStudentOpen && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={isBn ? 'নতুন শিক্ষার্থী নিশ্চিতকরণ' : 'Confirm Next Student Reset'}
          className="bg-[#FFFBEB] border-b border-[#F59E0B]/50"
        >
          <div className="max-w-[1400px] mx-auto px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2 text-sm text-[#78350F]">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <p>
                {isBn
                  ? 'বর্তমান শিক্ষার্থীর সকল তথ্য মুছে পরবর্তী নতুন শিক্ষার্থী শুরু করবেন? শুধুমাত্র প্রতিষ্ঠানের তথ্য ও লোগো অক্ষুণ্ণ থাকবে এবং পরবর্তী ফরম নম্বর প্রস্তুত হবে।'
                  : 'Clear all current student fields and start the next student? Only the school profile and logo will be kept, and the next sequential form number will be prepared.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={executeNextStudentReset}
                data-testid="btn-confirm-next-student"
                className="min-h-[40px] px-3.5 py-1.5 text-xs font-semibold bg-[#B45309] text-white rounded-lg hover:bg-[#92400E]"
              >
                {isBn ? 'হ্যাঁ, পরবর্তী শিক্ষার্থী' : 'Yes, Next Student'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmNextStudentOpen(false)}
                className="min-h-[40px] px-3.5 py-1.5 text-xs font-semibold bg-white text-[#151B18] border border-[#CBD5D0] rounded-lg"
              >
                {isBn ? 'বাতিল' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Form / Preview Toggle (Non-overlapping top bar — never covers virtual keyboard) */}
      <div className="lg:hidden bg-white border-b border-[#D9E2DE] px-3 py-2">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMobilePane('form')}
            data-testid="mobile-tab-form"
            aria-pressed={mobilePane === 'form'}
            className={`min-h-[44px] px-3 py-2 text-sm font-semibold rounded-lg transition-colors ${
              mobilePane === 'form'
                ? 'bg-[#075F53] text-white'
                : 'bg-[#F5F7F6] text-[#151B18] border border-[#D9E2DE]'
            }`}
          >
            {isBn ? 'তথ্য পূরণ' : 'Form'}
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('preview')}
            data-testid="mobile-tab-preview"
            aria-pressed={mobilePane === 'preview'}
            className={`min-h-[44px] px-3 py-2 text-sm font-semibold rounded-lg transition-colors ${
              mobilePane === 'preview'
                ? 'bg-[#075F53] text-white'
                : 'bg-[#F5F7F6] text-[#151B18] border border-[#D9E2DE]'
            }`}
          >
            {isBn ? 'প্রিভিউ' : 'Preview'}
          </button>
        </div>
      </div>

      {/* Main Two-Column Workspace */}
      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 py-4 sm:py-5">
        {/* Clickable Validation & Overflow Summary */}
        {totalErrorCount > 0 && (
          <div
            role="alert"
            data-testid="validation-summary"
            className="mb-4 p-3.5 bg-[#FEF2F2] border border-[#DC2626]/30 rounded-xl text-sm text-[#991B1B]"
          >
            <div className="font-semibold flex items-center gap-1.5 mb-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                {isBn
                  ? `সংশোধনযোগ্য তথ্য (${toBengaliDigits(totalErrorCount)}টি) — সরাসরি যেতে ক্লিক করুন:`
                  : `Check ${totalErrorCount} issue(s) — click an item to focus the field:`}
              </span>
            </div>
            <ul className="space-y-1 text-xs">
              {validationIssues.map((issue) => (
                <li key={issue.fieldId}>
                  <button
                    type="button"
                    onClick={() =>
                      jumpToField(issue.fieldId, issue.sectionIndex, false, issue.domId)
                    }
                    className="underline text-left hover:text-[#7F1D1D]"
                  >
                    {isBn ? issue.messageBn : issue.messageEn}
                  </button>
                </li>
              ))}
              {pdfWarnings.map((w) => (
                <li key={w.manifestId}>
                  <button
                    type="button"
                    onClick={() => jumpToField(w.fieldId, w.page, true)}
                    className="underline text-left hover:text-[#7F1D1D]"
                  >
                    {isBn ? w.messageBn : w.messageEn}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: Multi-Section Data-Entry Editor */}
          <div
            className={`lg:col-span-7 space-y-4 min-w-0 ${
              mobilePane === 'preview' ? 'hidden lg:block' : 'block'
            }`}
          >
            {/* Section Navigation Strip */}
            <div
              role="navigation"
              aria-label={isBn ? 'ফরম ধাপসমূহ' : 'Form sections'}
              className="bg-white border border-[#D9E2DE] rounded-xl p-2"
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {SECTIONS.map((sec, idx) => {
                  const active = activeSection === idx;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => goToSection(idx)}
                      data-testid={`section-tab-${idx}`}
                      aria-current={active ? 'step' : undefined}
                      className={`min-h-[42px] px-2.5 py-1.5 text-xs font-semibold rounded-lg text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12649A] ${
                        active
                          ? 'bg-[#075F53] text-white'
                          : 'bg-[#F5F7F6] text-[#151B18] hover:bg-[#E8EFEC]'
                      }`}
                    >
                      {isBn ? sec.shortBn : sec.shortEn}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Section Card */}
            <div className="bg-white border border-[#D9E2DE] rounded-xl p-3.5 sm:p-5 space-y-5">
              <div className="flex items-center justify-between gap-2 border-b border-[#D9E2DE] pb-3">
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-bold text-[#151B18]">
                    {isBn ? SECTIONS[activeSection].titleBn : SECTIONS[activeSection].titleEn}
                  </h2>
                  <p className="text-xs text-[#4E5B55]">
                    {isBn
                      ? `মূল পিডিএফ পৃষ্ঠা ${toBengaliDigits(SECTIONS[activeSection].pageIndex + 1)} / ৫`
                      : `Maps to PDF Page ${SECTIONS[activeSection].pageIndex + 1} of 5`}
                  </p>
                </div>
                <span className="text-xs font-medium text-[#4E5B55] shrink-0">
                  {isBn
                    ? `ধাপ ${toBengaliDigits(activeSection + 1)} / ${toBengaliDigits(SECTIONS.length)}`
                    : `Step ${activeSection + 1} / ${SECTIONS.length}`}
                </span>
              </div>

              {/* ================= SECTION 0: SCHOOL PROFILE, APPLICATION HEADER & 35:45 PHOTO ================= */}
              {activeSection === 0 && (
                <div className="space-y-6">
                  {/* School Profile Card */}
                  <div className="p-3.5 sm:p-4 bg-[#F5F7F6] border border-[#D9E2DE] rounded-xl space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-[#075F53]" />
                        <h3 className="text-sm font-bold text-[#151B18]">
                          {isBn
                            ? 'প্রতিষ্ঠানের তথ্য (সকল পৃষ্ঠায় যুক্ত হবে)'
                            : 'School Profile (Synced across Pages 1, 4 & 5)'}
                        </h3>
                      </div>

                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#151B18] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rememberSchool}
                          onChange={(e) => {
                            setRememberSchool(e.target.checked);
                            if (e.target.checked) handleSaveProfileClick();
                            else handleDeleteProfileClick();
                          }}
                          data-testid="checkbox-remember-school"
                          className="w-4 h-4 accent-[#075F53] rounded"
                        />
                        <span>
                          {isBn
                            ? 'এই ডিভাইসে প্রতিষ্ঠানের তথ্য মনে রাখুন'
                            : 'Remember school profile on this device'}
                        </span>
                      </label>
                    </div>

                    {storageNotice && (
                      <div
                        role="status"
                        className={`px-3 py-2 rounded-lg text-xs flex items-center justify-between gap-2 ${
                          storageNotice.type === 'ok'
                            ? 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]'
                            : 'bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]'
                        }`}
                      >
                        <span>{storageNotice.text}</span>
                        <button
                          type="button"
                          onClick={() => setStorageNotice(null)}
                          aria-label={isBn ? 'বার্তা বন্ধ করুন' : 'Dismiss notice'}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2">
                        <label htmlFor="schoolNameBn" className={LABEL_CLASS}>
                          {isBn ? 'বিদ্যালয় / প্রতিষ্ঠানের নাম (বাংলায়)' : 'School Name (Bengali)'}
                        </label>
                        <input
                          id="schoolNameBn"
                          data-field-id="school.schoolNameBn"
                          type="text"
                          value={formData.school.schoolNameBn}
                          onChange={(e) => updateSchool('schoolNameBn', e.target.value)}
                          placeholder={
                            isBn ? 'যেমন: উদাহরণ সরকারি উচ্চ বিদ্যালয়' : 'e.g. উদাহরণ সরকারি উচ্চ বিদ্যালয়'
                          }
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="schoolNameEn" className={LABEL_CLASS}>
                          {isBn
                            ? 'প্রতিষ্ঠানের নাম (ইংরেজিতে — ইংরেজি প্রিন্টের জন্য)'
                            : 'School Name (English — used on English PDF)'}
                        </label>
                        <input
                          id="schoolNameEn"
                          type="text"
                          value={formData.school.schoolNameEn || ''}
                          onChange={(e) => updateSchool('schoolNameEn', e.target.value)}
                          placeholder="e.g. Example Government High School"
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="schoolEiin" className={LABEL_CLASS}>
                          EIIN
                        </label>
                        <input
                          id="schoolEiin"
                          data-testid="input-school-eiin"
                          type="text"
                          inputMode="numeric"
                          value={formData.school.eiin}
                          onChange={(e) => updateSchool('eiin', e.target.value)}
                          placeholder="e.g. 106103"
                          className={`${INPUT_CLASS} font-mono tabular-nums`}
                        />
                      </div>

                      <div>
                        <label htmlFor="schoolCode" className={LABEL_CLASS}>
                          {isBn ? 'বিদ্যালয় / প্রতিষ্ঠান কোড' : 'Institute Code'}
                        </label>
                        <input
                          id="schoolCode"
                          type="text"
                          value={formData.school.instituteCode}
                          onChange={(e) => updateSchool('instituteCode', e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="schoolMobile" className={LABEL_CLASS}>
                          {isBn ? 'প্রতিষ্ঠানের মোবাইল' : 'School Mobile'}
                        </label>
                        <input
                          id="schoolMobile"
                          type="text"
                          inputMode="tel"
                          value={formData.school.mobile}
                          onChange={(e) => updateSchool('mobile', e.target.value)}
                          placeholder="01XXXXXXXXX"
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="schoolEmail" className={LABEL_CLASS}>
                          {isBn ? 'ইমেইল' : 'Email'}
                        </label>
                        <input
                          id="schoolEmail"
                          type="email"
                          value={formData.school.email}
                          onChange={(e) => updateSchool('email', e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="schoolWebsite" className={LABEL_CLASS}>
                          {isBn ? 'ওয়েবসাইট' : 'Website'}
                        </label>
                        <input
                          id="schoolWebsite"
                          type="text"
                          value={formData.school.website}
                          onChange={(e) => updateSchool('website', e.target.value)}
                          placeholder="example.edu.bd"
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    {/* Shared Nationwide Bangladesh Address Control for Institution Address */}
                    <div className="pt-3 border-t border-[#D9E2DE] space-y-2">
                      <div className="text-xs font-bold text-[#151B18]">
                        {isBn ? 'প্রতিষ্ঠানের ঠিকানা (বিভাগ, জেলা, উপজেলা ও ডাকঘর)' : 'Institution Address'}
                      </div>
                      <BangladeshAddressControl
                        idPrefix="school-addr"
                        locale={effectiveLocale}
                        fields={['division', 'district', 'upazilaThana', 'postOfficeCode']}
                        enableGps
                        gpsPurposeLabel={isBn ? 'প্রতিষ্ঠানের ঠিকানা' : 'Institution Address'}
                        value={{
                          division: formData.school.division || '',
                          divisionId: formData.school.divisionId,
                          district: formData.school.district,
                          districtId: formData.school.districtId,
                          upazilaThana: formData.school.upazilaThana,
                          upazilaId: formData.school.upazilaId,
                          unionMunicipality: '',
                          postOfficeCode: formData.school.postOffice,
                          postOfficeId: formData.school.postOfficeId,
                          ward: '',
                          villageRoad: '',
                          houseHolding: '',
                        }}
                        onChange={updateSchoolAddress}
                      />
                    </div>

                    {/* School Logo Upload + Local Profile Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#D9E2DE]">
                      <div className="flex items-center gap-3">
                        {formData.school.logoDataUrl ? (
                          <img
                            src={formData.school.logoDataUrl}
                            alt={isBn ? 'প্রতিষ্ঠানের লোগো' : 'School logo preview'}
                            className="w-11 h-11 object-contain bg-white border border-[#CBD5D0] rounded-lg p-0.5"
                          />
                        ) : (
                          <div className="w-11 h-11 bg-white border border-dashed border-[#CBD5D0] rounded-lg flex items-center justify-center text-[10px] text-[#64748B]">
                            {isBn ? 'লোগো' : 'Logo'}
                          </div>
                        )}
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-semibold bg-white text-[#151B18] border border-[#CBD5D0] rounded-lg cursor-pointer hover:bg-[#EEF2F0]">
                            <Upload className="w-3.5 h-3.5 text-[#075F53]" />
                            <span>{isBn ? 'লোগো যুক্ত করুন' : 'Upload Logo'}</span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg"
                              className="sr-only"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const dataUrl = await readFileAsDataUrl(file);
                                updateSchool('logoDataUrl', dataUrl);
                                e.target.value = '';
                              }}
                            />
                          </label>
                          {formData.school.logoDataUrl && (
                            <button
                              type="button"
                              onClick={() => updateSchool('logoDataUrl', '')}
                              className="inline-flex items-center gap-1 min-h-[40px] px-2.5 py-1.5 text-xs text-[#991B1B] bg-white border border-[#FECACA] rounded-lg"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{isBn ? 'মুছুন' : 'Remove'}</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleSaveProfileClick}
                          data-testid="btn-save-school-profile"
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-semibold bg-[#075F53] text-white rounded-lg hover:bg-[#064E44]"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>
                            {hasSavedProfile
                              ? isBn
                                ? 'তথ্য হালনাগাদ'
                                : 'Update Profile'
                              : isBn
                                ? 'তথ্য সংরক্ষণ'
                                : 'Save Profile'}
                          </span>
                        </button>
                        {hasSavedProfile && (
                          <button
                            type="button"
                            onClick={handleDeleteProfileClick}
                            className="inline-flex items-center gap-1 min-h-[40px] px-2.5 py-1.5 text-xs text-[#991B1B] bg-white border border-[#FECACA] rounded-lg"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{isBn ? 'ভুলে যান' : 'Forget'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Application Header Metadata */}
                  <div className="p-3.5 sm:p-4 bg-[#F5F7F6] border border-[#D9E2DE] rounded-xl space-y-4">
                    <h3 className="text-sm font-bold text-[#151B18]">
                      {isBn ? 'আবেদনপত্রের তথ্য ও ফরম নম্বর' : 'Application Header & Form Number'}
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {/* Form No: Single field with Auto / Manual mode toggle */}
                      <div className="sm:col-span-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <label htmlFor="field-formNo" className="text-xs font-semibold text-[#151B18]">
                            {isBn ? 'ফরম নং (EIIN-সাল-০০১)' : 'Form No. (EIIN-Year-001)'}
                          </label>
                          <div className="inline-flex rounded-lg border border-[#CBD5D0] bg-white p-0.5 text-[11px]">
                            <button
                              type="button"
                              data-testid="formno-mode-auto"
                              onClick={() =>
                                setFormData((p) => ({ ...p, formNoMode: 'auto' }))
                              }
                              aria-pressed={formData.formNoMode === 'auto'}
                              className={`px-2 py-1 rounded-md font-semibold ${
                                formData.formNoMode === 'auto'
                                  ? 'bg-[#075F53] text-white'
                                  : 'text-[#4E5B55]'
                              }`}
                            >
                              {isBn ? 'স্বয়ংক্রিয়' : 'Auto'}
                            </button>
                            <button
                              type="button"
                              data-testid="formno-mode-manual"
                              onClick={() =>
                                setFormData((p) => ({ ...p, formNoMode: 'manual' }))
                              }
                              aria-pressed={formData.formNoMode === 'manual'}
                              className={`px-2 py-1 rounded-md font-semibold ${
                                formData.formNoMode === 'manual'
                                  ? 'bg-[#075F53] text-white'
                                  : 'text-[#4E5B55]'
                              }`}
                            >
                              {isBn ? 'ম্যানুয়াল' : 'Manual'}
                            </button>
                          </div>
                        </div>

                        <input
                          id="field-formNo"
                          data-testid="input-form-no"
                          type="text"
                          value={formData.formNo}
                          readOnly={formData.formNoMode === 'auto'}
                          onChange={(e) =>
                            setFormData((p) => ({
                              ...p,
                              formNoMode: 'manual',
                              formNo: e.target.value,
                            }))
                          }
                          placeholder={
                            formData.formNoMode === 'auto'
                              ? isBn
                                ? 'স্বয়ংক্রিয় নম্বরের জন্য প্রতিষ্ঠানের EIIN লিখুন'
                                : 'Enter institution EIIN above for auto numbering'
                              : '106103-2026-001'
                          }
                          className={`${INPUT_CLASS} font-mono tabular-nums ${
                            formData.formNoMode === 'auto' ? 'bg-[#EEF2F0]' : ''
                          }`}
                        />

                        {formNoStatus?.pendingEiin && formData.formNoMode === 'auto' && (
                          <p className="mt-1 text-[11px] text-amber-800 flex items-center gap-1">
                            <Info className="w-3.5 h-3.5 shrink-0" />
                            <span>{isBn ? formNoStatus.messageBn : formNoStatus.messageEn}</span>
                          </p>
                        )}
                        {formNoStatus?.reassignedFromCandidate && (
                          <p role="status" className="mt-1 text-[11px] text-[#075F53] font-medium">
                            {isBn ? formNoStatus.messageBn : formNoStatus.messageEn}
                          </p>
                        )}
                        {formNoStatus?.storageUnavailable && (
                          <p role="alert" className="mt-1 text-[11px] text-amber-800">
                            {isBn ? formNoStatus.messageBn : formNoStatus.messageEn}
                          </p>
                        )}
                        {manualDuplicateWarn && formData.formNoMode === 'manual' && (
                          <p role="alert" className="mt-1 text-[11px] text-amber-800 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {isBn
                                ? `সতর্কতা: "${formData.formNo}" নম্বরটি এই ডিভাইসে আগেই ব্যবহৃত হয়েছে।`
                                : `Warning: Form number "${formData.formNo}" was already used locally on this device.`}
                            </span>
                          </p>
                        )}
                        <p className="mt-1 text-[11px] text-[#4E5B55]">
                          {isBn
                            ? 'স্বয়ংক্রিয় নম্বর কেবল এই ডিভাইস/ব্রাউজারে ক্রমানুসারে বরাদ্দ হয় (অন্য ডিভাইসে সিঙ্ক হয় না); প্রিন্ট বা পিডিএফ ডাউনলোডের সময় নম্বরটি চূড়ান্ত হয়।'
                            : 'Local device sequence only (not synced across other devices); candidate number commits atomically on Print or PDF export.'}
                        </p>
                      </div>

                      {/* Academic Year: Editable combobox with dynamic 11 options (current + 10 previous) */}
                      <div>
                        <label htmlFor="field-academicYear" className={LABEL_CLASS}>
                          {isBn ? 'শিক্ষাবর্ষ (১১ বছর + ম্যানুয়াল)' : 'Academic Year (11 options + custom)'}
                        </label>
                        <input
                          id="field-academicYear"
                          data-testid="input-academic-year"
                          list="dhaka-academic-years"
                          type="text"
                          inputMode="numeric"
                          value={formData.academicYear}
                          onChange={(e) => handleAcademicYearChange(e.target.value)}
                          placeholder={String(currentDhakaYear)}
                          className={`${INPUT_CLASS} font-mono tabular-nums ${
                            !academicYearValid ? 'border-red-400' : ''
                          }`}
                        />
                        <datalist id="dhaka-academic-years">
                          {academicYearOptions.map((y) => (
                            <option key={y} value={y} />
                          ))}
                        </datalist>
                        {!academicYearValid && (
                          <p role="alert" className="mt-1 text-xs text-red-700">
                            {isBn ? '৪ ডিজিটের বৈধ শিক্ষাবর্ষ লিখুন (যেমন: 2026)।' : 'Enter a valid 4-digit academic year (e.g. 2026).'}
                          </p>
                        )}
                      </div>

                      {/* Target Class Dropdown (stable grade IDs 6..9) */}
                      <div>
                        <label htmlFor="field-gradeId" className={LABEL_CLASS}>
                          {isBn ? 'ভর্তিচ্ছু শ্রেণি' : 'Target Class'}
                        </label>
                        <select
                          id="field-gradeId"
                          data-testid="select-grade-id"
                          value={formData.gradeId}
                          onChange={(e) => handleGradeChange(e.target.value as GradeId)}
                          className={INPUT_CLASS}
                        >
                          <option value="">
                            {isBn ? 'শ্রেণি নির্বাচন করুন' : 'Select class'}
                          </option>
                          {GRADE_OPTIONS.map((g) => (
                            <option key={g.id} value={g.id}>
                              {isBn ? g.labelBn : g.labelEn}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Application Date: 3-part Dhaka default today */}
                      <div className="sm:col-span-2">
                        <ThreePartDateSelect
                          idPrefix="field-applicationDate"
                          label={isBn ? 'আবেদনের তারিখ (ঢাকা সময় অনুযায়ী আজকের তারিখ)' : 'Application Date (Asia/Dhaka default today)'}
                          locale={effectiveLocale}
                          value={formData.applicationDate}
                          minYear={currentDhakaYear - 10}
                          maxYear={currentDhakaYear + 1}
                          onChange={(next) =>
                            setFormData((p) => ({ ...p, applicationDate: next }))
                          }
                        />
                      </div>

                      {/* Shift: একক default (replaces প্রযোজ্য নয়) */}
                      <div>
                        <span className={LABEL_CLASS}>{isBn ? 'শিফট' : 'Shift'}</span>
                        <div className="flex flex-wrap gap-2 pt-1 text-xs">
                          {(
                            [
                              ['single', 'একক', 'Single'],
                              ['morning', 'প্রভাতি', 'Morning'],
                              ['day', 'দিবা', 'Day'],
                            ] as const
                          ).map(([val, bn, en]) => (
                            <label
                              key={val}
                              className="inline-flex items-center gap-1.5 min-h-[38px] px-2.5 bg-white border border-[#CBD5D0] rounded-lg cursor-pointer"
                            >
                              <input
                                type="radio"
                                name="shift"
                                data-testid={`shift-${val}`}
                                checked={formData.shift === val}
                                onChange={() =>
                                  setFormData((p) => ({ ...p, shift: val as ShiftOption }))
                                }
                                className="accent-[#075F53]"
                              />
                              <span>{isBn ? bn : en}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Academic Version: বাংলা default (independent of UI locale) */}
                      <div>
                        <span className={LABEL_CLASS}>
                          {isBn ? 'শিক্ষার ভার্সন (পড়াশোনার মাধ্যম)' : 'Academic Version (Medium of Study)'}
                        </span>
                        <div className="flex flex-wrap gap-2 pt-1 text-xs">
                          {(
                            [
                              ['bangla', 'বাংলা', 'Bangla'],
                              ['english', 'ইংরেজি', 'English'],
                            ] as const
                          ).map(([val, bn, en]) => (
                            <label
                              key={val}
                              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 bg-white border border-[#CBD5D0] rounded-lg cursor-pointer"
                            >
                              <input
                                type="radio"
                                name="version"
                                data-testid={`version-${val}`}
                                checked={formData.version === val}
                                onChange={() => setFormData((p) => ({ ...p, version: val }))}
                                className="accent-[#075F53]"
                              />
                              <span>{isBn ? bn : en}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Editable Section Combobox */}
                      <div>
                        <label htmlFor="field-applicationSection" className={LABEL_CLASS}>
                          {isBn ? 'সেকশন / শাখা (সম্পাদনাযোগ্য)' : 'Section (Editable)'}
                        </label>
                        <input
                          id="field-applicationSection"
                          data-testid="input-section"
                          list="admission-section-options"
                          type="text"
                          value={formData.applicationSection}
                          onChange={(e) =>
                            setFormData((p) => ({ ...p, applicationSection: e.target.value }))
                          }
                          placeholder={isBn ? 'প্রযোজ্য নয় বা ক/খ/গ' : 'Not Applicable or A/B/C'}
                          className={INPUT_CLASS}
                        />
                        <datalist id="admission-section-options">
                          {(isBn ? SECTION_PRESET_OPTIONS : SECTION_PRESET_OPTIONS_EN).map((opt) => (
                            <option key={opt} value={opt} />
                          ))}
                        </datalist>
                      </div>

                      <div>
                        <label htmlFor="field-applicationRoll" className={LABEL_CLASS}>
                          {isBn ? 'আবেদন রোল (ঐচ্ছিক)' : 'Application Roll (Optional)'}
                        </label>
                        <input
                          id="field-applicationRoll"
                          type="text"
                          value={formData.applicationRoll}
                          onChange={(e) =>
                            setFormData((p) => ({ ...p, applicationRoll: e.target.value }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    {/* Locked 35:45 Passport Portrait Photo Cropper */}
                    <div className="pt-3 border-t border-[#D9E2DE]">
                      <PassportPhotoCropper
                        locale={effectiveLocale}
                        valueDataUrl={formData.studentPhotoDataUrl}
                        specMm={formData.photoSpecMm}
                        onChange={(dataUrl) =>
                          setFormData((p) => ({ ...p, studentPhotoDataUrl: dataUrl }))
                        }
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ================= SECTION 1: STUDENT INFORMATION ================= */}
              {activeSection === 1 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <ScriptAwareNameInput
                      id="field-studentNameBn"
                      label={isBn ? 'শিক্ষার্থীর নাম (বাংলায়)' : 'Student’s Name (in Bengali)'}
                      script="bn"
                      locale={effectiveLocale}
                      value={formData.studentNameBn}
                      onChange={(val) => setFormData((p) => ({ ...p, studentNameBn: val }))}
                      placeholder={isBn ? 'যেমন: মোছাঃ তাসনিম আক্তার' : 'e.g. মোছাঃ তাসনিম আক্তার'}
                    />

                    <ScriptAwareNameInput
                      id="field-studentNameEn"
                      label={isBn ? 'শিক্ষার্থীর নাম (ইংরেজিতে বড় হাতের অক্ষরে)' : 'Student’s Name (in English, Block Letters)'}
                      script="en"
                      locale={effectiveLocale}
                      uppercaseHint
                      value={formData.studentNameEn}
                      onChange={updateStudentNameEn}
                      placeholder="e.g. TASNIM AKTER"
                    />

                    <DigitIdInput
                      id="field-birthRegNo"
                      label={isBn ? 'অনলাইন জন্ম নিবন্ধন নম্বর (ঠিক ১৭ ডিজিট)' : 'Online Birth Registration No. (Exact 17 Digits)'}
                      locale={effectiveLocale}
                      value={formData.birthRegNo}
                      validator={validateBirthRegNo}
                      placeholder="20141918712004512"
                      onChange={(val) => setFormData((p) => ({ ...p, birthRegNo: val }))}
                      hint={
                        isBn
                          ? 'শুরুর ০ থাকলে তা অক্ষুণ্ণ থাকবে; ১৭ ডিজিটের বেশি বা কম হলে সাথে সাথে সতর্কতা দেখাবে।'
                          : 'Leading zeroes preserved; extra digits stay visible with inline guidance (never silently truncated).'
                      }
                    />

                    <ThreePartDateSelect
                      idPrefix="field-studentDob"
                      label={isBn ? 'জন্ম তারিখ (ভবিষ্যতের তারিখ গ্রহণযোগ্য নয়)' : 'Date of Birth (No future date)'}
                      locale={effectiveLocale}
                      value={formData.studentDob}
                      minYear={currentDhakaYear - 25}
                      maxYear={currentDhakaYear}
                      disallowFuture
                      onChange={(next) => setFormData((p) => ({ ...p, studentDob: next }))}
                    />
                  </div>

                  {/* Gender, Religion, Nationality, Marital Status, Blood Group */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E6ECE9] text-xs">
                    <div>
                      <span className={LABEL_CLASS}>{isBn ? 'লিঙ্গ' : 'Gender'}</span>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {(
                          [
                            ['male', 'ছাত্র', 'Male (Boy)'],
                            ['female', 'ছাত্রী', 'Female (Girl)'],
                            ['third', 'তৃতীয় লিঙ্গ', 'Third Gender'],
                          ] as const
                        ).map(([v, bn, en]) => (
                          <label
                            key={v}
                            className="inline-flex items-center gap-1.5 min-h-[38px] px-2.5 bg-[#F5F7F6] border border-[#CBD5D0] rounded-lg cursor-pointer"
                          >
                            <input
                              type="radio"
                              name="studentGender"
                              data-testid={`gender-${v}`}
                              checked={formData.gender === v}
                              onChange={() => handleGenderChange(v)}
                              className="accent-[#075F53]"
                            />
                            <span>{isBn ? bn : en}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className={LABEL_CLASS}>{isBn ? 'ধর্ম' : 'Religion'}</span>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {(
                          [
                            ['islam', 'ইসলাম', 'Islam'],
                            ['hindu', 'হিন্দু', 'Hindu'],
                            ['buddhist', 'বৌদ্ধ', 'Buddhist'],
                            ['christian', 'খ্রিস্টান', 'Christian'],
                          ] as const
                        ).map(([v, bn, en]) => (
                          <label
                            key={v}
                            className="inline-flex items-center gap-1.5 min-h-[38px] px-2.5 bg-[#F5F7F6] border border-[#CBD5D0] rounded-lg cursor-pointer"
                          >
                            <input
                              type="radio"
                              name="studentReligion"
                              data-testid={`religion-${v}`}
                              checked={formData.religion === v}
                              onChange={() => handleReligionChange(v)}
                              className="accent-[#075F53]"
                            />
                            <span>{isBn ? bn : en}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className={LABEL_CLASS}>{isBn ? 'জাতীয়তা' : 'Nationality'}</span>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <label className="inline-flex items-center gap-1.5 min-h-[38px] px-2.5 bg-[#F5F7F6] border border-[#CBD5D0] rounded-lg cursor-pointer">
                          <input
                            type="radio"
                            name="nationality"
                            checked={formData.nationality === 'bangladeshi'}
                            onChange={() =>
                              setFormData((p) => ({
                                ...p,
                                nationality: 'bangladeshi',
                                nationalityOther: '',
                              }))
                            }
                            className="accent-[#075F53]"
                          />
                          <span>{isBn ? 'বাংলাদেশি' : 'Bangladeshi'}</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5 min-h-[38px] px-2.5 bg-[#F5F7F6] border border-[#CBD5D0] rounded-lg cursor-pointer">
                          <input
                            type="radio"
                            name="nationality"
                            checked={formData.nationality === 'other'}
                            onChange={() => setFormData((p) => ({ ...p, nationality: 'other' }))}
                            className="accent-[#075F53]"
                          />
                          <span>{isBn ? 'অন্যান্য' : 'Other'}</span>
                        </label>
                      </div>
                      {formData.nationality === 'other' && (
                        <input
                          type="text"
                          value={formData.nationalityOther}
                          onChange={(e) =>
                            setFormData((p) => ({ ...p, nationalityOther: e.target.value }))
                          }
                          placeholder={isBn ? 'জাতীয়তার নাম লিখুন' : 'Specify nationality'}
                          className={`${INPUT_CLASS} mt-2`}
                        />
                      )}
                    </div>

                    <div>
                      <span className={LABEL_CLASS}>{isBn ? 'বৈবাহিক অবস্থা' : 'Marital Status'}</span>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {(
                          [
                            ['unmarried', 'অবিবাহিত', 'Unmarried'],
                            ['married', 'বিবাহিত', 'Married'],
                          ] as const
                        ).map(([v, bn, en]) => (
                          <label
                            key={v}
                            className="inline-flex items-center gap-1.5 min-h-[38px] px-2.5 bg-[#F5F7F6] border border-[#CBD5D0] rounded-lg cursor-pointer"
                          >
                            <input
                              type="radio"
                              name="maritalStatus"
                              checked={formData.maritalStatus === v}
                              onChange={() => setFormData((p) => ({ ...p, maritalStatus: v }))}
                              className="accent-[#075F53]"
                            />
                            <span>{isBn ? bn : en}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="bloodGroup" className={LABEL_CLASS}>
                        {isBn ? 'রক্তের গ্রুপ' : 'Blood Group'}
                      </label>
                      <select
                        id="bloodGroup"
                        value={formData.bloodGroup}
                        onChange={(e) => setFormData((p) => ({ ...p, bloodGroup: e.target.value }))}
                        className={INPUT_CLASS}
                      >
                        <option value="">{isBn ? 'নির্বাচন করুন' : 'Select'}</option>
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                          <option key={bg} value={bg}>
                            {bg}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Special Categories (Multi-select) & Disability */}
                  <div className="space-y-3 pt-3 border-t border-[#E6ECE9] text-xs">
                    <div>
                      <span className={LABEL_CLASS}>
                        {isBn ? 'বিশেষ শ্রেণি (একাধিক নির্বাচনযোগ্য)' : 'Special Categories (Multi-select)'}
                      </span>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {(
                          [
                            ['working', 'কর্মজীবী শিশু', 'Working Child'],
                            ['landless', 'ভূমিহীন পরিবারের সন্তান', 'Landless Family'],
                            ['ff_ward', 'মুক্তিযোদ্ধার পোষ্য', 'Freedom Fighter Ward'],
                            ['orphan_onath', 'অনাথ', 'Orphan (Onath)'],
                            ['orphan_etim', 'এতিম', 'Orphan (Etim)'],
                          ] as const
                        ).map(([v, bn, en]) => (
                          <label
                            key={v}
                            className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 bg-[#F5F7F6] border border-[#CBD5D0] rounded-lg cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={formData.specialCategories.includes(v)}
                              onChange={() =>
                                setFormData((p) => ({
                                  ...p,
                                  specialCategories: toggleArrayValue(p.specialCategories, v),
                                }))
                              }
                              className="w-4 h-4 accent-[#075F53]"
                            />
                            <span>{isBn ? bn : en}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Disability: Defaults to None; positive status reveals dependent fields */}
                    <div className="p-3 bg-[#F5F7F6] border border-[#D9E2DE] rounded-lg space-y-2.5">
                      <span className={LABEL_CLASS}>
                        {isBn ? 'প্রতিবন্ধিতা আছে কি না' : 'Disability Status'}
                      </span>
                      <div className="flex flex-wrap gap-3">
                        <label className="inline-flex items-center gap-1.5 min-h-[34px]">
                          <input
                            type="radio"
                            name="disabilityStatus"
                            checked={formData.disabilityStatus === 'none'}
                            onChange={() =>
                              setFormData((p) => ({
                                ...p,
                                disabilityStatus: 'none',
                                disabilityType: '',
                                hasSubarnaCard: false,
                              }))
                            }
                            className="accent-[#075F53]"
                          />
                          <span>{isBn ? 'নেই (ডিফল্ট)' : 'None (Default)'}</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5 min-h-[34px]">
                          <input
                            type="radio"
                            name="disabilityStatus"
                            checked={formData.disabilityStatus === 'yes'}
                            onChange={() =>
                              setFormData((p) => ({ ...p, disabilityStatus: 'yes' }))
                            }
                            className="accent-[#075F53]"
                          />
                          <span>{isBn ? 'আছে (বিস্তারিত উল্লেখ করুন)' : 'Yes (Specify details)'}</span>
                        </label>
                      </div>

                      {formData.disabilityStatus === 'yes' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#D9E2DE]">
                          <div>
                            <label htmlFor="disabilityType" className={LABEL_CLASS}>
                              {isBn ? 'প্রতিবন্ধিতার ধরন' : 'Type of Disability'}
                            </label>
                            <input
                              id="disabilityType"
                              type="text"
                              value={formData.disabilityType}
                              onChange={(e) =>
                                setFormData((p) => ({ ...p, disabilityType: e.target.value }))
                              }
                              placeholder={isBn ? 'যেমন: দৃষ্টি / শ্রবণ / শারীরিক' : 'e.g. Visual / Hearing / Physical'}
                              className={INPUT_CLASS}
                            />
                          </div>
                          <div className="flex items-end pb-2">
                            <label className="inline-flex items-center gap-2 font-semibold">
                              <input
                                type="checkbox"
                                checked={formData.hasSubarnaCard}
                                onChange={(e) =>
                                  setFormData((p) => ({ ...p, hasSubarnaCard: e.target.checked }))
                                }
                                className="w-4 h-4 accent-[#075F53]"
                              />
                              <span>
                                {isBn ? 'সুবর্ণ নাগরিক কার্ড আছে' : 'Has Subarna Nagorik Card'}
                              </span>
                            </label>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Ethnic Minority & Quotas */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3 bg-[#F5F7F6] border border-[#D9E2DE] rounded-lg space-y-2">
                        <label className="inline-flex items-center gap-2 font-semibold">
                          <input
                            type="checkbox"
                            checked={formData.ethnicMinorityChecked}
                            onChange={(e) =>
                              setFormData((p) => ({
                                ...p,
                                ethnicMinorityChecked: e.target.checked,
                                ethnicMinorityName: e.target.checked ? p.ethnicMinorityName : '',
                              }))
                            }
                            className="w-4 h-4 accent-[#075F53]"
                          />
                          <span>{isBn ? 'ক্ষুদ্র নৃ-গোষ্ঠী' : 'Ethnic Minority'}</span>
                        </label>
                        {formData.ethnicMinorityChecked && (
                          <input
                            type="text"
                            value={formData.ethnicMinorityName}
                            onChange={(e) =>
                              setFormData((p) => ({ ...p, ethnicMinorityName: e.target.value }))
                            }
                            placeholder={isBn ? 'নৃ-গোষ্ঠীর নাম লিখুন' : 'Specify community'}
                            className={INPUT_CLASS}
                          />
                        )}
                      </div>

                      <div className="p-3 bg-[#F5F7F6] border border-[#D9E2DE] rounded-lg space-y-2">
                        <span className="block font-semibold text-[#151B18]">
                          {isBn ? 'কোটা (যদি প্রযোজ্য হয়)' : 'Quota (if applicable)'}
                        </span>
                        <div className="flex flex-wrap gap-3">
                          <label className="inline-flex items-center gap-1.5 min-h-[32px]">
                            <input
                              type="checkbox"
                              checked={formData.quotaFreedomFighter}
                              onChange={(e) =>
                                setFormData((p) => ({
                                  ...p,
                                  quotaFreedomFighter: e.target.checked,
                                }))
                              }
                              className="w-4 h-4 accent-[#075F53]"
                            />
                            <span>{isBn ? 'মুক্তিযোদ্ধা কোটা' : 'Freedom Fighter'}</span>
                          </label>
                          <label className="inline-flex items-center gap-1.5 min-h-[32px]">
                            <input
                              type="checkbox"
                              checked={formData.quotaJulyFighter}
                              onChange={(e) =>
                                setFormData((p) => ({
                                  ...p,
                                  quotaJulyFighter: e.target.checked,
                                }))
                              }
                              className="w-4 h-4 accent-[#075F53]"
                            />
                            <span>{isBn ? 'জুলাই-আগস্ট যোদ্ধা' : 'July-August Fighter'}</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ================= SECTION 2: PARENTS & GUARDIAN ================= */}
              {activeSection === 2 && (
                <div className="space-y-5">
                  <datalist id="bd-occupations-list">
                    {BANGLADESH_OCCUPATIONS.map((occ) => (
                      <option
                        key={occ.id}
                        value={isBn ? occ.labelBn : occ.labelEn}
                        label={`${occ.labelBn} — ${occ.labelEn}`}
                      />
                    ))}
                  </datalist>

                  {/* Father */}
                  <div className="p-3.5 sm:p-4 bg-[#F5F7F6] border border-[#D9E2DE] rounded-xl space-y-3">
                    <h3 className="text-sm font-bold text-[#151B18]">
                      {isBn ? 'পিতার তথ্য' : 'Father’s Information'}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <ScriptAwareNameInput
                        id="field-father-nameBn"
                        label={isBn ? 'পিতার নাম (বাংলায়)' : 'Father’s Name (Bengali)'}
                        script="bn"
                        locale={effectiveLocale}
                        value={formData.father.nameBn}
                        onChange={(val) => updateFatherField('nameBn', val)}
                      />
                      <ScriptAwareNameInput
                        id="field-father-nameEn"
                        label={isBn ? 'পিতার নাম (ইংরেজিতে)' : 'Father’s Name (English)'}
                        script="en"
                        locale={effectiveLocale}
                        uppercaseHint
                        value={formData.father.nameEn}
                        onChange={(val) => updateFatherField('nameEn', val)}
                      />
                      <DigitIdInput
                        id="field-father-nid"
                        label={isBn ? 'পিতার এনআইডি (১০ বা ১৭ ডিজিট)' : 'Father’s NID (10 or 17 Digits)'}
                        locale={effectiveLocale}
                        value={formData.father.nid}
                        validator={validateParentNid}
                        placeholder="10 or 17 digits"
                        onChange={(val) => updateFatherField('nid', val)}
                      />
                      <ThreePartDateSelect
                        idPrefix="field-father-dob"
                        label={isBn ? 'পিতার জন্ম তারিখ' : 'Father’s Date of Birth'}
                        locale={effectiveLocale}
                        value={formData.father.dob}
                        minYear={1940}
                        maxYear={currentDhakaYear}
                        disallowFuture
                        onChange={(next) => updateFatherField('dob', next)}
                      />
                      <div>
                        <label htmlFor="field-father-mobile" className={LABEL_CLASS}>
                          {isBn ? 'পিতার মোবাইল নম্বর (01XXXXXXXXX)' : 'Father’s Mobile (01XXXXXXXXX)'}
                        </label>
                        <input
                          id="field-father-mobile"
                          type="text"
                          inputMode="tel"
                          value={formData.father.mobile}
                          onChange={(e) => updateFatherField('mobile', e.target.value)}
                          placeholder="01XXXXXXXXX"
                          className={`${INPUT_CLASS} font-mono tabular-nums`}
                        />
                      </div>
                      <div>
                        <label htmlFor="fatherEducation" className={LABEL_CLASS}>
                          {isBn ? 'পিতার শিক্ষাগত যোগ্যতা' : 'Father’s Education'}
                        </label>
                        <select
                          id="fatherEducation"
                          value={formData.father.education}
                          onChange={(e) =>
                            updateFatherField(
                              'education',
                              e.target.value as AdmissionFormData['father']['education']
                            )
                          }
                          className={INPUT_CLASS}
                        >
                          <option value="">{isBn ? 'নির্বাচন করুন' : 'Select'}</option>
                          <option value="illiterate">{isBn ? 'নিরক্ষর' : 'Illiterate'}</option>
                          <option value="primary">{isBn ? 'প্রাথমিক' : 'Primary'}</option>
                          <option value="secondary">{isBn ? 'মাধ্যমিক' : 'Secondary'}</option>
                          <option value="hsc">{isBn ? 'উচ্চ মাধ্যমিক' : 'HSC'}</option>
                          <option value="graduate_plus">{isBn ? 'স্নাতক বা তদূর্ধ্ব' : 'Graduate+'}</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="fatherOccupation" className={LABEL_CLASS}>
                          {isBn ? 'পিতার পেশা (খুঁজুন বা নিজে লিখুন)' : 'Father’s Occupation (Search or type)'}
                        </label>
                        <input
                          id="fatherOccupation"
                          list="bd-occupations-list"
                          type="text"
                          value={formData.father.occupation}
                          onChange={(e) => updateFatherField('occupation', e.target.value)}
                          placeholder={isBn ? 'যেমন: কৃষক / শিক্ষক / ব্যবসায়ী' : 'e.g. Farmer / Teacher / Business'}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <span className={LABEL_CLASS}>{isBn ? 'কর্মস্থল (পেশা থেকে আলাদা)' : 'Workplace (Separate from Occupation)'}</span>
                        <div className="flex gap-3 pt-2 text-xs">
                          <label className="inline-flex items-center gap-1.5 min-h-[32px]">
                            <input
                              type="radio"
                              name="fatherWorkplace"
                              checked={formData.father.workplaceMode === 'local'}
                              onChange={() => updateFatherField('workplaceMode', 'local')}
                              className="accent-[#075F53]"
                            />
                            <span>{isBn ? 'দেশে' : 'Bangladesh'}</span>
                          </label>
                          <label className="inline-flex items-center gap-1.5 min-h-[32px]">
                            <input
                              type="radio"
                              name="fatherWorkplace"
                              checked={formData.father.workplaceMode === 'abroad'}
                              onChange={() => updateFatherField('workplaceMode', 'abroad')}
                              className="accent-[#075F53]"
                            />
                            <span>{isBn ? 'প্রবাসে' : 'Abroad'}</span>
                          </label>
                        </div>
                      </div>
                      <div>
                        <label htmlFor="fatherIncome" className={LABEL_CLASS}>
                          {isBn ? 'পিতার মাসিক আয় (টাকা)' : 'Father’s Monthly Income (BDT)'}
                        </label>
                        <input
                          id="fatherIncome"
                          type="text"
                          inputMode="numeric"
                          value={formData.father.monthlyIncome}
                          onChange={(e) => updateFatherField('monthlyIncome', e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Mother (Defaults to Homemaker; reveals occupation & income ONLY when Working) */}
                  <div className="p-3.5 sm:p-4 bg-[#F5F7F6] border border-[#D9E2DE] rounded-xl space-y-3">
                    <h3 className="text-sm font-bold text-[#151B18]">
                      {isBn ? 'মাতার তথ্য' : 'Mother’s Information'}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <ScriptAwareNameInput
                        id="field-mother-nameBn"
                        label={isBn ? 'মাতার নাম (বাংলায়)' : 'Mother’s Name (Bengali)'}
                        script="bn"
                        locale={effectiveLocale}
                        value={formData.mother.nameBn}
                        onChange={(val) => updateMotherField('nameBn', val)}
                      />
                      <ScriptAwareNameInput
                        id="field-mother-nameEn"
                        label={isBn ? 'মাতার নাম (ইংরেজিতে)' : 'Mother’s Name (English)'}
                        script="en"
                        locale={effectiveLocale}
                        uppercaseHint
                        value={formData.mother.nameEn}
                        onChange={(val) => updateMotherField('nameEn', val)}
                      />
                      <DigitIdInput
                        id="field-mother-nid"
                        label={isBn ? 'মাতার এনআইডি (১০ বা ১৭ ডিজিট)' : 'Mother’s NID (10 or 17 Digits)'}
                        locale={effectiveLocale}
                        value={formData.mother.nid}
                        validator={validateParentNid}
                        placeholder="10 or 17 digits"
                        onChange={(val) => updateMotherField('nid', val)}
                      />
                      <ThreePartDateSelect
                        idPrefix="field-mother-dob"
                        label={isBn ? 'মাতার জন্ম তারিখ' : 'Mother’s Date of Birth'}
                        locale={effectiveLocale}
                        value={formData.mother.dob}
                        minYear={1945}
                        maxYear={currentDhakaYear}
                        disallowFuture
                        onChange={(next) => updateMotherField('dob', next)}
                      />
                      <div>
                        <label htmlFor="field-mother-mobile" className={LABEL_CLASS}>
                          {isBn ? 'মাতার মোবাইল নম্বর (01XXXXXXXXX)' : 'Mother’s Mobile (01XXXXXXXXX)'}
                        </label>
                        <input
                          id="field-mother-mobile"
                          type="text"
                          inputMode="tel"
                          value={formData.mother.mobile}
                          onChange={(e) => updateMotherField('mobile', e.target.value)}
                          placeholder="01XXXXXXXXX"
                          className={`${INPUT_CLASS} font-mono tabular-nums`}
                        />
                      </div>
                      <div>
                        <label htmlFor="motherEducation" className={LABEL_CLASS}>
                          {isBn ? 'মাতার শিক্ষাগত যোগ্যতা' : 'Mother’s Education'}
                        </label>
                        <select
                          id="motherEducation"
                          value={formData.mother.education}
                          onChange={(e) =>
                            updateMotherField(
                              'education',
                              e.target.value as AdmissionFormData['mother']['education']
                            )
                          }
                          className={INPUT_CLASS}
                        >
                          <option value="">{isBn ? 'নির্বাচন করুন' : 'Select'}</option>
                          <option value="illiterate">{isBn ? 'নিরক্ষর' : 'Illiterate'}</option>
                          <option value="primary">{isBn ? 'প্রাথমিক' : 'Primary'}</option>
                          <option value="secondary">{isBn ? 'মাধ্যমিক' : 'Secondary'}</option>
                          <option value="hsc">{isBn ? 'উচ্চ মাধ্যমিক' : 'HSC'}</option>
                          <option value="graduate_plus">{isBn ? 'স্নাতক বা তদূর্ধ্ব' : 'Graduate+'}</option>
                        </select>
                      </div>

                      {/* Mother Employment Mode Toggle */}
                      <div className="sm:col-span-2">
                        <span className={LABEL_CLASS}>
                          {isBn ? 'মাতার কর্মসংস্থান অবস্থা' : 'Mother’s Employment Status'}
                        </span>
                        <div className="flex flex-wrap gap-3 pt-1 text-xs">
                          <label className="inline-flex items-center gap-1.5 min-h-[38px] px-3 bg-white border border-[#CBD5D0] rounded-lg cursor-pointer">
                            <input
                              type="radio"
                              name="motherMode"
                              data-testid="mother-mode-homemaker"
                              checked={formData.mother.workplaceMode === 'homemaker'}
                              onChange={() => updateMotherField('workplaceMode', 'homemaker')}
                              className="accent-[#075F53]"
                            />
                            <span>{isBn ? 'গৃহিণী (ডিফল্ট)' : 'Homemaker (Default)'}</span>
                          </label>
                          <label className="inline-flex items-center gap-1.5 min-h-[38px] px-3 bg-white border border-[#CBD5D0] rounded-lg cursor-pointer">
                            <input
                              type="radio"
                              name="motherMode"
                              data-testid="mother-mode-working"
                              checked={formData.mother.workplaceMode === 'working'}
                              onChange={() => updateMotherField('workplaceMode', 'working')}
                              className="accent-[#075F53]"
                            />
                            <span>{isBn ? 'কর্মজীবী' : 'Working'}</span>
                          </label>
                        </div>
                      </div>

                      {formData.mother.workplaceMode === 'working' && (
                        <>
                          <div>
                            <label htmlFor="motherOccupation" className={LABEL_CLASS}>
                              {isBn ? 'মাতার পেশা (খুঁজুন বা লিখুন)' : 'Mother’s Occupation (Search or type)'}
                            </label>
                            <input
                              id="motherOccupation"
                              data-testid="input-mother-occupation"
                              list="bd-occupations-list"
                              type="text"
                              value={formData.mother.occupation}
                              onChange={(e) => updateMotherField('occupation', e.target.value)}
                              placeholder={isBn ? 'যেমন: শিক্ষক / নার্স / সরকারি চাকরিজীবী' : 'e.g. Teacher / Nurse / Govt. Service'}
                              className={INPUT_CLASS}
                            />
                          </div>
                          <div>
                            <label htmlFor="motherIncome" className={LABEL_CLASS}>
                              {isBn ? 'মাতার মাসিক আয় (টাকা)' : 'Mother’s Monthly Income (BDT)'}
                            </label>
                            <input
                              id="motherIncome"
                              type="text"
                              inputMode="numeric"
                              value={formData.mother.monthlyIncome}
                              onChange={(e) => updateMotherField('monthlyIncome', e.target.value)}
                              className={INPUT_CLASS}
                            />
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Parents' Vital Status & Guardian Selection */}
                  <div className="p-3.5 sm:p-4 bg-[#F5F7F6] border border-[#D9E2DE] rounded-xl space-y-3 text-xs">
                    <h3 className="text-sm font-bold text-[#151B18]">
                      {isBn ? 'পিতা-মাতার অবস্থা ও অভিভাবক নির্ধারণ' : 'Parents’ Vital Status & Legal Guardian'}
                    </h3>

                    <div>
                      <span className={LABEL_CLASS}>
                        {isBn ? 'পিতা-মাতা জীবিত/মৃত অবস্থা' : 'Parents’ Vital Status'}
                      </span>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {(
                          [
                            ['both_alive', 'দুজনেই জীবিত', 'Both Alive'],
                            ['father_only', 'কেবল পিতা জীবিত (মাতা মৃত)', 'Father Alive Only'],
                            ['mother_only', 'কেবল মাতা জীবিত (পিতা মৃত)', 'Mother Alive Only'],
                            ['none_alive', 'কেউ জীবিত নন', 'Neither Alive'],
                          ] as const
                        ).map(([v, bn, en]) => (
                          <label
                            key={v}
                            className="inline-flex items-center gap-1.5 min-h-[38px] px-2.5 bg-white border border-[#CBD5D0] rounded-lg cursor-pointer"
                          >
                            <input
                              type="radio"
                              name="parentsVitalStatus"
                              data-testid={`vital-${v}`}
                              checked={formData.parentsVitalStatus === v}
                              onChange={() => handleVitalStatusChange(v)}
                              className="accent-[#075F53]"
                            />
                            <span>{isBn ? bn : en}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {formData.parentsVitalStatus && formData.parentsVitalStatus !== 'both_alive' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div>
                          <label htmlFor="deceasedYear" className={LABEL_CLASS}>
                            {isBn ? 'মৃত্যুর সাল' : 'Year of Passing'}
                          </label>
                          <input
                            id="deceasedYear"
                            type="text"
                            inputMode="numeric"
                            value={formData.deceasedYear}
                            onChange={(e) =>
                              setFormData((p) => ({ ...p, deceasedYear: e.target.value }))
                            }
                            placeholder="e.g. 2022"
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div>
                          <span className={LABEL_CLASS}>{isBn ? 'মৃত্যুর কারণ' : 'Cause'}</span>
                          <div className="flex gap-3 pt-2">
                            <label className="inline-flex items-center gap-1.5">
                              <input
                                type="radio"
                                name="deceasedCause"
                                checked={formData.deceasedCause === 'natural'}
                                onChange={() =>
                                  setFormData((p) => ({ ...p, deceasedCause: 'natural' }))
                                }
                                className="accent-[#075F53]"
                              />
                              <span>{isBn ? 'স্বাভাবিক' : 'Natural'}</span>
                            </label>
                            <label className="inline-flex items-center gap-1.5">
                              <input
                                type="radio"
                                name="deceasedCause"
                                checked={formData.deceasedCause === 'accident'}
                                onChange={() =>
                                  setFormData((p) => ({ ...p, deceasedCause: 'accident' }))
                                }
                                className="accent-[#075F53]"
                              />
                              <span>{isBn ? 'দুর্ঘটনা' : 'Accident'}</span>
                            </label>
                          </div>
                        </div>
                      </div>
                    )}

                    {guardianNotice && (
                      <div
                        role="status"
                        data-testid="guardian-recompute-notice"
                        className="p-2.5 bg-amber-50 border border-amber-300 rounded-lg text-amber-950 flex items-start gap-1.5"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                        <span>{isBn ? guardianNotice.bn : guardianNotice.en}</span>
                      </div>
                    )}

                    <div className="pt-2 border-t border-[#D9E2DE] space-y-2">
                      <span className={LABEL_CLASS}>
                        {isBn ? 'মনোনীত অভিভাবক (ব্যয়ভার বহনকারী)' : 'Selected Guardian (Funding / Care)'}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {(
                          [
                            ['father', 'পিতা', 'Father', formData.parentsVitalStatus === 'mother_only' || formData.parentsVitalStatus === 'none_alive'],
                            ['mother', 'মাতা', 'Mother', formData.parentsVitalStatus === 'father_only' || formData.parentsVitalStatus === 'none_alive'],
                            ['other', 'অন্য বৈধ অভিভাবক', 'Other Legal Guardian', false],
                          ] as const
                        ).map(([v, bn, en, ineligible]) => (
                          <label
                            key={v}
                            className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg border ${
                              ineligible
                                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                                : 'bg-white text-[#151B18] border-[#CBD5D0] cursor-pointer'
                            }`}
                          >
                            <input
                              type="radio"
                              name="guardianSelection"
                              data-testid={`guardian-${v}`}
                              disabled={ineligible}
                              checked={formData.guardianSelection === v}
                              onChange={() => handleManualGuardianSelect(v)}
                              className="accent-[#075F53]"
                            />
                            <span>{isBn ? bn : en}</span>
                          </label>
                        ))}
                      </div>
                      <p className="text-[11px] text-[#4E5B55]">
                        {isBn
                          ? 'দ্রষ্টব্য: স্বয়ংক্রিয়ভাবে মনোনীত অভিভাবক কেবল আবেদন ফরম পূরণের সুবিধার্থে — আইনি অভিভাবকত্বের কাগজপত্র বিদ্যালয় কর্তৃক যাচাইসাপেক্ষ।'
                          : 'Note: Default funding guardian is a form convenience only and does not constitute verification of legal guardianship documents.'}
                      </p>
                    </div>

                    {formData.guardianSelection === 'other' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#D9E2DE]">
                        <div>
                          <label htmlFor="otherGuardianName" className={LABEL_CLASS}>
                            {isBn ? 'অন্য অভিভাবকের নাম' : 'Other Guardian’s Name'}
                          </label>
                          <input
                            id="otherGuardianName"
                            type="text"
                            value={formData.otherGuardianName}
                            onChange={(e) =>
                              setFormData((p) => ({ ...p, otherGuardianName: e.target.value }))
                            }
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div>
                          <label htmlFor="otherGuardianRelation" className={LABEL_CLASS}>
                            {isBn ? 'শিক্ষার্থীর সাথে সম্পর্ক' : 'Relationship to Student'}
                          </label>
                          <input
                            id="otherGuardianRelation"
                            type="text"
                            value={formData.otherGuardianRelation}
                            onChange={(e) =>
                              setFormData((p) => ({ ...p, otherGuardianRelation: e.target.value }))
                            }
                            placeholder={isBn ? 'যেমন: দাদা / চাচা / মামা / বড় ভাই' : 'e.g. Grandfather / Uncle / Elder Brother'}
                            className={INPUT_CLASS}
                          />
                        </div>
                        <DigitIdInput
                          id="field-otherGuardian-nid"
                          label={isBn ? 'অন্য অভিভাবকের এনআইডি (১০ বা ১৭ ডিজিট)' : 'Other Guardian’s NID (10 or 17 Digits)'}
                          locale={effectiveLocale}
                          value={formData.otherGuardianNid}
                          validator={validateParentNid}
                          onChange={(val) =>
                            setFormData((p) => ({ ...p, otherGuardianNid: val }))
                          }
                        />
                        <ThreePartDateSelect
                          idPrefix="field-otherGuardian-dob"
                          label={isBn ? 'অন্য অভিভাবকের জন্ম তারিখ' : 'Other Guardian’s DOB'}
                          locale={effectiveLocale}
                          value={formData.otherGuardianDob}
                          minYear={1935}
                          maxYear={currentDhakaYear}
                          disallowFuture
                          onChange={(next) =>
                            setFormData((p) => ({ ...p, otherGuardianDob: next }))
                          }
                        />
                        <div>
                          <label htmlFor="otherGuardianMobile" className={LABEL_CLASS}>
                            {isBn ? 'অন্য অভিভাবকের মোবাইল' : 'Other Guardian’s Mobile'}
                          </label>
                          <input
                            id="otherGuardianMobile"
                            type="text"
                            inputMode="tel"
                            value={formData.otherGuardianMobile}
                            onChange={(e) =>
                              setFormData((p) => ({ ...p, otherGuardianMobile: e.target.value }))
                            }
                            placeholder="01XXXXXXXXX"
                            className={`${INPUT_CLASS} font-mono tabular-nums`}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ================= SECTION 3: PERMANENT & PRESENT ADDRESS (SHARED SERVICE) ================= */}
              {activeSection === 3 && (
                <div className="space-y-5">
                  <div className="p-3.5 sm:p-4 bg-[#F5F7F6] border border-[#D9E2DE] rounded-xl space-y-3">
                    <h3 className="text-sm font-bold text-[#151B18]">
                      {isBn ? '৩(ক). স্থায়ী ঠিকানা' : '3(a). Permanent Address'}
                    </h3>
                    <BangladeshAddressControl
                      idPrefix="perm-addr"
                      locale={effectiveLocale}
                      value={formData.permanentAddress}
                      onChange={handlePermanentAddressChange}
                    />
                  </div>

                  <div className="p-3.5 sm:p-4 bg-[#F5F7F6] border border-[#D9E2DE] rounded-xl space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#151B18]">
                        {isBn ? '৩(খ). বর্তমান ঠিকানা' : '3(b). Present Address'}
                      </h3>
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#151B18] cursor-pointer">
                        <input
                          type="checkbox"
                          data-testid="checkbox-present-same"
                          checked={formData.presentSameAsPermanent}
                          onChange={(e) => handleTogglePresentSame(e.target.checked)}
                          className="w-4 h-4 accent-[#075F53]"
                        />
                        <span>
                          {isBn ? 'স্থায়ী ঠিকানার অনুরূপ' : 'Same as Permanent Address'}
                        </span>
                      </label>
                    </div>

                    <BangladeshAddressControl
                      idPrefix="pres-addr"
                      locale={effectiveLocale}
                      enableGps={!formData.presentSameAsPermanent}
                      gpsPurposeLabel={isBn ? 'বর্তমান ঠিকানা' : 'Present Address'}
                      disabled={formData.presentSameAsPermanent}
                      value={formData.presentAddress}
                      onChange={handlePresentAddressChange}
                    />
                  </div>
                </div>
              )}

              {/* ================= SECTION 4: PREVIOUS EDUCATION & SIBLINGS ================= */}
              {activeSection === 4 && (
                <div className="space-y-5">
                  <div className="p-3.5 sm:p-4 bg-[#F5F7F6] border border-[#D9E2DE] rounded-xl space-y-3">
                    <h3 className="text-sm font-bold text-[#151B18]">
                      {isBn ? '৪. পূর্ববর্তী শিক্ষা প্রতিষ্ঠানের তথ্য' : '4. Previous Educational Institution'}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2">
                        <label htmlFor="prevSchoolName" className={LABEL_CLASS}>
                          {isBn ? 'পূর্ববর্তী বিদ্যালয়ের নাম' : 'Previous School Name'}
                        </label>
                        <input
                          id="prevSchoolName"
                          type="text"
                          value={formData.prevSchoolName}
                          onChange={(e) =>
                            setFormData((p) => ({ ...p, prevSchoolName: e.target.value }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <span className={LABEL_CLASS}>
                          {isBn ? 'বোর্ড / অধিদপ্তর' : 'Board / Directorate'}
                        </span>
                        <div className="flex gap-3 pt-2 text-xs">
                          <label className="inline-flex items-center gap-1.5">
                            <input
                              type="radio"
                              name="prevBoardType"
                              checked={formData.prevBoardType === 'dpe'}
                              onChange={() => setFormData((p) => ({ ...p, prevBoardType: 'dpe' }))}
                              className="accent-[#075F53]"
                            />
                            <span>{isBn ? 'প্রাথমিক শিক্ষা অধিদপ্তর' : 'DPE (Primary)'}</span>
                          </label>
                          <label className="inline-flex items-center gap-1.5">
                            <input
                              type="radio"
                              name="prevBoardType"
                              checked={formData.prevBoardType === 'board'}
                              onChange={() =>
                                setFormData((p) => ({ ...p, prevBoardType: 'board' }))
                              }
                              className="accent-[#075F53]"
                            />
                            <span>{isBn ? 'শিক্ষা বোর্ড' : 'Education Board'}</span>
                          </label>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="prevBoardName" className={LABEL_CLASS}>
                          {isBn ? 'বোর্ডের নাম (যদি থাকে)' : 'Board Name (if applicable)'}
                        </label>
                        <input
                          id="prevBoardName"
                          type="text"
                          value={formData.prevBoardName}
                          onChange={(e) =>
                            setFormData((p) => ({ ...p, prevBoardName: e.target.value }))
                          }
                          placeholder={isBn ? 'যেমন: কুমিল্লা / ঢাকা' : 'e.g. Cumilla / Dhaka'}
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="passedClass" className={LABEL_CLASS}>
                          {isBn ? 'উত্তীর্ণ শ্রেণি' : 'Last Passed Class'}
                        </label>
                        <input
                          id="passedClass"
                          type="text"
                          value={formData.passedClass}
                          onChange={(e) =>
                            setFormData((p) => ({ ...p, passedClass: e.target.value }))
                          }
                          placeholder={isBn ? 'যেমন: পঞ্চম' : 'e.g. Class 5'}
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="passedYear" className={LABEL_CLASS}>
                          {isBn ? 'উত্তীর্ণ সাল' : 'Passing Year'}
                        </label>
                        <input
                          id="passedYear"
                          type="text"
                          inputMode="numeric"
                          value={formData.passedYear}
                          onChange={(e) =>
                            setFormData((p) => ({ ...p, passedYear: e.target.value }))
                          }
                          placeholder={String(currentDhakaYear - 1)}
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="previousExamRoll" className={LABEL_CLASS}>
                          {isBn ? 'পূর্ববর্তী পরীক্ষার রোল' : 'Previous Exam Roll'}
                        </label>
                        <input
                          id="previousExamRoll"
                          type="text"
                          value={formData.previousExamRoll}
                          onChange={(e) =>
                            setFormData((p) => ({ ...p, previousExamRoll: e.target.value }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="prevRegNo" className={LABEL_CLASS}>
                          {isBn ? 'রেজিস্ট্রেশন / স্টুডেন্ট আইডি (যদি থাকে)' : 'Reg. / Student ID (if any)'}
                        </label>
                        <input
                          id="prevRegNo"
                          type="text"
                          value={formData.prevRegNo}
                          onChange={(e) =>
                            setFormData((p) => ({ ...p, prevRegNo: e.target.value }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="tcCertNo" className={LABEL_CLASS}>
                          {isBn ? 'ছাড়পত্র / প্রত্যয়নপত্র নম্বর' : 'Transfer Certificate / Testimonial No.'}
                        </label>
                        <input
                          id="tcCertNo"
                          type="text"
                          value={formData.tcCertNo}
                          onChange={(e) => setFormData((p) => ({ ...p, tcCertNo: e.target.value }))}
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Siblings in Same School — Mobile-first Labelled Row Cards */}
                  <div className="p-3.5 sm:p-4 bg-[#F5F7F6] border border-[#D9E2DE] rounded-xl space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#151B18]">
                        {isBn
                          ? 'এই বিদ্যালয়ে অধ্যয়নরত ভাই-বোন আছে কি না?'
                          : 'Any Siblings Studying in This School?'}
                      </h3>
                      <div className="flex gap-3 text-xs">
                        <label className="inline-flex items-center gap-1.5">
                          <input
                            type="radio"
                            name="hasSiblingInSchool"
                            checked={formData.hasSiblingInSchool === 'yes'}
                            onChange={() =>
                              setFormData((p) => ({ ...p, hasSiblingInSchool: 'yes' }))
                            }
                            className="accent-[#075F53]"
                          />
                          <span>{isBn ? 'হ্যাঁ' : 'Yes'}</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5">
                          <input
                            type="radio"
                            name="hasSiblingInSchool"
                            checked={formData.hasSiblingInSchool === 'no'}
                            onChange={() =>
                              setFormData((p) => ({ ...p, hasSiblingInSchool: 'no' }))
                            }
                            className="accent-[#075F53]"
                          />
                          <span>{isBn ? 'না' : 'No'}</span>
                        </label>
                      </div>
                    </div>

                    {formData.hasSiblingInSchool === 'yes' && (
                      <div className="space-y-2.5">
                        {formData.siblings.map((row, idx) => (
                          <div
                            key={idx}
                            className="p-3 bg-white border border-[#D9E2DE] rounded-lg space-y-2"
                          >
                            <div className="text-xs font-bold text-[#075F53]">
                              {isBn ? `ভাই/বোন ${toBengaliDigits(idx + 1)}` : `Sibling ${idx + 1}`}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2">
                              {(
                                [
                                  ['name', 'নাম', 'Name'],
                                  ['className', 'শ্রেণি', 'Class'],
                                  ['group', 'বিভাগ', 'Group'],
                                  ['section', 'শাখা', 'Section'],
                                  ['roll', 'রোল', 'Roll'],
                                ] as const
                              ).map(([col, bn, en]) => (
                                <div key={col} className={col === 'name' ? 'sm:col-span-2 md:col-span-1' : ''}>
                                  <label
                                    htmlFor={`sib-${idx}-${col}`}
                                    className="block text-[11px] font-medium text-[#4E5B55] mb-0.5"
                                  >
                                    {isBn ? bn : en}
                                  </label>
                                  <input
                                    id={`sib-${idx}-${col}`}
                                    type="text"
                                    value={row[col]}
                                    onChange={(e) => {
                                      const next = [
                                        ...formData.siblings,
                                      ] as AdmissionFormData['siblings'];
                                      next[idx] = {
                                        ...next[idx],
                                        serial: String(idx + 1),
                                        [col]: e.target.value,
                                      };
                                      setFormData((p) => ({ ...p, siblings: next }));
                                    }}
                                    className="w-full min-h-[38px] px-2.5 py-1 text-xs border border-[#CBD5D0] rounded-lg bg-white"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ================= SECTION 5: STIPEND & HOUSEHOLD ASSESSMENT ================= */}
              {activeSection === 5 && (
                <AdmissionStipendHouseholdSection
                  formData={formData}
                  setFormData={setFormData}
                  locale={effectiveLocale}
                />
              )}

              {/* ================= SECTIONS 6 & 7: FEES, SUBJECTS, OFFICE, UID & SLIPS ================= */}
              {(activeSection === 6 || activeSection === 7) && (
                <AdmissionSubjectsUidSection
                  activeSection={activeSection}
                  formData={formData}
                  setFormData={setFormData}
                  locale={effectiveLocale}
                  onPreviewPage={setPreviewPage}
                />
              )}

              {/* Step Footer Navigation */}
              <div className="pt-4 border-t border-[#D9E2DE] flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={activeSection === 0}
                  onClick={() => goToSection(activeSection - 1)}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-sm font-semibold bg-white text-[#151B18] border border-[#CBD5D0] rounded-lg hover:bg-[#F5F7F6] disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12649A]"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{isBn ? 'পূর্ববর্তী' : 'Previous'}</span>
                </button>

                {activeSection < SECTIONS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => goToSection(activeSection + 1)}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-sm font-semibold bg-[#075F53] text-white rounded-lg hover:bg-[#064E44] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12649A]"
                  >
                    <span>{isBn ? 'পরবর্তী ধাপ' : 'Next Step'}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePrintPdf}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-sm font-semibold bg-[#075F53] text-white rounded-lg hover:bg-[#064E44] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12649A]"
                  >
                    <Printer className="w-4 h-4" />
                    <span>{isBn ? 'প্রিন্ট' : 'Print'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: Sticky Live Vector PDF Preview (Independent Zoom, Zero Editor Overflow) */}
          <div
            className={`lg:col-span-5 lg:sticky lg:top-4 min-w-0 ${
              mobilePane === 'form' ? 'hidden lg:block' : 'block'
            }`}
          >
            <AdmissionPdfPreview
              pdfBytes={pdfBytes}
              isGenerating={pdfGenerating}
              error={pdfError}
              warnings={pdfWarnings}
              pageIndex={previewPage}
              onChangePage={setPreviewPage}
              onJumpToField={(fieldId, page) => jumpToField(fieldId, page, true)}
              onRetry={() => setPdfVersion((v) => v + 1)}
              locale={effectiveLocale}
            />

            <div className="mt-3 p-3 bg-white border border-[#D9E2DE] rounded-xl text-xs text-[#4E5B55] flex items-center justify-between gap-2">
              <span>
                {isBn
                  ? 'প্রিভিউ, ডাউনলোড ও প্রিন্টে একই ভেক্টর PDF ব্যবহৃত হয়। কোনো শিক্ষার্থীর তথ্য সার্ভারে পাঠানো হয় না।'
                  : 'Preview, download, and print use the exact same client-side 5-page PDF bytes. Student entries stay in browser memory only.'}
              </span>
              <button
                type="button"
                onClick={() => setPdfVersion((v) => v + 1)}
                aria-label={isBn ? 'প্রিভিউ রিফ্রেশ করুন' : 'Refresh PDF preview'}
                className="p-2 text-[#4E5B55] hover:text-[#075F53] shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Explanatory Copy Moved Below Workspace */}
        <section className="lg:hidden mt-6 bg-white border border-[#D9E2DE] rounded-xl p-4">
          <p className="text-xs text-[#4E5B55] leading-relaxed">{introParagraph}</p>
        </section>

        {/* Concise Localized Usage Guide & FAQ */}
        <section
          aria-label={isBn ? 'ব্যবহার নির্দেশিকা ও সাধারণ প্রশ্নোত্তর' : 'Usage Guide and FAQ'}
          className="mt-6 sm:mt-8 bg-white border border-[#D9E2DE] rounded-xl p-4 sm:p-6 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-sm">
            <div>
              <h2 className="font-bold text-[#151B18] mb-1.5">
                {isBn ? 'ফাঁকা ফরম প্রিন্ট করার নিয়ম' : 'How to print a blank 5-page form'}
              </h2>
              <p className="text-[#4E5B55] text-xs leading-relaxed">
                {isBn
                  ? 'বিদ্যালয়ের নাম, ঠিকানা, EIIN ও লোগো যুক্ত করে বা সম্পূর্ণ ফাঁকা রেখে “ফাঁকা” বাটনে ক্লিক করুন। মূল A4 মাপে (595.44 × 841.68 pt) ৫ পৃষ্ঠার বাংলা বা ইংরেজি ভর্তি ফরম প্রস্তুত হবে।'
                  : 'Leave student fields empty (optionally entering your school header and logo once) and click "Blank" or "Print". All 5 pages export at exact A4 dimensions in your active language.'}
              </p>
            </div>

            <div>
              <h2 className="font-bold text-[#151B18] mb-1.5">
                {isBn ? 'প্রতিষ্ঠানের তথ্য ও ক্রমিক ফরম নম্বর' : 'Reusable school profile & sequential numbering'}
              </h2>
              <p className="text-[#4E5B55] text-xs leading-relaxed">
                {isBn
                  ? '“এই ডিভাইসে প্রতিষ্ঠানের তথ্য মনে রাখুন” চালু করলে স্কুলের তথ্য অক্ষুণ্ণ থাকে এবং EIIN-সাল-০০১ ক্রমিক নম্বর লোকালভাবে বরাদ্দ হয়। “পরবর্তী” চাপলে নতুন শিক্ষার্থীর জন্য পরের নম্বর তৈরি হয়।'
                  : 'Remembering your school profile preserves institution details across students and assigns local EIIN-Year-001 sequences atomically per device. Click "Next" after export to start the next student.'}
              </p>
            </div>

            <div>
              <h2 className="font-bold text-[#151B18] mb-1.5">
                {isBn ? 'ঠিকানা সাজেশন ও কাগজপত্র জমা' : 'Address lookup & official submission'}
              </h2>
              <p className="text-[#4E5B55] text-xs leading-relaxed">
                {isBn
                  ? 'বিভাগ-জেলা-উপজেলা-ইউনিয়ন-ডাকঘর তালিকা অফলাইনে কাজ করে এবং প্রতিটি ঘরে ম্যানুয়াল এন্ট্রি চালু আছে। প্রিন্ট করার পর স্বাক্ষর ও প্রয়োজনীয় কাগজপত্রসহ সরাসরি বিদ্যালয় অফিসে জমা দিন।'
                  : 'Cascading Bangladesh administrative lists work locally with full manual entry fallback. Printed forms must be signed and submitted directly to the school office.'}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#D9E2DE]">
            <h2 className="text-sm font-bold text-[#151B18] mb-3">
              {isBn ? 'সাধারণ প্রশ্নোত্তর (FAQ)' : 'Frequently Asked Questions'}
            </h2>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <dt className="font-semibold text-[#151B18] mb-1">
                  {isBn
                    ? 'এই ফরমে কী কী পৃষ্ঠা ও তথ্য রয়েছে?'
                    : 'What is included in this 5-page Bangladesh school admission form PDF?'}
                </dt>
                <dd className="text-[#4E5B55] leading-relaxed">
                  {isBn
                    ? 'পৃষ্ঠা ১-এ শিক্ষার্থী ও পিতা-মাতার তথ্য, পৃষ্ঠা ২-এ ঠিকানা, পূর্ববর্তী শিক্ষা, উপবৃত্তি (HSP-MIS) ও ৮ সারির আর্থ-সামাজিক মূল্যায়ন, পৃষ্ঠা ৩-এ ভর্তি ফি, বোর্ড কোডসহ ৪০টি বিষয় ও দাপ্তরিক যাচাই, পৃষ্ঠা ৪-এ UID সম্পূরক তথ্য এবং পৃষ্ঠা ৫-এ প্রবেশপত্র ও নিশ্চায়নপত্র।'
                    : 'Page 1 covers student and parents/guardian details; Page 2 covers addresses, prior schooling, siblings, HSP-MIS stipend, and the 8-row household assessment; Page 3 covers fees, all 40 subject checkboxes, attachments, verification, and office approval; Page 4 is the BANBEIS UID supplementary form; Page 5 holds the Admit Card and Admission Confirmation slip with cut line.'}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#151B18] mb-1">
                  {isBn
                    ? 'শিক্ষার্থীর ব্যক্তিগত তথ্য বা ছবি কি সার্ভারে সংরক্ষণ হয়?'
                    : 'Are student personal details, photos, or GPS coordinates uploaded to a server?'}
                </dt>
                <dd className="text-[#4E5B55] leading-relaxed">
                  {isBn
                    ? 'না। ফরম পূরণ, পাসপোর্ট ছবি ক্রপ, বাংলা ফন্ট শেপিং এবং ৫ পৃষ্ঠার PDF তৈরি সম্পূর্ণভাবে আপনার ব্রাউজারে সম্পন্ন হয়।'
                    : 'No. Form filling, 35:45 passport cropping, Bengali OpenType shaping, and 5-page PDF export run completely client-side in your browser.'}
                </dd>
              </div>
            </dl>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdmissionFormView;
