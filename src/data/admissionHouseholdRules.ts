/**
 * Explicit Rule Table for Section 6: Household Socioeconomic Assessment (All 8 Rows)
 *
 * Guarantees:
 * 1. Explicit metadata for every printed answer across all 8 household rows:
 *    - Row 1: Member & Earner counts (`hhTotalMembers`, `hhEarningMembers`)
 *    - Row 2: School-age siblings & other scholarship (`hhStudyingSiblings`, `hhOtherScholarship`)
 *    - Row 3: Annual income bracket & annual expense (`hhAnnualIncomeBand`, `hhAnnualExpense`)
 *    - Row 4: Land ownership & microcredit (`hhLandBand`, `hhMicrocredit`)
 *    - Row 5: Housing structure & room count (`hhHouseType`, `hhRoomCount`)
 *    - Row 6: Sanitation, drinking water & electronics (`hhToiletType`, `hhWaterSource`, `hhElectronics`)
 *    - Row 7: Geographic area, chronic illness & parents' education reuse (`hhGeoArea`, `hhChronicDisease`)
 *    - Row 8: Government social safety-net cards (`hhSafetyNetCards`)
 * 2. Strict anti-fabrication rules:
 *    - NEVER derives whole household annual income from parents' earnings alone.
 *    - NEVER derives total school-age siblings from the school-only sibling table.
 *    - Rural/Urban presets (`গ্রামীণ` default / `শহুরে`) NEVER invent income, land, debt,
 *      chronic illness, government benefits, or utility ownership.
 *    - Provisional context suggestions are explicitly tagged `'preset_suggestion'` and
 *      NEVER printed onto the PDF until the user confirms (`'confirmed_suggestion'`) or edits (`'manual_override'`).
 * 3. Switching between Rural & Urban presets updates ONLY untouched suggestions; manual overrides
 *    and confirmed answers always survive.
 */

export type HouseholdPresetContext = 'rural' | 'urban';

export type HouseholdProvenance =
  | 'unknown'
  | 'reused_verified'
  | 'preset_suggestion'
  | 'confirmed_suggestion'
  | 'manual_override';

export type HouseholdFieldKey =
  | 'hhTotalMembers'
  | 'hhEarningMembers'
  | 'hhStudyingSiblings'
  | 'hhOtherScholarship'
  | 'hhAnnualIncomeBand'
  | 'hhAnnualExpense'
  | 'hhLandBand'
  | 'hhMicrocredit'
  | 'hhHouseType'
  | 'hhRoomCount'
  | 'hhToiletType'
  | 'hhWaterSource'
  | 'hhElectronics'
  | 'hhGeoArea'
  | 'hhChronicDisease'
  | 'hhSafetyNetCards';

export interface HouseholdFieldMeta {
  provenance: HouseholdProvenance;
  confirmed: boolean;
}

export type HouseholdMetaMap = Record<HouseholdFieldKey, HouseholdFieldMeta>;

export interface HouseholdRuleDefinition {
  row: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  field: HouseholdFieldKey;
  labelBn: string;
  labelEn: string;
  sourceFields: string[];
  calculationNoteBn: string;
  calculationNoteEn: string;
  /** Whether rural/urban preset may propose a PROVISIONAL (unprinted until confirmed) suggestion */
  supportsPresetSuggestion: boolean;
  ruralSuggestion?: string;
  urbanSuggestion?: string;
}

export const HOUSEHOLD_RULE_TABLE: HouseholdRuleDefinition[] = [
  // Row 1: Member & earner counts
  {
    row: 1,
    field: 'hhTotalMembers',
    labelBn: 'পরিবারের মোট সদস্য সংখ্যা',
    labelEn: 'Total household members',
    sourceFields: ['hhTotalMembers'],
    calculationNoteBn: 'সরাসরি পরিবারের মোট সদস্য সংখ্যা লিখুন (কোনো অনুমান করা হয় না)।',
    calculationNoteEn: 'Enter exact household headcount directly (never guessed).',
    supportsPresetSuggestion: false,
  },
  {
    row: 1,
    field: 'hhEarningMembers',
    labelBn: 'আয়ক্ষম সদস্য সংখ্যা',
    labelEn: 'Earning members',
    sourceFields: ['hhEarningMembers'],
    calculationNoteBn: 'পরিবারের সকল আয়ক্ষম সদস্যের প্রকৃত সংখ্যা নির্বাচন করুন।',
    calculationNoteEn: 'Select actual count of all earning members in the household.',
    supportsPresetSuggestion: false,
  },
  // Row 2: School-age siblings & other scholarship
  {
    row: 2,
    field: 'hhStudyingSiblings',
    labelBn: 'অধ্যয়নরত ভাই-বোনের সংখ্যা',
    labelEn: 'School-going siblings',
    sourceFields: ['hhStudyingSiblings'],
    calculationNoteBn: 'শুধু এই বিদ্যালয়ের ভাই-বোনের তালিকা থেকে এটি হিসাব করা হয় না — অন্যান্য প্রতিষ্ঠানে পড়ুয়া ভাই-বোনসহ মোট সংখ্যা বেছে নিন।',
    calculationNoteEn: 'Never derived from the same-school sibling table alone — include siblings studying at all institutions.',
    supportsPresetSuggestion: false,
  },
  {
    row: 2,
    field: 'hhOtherScholarship',
    labelBn: 'অন্য কোনো সরকারি/বেসরকারি বৃত্তি',
    labelEn: 'Other scholarship received',
    sourceFields: ['hhOtherScholarship'],
    calculationNoteBn: 'জানা না থাকলে ফাঁকা রাখুন; অজানা মানে “না” নয়।',
    calculationNoteEn: 'Leave blank if unknown; unknown is distinct from “No”.',
    supportsPresetSuggestion: false,
  },
  // Row 3: Annual income & expense
  {
    row: 3,
    field: 'hhAnnualIncomeBand',
    labelBn: 'পরিবারের মোট বার্ষিক আয়',
    labelEn: 'Total annual household income bracket',
    sourceFields: ['hhAnnualIncomeBand'],
    calculationNoteBn: 'শুধু পিতা-মাতার আয় থেকে পুরো পরিবারের বার্ষিক আয় নির্ধারণ করা হয় না (অন্যান্য সদস্যের আয় থাকতে পারে)।',
    calculationNoteEn: 'Never auto-derived from parents’ income alone, as other household earners may contribute.',
    supportsPresetSuggestion: false,
  },
  {
    row: 3,
    field: 'hhAnnualExpense',
    labelBn: 'পরিবারের আনুমানিক বার্ষিক ব্যয়',
    labelEn: 'Estimated annual household expense',
    sourceFields: ['hhAnnualExpense'],
    calculationNoteBn: 'প্রকৃত বা অভিভাবক-প্রদত্ত বার্ষিক ব্যয় লিখুন।',
    calculationNoteEn: 'Enter guardian-reported annual household expense.',
    supportsPresetSuggestion: false,
  },
  // Row 4: Land & microcredit
  {
    row: 4,
    field: 'hhLandBand',
    labelBn: 'বসতভিটা ও আবাদি জমির পরিমাণ',
    labelEn: 'Land / homestead ownership bracket',
    sourceFields: ['hhLandBand'],
    calculationNoteBn: 'গ্রামীণ বা শহুরে প্রেক্ষাপট থেকে জমির মালিকানা অনুমান করা হয় না।',
    calculationNoteEn: 'Rural/urban context never assumes land ownership; confirm directly.',
    supportsPresetSuggestion: false,
  },
  {
    row: 4,
    field: 'hhMicrocredit',
    labelBn: 'ক্ষুদ্রঋণ / এনজিও ঋণ আছে কি না',
    labelEn: 'Microcredit / NGO loan',
    sourceFields: ['hhMicrocredit'],
    calculationNoteBn: 'ঋণের তথ্য কখনোই অনুমান করা হয় না।',
    calculationNoteEn: 'Debt/microcredit status is never inferred from context.',
    supportsPresetSuggestion: false,
  },
  // Row 5: Housing & rooms
  {
    row: 5,
    field: 'hhHouseType',
    labelBn: 'বসতবাড়ির ধরন',
    labelEn: 'Housing structure type',
    sourceFields: ['hhHouseType'],
    calculationNoteBn: 'গ্রামীণ/শহুরে প্রেক্ষাপটে সম্ভাব্য ধরন সাজেশন দেওয়া হয় — নিশ্চিত না করলে প্রিন্ট হবে না।',
    calculationNoteEn: 'Rural/urban preset offers an editable provisional suggestion — never printed until confirmed.',
    supportsPresetSuggestion: true,
    ruralSuggestion: 'tin',
    urbanSuggestion: 'pucca',
  },
  {
    row: 5,
    field: 'hhRoomCount',
    labelBn: 'কক্ষ সংখ্যা',
    labelEn: 'Number of rooms',
    sourceFields: ['hhRoomCount'],
    calculationNoteBn: 'প্রকৃত কক্ষ সংখ্যা লিখুন।',
    calculationNoteEn: 'Enter actual number of living rooms.',
    supportsPresetSuggestion: false,
  },
  // Row 6: Sanitation, water, electronics
  {
    row: 6,
    field: 'hhToiletType',
    labelBn: 'স্যানিটেশন / টয়লেটের ধরন',
    labelEn: 'Sanitation / toilet type',
    sourceFields: ['hhToiletType'],
    calculationNoteBn: 'গ্রামীণ/শহুরে প্রেক্ষাপটে সম্ভাব্য সাজেশন দেওয়া হয় — নিশ্চিত না করলে প্রিন্ট হবে না।',
    calculationNoteEn: 'Context provides an unconfirmed suggestion only — confirm or edit before printing.',
    supportsPresetSuggestion: true,
    ruralSuggestion: 'semi_pucca',
    urbanSuggestion: 'pucca',
  },
  {
    row: 6,
    field: 'hhWaterSource',
    labelBn: 'পানীয় জলের উৎস',
    labelEn: 'Drinking water source',
    sourceFields: ['hhWaterSource'],
    calculationNoteBn: 'গ্রামীণ (নলকূপ) বা শহুরে (সরবরাহ লাইন) সাময়িক সাজেশন — নিশ্চিত না করলে প্রিন্ট হবে না।',
    calculationNoteEn: 'Context suggests tubewell (rural) or supply water (urban) provisionally — never printed unconfirmed.',
    supportsPresetSuggestion: true,
    ruralSuggestion: 'tubewell',
    urbanSuggestion: 'supply',
  },
  {
    row: 6,
    field: 'hhElectronics',
    labelBn: 'ইলেকট্রনিক্স / গৃহস্থালি সামগ্রী',
    labelEn: 'Household electronics',
    sourceFields: ['hhElectronics'],
    calculationNoteBn: 'মালিকানা কখনোই গ্রামীণ/শহুরে প্রেক্ষাপট থেকে অনুমান করা হয় না।',
    calculationNoteEn: 'Asset ownership is never guessed from rural/urban context.',
    supportsPresetSuggestion: false,
  },
  // Row 7: Geographic area, chronic disease & parents' education reuse
  {
    row: 7,
    field: 'hhGeoArea',
    labelBn: 'ভৌগোলিক এলাকা',
    labelEn: 'Geographic terrain',
    sourceFields: ['hhGeoArea'],
    calculationNoteBn: 'সমতল সাময়িক সাজেশন হিসেবে দেখানো হয়; পাহাড়/হাওর/চর/উপকূল হলে পরিবর্তন করুন। পিতা-মাতার শিক্ষাগত যোগ্যতা সেকশন ২ থেকে সরাসরি পুনর্ব্যবহৃত হয়।',
    calculationNoteEn: 'Plain land shown as provisional context suggestion; edit for hill/haor/char/coastal. Parents’ education is reused directly from Section 2.',
    supportsPresetSuggestion: true,
    ruralSuggestion: 'plain',
    urbanSuggestion: 'plain',
  },
  {
    row: 7,
    field: 'hhChronicDisease',
    labelBn: 'পরিবারে দীর্ঘমেয়াদি অসুস্থতা / প্রতিবন্ধিতা',
    labelEn: 'Chronic illness or disability in household',
    sourceFields: ['hhChronicDisease'],
    calculationNoteBn: 'স্বাস্থ্য বা প্রতিবন্ধিতার তথ্য কখনোই অনুমান করা হয় না।',
    calculationNoteEn: 'Health and disability status are never guessed.',
    supportsPresetSuggestion: false,
  },
  // Row 8: Government safety-net benefits
  {
    row: 8,
    field: 'hhSafetyNetCards',
    labelBn: 'সরকারি সামাজিক নিরাপত্তা কর্মসূচি / কার্ড',
    labelEn: 'Government social safety-net benefits',
    sourceFields: ['hhSafetyNetCards'],
    calculationNoteBn: 'সরকারি ভাতা বা কার্ড প্রাপ্তি কখনোই অনুমান করা হয় না; নিশ্চিত না হলে ফাঁকা রাখুন।',
    calculationNoteEn: 'Receipt of government benefits is never inferred; leave blank if unknown.',
    supportsPresetSuggestion: false,
  },
];

export function createInitialHouseholdMeta(): HouseholdMetaMap {
  const map = {} as HouseholdMetaMap;
  for (const rule of HOUSEHOLD_RULE_TABLE) {
    if (rule.supportsPresetSuggestion) {
      map[rule.field] = { provenance: 'preset_suggestion', confirmed: false };
    } else {
      map[rule.field] = { provenance: 'unknown', confirmed: false };
    }
  }
  return map;
}

export interface HouseholdValuesSlice {
  hhTotalMembers: string;
  hhEarningMembers: '' | '1' | '2' | '3_plus';
  hhStudyingSiblings: '' | 'none' | '1' | '2' | '2_plus';
  hhOtherScholarship: '' | 'yes' | 'no';
  hhAnnualIncomeBand: '' | 'under_1l' | '1_2l' | '2_3l' | '3l_plus';
  hhAnnualExpense: string;
  hhLandBand: '' | 'landless' | '1_5' | '6_10' | '10_plus';
  hhMicrocredit: '' | 'yes' | 'no';
  hhHouseType: '' | 'pucca' | 'semi_pucca' | 'tin' | 'kacha';
  hhRoomCount: string;
  hhToiletType: '' | 'pucca' | 'semi_pucca' | 'kacha';
  hhWaterSource: '' | 'tubewell' | 'supply' | 'other';
  hhElectronics: string[];
  hhGeoArea: '' | 'plain' | 'hill' | 'haor' | 'char' | 'coastal';
  hhChronicDisease: '' | 'yes' | 'no';
  hhSafetyNetCards: string[];
}

export function getPresetSuggestions(
  preset: HouseholdPresetContext
): Partial<Pick<HouseholdValuesSlice, 'hhHouseType' | 'hhToiletType' | 'hhWaterSource' | 'hhGeoArea'>> {
  if (preset === 'urban') {
    return {
      hhHouseType: 'pucca',
      hhToiletType: 'pucca',
      hhWaterSource: 'supply',
      hhGeoArea: 'plain',
    };
  }
  return {
    hhHouseType: 'tin',
    hhToiletType: 'semi_pucca',
    hhWaterSource: 'tubewell',
    hhGeoArea: 'plain',
  };
}

/**
 * Switches Rural <-> Urban working preset, updating ONLY untouched `preset_suggestion`
 * fields while preserving every `manual_override` and `confirmed_suggestion`.
 */
export function applyHouseholdPresetSwitch<T extends HouseholdValuesSlice>(
  current: T,
  currentMeta: HouseholdMetaMap,
  nextPreset: HouseholdPresetContext
): { nextValues: T; nextMeta: HouseholdMetaMap } {
  const suggestions = getPresetSuggestions(nextPreset);
  const nextValues = { ...current };
  const nextMeta: HouseholdMetaMap = { ...currentMeta };

  (Object.keys(suggestions) as Array<keyof typeof suggestions>).forEach((field) => {
    const meta = nextMeta[field];
    if (!meta || meta.provenance === 'preset_suggestion' || meta.provenance === 'unknown') {
      (nextValues as Record<string, unknown>)[field] = suggestions[field];
      nextMeta[field] = { provenance: 'preset_suggestion', confirmed: false };
    }
  });

  return { nextValues, nextMeta };
}

/**
 * Returns whether a household field is permitted to print onto the PDF.
 * Unconfirmed `preset_suggestion` values are NEVER printed!
 */
export function isHouseholdFieldPrintable(
  field: HouseholdFieldKey,
  metaMap?: Partial<HouseholdMetaMap>
): boolean {
  if (!metaMap || !metaMap[field]) {
    // Legacy payloads without metaMap (e.g. unit tests directly constructing filled forms) print explicitly set values
    return true;
  }
  const meta = metaMap[field]!;
  if (meta.provenance === 'preset_suggestion' && !meta.confirmed) {
    return false;
  }
  return true;
}

export function getUnresolvedHouseholdFields(
  values: HouseholdValuesSlice,
  metaMap: HouseholdMetaMap
): Array<{ field: HouseholdFieldKey; row: number; reason: 'confirm_suggestion' | 'missing_info' }> {
  const unresolved: Array<{ field: HouseholdFieldKey; row: number; reason: 'confirm_suggestion' | 'missing_info' }> = [];
  for (const rule of HOUSEHOLD_RULE_TABLE) {
    const meta = metaMap[rule.field];
    const val = values[rule.field];
    const isEmpty = Array.isArray(val) ? val.length === 0 : !String(val || '').trim();
    if (meta?.provenance === 'preset_suggestion' && !meta.confirmed) {
      unresolved.push({ field: rule.field, row: rule.row, reason: 'confirm_suggestion' });
    } else if (isEmpty) {
      unresolved.push({ field: rule.field, row: rule.row, reason: 'missing_info' });
    }
  }
  return unresolved;
}
