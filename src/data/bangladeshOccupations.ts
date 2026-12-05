/**
 * Shared Searchable Localized Bangladesh Occupation List
 * Used by Father and Mother occupation inputs with custom entry support.
 */

export interface OccupationOption {
  id: string;
  labelBn: string;
  labelEn: string;
  aliases?: string[];
}

export const BANGLADESH_OCCUPATIONS: OccupationOption[] = [
  { id: 'farmer', labelBn: 'কৃষক', labelEn: 'Farmer / Agriculture', aliases: ['কৃষি', 'farming'] },
  { id: 'day_laborer', labelBn: 'দিনমজুর', labelEn: 'Day Laborer', aliases: ['মজুর', 'labor'] },
  { id: 'teacher', labelBn: 'শিক্ষক', labelEn: 'Teacher', aliases: ['শিক্ষিকা', 'teaching'] },
  { id: 'business', labelBn: 'ব্যবসায়ী', labelEn: 'Business / Trader', aliases: ['ব্যবসা', 'trader', 'merchant'] },
  { id: 'govt_service', labelBn: 'সরকারি চাকরিজীবী', labelEn: 'Government Service', aliases: ['সরকারি চাকরি', 'govt'] },
  { id: 'private_service', labelBn: 'বেসরকারি চাকরিজীবী', labelEn: 'Private Service', aliases: ['বেসরকারি চাকরি', 'private job'] },
  { id: 'worker', labelBn: 'শ্রমিক', labelEn: 'Worker / Factory Worker', aliases: ['গার্মেন্টস শ্রমিক', 'garments'] },
  { id: 'driver', labelBn: 'চালক', labelEn: 'Driver', aliases: ['ড্রাইভার', 'রিকশাচালক', 'অটোচালক'] },
  { id: 'fisherman', labelBn: 'মৎস্যজীবী', labelEn: 'Fisherman / Fisheries', aliases: ['জেলে', 'fishery'] },
  { id: 'expatriate', labelBn: 'প্রবাসী', labelEn: 'Expatriate / Migrant Worker', aliases: ['বিদেশ', 'remittance', 'overseas'] },
  { id: 'doctor', labelBn: 'চিকিৎসক', labelEn: 'Doctor / Physician', aliases: ['ডাক্তার', 'medical'] },
  { id: 'nurse_health', labelBn: 'নার্স / স্বাস্থ্যকর্মী', labelEn: 'Nurse / Health Worker', aliases: ['স্বাস্থ্যকর্মী'] },
  { id: 'engineer', labelBn: 'প্রকৌশলী', labelEn: 'Engineer', aliases: ['ইঞ্জিনিয়ার'] },
  { id: 'lawyer', labelBn: 'আইনজীবী', labelEn: 'Lawyer / Advocate', aliases: ['উকিল'] },
  { id: 'imam_religious', labelBn: 'ইমাম / ধর্মীয় শিক্ষক', labelEn: 'Imam / Religious Teacher', aliases: ['খতিব', 'পুরোহিত'] },
  { id: 'domestic_worker', labelBn: 'গৃহকর্মী', labelEn: 'Domestic Worker', aliases: ['house help'] },
  { id: 'tailor', labelBn: 'দর্জি', labelEn: 'Tailor', aliases: ['সেলাই', 'sewing'] },
  { id: 'carpenter_mason', labelBn: 'মিস্ত্রি (কাঠ/রাজ/ইলেকট্রিক)', labelEn: 'Technician / Mason / Carpenter', aliases: ['রাজমিস্ত্রি', 'কাঠমিস্ত্রি', 'ইলেকট্রিশিয়ান'] },
  { id: 'shopkeeper', labelBn: 'দোকানদার / ক্ষুদ্র ব্যবসায়ী', labelEn: 'Shopkeeper / Small Trader', aliases: ['দোকান'] },
  { id: 'small_craft', labelBn: 'কুটিরশিল্প / হস্তশিল্প', labelEn: 'Handicraft / Artisan', aliases: ['তাঁতী', 'কামার', 'কুমার'] },
  { id: 'retired', labelBn: 'অবসরপ্রাপ্ত', labelEn: 'Retired', aliases: ['পেনশনভোগী'] },
  { id: 'unemployed', labelBn: 'বেকার / কর্মহীন', labelEn: 'Unemployed', aliases: ['কর্মহীন'] },
  { id: 'other', labelBn: 'অন্যান্য', labelEn: 'Other', aliases: ['custom'] },
];

export function searchOccupations(query: string): OccupationOption[] {
  const norm = (query || '').trim().toLowerCase();
  if (!norm) return BANGLADESH_OCCUPATIONS;
  return BANGLADESH_OCCUPATIONS.filter(
    (occ) =>
      occ.labelBn.includes(query.trim()) ||
      occ.labelEn.toLowerCase().includes(norm) ||
      (occ.aliases || []).some((a) => a.toLowerCase().includes(norm) || a.includes(query.trim()))
  );
}
