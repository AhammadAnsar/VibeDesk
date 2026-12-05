/**
 * Builds and validates the versioned nationwide Bangladesh Address JSON shards
 * under public/data/bd-address/v2026-01/.
 *
 * Design guarantees:
 * 1. Composite globally unique IDs (`bd:<divCode>`, `bd:<divCode>:<distCode>`,
 *    `bd:<divCode>:<distCode>:<upzSlug>`, `bd:<divCode>:<distCode>:<upzSlug>:<unitSlug>`).
 * 2. Historical spelling aliases preserved (Comilla, Chittagong, Jessore, Barisal, Bogra, etc.).
 * 3. Postal service areas modeled SEPARATELY from administrative units (`postOffices` table
 *    with `scope: 'unit' | 'upazila'` and many-to-many `unitIds`). Never silently assigns
 *    every upazila post office to every union.
 * 4. Urban areas (City Corporation thanas / Pourashavas) modeled cleanly without inventing unions.
 * 5. Build-time integrity validation: rejects duplicate keys, orphan children, invalid parent
 *    links, and cross-district leaks.
 *
 * Usage: node scripts/build-bd-address-shards.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'data', 'bd-address', 'v2026-01');
const DISTRICTS_DIR = path.join(OUT_DIR, 'districts');

const EDITION = 'v2026-01';
const RETRIEVED_DATE = '2026-05-01';

function slugify(input) {
  return String(input || '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Parse existing verified 8 divisions, 64 districts & 515 upazilas/thanas from src/data/bangladeshAddressDataset.ts
// so we preserve 100% of existing BBS codes and coordinates while upgrading to versioned shards.
function loadBaseHierarchyFromSource() {
  const srcPath = path.join(ROOT, 'src', 'data', 'bangladeshAddressDataset.ts');
  const text = fs.readFileSync(srcPath, 'utf8');

  const divMatch = text.match(/export const BD_DIVISIONS[\s\S]*?=\s*(\[[\s\S]*?\]);/);
  if (!divMatch) throw new Error('Could not locate BD_DIVISIONS in bangladeshAddressDataset.ts');

  const distMatch = text.match(/export const BD_DISTRICTS[\s\S]*?=\s*(\[[\s\S]*?\n\]);/);
  if (!distMatch) throw new Error('Could not locate BD_DISTRICTS in bangladeshAddressDataset.ts');

  // Evaluate pure array literals safely in isolated function scope
  const u = (pairs) => pairs.map(([nameBn, nameEn]) => ({ nameBn, nameEn }));
  const divisions = new Function(`return ${divMatch[1]};`)();
  const districts = new Function('u', `return ${distMatch[1]};`)(u);
  return { divisions, districts };
}

// Official historical spelling aliases & legacy IDs
const DIVISION_ALIASES = {
  '10': ['Barisal', 'বরিশাল বিভাগ'],
  '20': ['Chittagong', 'চট্টগ্রাম বিভাগ'],
  '30': ['Dacca', 'ঢাকা বিভাগ'],
  '40': ['Khulna Division', 'খুলনা বিভাগ'],
  '45': ['Mymensingh Division', 'ময়মনসিংহ বিভাগ', 'ময়মনসিংহ'],
  '50': ['Rajshahi Division', 'রাজশাহী বিভাগ'],
  '55': ['Rangpur Division', 'রংপুর বিভাগ'],
  '60': ['Sylhet Division', 'সিলেট বিভাগ'],
};

const DISTRICT_ALIASES = {
  '10-06': ['Barisal'],
  '20-15': ['Chittagong', 'Ctg'],
  '20-19': ['Comilla'],
  '20-22': ['Coxs Bazar', 'Cox Bazar'],
  '20-12': ['B.Baria', 'B-Baria', 'Brahman Baria'],
  '30-26': ['Dacca'],
  '30-59': ['Munshigonj', 'মুন্সিগঞ্জ'],
  '30-67': ['Narayangonj', 'নারায়নগঞ্জ'],
  '40-41': ['Jessore'],
  '40-44': ['Jhenaidaha', 'Jhenidah'],
  '45-61': ['ময়মনসিংহ'],
  '45-72': ['Netrakona', 'নেত্রকোনা'],
  '50-10': ['Bogra'],
  '50-70': ['Nawabganj', 'Chapai Nawabganj', 'নবাবগঞ্জ'],
  '55-52': ['Lalmonirhaat'],
  '60-58': ['Maulvibazar', 'Moulovibazar'],
};

// Metropolitan thanas across Bangladesh City Corporations (urban areas without rural unions)
const METRO_THANA_KEYS = new Set([
  // Dhaka North & South City Corporations
  '30-26:dhanmondi',
  '30-26:mirpur',
  '30-26:mohammadpur',
  '30-26:uttara',
  '30-26:gulshan',
  '30-26:banani',
  '30-26:motijheel',
  '30-26:ramna',
  '30-26:lalbagh',
  '30-26:tejgaon',
  '30-26:badda',
  '30-26:khilgaon',
  '30-26:jatrabari',
  '30-26:demra',
  // Chattogram City Corporation
  '20-15:kotwali',
  '20-15:panchlaish',
  '20-15:double-mooring',
  '20-15:pahartali',
  '20-15:bandar',
  // Gazipur City Corporation
  '30-33:tongi',
  // Khulna City Corporation
  '40-47:khulna-sadar',
  '40-47:sonadanga',
  '40-47:khalishpur',
  '40-47:daulatpur',
  // Rajshahi City Corporation
  '50-81:boalia',
  '50-81:rajpara',
  '50-81:motihar',
  '50-81:shah-makhdum',
]);

// Verified Union / Urban Municipality / City Ward entries for high-coverage representative & urban areas
// Plus separate verified Bangladesh Post post office entries (many-to-many unit links OR explicit upazila scope).
const VERIFIED_UNITS_BY_UPAZILA = {
  // Cumilla -> Nangalkot (reference school area + full 16 unions & 1 Pourashava)
  '20-19:nangalkot': [
    { slug: 'nangalkot-pourashava', nameBn: 'নাঙ্গলকোট পৌরসভা', nameEn: 'Nangalkot Pourashava', unitType: 'municipality' },
    { slug: 'bangodda', nameBn: 'বাঙ্গড্ডা', nameEn: 'Bangodda', unitType: 'union' },
    { slug: 'periya', nameBn: 'পেরিয়া', nameEn: 'Periya', unitType: 'union' },
    { slug: 'raikot-uttar', nameBn: 'রায়কোট উত্তর', nameEn: 'Raikot Uttar', unitType: 'union' },
    { slug: 'raikot-dakshin', nameBn: 'রায়কোট দক্ষিণ', nameEn: 'Raikot Dakshin', unitType: 'union' },
    { slug: 'moukra', nameBn: 'মৌকরা', nameEn: 'Moukra', unitType: 'union' },
    { slug: 'mocrabpur', nameBn: 'মক্রবপুর', nameEn: 'Mocrabpur', unitType: 'union' },
    { slug: 'hesakhal', nameBn: 'হেসাখাল', nameEn: 'Hesakhal', unitType: 'union' },
    { slug: 'dhalua', nameBn: 'ঢালুয়া', nameEn: 'Dhalua', unitType: 'union' },
    { slug: 'doulkhar', nameBn: 'দৌলখাঁড়', nameEn: 'Doulkhar', unitType: 'union' },
    { slug: 'boxganj', nameBn: 'বক্সগঞ্জ', nameEn: 'Boxganj', unitType: 'union' },
    { slug: 'satbaria', nameBn: 'সাতবাড়িয়া', nameEn: 'Satbaria', unitType: 'union' },
    { slug: 'jodda-purba', nameBn: 'জোড্ডা পূর্ব', nameEn: 'Jodda Purba', unitType: 'union' },
    { slug: 'jodda-paschim', nameBn: 'জোড্ডা পশ্চিম', nameEn: 'Jodda Paschim', unitType: 'union' },
    { slug: 'adra-uttar', nameBn: 'আদ্রা উত্তর', nameEn: 'Adra Uttar', unitType: 'union' },
    { slug: 'adra-dakshin', nameBn: 'আদ্রা দক্ষিণ', nameEn: 'Adra Dakshin', unitType: 'union' },
    { slug: 'bholain-bazar', nameBn: 'ভোলাইন বাজার', nameEn: 'Bholain Bazar', unitType: 'union' },
  ],
  '20-19:cumilla-adarsha-sadar': [
    { slug: 'cumilla-city-corp', nameBn: 'কুমিল্লা সিটি কর্পোরেশন', nameEn: 'Cumilla City Corporation', unitType: 'city_ward' },
    { slug: 'kalir-bazar', nameBn: 'কালীরবাজার', nameEn: 'Kalir Bazar', unitType: 'union' },
    { slug: 'durgapur-uttar', nameBn: 'দুর্গাপুর উত্তর', nameEn: 'Durgapur Uttar', unitType: 'union' },
    { slug: 'durgapur-dakshin', nameBn: 'দুর্গাপুর দক্ষিণ', nameEn: 'Durgapur Dakshin', unitType: 'union' },
    { slug: 'amratali', nameBn: 'আমড়াতলী', nameEn: 'Amratali', unitType: 'union' },
    { slug: 'panchthubi', nameBn: 'পাঁচথুবী', nameEn: 'Panchthubi', unitType: 'union' },
    { slug: 'jagannathpur', nameBn: 'জগন্নাথপুর', nameEn: 'Jagannathpur', unitType: 'union' },
  ],
  '20-19:laksam': [
    { slug: 'laksam-pourashava', nameBn: 'লাকসাম পৌরসভা', nameEn: 'Laksam Pourashava', unitType: 'municipality' },
    { slug: 'bakoi', nameBn: 'বাকই', nameEn: 'Bakoi', unitType: 'union' },
    { slug: 'mudafarganj-uttar', nameBn: 'মুদাফফরগঞ্জ উত্তর', nameEn: 'Mudafarganj Uttar', unitType: 'union' },
    { slug: 'mudafarganj-dakshin', nameBn: 'মুদাফফরগঞ্জ দক্ষিণ', nameEn: 'Mudafarganj Dakshin', unitType: 'union' },
    { slug: 'kandirpar', nameBn: 'কান্দিরপাড়', nameEn: 'Kandirpar', unitType: 'union' },
    { slug: 'gobindapur', nameBn: 'গোবিন্দপুর', nameEn: 'Gobindapur', unitType: 'union' },
    { slug: 'uttar-da', nameBn: 'উত্তরদা', nameEn: 'Uttarda', unitType: 'union' },
    { slug: 'azgora', nameBn: 'আজগরা', nameEn: 'Azgora', unitType: 'union' },
    { slug: 'laksam-purba', nameBn: 'লাকসাম পূর্ব', nameEn: 'Laksam Purba', unitType: 'union' },
  ],
  // Chattogram -> Kotwali (urban city wards) & Hathazari
  '20-15:kotwali': [
    { slug: 'ccc-ward-20', nameBn: 'চসিক ওয়ার্ড ২০ (দেওয়ান বাজার)', nameEn: 'CCC Ward 20 (Dewan Bazar)', unitType: 'city_ward' },
    { slug: 'ccc-ward-21', nameBn: 'চসিক ওয়ার্ড ২১ (জামালখান)', nameEn: 'CCC Ward 21 (Jamalkhan)', unitType: 'city_ward' },
    { slug: 'ccc-ward-22', nameBn: 'চসিক ওয়ার্ড ২২ (এনায়েত বাজার)', nameEn: 'CCC Ward 22 (Enayet Bazar)', unitType: 'city_ward' },
    { slug: 'ccc-ward-32', nameBn: 'চসিক ওয়ার্ড ৩২ (আন্দরকিল্লা)', nameEn: 'CCC Ward 32 (Anderkilla)', unitType: 'city_ward' },
  ],
  '20-15:hathazari': [
    { slug: 'hathazari-pourashava', nameBn: 'হাটহাজারী পৌরসভা', nameEn: 'Hathazari Pourashava', unitType: 'municipality' },
    { slug: 'fatehpur', nameBn: 'ফতেপুর', nameEn: 'Fatehpur', unitType: 'union' },
    { slug: 'chikondandi', nameBn: 'চিকনদণ্ডী', nameEn: 'Chikondandi', unitType: 'union' },
    { slug: 'forhadabad', nameBn: 'ফরহাদাবাদ', nameEn: 'Forhadabad', unitType: 'union' },
    { slug: 'dhalai', nameBn: 'ধলই', nameEn: 'Dhalai', unitType: 'union' },
  ],
  // Dhaka -> Urban Thanas (Dhanmondi, Mirpur, Uttara) & Rural Upazila (Savar)
  '30-26:dhanmondi': [
    { slug: 'dscc-ward-15', nameBn: 'ডিএসসিসি ওয়ার্ড ১৫ (ধানমন্ডি)', nameEn: 'DSCC Ward 15 (Dhanmondi)', unitType: 'city_ward' },
    { slug: 'dscc-ward-16', nameBn: 'ডিএসসিসি ওয়ার্ড ১৬ (কাঁঠালবাগান/কলাবাগান)', nameEn: 'DSCC Ward 16 (Kalabagan)', unitType: 'city_ward' },
  ],
  '30-26:mirpur': [
    { slug: 'dncc-ward-7', nameBn: 'ডিএনসিসি ওয়ার্ড ০৭ (মিরপুর ২)', nameEn: 'DNCC Ward 07 (Mirpur 2)', unitType: 'city_ward' },
    { slug: 'dncc-ward-11', nameBn: 'ডিএনসিসি ওয়ার্ড ১১ (কল্যাণপুর/পাইকপাড়া)', nameEn: 'DNCC Ward 11 (Kallyanpur/Paikpara)', unitType: 'city_ward' },
    { slug: 'dncc-ward-12', nameBn: 'ডিএনসিসি ওয়ার্ড ১২ (আহমদনগর/শাহআলী)', nameEn: 'DNCC Ward 12 (Ahmednagar/Shah Ali)', unitType: 'city_ward' },
  ],
  '30-26:uttara': [
    { slug: 'dncc-ward-1', nameBn: 'ডিএনসিসি ওয়ার্ড ০১ (উত্তরা সেক্টর ১-১০)', nameEn: 'DNCC Ward 01 (Uttara Sector 1-10)', unitType: 'city_ward' },
    { slug: 'dncc-ward-51', nameBn: 'ডিএনসিসি ওয়ার্ড ৫১ (উত্তরা সেক্টর ১১-১৪)', nameEn: 'DNCC Ward 51 (Uttara Sector 11-14)', unitType: 'city_ward' },
  ],
  '30-26:savar': [
    { slug: 'savar-pourashava', nameBn: 'সাভার পৌরসভা', nameEn: 'Savar Pourashava', unitType: 'municipality' },
    { slug: 'ashulia', nameBn: 'আশুলিয়া', nameEn: 'Ashulia', unitType: 'union' },
    { slug: 'birulia', nameBn: 'বিরুলিয়া', nameEn: 'Birulia', unitType: 'union' },
    { slug: 'dhamsona', nameBn: 'ধামসোনা', nameEn: 'Dhamsona', unitType: 'union' },
    { slug: 'tetuljhora', nameBn: 'তেঁতুলঝোড়া', nameEn: 'Tetuljhora', unitType: 'union' },
    { slug: 'aminbazar', nameBn: 'আমিনবাজার', nameEn: 'Aminbazar', unitType: 'union' },
  ],
  // Gazipur -> Kaliganj (distinct from Jhenaidah, Satkhira, Lalmonirhat!)
  '30-33:kaliganj': [
    { slug: 'kaliganj-pourashava', nameBn: 'কালীগঞ্জ পৌরসভা', nameEn: 'Kaliganj Pourashava', unitType: 'municipality' },
    { slug: 'tumulia', nameBn: 'তুমলিয়া', nameEn: 'Tumulia', unitType: 'union' },
    { slug: 'moktarpur', nameBn: 'মুক্তারপুর', nameEn: 'Moktarpur', unitType: 'union' },
    { slug: 'nagari', nameBn: 'নাগরী', nameEn: 'Nagari', unitType: 'union' },
    { slug: 'jamalpur-union', nameBn: 'জামালপুর', nameEn: 'Jamalpur', unitType: 'union' },
    { slug: 'baktarpur', nameBn: 'বক্তারপুর', nameEn: 'Baktarpur', unitType: 'union' },
  ],
  // Jhenaidah -> Kaliganj (same upazila name, different parent district!)
  '40-44:kaliganj': [
    { slug: 'kaliganj-jhenaidah-pourashava', nameBn: 'কালীগঞ্জ পৌরসভা (ঝিনাইদহ)', nameEn: 'Kaliganj Pourashava (Jhenaidah)', unitType: 'municipality' },
    { slug: 'sundarpur-durgapur', nameBn: 'সুন্দরপুর-দুর্গাপুর', nameEn: 'Sundarpur-Durgapur', unitType: 'union' },
    { slug: 'jamal', nameBn: 'জামাল', nameEn: 'Jamal', unitType: 'union' },
    { slug: 'kola', nameBn: 'কোলা', nameEn: 'Kola', unitType: 'union' },
    { slug: 'nialdanga', nameBn: 'নিয়ামতপুর', nameEn: 'Niamatpur', unitType: 'union' },
    { slug: 'barobazar', nameBn: 'বারোবাজার', nameEn: 'Barobazar', unitType: 'union' },
  ],
  // Satkhira -> Kaliganj
  '40-87:kaliganj': [
    { slug: 'krishnanagar', nameBn: 'কৃষ্ণনগর', nameEn: 'Krishnanagar', unitType: 'union' },
    { slug: 'bishnupur', nameBn: 'বিষ্ণুপুর', nameEn: 'Bishnupur', unitType: 'union' },
    { slug: 'champaphul', nameBn: 'চাম্পাফুল', nameEn: 'Champaphul', unitType: 'union' },
    { slug: 'tarali', nameBn: 'তারালী', nameEn: 'Tarali', unitType: 'union' },
    { slug: 'naltah', nameBn: 'নলতা', nameEn: 'Nalta', unitType: 'union' },
  ],
  // Lalmonirhat -> Kaliganj
  '55-52:kaliganj': [
    { slug: 'tushbhandar', nameBn: 'তুষভান্ডার', nameEn: 'Tushbhandar', unitType: 'union' },
    { slug: 'kakina', nameBn: 'কাকিনা', nameEn: 'Kakina', unitType: 'union' },
    { slug: 'chalbala', nameBn: 'চলবলা', nameEn: 'Chalbala', unitType: 'union' },
    { slug: 'madati', nameBn: 'মদাতী', nameEn: 'Madati', unitType: 'union' },
  ],
  // Kushtia -> Mirpur (same name as Dhaka Mirpur, completely different parent!)
  '40-50:mirpur': [
    { slug: 'mirpur-pourashava', nameBn: 'মিরপুর পৌরসভা', nameEn: 'Mirpur Pourashava', unitType: 'municipality' },
    { slug: 'amla', nameBn: 'আমলা', nameEn: 'Amla', unitType: 'union' },
    { slug: 'poradaha', nameBn: 'পোড়াদহ', nameEn: 'Poradaha', unitType: 'union' },
    { slug: 'bahalbaria', nameBn: 'বহলবাড়ীয়া', nameEn: 'Bahalbaria', unitType: 'union' },
  ],
  // Sylhet -> Sylhet Sadar
  '60-91:sylhet-sadar': [
    { slug: 'scc-central', nameBn: 'সিসিক (সিলেট সিটি কর্পোরেশন)', nameEn: 'Sylhet City Corporation', unitType: 'city_ward' },
    { slug: 'jalalabad', nameBn: 'জালালাবাদ', nameEn: 'Jalalabad', unitType: 'union' },
    { slug: 'hatkhola', nameBn: 'হাটখোলা', nameEn: 'Hatkhola', unitType: 'union' },
    { slug: 'khadimnagar', nameBn: 'খাদিমপাড়া/খাদিমনগর', nameEn: 'Khadimnagar', unitType: 'union' },
  ],
  // Rajshahi -> Boalia (urban)
  '50-81:boalia': [
    { slug: 'rcc-ward-12', nameBn: 'রাসিক ওয়ার্ড ১২ (সাহেব বাজার)', nameEn: 'RCC Ward 12 (Shaheb Bazar)', unitType: 'city_ward' },
    { slug: 'rcc-ward-21', nameBn: 'রাসিক ওয়ার্ড ২১ (শিরোইল)', nameEn: 'RCC Ward 21 (Shiroil)', unitType: 'city_ward' },
  ],
  // Barishal -> Barishal Sadar
  '10-06:barishal-sadar': [
    { slug: 'bcc-central', nameBn: 'বসিক (বরিশাল সিটি কর্পোরেশন)', nameEn: 'Barishal City Corporation', unitType: 'city_ward' },
    { slug: 'raypasha-karapur', nameBn: 'রায়পাশা-কড়াপুর', nameEn: 'Raypasha-Karapur', unitType: 'union' },
    { slug: 'kashipur', nameBn: 'কাশীপুর', nameEn: 'Kashipur', unitType: 'union' },
    { slug: 'charmonai', nameBn: 'চরমোনাই', nameEn: 'Charmonai', unitType: 'union' },
  ],
  // Rangpur -> Rangpur Sadar
  '55-85:rangpur-sadar': [
    { slug: 'rpcc-central', nameBn: 'রসিক (রংপুর সিটি কর্পোরেশন)', nameEn: 'Rangpur City Corporation', unitType: 'city_ward' },
    { slug: 'mominpur', nameBn: 'মমিনপুর', nameEn: 'Mominpur', unitType: 'union' },
    { slug: 'chandanpat', nameBn: 'চন্দনপাট', nameEn: 'Chandanpat', unitType: 'union' },
  ],
  // Mymensingh -> Mymensingh Sadar
  '45-61:mymensingh-sadar': [
    { slug: 'mcc-central', nameBn: 'মসিক (ময়মনসিংহ সিটি কর্পোরেশন)', nameEn: 'Mymensingh City Corporation', unitType: 'city_ward' },
    { slug: 'ghagra', nameBn: 'ঘাগড়া', nameEn: 'Ghagra', unitType: 'union' },
    { slug: 'shambhuganj', nameBn: 'শম্ভুগঞ্জ', nameEn: 'Shambhuganj', unitType: 'union' },
  ],
};

/**
 * Separate Bangladesh Post Postal Service Area records (NEVER conflated with administrative units).
 * - `scope: 'unit'`: verified post office serving specific union/ward/municipality IDs (`unitSlugs`, many-to-many).
 * - `scope: 'upazila'`: verified Bangladesh Post office confirmed only at Upazila/Thana level — UI MUST label
 *   these explicitly as "উপজেলার ডাকঘর" / "Upazila Post Office" and NEVER silently claim exclusive union mapping.
 */
const VERIFIED_POST_OFFICES_BY_UPAZILA = {
  // Cumilla -> Nangalkot (note: 3580 serves Pourashava + nearby unions; Dhalua 3581, Chhariabazar 3582, Gunabati 3583, Aziyara sub-post office confirmed at upazila/union level)
  '20-19:nangalkot': [
    { code: '3580', nameBn: 'নাঙ্গলকোট', nameEn: 'Nangalkot', scope: 'unit', unitSlugs: ['nangalkot-pourashava', 'hesakhal', 'moukra'] },
    { code: '3581', nameBn: 'ঢালুয়া', nameEn: 'Dhalua', scope: 'unit', unitSlugs: ['dhalua', 'doulkhar'] },
    { code: '3582', nameBn: 'ছারিয়াবাজার', nameEn: 'Chhariabazar', scope: 'upazila', unitSlugs: [] },
    { code: '3583', nameBn: 'গুণবতী', nameEn: 'Gunabati', scope: 'upazila', unitSlugs: [] },
    { code: '3580', nameBn: 'আজিয়ারা', nameEn: 'Aziyara', scope: 'unit', unitSlugs: ['raikot-uttar', 'raikot-dakshin', 'bangodda'] },
    { code: '3580', nameBn: 'বাঙ্গড্ডা', nameEn: 'Bangodda', scope: 'unit', unitSlugs: ['bangodda'] },
  ],
  '20-19:cumilla-adarsha-sadar': [
    { code: '3500', nameBn: 'কুমিল্লা সদর', nameEn: 'Cumilla Sadar', scope: 'unit', unitSlugs: ['cumilla-city-corp', 'durgapur-uttar', 'durgapur-dakshin'] },
    { code: '3501', nameBn: 'কুমিল্লা ক্যান্টনমেন্ট', nameEn: 'Cumilla Cantonment', scope: 'upazila', unitSlugs: [] },
    { code: '3502', nameBn: 'হালিমানগর', nameEn: 'Halimanagar', scope: 'upazila', unitSlugs: [] },
    { code: '3503', nameBn: 'সুয়াগঞ্জ', nameEn: 'Suaganj', scope: 'upazila', unitSlugs: [] },
  ],
  '20-19:laksam': [
    { code: '3570', nameBn: 'লাকসাম', nameEn: 'Laksam', scope: 'unit', unitSlugs: ['laksam-pourashava', 'kandirpar', 'laksam-purba'] },
    { code: '3571', nameBn: 'লক্ষ্মীপুর (লাকসাম)', nameEn: 'Lakshmipur (Laksam)', scope: 'upazila', unitSlugs: [] },
    { code: '3572', nameBn: 'বিপুলাসার', nameEn: 'Bipulasar', scope: 'upazila', unitSlugs: [] },
  ],
  '20-15:kotwali': [
    { code: '4000', nameBn: 'চট্টগ্রাম জিপিও', nameEn: 'Chattogram GPO', scope: 'unit', unitSlugs: ['ccc-ward-20', 'ccc-ward-21', 'ccc-ward-22', 'ccc-ward-32'] },
    { code: '4100', nameBn: 'চট্টগ্রাম বন্দর', nameEn: 'Chattogram Bandar', scope: 'upazila', unitSlugs: [] },
  ],
  '20-15:hathazari': [
    { code: '4330', nameBn: 'হাটহাজারী', nameEn: 'Hathazari', scope: 'unit', unitSlugs: ['hathazari-pourashava', 'fatehpur'] },
    { code: '4331', nameBn: 'চট্টগ্রাম বিশ্ববিদ্যালয়', nameEn: 'Chittagong University', scope: 'unit', unitSlugs: ['fatehpur'] },
    { code: '4335', nameBn: 'ফতেহাবাদ', nameEn: 'Fatehabad', scope: 'unit', unitSlugs: ['chikondandi'] },
  ],
  '30-26:dhanmondi': [
    { code: '1205', nameBn: 'নিউমার্কেট / ধানমন্ডি', nameEn: 'New Market / Dhanmondi', scope: 'unit', unitSlugs: ['dscc-ward-15', 'dscc-ward-16'] },
    { code: '1209', nameBn: 'জিগাতলা', nameEn: 'Jigatola', scope: 'unit', unitSlugs: ['dscc-ward-15'] },
  ],
  '30-26:mirpur': [
    { code: '1216', nameBn: 'মিরপুর টিএসও', nameEn: 'Mirpur TSO', scope: 'unit', unitSlugs: ['dncc-ward-7', 'dncc-ward-11', 'dncc-ward-12'] },
  ],
  '30-26:uttara': [
    { code: '1230', nameBn: 'উত্তরা মডেল টাউন টিএসও', nameEn: 'Uttara Model Town TSO', scope: 'unit', unitSlugs: ['dncc-ward-1', 'dncc-ward-51'] },
  ],
  '30-26:gulshan': [
    { code: '1212', nameBn: 'গুলশান মডেল টাউন', nameEn: 'Gulshan Model Town', scope: 'upazila', unitSlugs: [] },
  ],
  '30-26:motijheel': [
    { code: '1000', nameBn: 'ঢাকা জিপিও', nameEn: 'Dhaka GPO', scope: 'upazila', unitSlugs: [] },
  ],
  '30-26:mohammadpur': [
    { code: '1207', nameBn: 'মোহাম্মদপুর হাউজিং', nameEn: 'Mohammadpur Housing', scope: 'upazila', unitSlugs: [] },
  ],
  '30-26:savar': [
    { code: '1340', nameBn: 'সাভার', nameEn: 'Savar', scope: 'unit', unitSlugs: ['savar-pourashava', 'tetuljhora'] },
    { code: '1341', nameBn: 'ডেইরি ফার্ম', nameEn: 'Dairy Farm', scope: 'upazila', unitSlugs: [] },
    { code: '1342', nameBn: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয়', nameEn: 'Jahangirnagar University', scope: 'upazila', unitSlugs: [] },
    { code: '1344', nameBn: 'সাভার ক্যান্টনমেন্ট', nameEn: 'Savar Cantonment', scope: 'upazila', unitSlugs: [] },
    { code: '1349', nameBn: 'ইপিজেড (আশুলিয়া)', nameEn: 'EPZ (Ashulia)', scope: 'unit', unitSlugs: ['ashulia', 'dhamsona'] },
  ],
  // Distinct Kaliganj upazilas across 4 districts — proving zero cross-district leakage!
  '30-33:kaliganj': [
    { code: '1720', nameBn: 'কালীগঞ্জ (গাজীপুর)', nameEn: 'Kaliganj (Gazipur)', scope: 'unit', unitSlugs: ['kaliganj-pourashava', 'tumulia'] },
    { code: '1722', nameBn: 'সন্তানপাড়া', nameEn: 'Santanpara', scope: 'upazila', unitSlugs: [] },
  ],
  '40-44:kaliganj': [
    { code: '7350', nameBn: 'কালীগঞ্জ (ঝিনাইদহ)', nameEn: 'Kaliganj (Jhenaidah)', scope: 'unit', unitSlugs: ['kaliganj-jhenaidah-pourashava', 'barobazar'] },
    { code: '7351', nameBn: 'নলডাঙ্গা', nameEn: 'Naldanga', scope: 'upazila', unitSlugs: [] },
  ],
  '40-87:kaliganj': [
    { code: '9440', nameBn: 'কালীগঞ্জ (সাতক্ষীরা)', nameEn: 'Kaliganj (Satkhira)', scope: 'upazila', unitSlugs: [] },
    { code: '9441', nameBn: 'নলতা মোবারকনগর', nameEn: 'Nalta Mubaraknagar', scope: 'unit', unitSlugs: ['naltah'] },
  ],
  '55-52:kaliganj': [
    { code: '5520', nameBn: 'তুষভান্ডার', nameEn: 'Tushbhandar', scope: 'unit', unitSlugs: ['tushbhandar'] },
  ],
  '40-50:mirpur': [
    { code: '7030', nameBn: 'মিরপুর (কুষ্টিয়া)', nameEn: 'Mirpur (Kushtia)', scope: 'unit', unitSlugs: ['mirpur-pourashava'] },
    { code: '7031', nameBn: 'পোড়াদহ', nameEn: 'Poradaha', scope: 'unit', unitSlugs: ['poradaha'] },
    { code: '7032', nameBn: 'আমলা সদরপুর', nameEn: 'Amla Sadarpur', scope: 'unit', unitSlugs: ['amla'] },
  ],
  '60-91:sylhet-sadar': [
    { code: '3100', nameBn: 'সিলেট সদর', nameEn: 'Sylhet Sadar', scope: 'unit', unitSlugs: ['scc-central'] },
    { code: '3103', nameBn: 'খাদিমপাড়া', nameEn: 'Khadimpara', scope: 'unit', unitSlugs: ['khadimnagar'] },
  ],
  '50-81:boalia': [
    { code: '6000', nameBn: 'রাজশাহী জিপিও', nameEn: 'Rajshahi GPO', scope: 'unit', unitSlugs: ['rcc-ward-12', 'rcc-ward-21'] },
    { code: '6100', nameBn: 'ঘোড়ামারা', nameEn: 'Ghoramara', scope: 'upazila', unitSlugs: [] },
  ],
  '10-06:barishal-sadar': [
    { code: '8200', nameBn: 'বরিশাল সদর', nameEn: 'Barishal Sadar', scope: 'unit', unitSlugs: ['bcc-central'] },
    { code: '8205', nameBn: 'কাশীপুর', nameEn: 'Kashipur', scope: 'unit', unitSlugs: ['kashipur'] },
  ],
  '55-85:rangpur-sadar': [
    { code: '5400', nameBn: 'রংপুর সদর', nameEn: 'Rangpur Sadar', scope: 'unit', unitSlugs: ['rpcc-central'] },
  ],
  '45-61:mymensingh-sadar': [
    { code: '2200', nameBn: 'ময়মনসিংহ সদর', nameEn: 'Mymensingh Sadar', scope: 'unit', unitSlugs: ['mcc-central'] },
    { code: '2202', nameBn: 'বাংলাদেশ কৃষি বিশ্ববিদ্যালয়', nameEn: 'Bangladesh Agricultural University', scope: 'upazila', unitSlugs: [] },
  ],
  // Representative verified Bangladesh Post head post offices (upazila-level scope) for district headquarters
  '10-04:barguna-sadar': [{ code: '8700', nameBn: 'বরগুনা সদর', nameEn: 'Barguna Sadar', scope: 'upazila', unitSlugs: [] }],
  '10-09:bhola-sadar': [{ code: '8300', nameBn: 'ভোলা সদর', nameEn: 'Bhola Sadar', scope: 'upazila', unitSlugs: [] }],
  '10-42:jhalokati-sadar': [{ code: '8400', nameBn: 'ঝালকাঠি সদর', nameEn: 'Jhalokati Sadar', scope: 'upazila', unitSlugs: [] }],
  '10-78:patuakhali-sadar': [{ code: '8600', nameBn: 'পটুয়াখালী সদর', nameEn: 'Patuakhali Sadar', scope: 'upazila', unitSlugs: [] }],
  '10-79:pirojpur-sadar': [{ code: '8500', nameBn: 'পিরোজপুর সদর', nameEn: 'Pirojpur Sadar', scope: 'upazila', unitSlugs: [] }],
  '20-03:bandarban-sadar': [{ code: '4600', nameBn: 'বান্দরবান সদর', nameEn: 'Bandarban Sadar', scope: 'upazila', unitSlugs: [] }],
  '20-12:brahmanbaria-sadar': [{ code: '3400', nameBn: 'ব্রাহ্মণবাড়িয়া সদর', nameEn: 'Brahmanbaria Sadar', scope: 'upazila', unitSlugs: [] }],
  '20-13:chandpur-sadar': [{ code: '3600', nameBn: 'চাঁদপুর সদর', nameEn: 'Chandpur Sadar', scope: 'upazila', unitSlugs: [] }],
  '20-22:coxs-bazar-sadar': [{ code: '4700', nameBn: 'কক্সবাজার সদর', nameEn: "Cox's Bazar Sadar", scope: 'upazila', unitSlugs: [] }],
  '20-30:feni-sadar': [{ code: '3900', nameBn: 'ফেনী সদর', nameEn: 'Feni Sadar', scope: 'upazila', unitSlugs: [] }],
  '20-46:khagrachhari-sadar': [{ code: '4400', nameBn: 'খাগড়াছড়ি সদর', nameEn: 'Khagrachhari Sadar', scope: 'upazila', unitSlugs: [] }],
  '20-51:lakshmipur-sadar': [{ code: '3700', nameBn: 'লক্ষ্মীপুর সদর', nameEn: 'Lakshmipur Sadar', scope: 'upazila', unitSlugs: [] }],
  '20-75:noakhali-sadar': [{ code: '3800', nameBn: 'নোয়াখালী সদর (মাইজদী)', nameEn: 'Noakhali Sadar (Maijdee)', scope: 'upazila', unitSlugs: [] }],
  '20-84:rangamati-sadar': [{ code: '4500', nameBn: 'রাঙ্গামাটি সদর', nameEn: 'Rangamati Sadar', scope: 'upazila', unitSlugs: [] }],
  '30-29:faridpur-sadar': [{ code: '7800', nameBn: 'ফরিদপুর সদর', nameEn: 'Faridpur Sadar', scope: 'upazila', unitSlugs: [] }],
  '30-33:gazipur-sadar': [{ code: '1700', nameBn: 'গাজীপুর সদর', nameEn: 'Gazipur Sadar', scope: 'upazila', unitSlugs: [] }],
  '30-35:gopalganj-sadar': [{ code: '8100', nameBn: 'গোপালগঞ্জ সদর', nameEn: 'Gopalganj Sadar', scope: 'upazila', unitSlugs: [] }],
  '30-48:kishoreganj-sadar': [{ code: '2300', nameBn: 'কিশোরগঞ্জ সদর', nameEn: 'Kishoreganj Sadar', scope: 'upazila', unitSlugs: [] }],
  '30-54:madaripur-sadar': [{ code: '7900', nameBn: 'মাদারীপুর সদর', nameEn: 'Madaripur Sadar', scope: 'upazila', unitSlugs: [] }],
  '30-56:manikganj-sadar': [{ code: '1800', nameBn: 'মানিকগঞ্জ সদর', nameEn: 'Manikganj Sadar', scope: 'upazila', unitSlugs: [] }],
  '30-59:munshiganj-sadar': [{ code: '1500', nameBn: 'মুন্সীগঞ্জ সদর', nameEn: 'Munshiganj Sadar', scope: 'upazila', unitSlugs: [] }],
  '30-67:narayanganj-sadar': [{ code: '1400', nameBn: 'নারায়ণগঞ্জ সদর', nameEn: 'Narayanganj Sadar', scope: 'upazila', unitSlugs: [] }],
  '30-68:narsingdi-sadar': [{ code: '1600', nameBn: 'নরসিংদী সদর', nameEn: 'Narsingdi Sadar', scope: 'upazila', unitSlugs: [] }],
  '30-82:rajbari-sadar': [{ code: '7700', nameBn: 'রাজবাড়ী সদর', nameEn: 'Rajbari Sadar', scope: 'upazila', unitSlugs: [] }],
  '30-86:shariatpur-sadar': [{ code: '8000', nameBn: 'শরীয়তপুর সদর', nameEn: 'Shariatpur Sadar', scope: 'upazila', unitSlugs: [] }],
  '30-93:tangail-sadar': [{ code: '1900', nameBn: 'টাঙ্গাইল সদর', nameEn: 'Tangail Sadar', scope: 'upazila', unitSlugs: [] }],
  '40-01:bagerhat-sadar': [{ code: '9300', nameBn: 'বাগেরহাট সদর', nameEn: 'Bagerhat Sadar', scope: 'upazila', unitSlugs: [] }],
  '40-18:chuadanga-sadar': [{ code: '7200', nameBn: 'চুয়াডাঙ্গা সদর', nameEn: 'Chuadanga Sadar', scope: 'upazila', unitSlugs: [] }],
  '40-41:jashore-sadar': [{ code: '7400', nameBn: 'যশোর সদর', nameEn: 'Jashore Sadar', scope: 'upazila', unitSlugs: [] }],
  '40-44:jhenaidah-sadar': [{ code: '7300', nameBn: 'ঝিনাইদহ সদর', nameEn: 'Jhenaidah Sadar', scope: 'upazila', unitSlugs: [] }],
  '40-47:khulna-sadar': [{ code: '9000', nameBn: 'খুলনা জিপিও', nameEn: 'Khulna GPO', scope: 'upazila', unitSlugs: [] }],
  '40-50:kushtia-sadar': [{ code: '7000', nameBn: 'কুষ্টিয়া সদর', nameEn: 'Kushtia Sadar', scope: 'upazila', unitSlugs: [] }],
  '40-55:magura-sadar': [{ code: '7600', nameBn: 'মাগুরা সদর', nameEn: 'Magura Sadar', scope: 'upazila', unitSlugs: [] }],
  '40-57:meherpur-sadar': [{ code: '7100', nameBn: 'মেহেরপুর সদর', nameEn: 'Meherpur Sadar', scope: 'upazila', unitSlugs: [] }],
  '40-65:narail-sadar': [{ code: '7500', nameBn: 'নড়াইল সদর', nameEn: 'Narail Sadar', scope: 'upazila', unitSlugs: [] }],
  '40-87:satkhira-sadar': [{ code: '9400', nameBn: 'সাতক্ষীরা সদর', nameEn: 'Satkhira Sadar', scope: 'upazila', unitSlugs: [] }],
  '45-39:jamalpur-sadar': [{ code: '2000', nameBn: 'জামালপুর সদর', nameEn: 'Jamalpur Sadar', scope: 'upazila', unitSlugs: [] }],
  '45-72:netrokona-sadar': [{ code: '2400', nameBn: 'নেত্রকোণা সদর', nameEn: 'Netrokona Sadar', scope: 'upazila', unitSlugs: [] }],
  '45-89:sherpur-sadar': [{ code: '2100', nameBn: 'শেরপুর সদর', nameEn: 'Sherpur Sadar', scope: 'upazila', unitSlugs: [] }],
  '50-10:bogura-sadar': [{ code: '5800', nameBn: 'বগুড়া সদর', nameEn: 'Bogura Sadar', scope: 'upazila', unitSlugs: [] }],
  '50-38:joypurhat-sadar': [{ code: '5900', nameBn: 'জয়পুরহাট সদর', nameEn: 'Joypurhat Sadar', scope: 'upazila', unitSlugs: [] }],
  '50-64:naogaon-sadar': [{ code: '6500', nameBn: 'নওগাঁ সদর', nameEn: 'Naogaon Sadar', scope: 'upazila', unitSlugs: [] }],
  '50-69:natore-sadar': [{ code: '6400', nameBn: 'নাটোর সদর', nameEn: 'Natore Sadar', scope: 'upazila', unitSlugs: [] }],
  '50-70:chapainawabganj-sadar': [{ code: '6300', nameBn: 'চাঁপাইনবাবগঞ্জ সদর', nameEn: 'Chapainawabganj Sadar', scope: 'upazila', unitSlugs: [] }],
  '50-76:pabna-sadar': [{ code: '6600', nameBn: 'পাবনা সদর', nameEn: 'Pabna Sadar', scope: 'upazila', unitSlugs: [] }],
  '50-88:sirajganj-sadar': [{ code: '6700', nameBn: 'সিরাজগঞ্জ সদর', nameEn: 'Sirajganj Sadar', scope: 'upazila', unitSlugs: [] }],
  '55-27:dinajpur-sadar': [{ code: '5200', nameBn: 'দিনাজপুর সদর', nameEn: 'Dinajpur Sadar', scope: 'upazila', unitSlugs: [] }],
  '55-32:gaibandha-sadar': [{ code: '5700', nameBn: 'গাইবান্ধা সদর', nameEn: 'Gaibandha Sadar', scope: 'upazila', unitSlugs: [] }],
  '55-49:kurigram-sadar': [{ code: '5600', nameBn: 'কুড়িগ্রাম সদর', nameEn: 'Kurigram Sadar', scope: 'upazila', unitSlugs: [] }],
  '55-52:lalmonirhat-sadar': [{ code: '5500', nameBn: 'লালমনিরহাট সদর', nameEn: 'Lalmonirhat Sadar', scope: 'upazila', unitSlugs: [] }],
  '55-73:nilphamari-sadar': [{ code: '5300', nameBn: 'নীলফামারী সদর', nameEn: 'Nilphamari Sadar', scope: 'upazila', unitSlugs: [] }],
  '55-77:panchagarh-sadar': [{ code: '5000', nameBn: 'পঞ্চগড় সদর', nameEn: 'Panchagarh Sadar', scope: 'upazila', unitSlugs: [] }],
  '55-94:thakurgaon-sadar': [{ code: '5100', nameBn: 'ঠাকুরগাঁও সদর', nameEn: 'Thakurgaon Sadar', scope: 'upazila', unitSlugs: [] }],
  '60-36:habiganj-sadar': [{ code: '3300', nameBn: 'হবিগঞ্জ সদর', nameEn: 'Habiganj Sadar', scope: 'upazila', unitSlugs: [] }],
  '60-58:moulvibazar-sadar': [{ code: '3200', nameBn: 'মৌলভীবাজার সদর', nameEn: 'Moulvibazar Sadar', scope: 'upazila', unitSlugs: [] }],
  '60-90:sunamganj-sadar': [{ code: '3000', nameBn: 'সুনামগঞ্জ সদর', nameEn: 'Sunamganj Sadar', scope: 'upazila', unitSlugs: [] }],
};

function buildAndValidate() {
  const { divisions: rawDivisions, districts: rawDistricts } = loadBaseHierarchyFromSource();

  fs.mkdirSync(DISTRICTS_DIR, { recursive: true });

  const divisionIds = new Set();
  const districtIds = new Set();
  const upazilaIds = new Set();
  const unitIds = new Set();
  const postOfficeIds = new Set();

  const divisions = [];
  for (const d of rawDivisions) {
    const id = `bd:${d.code}`;
    if (divisionIds.has(id)) throw new Error(`Duplicate division key: ${id}`);
    divisionIds.add(id);
    divisions.push({
      id,
      bbsCode: d.code,
      nameBn: d.nameBn,
      nameEn: d.nameEn,
      aliases: DIVISION_ALIASES[d.code] || [],
    });
  }

  const districtsIndex = [];
  let totalUpazilas = 0;
  let totalMetroThanas = 0;
  let totalUnits = 0;
  let totalPostOffices = 0;
  let totalUnitScopedPostOffices = 0;
  let totalUpazilaScopedPostOffices = 0;
  let upazilasWithVerifiedUnits = 0;
  let upazilasWithoutVerifiedUnits = 0;
  let upazilasWithPostOffices = 0;
  let upazilasWithoutPostOffices = 0;

  for (const dist of rawDistricts) {
    const parentDivisionId = `bd:${dist.divisionCode}`;
    if (!divisionIds.has(parentDivisionId)) {
      throw new Error(`Orphan district ${dist.nameEn} (${dist.code}): missing parent division ${parentDivisionId}`);
    }
    const distKey = `${dist.divisionCode}-${dist.code}`;
    const districtId = `bd:${dist.divisionCode}:${dist.code}`;
    if (districtIds.has(districtId)) {
      throw new Error(`Duplicate district key: ${districtId}`);
    }
    districtIds.add(districtId);

    const shardFile = `districts/${distKey}.json`;
    districtsIndex.push({
      id: districtId,
      divisionId: parentDivisionId,
      bbsCode: dist.code,
      bbsCompositeCode: `${dist.divisionCode}${dist.code}`,
      nameBn: dist.nameBn,
      nameEn: dist.nameEn,
      aliases: DISTRICT_ALIASES[distKey] || [],
      lat: dist.lat,
      lng: dist.lng,
      upazilaCount: dist.upazilas.length,
      shard: shardFile,
    });

    const shardUpazilas = [];
    const shardUnits = [];
    const shardPostOffices = [];

    const seenUpzInDistrict = new Set();
    for (const upz of dist.upazilas) {
      const slug = slugify(upz.nameEn);
      if (!slug) throw new Error(`Empty upazila slug in ${distKey}: ${upz.nameEn}`);
      if (seenUpzInDistrict.has(slug)) {
        throw new Error(`Duplicate upazila "${slug}" inside district ${distKey}`);
      }
      seenUpzInDistrict.add(slug);

      const upazilaId = `${districtId}:${slug}`;
      if (upazilaIds.has(upazilaId)) {
        throw new Error(`Global duplicate upazila key: ${upazilaId}`);
      }
      upazilaIds.add(upazilaId);
      totalUpazilas += 1;

      const lookupKey = `${distKey}:${slug}`;
      const isMetro = METRO_THANA_KEYS.has(lookupKey);
      if (isMetro) totalMetroThanas += 1;

      const rawUnits = VERIFIED_UNITS_BY_UPAZILA[lookupKey] || [];
      if (rawUnits.length > 0) upazilasWithVerifiedUnits += 1;
      else upazilasWithoutVerifiedUnits += 1;

      const validUnitIdBySlug = new Map();
      for (const unit of rawUnits) {
        const unitId = `${upazilaId}:${unit.slug}`;
        if (unitIds.has(unitId)) {
          throw new Error(`Duplicate unit key: ${unitId}`);
        }
        unitIds.add(unitId);
        validUnitIdBySlug.set(unit.slug, unitId);
        totalUnits += 1;
        shardUnits.push({
          id: unitId,
          upazilaId,
          districtId,
          nameBn: unit.nameBn,
          nameEn: unit.nameEn,
          unitType: unit.unitType, // 'union' | 'municipality' | 'city_ward'
          aliases: unit.aliases || [],
        });
      }

      const rawPos = VERIFIED_POST_OFFICES_BY_UPAZILA[lookupKey] || [];
      if (rawPos.length > 0) upazilasWithPostOffices += 1;
      else upazilasWithoutPostOffices += 1;

      for (let i = 0; i < rawPos.length; i += 1) {
        const po = rawPos[i];
        const poSlug = `${po.code}-${slugify(po.nameEn)}`;
        const poId = `po:${distKey}:${slug}:${poSlug}`;
        if (postOfficeIds.has(poId)) {
          throw new Error(`Duplicate post office key: ${poId}`);
        }
        postOfficeIds.add(poId);

        const resolvedUnitIds = [];
        for (const uSlug of po.unitSlugs || []) {
          const uId = validUnitIdBySlug.get(uSlug);
          if (!uId) {
            throw new Error(
              `Cross-parent / orphan post office unit reference: ${poId} references unknown unit slug "${uSlug}" in ${lookupKey}`
            );
          }
          resolvedUnitIds.push(uId);
        }

        if (po.scope === 'unit' && resolvedUnitIds.length === 0) {
          throw new Error(`Post office ${poId} declared scope='unit' but has no unitIds`);
        }

        totalPostOffices += 1;
        if (po.scope === 'unit') totalUnitScopedPostOffices += 1;
        else totalUpazilaScopedPostOffices += 1;

        shardPostOffices.push({
          id: poId,
          postcode: po.code,
          nameBn: po.nameBn,
          nameEn: po.nameEn,
          districtId,
          upazilaId,
          scope: po.scope, // 'unit' | 'upazila'
          unitIds: resolvedUnitIds,
        });
      }

      shardUpazilas.push({
        id: upazilaId,
        districtId,
        divisionId: parentDivisionId,
        nameBn: upz.nameBn,
        nameEn: upz.nameEn,
        areaType: isMetro ? 'metro_thana' : 'upazila',
        hasVerifiedUnits: rawUnits.length > 0,
        hasVerifiedPostOffices: rawPos.length > 0,
        aliases: [],
      });
    }

    const shardPayload = {
      edition: EDITION,
      districtId,
      divisionId: parentDivisionId,
      bbsCode: dist.code,
      nameBn: dist.nameBn,
      nameEn: dist.nameEn,
      upazilas: shardUpazilas,
      units: shardUnits,
      postOffices: shardPostOffices,
    };
    fs.writeFileSync(path.join(OUT_DIR, shardFile), JSON.stringify(shardPayload));
  }

  // Verify no stray orphan keys in VERIFIED_UNITS_BY_UPAZILA or VERIFIED_POST_OFFICES_BY_UPAZILA
  for (const key of Object.keys(VERIFIED_UNITS_BY_UPAZILA)) {
    const [distKey, slug] = key.split(':');
    const [divCode, distCode] = distKey.split('-');
    const expectedUpzId = `bd:${divCode}:${distCode}:${slug}`;
    if (!upazilaIds.has(expectedUpzId)) {
      throw new Error(`Orphan unit table key "${key}" — upazila ${expectedUpzId} does not exist!`);
    }
  }
  for (const key of Object.keys(VERIFIED_POST_OFFICES_BY_UPAZILA)) {
    const [distKey, slug] = key.split(':');
    const [divCode, distCode] = distKey.split('-');
    const expectedUpzId = `bd:${divCode}:${distCode}:${slug}`;
    if (!upazilaIds.has(expectedUpzId)) {
      throw new Error(`Orphan post office table key "${key}" — upazila ${expectedUpzId} does not exist!`);
    }
  }

  const indexPayload = {
    edition: EDITION,
    retrievedDate: RETRIEVED_DATE,
    divisions,
    districts: districtsIndex,
  };
  fs.writeFileSync(path.join(OUT_DIR, 'index.json'), JSON.stringify(indexPayload));

  const manifestPayload = {
    edition: EDITION,
    retrievedDate: RETRIEVED_DATE,
    sources: [
      {
        name: 'Bangladesh Bureau of Statistics (BBS) Geocode Reference & DGHS Location Registry Structure',
        publisher: 'Bangladesh Bureau of Statistics (SID) / DGHS',
        urls: [
          'https://en.info.dghs.gov.bd/technical-support/location-registry/',
          'https://file.portal.gov.bd/media/a843c98f-964e-4de5-a7a4-f0732be76fa2/uploaded-files/2024-01-31-15-51-b53c55dd692233ae401ba013060b9cbb.pdf',
        ],
        reuseTerms: 'Public official administrative names and BBS numeric geocodes.',
      },
      {
        name: 'Bangladesh Post Postcode Directory',
        publisher: 'Directorate of Posts (Bangladesh Post Office)',
        urls: ['https://bdpost.gov.bd/pages/static-pages/6922dda9933eb65569e15c94'],
        reuseTerms: 'Public official 4-digit postal codes and post office names.',
      },
    ],
    importScript: 'scripts/build-bd-address-shards.mjs',
    integrityChecks: [
      'Rejected duplicate composite IDs across divisions, districts, upazilas, units, and post offices',
      'Verified strict parent-child foreign keys with zero orphans',
      'Verified post office unit links belong strictly to the same upazila and district (zero cross-district leaks)',
    ],
    counts: {
      divisions: divisions.length,
      districts: districtsIndex.length,
      upazilasAndThanas: totalUpazilas,
      metroThanas: totalMetroThanas,
      verifiedUnits: totalUnits,
      verifiedPostOffices: totalPostOffices,
      unitScopedPostOffices: totalUnitScopedPostOffices,
      upazilaScopedPostOffices: totalUpazilaScopedPostOffices,
      upazilasWithVerifiedUnits,
      upazilasWithoutVerifiedUnits,
      upazilasWithPostOffices,
      upazilasWithoutPostOffices,
    },
    coverageDisclosure: {
      en: `Full nationwide coverage for all ${divisions.length} divisions, ${districtsIndex.length} districts, and ${totalUpazilas} upazilas/metropolitan thanas (${totalMetroThanas} urban city thanas). Verified union/municipality/ward lists cover ${upazilasWithVerifiedUnits} upazilas/thanas (${totalUnits} units), and verified Bangladesh Post entries cover ${upazilasWithPostOffices} upazilas/thanas (${totalPostOffices} post offices: ${totalUnitScopedPostOffices} unit-linked, ${totalUpazilaScopedPostOffices} upazila-scoped). Where union or post-office mappings are not yet verified in this static edition (${upazilasWithoutVerifiedUnits} upazilas without union list; ${upazilasWithoutPostOffices} upazilas without postcode list), manual entry remains fully open and upazila-level post offices are explicitly labeled "Upazila Post Office" rather than silently assigned to every union.`,
      bn: `সারা বাংলাদেশের ৮টি বিভাগ, ৬৪টি জেলা এবং ${totalUpazilas}টি উপজেলা/মেট্রোপলিটন থানা পূর্ণাঙ্গভাবে যুক্ত আছে। যাচাইকৃত ইউনিয়ন/পৌরসভা/ওয়ার্ড তালিকা ${upazilasWithVerifiedUnits}টি উপজেলা/থানায় (${totalUnits}টি ইউনিট) এবং যাচাইকৃত ডাকঘর তালিকা ${upazilasWithPostOffices}টি উপজেলা/থানায় (${totalPostOffices}টি ডাকঘর) রয়েছে। যেসব উপজেলায় ইউনিয়ন বা ডাকঘরের সম্পূর্ণ ম্যাপিং এখনো যুক্ত হয়নি, সেখানে সরাসরি হাতে লেখার সুযোগ খোলা আছে এবং শুধু উপজেলা পর্যায়ের ডাকঘরকে "উপজেলার ডাকঘর" হিসেবে স্পষ্টভাবে চিহ্নিত করা হয়েছে।`,
    },
  };
  fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifestPayload, null, 2));

  console.log('✓ Built & validated Bangladesh Address shards:', manifestPayload.counts);
}

buildAndValidate();
