/**
 * Shared Accessible Script-Aware Name, Digit Identifier, Three-Part Date,
 * and Editable Combobox Controls.
 *
 * Enforces:
 * - Bengali names: Bengali Unicode letters/marks + ordinary separators; rejects mixed Latin/digits.
 * - English names: Latin letters + ordinary punctuation/spaces; rejects Bengali/digits.
 * - IME-safe validation: never corrupts or interrupts Bengali IME composition; validates after composition ends.
 * - Identifiers (17-digit BRN, 10/17-digit NID, 11-17 digit Bank/MFS Account): ASCII digits string,
 *   leading zeroes preserved, NEVER silently truncates extra digits (e.g. 18th digit stays visible with error).
 * - Three-part Date Select: day/month/year selects, leap-year day bounds, optional no-future Dhaka date check.
 */

import React, { useMemo, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import type { DateParts } from '../../data/admissionFormSchema';
import {
  daysInCalendarMonth,
  isFutureDhakaDate,
  isValidCalendarDate,
} from '../../utils/dhakaTime';

export interface FieldValidationResult {
  valid: boolean;
  messageEn?: string;
  messageBn?: string;
}

// ---------- Pure Validation Functions (Shared by UI & Final Form Validation) ----------

// Bengali letters/marks/diacritics (U+0980..U+09E5, U+09F0..U+09FF, excluding Bengali digits U+09E6..U+09EF)
const BENGALI_NAME_ALLOWED_RE = /^[\u0980-\u09E5\u09F0-\u09FF\u200C\u200D\s.\-'’:,()]+$/;
const HAS_LATIN_RE = /[A-Za-z]/;
const HAS_ANY_DIGIT_RE = /[0-9\u09E6-\u09EF]/;
const HAS_BENGALI_RE = /[\u0980-\u09FF]/;
const ENGLISH_NAME_ALLOWED_RE = /^[A-Za-z\s.\-'’,()]+$/;

export function validateBanglaName(raw: string): FieldValidationResult {
  const val = (raw || '').trim();
  if (!val) return { valid: true };
  if (HAS_ANY_DIGIT_RE.test(val)) {
    return {
      valid: false,
      messageEn: 'Bengali name cannot contain digits. Use Bengali letters only.',
      messageBn: 'বাংলা নামে সংখ্যা লেখা যাবে না। শুধু বাংলা অক্ষর ব্যবহার করুন।',
    };
  }
  if (HAS_LATIN_RE.test(val)) {
    return {
      valid: false,
      messageEn: 'Mixed English letters detected. Enter this name in Bengali script only.',
      messageBn: 'ইংরেজি অক্ষর মিশ্রিত আছে। এই ঘরে শুধু বাংলা হরফে নাম লিখুন।',
    };
  }
  if (!BENGALI_NAME_ALLOWED_RE.test(val)) {
    return {
      valid: false,
      messageEn: 'Contains unsupported characters. Use Bengali letters and ordinary punctuation.',
      messageBn: 'অননুমোদিত চিহ্ন রয়েছে। শুধু বাংলা অক্ষর ও সাধারণ বিরামচিহ্ন ব্যবহার করুন।',
    };
  }
  return { valid: true };
}

export function validateEnglishName(raw: string): FieldValidationResult {
  const val = (raw || '').trim();
  if (!val) return { valid: true };
  if (HAS_ANY_DIGIT_RE.test(val)) {
    return {
      valid: false,
      messageEn: 'English name cannot contain digits. Use Latin letters only.',
      messageBn: 'ইংরেজি নামে সংখ্যা লেখা যাবে না। শুধু ইংরেজি অক্ষর ব্যবহার করুন।',
    };
  }
  if (HAS_BENGALI_RE.test(val)) {
    return {
      valid: false,
      messageEn: 'Mixed Bengali script detected. Enter this name in English letters only.',
      messageBn: 'বাংলা অক্ষর মিশ্রিত আছে। এই ঘরে শুধু ইংরেজি হরফে নাম লিখুন।',
    };
  }
  if (!ENGLISH_NAME_ALLOWED_RE.test(val)) {
    return {
      valid: false,
      messageEn: 'Use English letters (A–Z) and ordinary name punctuation only.',
      messageBn: 'শুধু ইংরেজি অক্ষর (A–Z) ও সাধারণ বিরামচিহ্ন ব্যবহার করুন।',
    };
  }
  return { valid: true };
}

export function validateBirthRegNo(raw: string): FieldValidationResult {
  const val = (raw || '').trim();
  if (!val) return { valid: true };
  if (!/^\d+$/.test(val)) {
    return {
      valid: false,
      messageEn: 'Use 17 ASCII digits (0–9) only without spaces, letters, or Bengali digits.',
      messageBn: 'শুধু ইংরেজি অঙ্কে (0–9) ১৭ ডিজিটের জন্ম নিবন্ধন নম্বর লিখুন (স্পেস বা অক্ষর ছাড়া)।',
    };
  }
  if (val.length !== 17) {
    return {
      valid: false,
      messageEn: `Online Birth Registration Number must be exactly 17 digits (currently ${val.length}).`,
      messageBn: `অনলাইন জন্ম নিবন্ধন নম্বর ঠিক ১৭ ডিজিটের হতে হবে (বর্তমানে ${val.length} ডিজিট)।`,
    };
  }
  return { valid: true };
}

export function validateParentNid(raw: string): FieldValidationResult {
  const val = (raw || '').trim();
  if (!val) return { valid: true };
  if (!/^\d+$/.test(val)) {
    return {
      valid: false,
      messageEn: 'NID must contain ASCII digits (0–9) only.',
      messageBn: 'এনআইডি নম্বরে শুধু ইংরেজি অঙ্ক (0–9) ব্যবহার করুন।',
    };
  }
  if (val.length !== 10 && val.length !== 17) {
    return {
      valid: false,
      messageEn: `NID must be 10 or 17 digits (currently ${val.length}).`,
      messageBn: `এনআইডি নম্বর ১০ অথবা ১৭ ডিজিটের হতে হবে (বর্তমানে ${val.length} ডিজিট)।`,
    };
  }
  return { valid: true };
}

export function validateAccountNumber(raw: string): FieldValidationResult {
  const val = (raw || '').trim();
  if (!val) return { valid: true };
  if (!/^\d+$/.test(val)) {
    return {
      valid: false,
      messageEn: 'Account number must use ASCII digits (0–9) only.',
      messageBn: 'হিসাব নম্বরে শুধু ইংরেজি অঙ্ক (0–9) লিখুন।',
    };
  }
  if (val.length < 11 || val.length > 17) {
    return {
      valid: false,
      messageEn: `Account number must be 11–17 digits on this form (currently ${val.length}).`,
      messageBn: `এই ফরমে হিসাব নম্বর ১১ থেকে ১৭ ডিজিটের হতে হবে (বর্তমানে ${val.length} ডিজিট)।`,
    };
  }
  return { valid: true };
}

export function validateDatePartsField(
  parts: DateParts,
  options?: { disallowFuture?: boolean; now?: Date }
): FieldValidationResult {
  const hasAny = Boolean(parts.day || parts.month || parts.year);
  if (!hasAny) return { valid: true };
  if (!parts.day || !parts.month || !parts.year) {
    return {
      valid: false,
      messageEn: 'Select day, month, and year completely.',
      messageBn: 'দিন, মাস ও সাল তিনটিই সম্পূর্ণভাবে নির্বাচন করুন।',
    };
  }
  if (!isValidCalendarDate(parts)) {
    return {
      valid: false,
      messageEn: 'Invalid calendar date for the selected month and year.',
      messageBn: 'নির্বাচিত মাস ও সালের জন্য এই তারিখটি বৈধ নয়।',
    };
  }
  if (options?.disallowFuture && isFutureDhakaDate(parts, options.now)) {
    return {
      valid: false,
      messageEn: 'Date of birth cannot be in the future.',
      messageBn: 'জন্ম তারিখ ভবিষ্যতের কোনো দিন হতে পারবে না।',
    };
  }
  return { valid: true };
}

// ---------- UI Components ----------

const BASE_INPUT =
  'w-full min-h-[44px] px-3 py-2 rounded-lg border bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors';

export interface ScriptAwareNameInputProps {
  id: string;
  label: string;
  script: 'bn' | 'en';
  locale: 'bn' | 'en';
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  required?: boolean;
  hint?: string;
  externalError?: string;
  uppercaseHint?: boolean;
  disabled?: boolean;
}

export const ScriptAwareNameInput: React.FC<ScriptAwareNameInputProps> = ({
  id,
  label,
  script,
  locale,
  value,
  onChange,
  placeholder,
  required,
  hint,
  externalError,
  uppercaseHint,
  disabled,
}) => {
  const [composing, setComposing] = useState(false);
  const validation = useMemo(() => {
    if (composing) return { valid: true };
    return script === 'bn' ? validateBanglaName(value) : validateEnglishName(value);
  }, [composing, script, value]);

  const errorText =
    externalError ||
    (!validation.valid
      ? locale === 'bn'
        ? validation.messageBn
        : validation.messageEn
      : undefined);

  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-slate-700 mb-1">
        {label}
        {required && <span className="text-red-600 ml-0.5">*</span>}
      </label>
      <input
        id={id}
        type="text"
        lang={script}
        value={value}
        disabled={disabled}
        onCompositionStart={() => setComposing(true)}
        onCompositionEnd={(e) => {
          setComposing(false);
          onChange(e.currentTarget.value);
        }}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(errorText)}
        aria-describedby={errorText ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={`${BASE_INPUT} ${
          errorText
            ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
            : 'border-slate-300 focus:border-[#075F53] focus:ring-[#075F53]/25'
        } ${uppercaseHint ? 'uppercase' : ''}`}
      />
      {errorText ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-red-700 flex items-start gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{errorText}</span>
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-[11px] text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
};

export interface DigitIdInputProps {
  id: string;
  label: string;
  locale: 'bn' | 'en';
  value: string;
  onChange: (next: string) => void;
  validator: (raw: string) => FieldValidationResult;
  placeholder?: string;
  required?: boolean;
  hint?: string;
  externalError?: string;
  disabled?: boolean;
}

/**
 * Digit identifier input that preserves leading zeros AND never silently truncates extra pasted digits.
 */
export const DigitIdInput: React.FC<DigitIdInputProps> = ({
  id,
  label,
  locale,
  value,
  onChange,
  validator,
  placeholder,
  required,
  hint,
  externalError,
  disabled,
}) => {
  const validation = useMemo(() => validator(value), [validator, value]);
  const errorText =
    externalError ||
    (!validation.valid
      ? locale === 'bn'
        ? validation.messageBn
        : validation.messageEn
      : undefined);

  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-slate-700 mb-1">
        {label}
        {required && <span className="text-red-600 ml-0.5">*</span>}
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        spellCheck={false}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(errorText)}
        aria-describedby={errorText ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={`${BASE_INPUT} font-mono tabular-nums tracking-wide ${
          errorText
            ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
            : 'border-slate-300 focus:border-[#075F53] focus:ring-[#075F53]/25'
        }`}
      />
      {errorText ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-red-700 flex items-start gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{errorText}</span>
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-[11px] text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
};

const MONTHS_BN = [
  '০১ — জানুয়ারি',
  '০২ — ফেব্রুয়ারি',
  '০৩ — মার্চ',
  '০৪ — এপ্রিল',
  '০৫ — মে',
  '০৬ — জুন',
  '০৭ — জুলাই',
  '০৮ — আগস্ট',
  '০৯ — সেপ্টেম্বর',
  '১০ — অক্টোবর',
  '১১ — নভেম্বর',
  '১২ — ডিসেম্বর',
];

const MONTHS_EN = [
  '01 — Jan',
  '02 — Feb',
  '03 — Mar',
  '04 — Apr',
  '05 — May',
  '06 — Jun',
  '07 — Jul',
  '08 — Aug',
  '09 — Sep',
  '10 — Oct',
  '11 — Nov',
  '12 — Dec',
];

export interface ThreePartDateSelectProps {
  idPrefix: string;
  label: string;
  locale: 'bn' | 'en';
  value: DateParts;
  onChange: (next: DateParts) => void;
  minYear: number;
  maxYear: number;
  disallowFuture?: boolean;
  required?: boolean;
  externalError?: string;
  disabled?: boolean;
}

export const ThreePartDateSelect: React.FC<ThreePartDateSelectProps> = ({
  idPrefix,
  label,
  locale,
  value,
  onChange,
  minYear,
  maxYear,
  disallowFuture = false,
  required = false,
  externalError,
  disabled = false,
}) => {
  const isBn = locale === 'bn';
  const yearNum = Number(value.year) || 0;
  const monthNum = Number(value.month) || 0;
  const maxDay = daysInCalendarMonth(yearNum, monthNum);

  const days = useMemo(
    () => Array.from({ length: maxDay }, (_, idx) => String(idx + 1).padStart(2, '0')),
    [maxDay]
  );

  const years = useMemo(() => {
    const out: string[] = [];
    for (let y = maxYear; y >= minYear; y -= 1) {
      out.push(String(y));
    }
    return out;
  }, [minYear, maxYear]);

  const validation = useMemo(
    () => validateDatePartsField(value, { disallowFuture }),
    [value, disallowFuture]
  );

  const errorText =
    externalError ||
    (!validation.valid ? (isBn ? validation.messageBn : validation.messageEn) : undefined);

  const updatePart = (field: keyof DateParts, nextVal: string) => {
    const updated: DateParts = { ...value, [field]: nextVal };
    // Clamp day if switching to a shorter month or non-leap February
    const nextMaxDay = daysInCalendarMonth(Number(updated.year) || 0, Number(updated.month) || 0);
    if (updated.day && Number(updated.day) > nextMaxDay) {
      updated.day = String(nextMaxDay).padStart(2, '0');
    }
    onChange(updated);
  };

  const selectClass = `w-full min-h-[44px] px-2 py-2 rounded-lg border bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 ${
    errorText
      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
      : 'border-slate-300 focus:border-[#075F53] focus:ring-[#075F53]/25'
  }`;

  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="block text-xs font-semibold text-slate-700 mb-1">
        {label}
        {required && <span className="text-red-600 ml-0.5">*</span>}
      </legend>
      <div className="grid grid-cols-3 gap-1.5">
        <div>
          <label htmlFor={`${idPrefix}-day`} className="sr-only">
            {isBn ? 'দিন' : 'Day'}
          </label>
          <select
            id={`${idPrefix}-day`}
            value={value.day}
            onChange={(e) => updatePart('day', e.target.value)}
            aria-invalid={Boolean(errorText)}
            className={selectClass}
          >
            <option value="">{isBn ? 'দিন' : 'Day'}</option>
            {days.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`${idPrefix}-month`} className="sr-only">
            {isBn ? 'মাস' : 'Month'}
          </label>
          <select
            id={`${idPrefix}-month`}
            value={value.month}
            onChange={(e) => updatePart('month', e.target.value)}
            aria-invalid={Boolean(errorText)}
            className={selectClass}
          >
            <option value="">{isBn ? 'মাস' : 'Month'}</option>
            {(isBn ? MONTHS_BN : MONTHS_EN).map((mLabel, idx) => {
              const code = String(idx + 1).padStart(2, '0');
              return (
                <option key={code} value={code}>
                  {mLabel}
                </option>
              );
            })}
          </select>
        </div>

        <div>
          <label htmlFor={`${idPrefix}-year`} className="sr-only">
            {isBn ? 'সাল' : 'Year'}
          </label>
          <select
            id={`${idPrefix}-year`}
            value={value.year}
            onChange={(e) => updatePart('year', e.target.value)}
            aria-invalid={Boolean(errorText)}
            className={selectClass}
          >
            <option value="">{isBn ? 'সাল' : 'Year'}</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>
      {errorText && (
        <p id={`${idPrefix}-error`} role="alert" className="mt-1 text-xs text-red-700 flex items-start gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{errorText}</span>
        </p>
      )}
    </fieldset>
  );
};
