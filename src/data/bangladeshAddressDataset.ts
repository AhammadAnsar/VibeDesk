/**
 * Bangladesh Administrative Hierarchy Dataset (BBS Geocode Reference Snapshot)
 *
 * Provenance & Coverage Disclosure:
 * - Publisher: Bangladesh Bureau of Statistics (BBS), Statistics and Informatics Division (SID)
 * - Reference Document: BBS Geocode Update Description (2024)
 *   https://file.portal.gov.bd/media/a843c98f-964e-4de5-a7a4-f0732be76fa2/uploaded-files/2024-01-31-15-51-b53c55dd692233ae401ba013060b9cbb.pdf
 * - Snapshot Version: 2024-BBS-v1 (bundled offline static snapshot)
 * - Reuse Terms: Public official administrative names and numeric BBS division/district geocodes.
 * - Update Method: Manual versioned update when BBS publishes revised geocode tables.
 * - Supported Levels:
 *   1. All 8 Divisions (official 2-digit BBS division codes: 10, 20, 30, 40, 45, 50, 55, 60)
 *   2. All 64 Districts (official 2-digit BBS district codes, linked to parent divisionCode)
 *   3. Major Upazilas / Metropolitan Thanas across all 64 districts (searchable + manual override)
 * - Explicit Coverage Gaps:
 *   - Union/Pourashava/Ward lists and Postcode tables are NOT exhaustively bundled offline;
 *     postal mapping is kept distinct from administrative hierarchy and entered manually.
 *   - Offline GPS matching uses approximate district centroids (NOT official BBS polygon boundaries)
 *     and therefore suggests plausible nearby districts near borders without claiming exact boundary
 *     precision or fabricating house/holding, village, or postcode values.
 */

export interface AddressDatasetProvenance {
  publisher: string;
  sourceUrl: string;
  version: string;
  reuseTerms: string;
  updateMethod: string;
  supportedLevels: string[];
  coverageGapNoteEn: string;
  coverageGapNoteBn: string;
}

export const BBS_ADDRESS_DATASET_PROVENANCE: AddressDatasetProvenance = {
  publisher: 'Bangladesh Bureau of Statistics (BBS), SID',
  sourceUrl:
    'https://file.portal.gov.bd/media/a843c98f-964e-4de5-a7a4-f0732be76fa2/uploaded-files/2024-01-31-15-51-b53c55dd692233ae401ba013060b9cbb.pdf',
  version: 'BBS Geocode Snapshot (2024-v1)',
  reuseTerms: 'Public official administrative names and BBS numeric geocodes',
  updateMethod: 'Versioned static snapshot updated against published BBS geocode bulletins',
  supportedLevels: [
    'Division (8 / 8)',
    'District (64 / 64)',
    'Upazila / Thana (curated coverage across all 64 districts + free manual entry)',
  ],
  coverageGapNoteEn:
    'Bundled offline data covers all 8 divisions, 64 districts (BBS geocodes), and primary upazilas/thanas. Unions, municipalities, wards, and postcodes remain manually editable and distinct from administrative hierarchy. Offline location suggestions use approximate district centroids rather than official boundary polygons.',
  coverageGapNoteBn:
    'অফলাইন ডেটাসেটে বিবিএস জিওকোড অনুযায়ী ৮টি বিভাগ, ৬৪টি জেলা এবং প্রধান উপজেলা/থানা রয়েছে। ইউনিয়ন, পৌরসভা, ওয়ার্ড ও পোস্টকোড আলাদাভাবে নিজে লিখতে হবে। অফলাইন লোকেশন সাজেশন আনুমানিক জেলা কেন্দ্রবিন্দু ব্যবহার করে, সরকারি সীমানা পলিগন নয়।',
};

export interface BdDivision {
  code: string; // Official BBS 2-digit code
  nameBn: string;
  nameEn: string;
}

export interface BdDistrict {
  code: string; // Official BBS 2-digit district code
  divisionCode: string;
  nameBn: string;
  nameEn: string;
  lat: number; // Approximate centroid for offline GPS suggestion
  lng: number;
  upazilas: Array<{ nameBn: string; nameEn: string }>;
}

export const BD_DIVISIONS: BdDivision[] = [
  { code: '10', nameBn: 'বরিশাল', nameEn: 'Barishal' },
  { code: '20', nameBn: 'চট্টগ্রাম', nameEn: 'Chattogram' },
  { code: '30', nameBn: 'ঢাকা', nameEn: 'Dhaka' },
  { code: '40', nameBn: 'খুলনা', nameEn: 'Khulna' },
  { code: '45', nameBn: 'ময়মনসিংহ', nameEn: 'Mymensingh' },
  { code: '50', nameBn: 'রাজশাহী', nameEn: 'Rajshahi' },
  { code: '55', nameBn: 'রংপুর', nameEn: 'Rangpur' },
  { code: '60', nameBn: 'সিলেট', nameEn: 'Sylhet' },
];

const u = (pairs: Array<[string, string]>): Array<{ nameBn: string; nameEn: string }> =>
  pairs.map(([nameBn, nameEn]) => ({ nameBn, nameEn }));

export const BD_DISTRICTS: BdDistrict[] = [
  // -------- Barishal (10) --------
  {
    code: '04', divisionCode: '10', nameBn: 'বরগুনা', nameEn: 'Barguna', lat: 22.1592, lng: 90.1256,
    upazilas: u([['বরগুনা সদর', 'Barguna Sadar'], ['আমতলী', 'Amtali'], ['বামনা', 'Bamna'], ['বেতাগী', 'Betagi'], ['পাথরঘাটা', 'Patharghata'], ['তালতলী', 'Taltali']]),
  },
  {
    code: '06', divisionCode: '10', nameBn: 'বরিশাল', nameEn: 'Barishal', lat: 22.701, lng: 90.3535,
    upazilas: u([['বরিশাল সদর', 'Barishal Sadar'], ['আগৈলঝাড়া', 'Agailjhara'], ['বাবুগঞ্জ', 'Babuganj'], ['বাকেরগঞ্জ', 'Bakerganj'], ['বানারীপাড়া', 'Banaripara'], ['গৌরনদী', 'Gaurnadi'], ['হিজলা', 'Hizla'], ['মেহেন্দিগঞ্জ', 'Mehendiganj'], ['মুলাদী', 'Muladi'], ['উজিরপুর', 'Wazirpur']]),
  },
  {
    code: '09', divisionCode: '10', nameBn: 'ভোলা', nameEn: 'Bhola', lat: 22.6859, lng: 90.6482,
    upazilas: u([['ভোলা সদর', 'Bhola Sadar'], ['বোরহানউদ্দিন', 'Burhanuddin'], ['চরফ্যাশন', 'Char Fasson'], ['দৌলতখান', 'Daulatkhan'], ['লালমোহন', 'Lalmohan'], ['মনপুরা', 'Manpura'], ['তজুমদ্দিন', 'Tazumuddin']]),
  },
  {
    code: '42', divisionCode: '10', nameBn: 'ঝালকাঠি', nameEn: 'Jhalokati', lat: 22.6406, lng: 90.1987,
    upazilas: u([['ঝালকাঠি সদর', 'Jhalokati Sadar'], ['কাঁঠালিয়া', 'Kathalia'], ['নলছিটি', 'Nalchity'], ['রাজাপুর', 'Rajapur']]),
  },
  {
    code: '78', divisionCode: '10', nameBn: 'পটুয়াখালী', nameEn: 'Patuakhali', lat: 22.3596, lng: 90.3299,
    upazilas: u([['পটুয়াখালী সদর', 'Patuakhali Sadar'], ['বাউফল', 'Bauphal'], ['দশমিনা', 'Dashmina'], ['দুমকি', 'Dumki'], ['গলাচিপা', 'Galachipa'], ['কলাপাড়া', 'Kalapara'], ['মির্জাগঞ্জ', 'Mirzaganj'], ['রাঙ্গাবালী', 'Rangabali']]),
  },
  {
    code: '79', divisionCode: '10', nameBn: 'পিরোজপুর', nameEn: 'Pirojpur', lat: 22.5841, lng: 89.972,
    upazilas: u([['পিরোজপুর সদর', 'Pirojpur Sadar'], ['ভান্ডারিয়া', 'Bhandaria'], ['ইন্দুরকানী', 'Indurkani'], ['কাউখালী', 'Kawkhali'], ['মঠবাড়িয়া', 'Mathbaria'], ['নাজিরপুর', 'Nazirpur'], ['নেছারাবাদ', 'Nesarabad']]),
  },

  // -------- Chattogram (20) --------
  {
    code: '03', divisionCode: '20', nameBn: 'বান্দরবান', nameEn: 'Bandarban', lat: 22.1953, lng: 92.2184,
    upazilas: u([['বান্দরবান সদর', 'Bandarban Sadar'], ['আলীকদম', 'Alikadam'], ['লামা', 'Lama'], ['নাইক্ষ্যংছড়ি', 'Naikhongchhari'], ['রোয়াংছড়ি', 'Rowangchhari'], ['রুমা', 'Ruma'], ['থানচি', 'Thanchi']]),
  },
  {
    code: '12', divisionCode: '20', nameBn: 'ব্রাহ্মণবাড়িয়া', nameEn: 'Brahmanbaria', lat: 23.9571, lng: 91.1119,
    upazilas: u([['ব্রাহ্মণবাড়িয়া সদর', 'Brahmanbaria Sadar'], ['আখাউড়া', 'Akhaura'], ['আশুগঞ্জ', 'Ashuganj'], ['বাঞ্ছারামপুর', 'Bancharampur'], ['বিজয়নগর', 'Bijoynagar'], ['কসবা', 'Kasba'], ['নবীনগর', 'Nabinagar'], ['নাসিরনগর', 'Nasirnagar'], ['সরাইল', 'Sarail']]),
  },
  {
    code: '13', divisionCode: '20', nameBn: 'চাঁদপুর', nameEn: 'Chandpur', lat: 23.2333, lng: 90.6713,
    upazilas: u([['চাঁদপুর সদর', 'Chandpur Sadar'], ['ফরিদগঞ্জ', 'Faridganj'], ['হাইমচর', 'Haimchar'], ['হাজীগঞ্জ', 'Hajiganj'], ['কচুয়া', 'Kachua'], ['মতলব উত্তর', 'Matlab Uttar'], ['মতলব দক্ষিণ', 'Matlab Dakshin'], ['শাহরাস্তি', 'Shahrasti']]),
  },
  {
    code: '15', divisionCode: '20', nameBn: 'চট্টগ্রাম', nameEn: 'Chattogram', lat: 22.3569, lng: 91.7832,
    upazilas: u([['কোতোয়ালী', 'Kotwali'], ['পাঁচলাইশ', 'Panchlaish'], ['ডবলমুরিং', 'Double Mooring'], ['পাহাড়তলী', 'Pahartali'], ['বন্দর', 'Bandar'], ['আনোয়ারা', 'Anwara'], ['বাঁশখালী', 'Banshkhali'], ['বোয়ালখালী', 'Boalkhali'], ['চন্দনাইশ', 'Chandanaish'], ['ফটিকছড়ি', 'Fatikchhari'], ['হাটহাজারী', 'Hathazari'], ['লোহাগাড়া', 'Lohagara'], ['মীরসরাই', 'Mirsharai'], ['পটিয়া', 'Patiya'], ['রাঙ্গুনিয়া', 'Rangunia'], ['রাউজান', 'Raozan'], ['সন্দ্বীপ', 'Sandwip'], ['সাতকানিয়া', 'Satkania'], ['সীতাকুণ্ড', 'Sitakunda'], ['কর্ণফুলী', 'Karnaphuli']]),
  },
  {
    code: '19', divisionCode: '20', nameBn: 'কুমিল্লা', nameEn: 'Cumilla', lat: 23.4607, lng: 91.1809,
    upazilas: u([['কুমিল্লা আদর্শ সদর', 'Cumilla Adarsha Sadar'], ['কুমিল্লা সদর দক্ষিণ', 'Cumilla Sadar Dakshin'], ['বরুড়া', 'Barura'], ['ব্রাহ্মণপাড়া', 'Brahmanpara'], ['বুড়িচং', 'Burichang'], ['চান্দিনা', 'Chandina'], ['চৌদ্দগ্রাম', 'Chauddagram'], ['দাউদকান্দি', 'Daudkandi'], ['দেবিদ্বার', 'Debidwar'], ['হোমনা', 'Homna'], ['লাকসাম', 'Laksam'], ['লালমাই', 'Lalmai'], ['মেঘনা', 'Meghna'], ['মনোহরগঞ্জ', 'Monoharganj'], ['মুরাদনগর', 'Muradnagar'], ['নাঙ্গলকোট', 'Nangalkot'], ['তিতাস', 'Titas']]),
  },
  {
    code: '22', divisionCode: '20', nameBn: 'কক্সবাজার', nameEn: "Cox's Bazar", lat: 21.4272, lng: 92.0058,
    upazilas: u([['কক্সবাজার সদর', "Cox's Bazar Sadar"], ['চকরিয়া', 'Chakaria'], ['ঈদগাঁও', 'Eidgaon'], ['কুতুবদিয়া', 'Kutubdia'], ['মহেশখালী', 'Maheshkhali'], ['পেকুয়া', 'Pekua'], ['রামু', 'Ramu'], ['টেকনাফ', 'Teknaf'], ['উখিয়া', 'Ukhia']]),
  },
  {
    code: '30', divisionCode: '20', nameBn: 'ফেনী', nameEn: 'Feni', lat: 23.0159, lng: 91.3976,
    upazilas: u([['ফেনী সদর', 'Feni Sadar'], ['ছাগলনাইয়া', 'Chhagalnaiya'], ['দাগনভূঞা', 'Daganbhuiyan'], ['ফুলগাজী', 'Fulgazi'], ['পরশুরাম', 'Parshuram'], ['সোনাগাজী', 'Sonagazi']]),
  },
  {
    code: '46', divisionCode: '20', nameBn: 'খাগড়াছড়ি', nameEn: 'Khagrachhari', lat: 23.1193, lng: 91.9847,
    upazilas: u([['খাগড়াছড়ি সদর', 'Khagrachhari Sadar'], ['দীঘিনালা', 'Dighinala'], ['গুইমারা', 'Guimara'], ['লক্ষ্মীছড়ি', 'Lakshmichhari'], ['মহালছড়ি', 'Mahalchhari'], ['মানিকছড়ি', 'Manikchhari'], ['মাটিরাঙ্গা', 'Matiranga'], ['পানছড়ি', 'Panchhari'], ['রামগড়', 'Ramgarh']]),
  },
  {
    code: '51', divisionCode: '20', nameBn: 'লক্ষ্মীপুর', nameEn: 'Lakshmipur', lat: 22.9447, lng: 90.8282,
    upazilas: u([['লক্ষ্মীপুর সদর', 'Lakshmipur Sadar'], ['কমলনগর', 'Kamalnagar'], ['রায়পুর', 'Raipur'], ['রামগঞ্জ', 'Ramganj'], ['রামগতি', 'Ramgati']]),
  },
  {
    code: '75', divisionCode: '20', nameBn: 'নোয়াখালী', nameEn: 'Noakhali', lat: 22.8696, lng: 91.0994,
    upazilas: u([['নোয়াখালী সদর', 'Noakhali Sadar'], ['বেগমগঞ্জ', 'Begumganj'], ['চাটখিল', 'Chatkhil'], ['কোম্পানীগঞ্জ', 'Companiganj'], ['হাতিয়া', 'Hatiya'], ['কবিরহাট', 'Kabirhat'], ['সেনবাগ', 'Senbagh'], ['সোনাইমুড়ী', 'Sonaimuri'], ['সুবর্ণচর', 'Subarnachar']]),
  },
  {
    code: '84', divisionCode: '20', nameBn: 'রাঙ্গামাটি', nameEn: 'Rangamati', lat: 22.6533, lng: 92.1789,
    upazilas: u([['রাঙ্গামাটি সদর', 'Rangamati Sadar'], ['বাঘাইছড়ি', 'Baghaichhari'], ['বরকল', 'Barkal'], ['বিলাইছড়ি', 'Belaichhari'], ['জুরাছড়ি', 'Juraichhari'], ['কাপ্তাই', 'Kaptai'], ['কাউখালী', 'Kawkhali'], ['লংগদু', 'Langadu'], ['নানিয়ারচর', 'Naniarchar'], ['রাজস্থলী', 'Rajasthali']]),
  },

  // -------- Dhaka (30) --------
  {
    code: '26', divisionCode: '30', nameBn: 'ঢাকা', nameEn: 'Dhaka', lat: 23.8103, lng: 90.4125,
    upazilas: u([['ধানমন্ডি', 'Dhanmondi'], ['মিরপুর', 'Mirpur'], ['মোহাম্মদপুর', 'Mohammadpur'], ['উত্তরা', 'Uttara'], ['গুলশান', 'Gulshan'], ['বনানী', 'Banani'], ['মতিঝিল', 'Motijheel'], ['রমনা', 'Ramna'], ['লালবাগ', 'Lalbagh'], ['তেজগাঁও', 'Tejgaon'], ['বাড্ডা', 'Badda'], ['খিলগাঁও', 'Khilgaon'], ['যাত্রাবাড়ী', 'Jatrabari'], ['ডেমরা', 'Demra'], ['সাভার', 'Savar'], ['ধামরাই', 'Dhamrai'], ['কেরানীগঞ্জ', 'Keraniganj'], ['দোহার', 'Dohar'], ['নবাবগঞ্জ', 'Nawabganj']]),
  },
  {
    code: '29', divisionCode: '30', nameBn: 'ফরিদপুর', nameEn: 'Faridpur', lat: 23.607, lng: 89.8429,
    upazilas: u([['ফরিদপুর সদর', 'Faridpur Sadar'], ['আলফাডাঙ্গা', 'Alfadanga'], ['ভাঙ্গা', 'Bhanga'], ['বোয়ালমারী', 'Boalmari'], ['চরভদ্রাসন', 'Charbhadrasan'], ['মধুখালী', 'Madhukhali'], ['নগরকান্দা', 'Nagarkanda'], ['সদরপুর', 'Sadarpur'], ['সালথা', 'Saltha']]),
  },
  {
    code: '33', divisionCode: '30', nameBn: 'গাজীপুর', nameEn: 'Gazipur', lat: 24.0023, lng: 90.4264,
    upazilas: u([['গাজীপুর সদর', 'Gazipur Sadar'], ['টঙ্গী', 'Tongi'], ['কালিয়াকৈর', 'Kaliakair'], ['কালীগঞ্জ', 'Kaliganj'], ['কাপাসিয়া', 'Kapasia'], ['শ্রীপুর', 'Sreepur']]),
  },
  {
    code: '35', divisionCode: '30', nameBn: 'গোপালগঞ্জ', nameEn: 'Gopalganj', lat: 23.0051, lng: 89.8266,
    upazilas: u([['গোপালগঞ্জ সদর', 'Gopalganj Sadar'], ['কাশিয়ানী', 'Kashiani'], ['কোটালীপাড়া', 'Kotalipara'], ['মুকসুদপুর', 'Muksudpur'], ['টুঙ্গিপাড়া', 'Tungipara']]),
  },
  {
    code: '48', divisionCode: '30', nameBn: 'কিশোরগঞ্জ', nameEn: 'Kishoreganj', lat: 24.4449, lng: 90.7766,
    upazilas: u([['কিশোরগঞ্জ সদর', 'Kishoreganj Sadar'], ['অষ্টগ্রাম', 'Austagram'], ['বাজিতপুর', 'Bajitpur'], ['ভৈরব', 'Bhairab'], ['হোসেনপুর', 'Hossainpur'], ['ইটনা', 'Itna'], ['করিমগঞ্জ', 'Karimganj'], ['কটিয়াদী', 'Katiadi'], ['কুলিয়ারচর', 'Kuliarchar'], ['মিঠামইন', 'Mithamain'], ['নিকলী', 'Nikli'], ['পাকুন্দিয়া', 'Pakundia'], ['তাড়াইল', 'Tarail']]),
  },
  {
    code: '54', divisionCode: '30', nameBn: 'মাদারীপুর', nameEn: 'Madaripur', lat: 23.1641, lng: 90.1897,
    upazilas: u([['মাদারীপুর সদর', 'Madaripur Sadar'], ['ডাসার', 'Dasar'], ['কালকিনি', 'Kalkini'], ['রাজৈর', 'Rajoir'], ['শিবচর', 'Shibchar']]),
  },
  {
    code: '56', divisionCode: '30', nameBn: 'মানিকগঞ্জ', nameEn: 'Manikganj', lat: 23.8644, lng: 90.0047,
    upazilas: u([['মানিকগঞ্জ সদর', 'Manikganj Sadar'], ['দৌলতপুর', 'Daulatpur'], ['ঘিওর', 'Ghior'], ['হরিরামপুর', 'Harirampur'], ['সাটুরিয়া', 'Saturia'], ['শিবালয়', 'Shibalaya'], ['সিঙ্গাইর', 'Singair']]),
  },
  {
    code: '59', divisionCode: '30', nameBn: 'মুন্সীগঞ্জ', nameEn: 'Munshiganj', lat: 23.5422, lng: 90.5305,
    upazilas: u([['মুন্সীগঞ্জ সদর', 'Munshiganj Sadar'], ['গজারিয়া', 'Gazaria'], ['লৌহজং', 'Lohajang'], ['সিরাজদিখান', 'Sirajdikhan'], ['শ্রীনগর', 'Sreenagar'], ['টঙ্গীবাড়ী', 'Tongibari']]),
  },
  {
    code: '67', divisionCode: '30', nameBn: 'নারায়ণগঞ্জ', nameEn: 'Narayanganj', lat: 23.6238, lng: 90.5,
    upazilas: u([['নারায়ণগঞ্জ সদর', 'Narayanganj Sadar'], ['আড়াইহাজার', 'Araihazar'], ['বন্দর', 'Bandar'], ['রূপগঞ্জ', 'Rupganj'], ['সোনারগাঁও', 'Sonargaon']]),
  },
  {
    code: '68', divisionCode: '30', nameBn: 'নরসিংদী', nameEn: 'Narsingdi', lat: 23.9322, lng: 90.7154,
    upazilas: u([['নরসিংদী সদর', 'Narsingdi Sadar'], ['বেলাবো', 'Belabo'], ['মনোহরদী', 'Monohardi'], ['পলাশ', 'Palash'], ['রায়পুরা', 'Raipura'], ['শিবপুর', 'Shibpur']]),
  },
  {
    code: '82', divisionCode: '30', nameBn: 'রাজবাড়ী', nameEn: 'Rajbari', lat: 23.7574, lng: 89.6445,
    upazilas: u([['রাজবাড়ী সদর', 'Rajbari Sadar'], ['বালিয়াকান্দি', 'Baliakandi'], ['গোয়ালন্দ', 'Goalandaghat'], ['কালুখালী', 'Kalukhali'], ['পাংশা', 'Pangsha']]),
  },
  {
    code: '86', divisionCode: '30', nameBn: 'শরীয়তপুর', nameEn: 'Shariatpur', lat: 23.2423, lng: 90.4348,
    upazilas: u([['শরীয়তপুর সদর', 'Shariatpur Sadar'], ['ভেদরগঞ্জ', 'Bhedarganj'], ['ডামুড্যা', 'Damudya'], ['গোসাইরহাট', 'Gosairhat'], ['নড়িয়া', 'Naria'], ['জাজিরা', 'Zanjira']]),
  },
  {
    code: '93', divisionCode: '30', nameBn: 'টাঙ্গাইল', nameEn: 'Tangail', lat: 24.2513, lng: 89.9167,
    upazilas: u([['টাঙ্গাইল সদর', 'Tangail Sadar'], ['বাসাইল', 'Basail'], ['ভুঞাপুর', 'Bhuapur'], ['দেলদুয়ার', 'Delduar'], ['ধনবাড়ী', 'Dhanbari'], ['ঘাটাইল', 'Ghatail'], ['গোপালপুর', 'Gopalpur'], ['কালিহাতী', 'Kalihati'], ['মধুপুর', 'Madhupur'], ['মির্জাপুর', 'Mirzapur'], ['নাগরপুর', 'Nagarpur'], ['সখিপুর', 'Sakhipur']]),
  },

  // -------- Khulna (40) --------
  {
    code: '01', divisionCode: '40', nameBn: 'বাগেরহাট', nameEn: 'Bagerhat', lat: 22.6516, lng: 89.7859,
    upazilas: u([['বাগেরহাট সদর', 'Bagerhat Sadar'], ['চিতলমারী', 'Chitalmari'], ['ফকিরহাট', 'Fakirhat'], ['কচুয়া', 'Kachua'], ['মোল্লাহাট', 'Mollahat'], ['মোংলা', 'Mongla'], ['মোড়েলগঞ্জ', 'Morrelganj'], ['রামপাল', 'Rampal'], ['শরণখোলা', 'Sarankhola']]),
  },
  {
    code: '18', divisionCode: '40', nameBn: 'চুয়াডাঙ্গা', nameEn: 'Chuadanga', lat: 23.6402, lng: 88.8418,
    upazilas: u([['চুয়াডাঙ্গা সদর', 'Chuadanga Sadar'], ['আলমডাঙ্গা', 'Alamdanga'], ['দামুড়হুদা', 'Damurhuda'], ['জীবননগর', 'Jibannagar']]),
  },
  {
    code: '41', divisionCode: '40', nameBn: 'যশোর', nameEn: 'Jashore', lat: 23.1664, lng: 89.2081,
    upazilas: u([['যশোর সদর', 'Jashore Sadar'], ['অভয়নগর', 'Abhaynagar'], ['বাঘারপাড়া', 'Bagherpara'], ['চৌগাছা', 'Chaugachha'], ['ঝিকরগাছা', 'Jhikargachha'], ['কেশবপুর', 'Keshabpur'], ['মণিরামপুর', 'Manirampur'], ['শার্শা', 'Sharsha']]),
  },
  {
    code: '44', divisionCode: '40', nameBn: 'ঝিনাইদহ', nameEn: 'Jhenaidah', lat: 23.5448, lng: 89.1539,
    upazilas: u([['ঝিনাইদহ সদর', 'Jhenaidah Sadar'], ['হরিণাকুণ্ডু', 'Harinakunda'], ['কালীগঞ্জ', 'Kaliganj'], ['কোটচাঁদপুর', 'Kotchandpur'], ['মহেশপুর', 'Maheshpur'], ['শৈলকুপা', 'Shailkupa']]),
  },
  {
    code: '47', divisionCode: '40', nameBn: 'খুলনা', nameEn: 'Khulna', lat: 22.8456, lng: 89.5403,
    upazilas: u([['খুলনা সদর', 'Khulna Sadar'], ['সোনাডাঙ্গা', 'Sonadanga'], ['খালিশপুর', 'Khalishpur'], ['দৌলতপুর', 'Daulatpur'], ['বটিয়াঘাটা', 'Batiaghata'], ['দাকোপ', 'Dacope'], ['দিঘলিয়া', 'Dighalia'], ['ডুমুরিয়া', 'Dumuria'], ['কয়রা', 'Koyra'], ['পাইকগাছা', 'Paikgachha'], ['ফুলতলা', 'Phultala'], ['রূপসা', 'Rupsha'], ['তেরখাদা', 'Terokhada']]),
  },
  {
    code: '50', divisionCode: '40', nameBn: 'কুষ্টিয়া', nameEn: 'Kushtia', lat: 23.9013, lng: 89.1205,
    upazilas: u([['কুষ্টিয়া সদর', 'Kushtia Sadar'], ['ভেড়ামারা', 'Bheramara'], ['দৌলতপুর', 'Daulatpur'], ['খোকসা', 'Khoksa'], ['কুমারখালী', 'Kumarkhali'], ['মিরপুর', 'Mirpur']]),
  },
  {
    code: '55', divisionCode: '40', nameBn: 'মাগুরা', nameEn: 'Magura', lat: 23.4855, lng: 89.4198,
    upazilas: u([['মাগুরা সদর', 'Magura Sadar'], ['মহম্মদপুর', 'Mohammadpur'], ['শালিখা', 'Shalikha'], ['শ্রীপুর', 'Sreepur']]),
  },
  {
    code: '57', divisionCode: '40', nameBn: 'মেহেরপুর', nameEn: 'Meherpur', lat: 23.7622, lng: 88.6318,
    upazilas: u([['মেহেরপুর সদর', 'Meherpur Sadar'], ['গাংনী', 'Gangni'], ['মুজিবনগর', 'Mujibnagar']]),
  },
  {
    code: '65', divisionCode: '40', nameBn: 'নড়াইল', nameEn: 'Narail', lat: 23.1725, lng: 89.5127,
    upazilas: u([['নড়াইল সদর', 'Narail Sadar'], ['কালিয়া', 'Kalia'], ['লোহাগড়া', 'Lohagara']]),
  },
  {
    code: '87', divisionCode: '40', nameBn: 'সাতক্ষীরা', nameEn: 'Satkhira', lat: 22.7185, lng: 89.0705,
    upazilas: u([['সাতক্ষীরা সদর', 'Satkhira Sadar'], ['আশাশুনি', 'Assasuni'], ['দেবহাটা', 'Debhata'], ['কলারোয়া', 'Kalaroa'], ['কালীগঞ্জ', 'Kaliganj'], ['শ্যামনগর', 'Shyamnagar'], ['তালা', 'Tala']]),
  },

  // -------- Mymensingh (45) --------
  {
    code: '39', divisionCode: '45', nameBn: 'জামালপুর', nameEn: 'Jamalpur', lat: 24.9375, lng: 89.9378,
    upazilas: u([['জামালপুর সদর', 'Jamalpur Sadar'], ['বকশীগঞ্জ', 'Bakshiganj'], ['দেওয়ানগঞ্জ', 'Dewanganj'], ['ইসলামপুর', 'Islampur'], ['মাদারগঞ্জ', 'Madarganj'], ['মেলান্দহ', 'Melandaha'], ['সরিষাবাড়ী', 'Sarishabari']]),
  },
  {
    code: '61', divisionCode: '45', nameBn: 'ময়মনসিংহ', nameEn: 'Mymensingh', lat: 24.7471, lng: 90.4203,
    upazilas: u([['ময়মনসিংহ সদর', 'Mymensingh Sadar'], ['ভালুকা', 'Bhaluka'], ['ধোবাউড়া', 'Dhobaura'], ['ফুলবাড়ীয়া', 'Fulbaria'], ['গফরগাঁও', 'Gaffargaon'], ['গৌরীপুর', 'Gauripur'], ['হালুয়াঘাট', 'Haluaghat'], ['ঈশ্বরগঞ্জ', 'Ishwarganj'], ['মুক্তাগাছা', 'Muktagachha'], ['নান্দাইল', 'Nandail'], ['ফুলপুর', 'Phulpur'], ['তারাকান্দা', 'Tarakanda'], ['ত্রিশাল', 'Trishal']]),
  },
  {
    code: '72', divisionCode: '45', nameBn: 'নেত্রকোণা', nameEn: 'Netrokona', lat: 24.8709, lng: 90.7279,
    upazilas: u([['নেত্রকোণা সদর', 'Netrokona Sadar'], ['আটপাড়া', 'Atpara'], ['বারহাট্টা', 'Barhatta'], ['দুর্গাপুর', 'Durgapur'], ['কলমাকান্দা', 'Kalmakanda'], ['কেন্দুয়া', 'Kendua'], ['খালিয়াজুরী', 'Khaliajuri'], ['মদন', 'Madan'], ['মোহনগঞ্জ', 'Mohanganj'], ['পূর্বধলা', 'Purbadhala']]),
  },
  {
    code: '89', divisionCode: '45', nameBn: 'শেরপুর', nameEn: 'Sherpur', lat: 25.0205, lng: 90.0153,
    upazilas: u([['শেরপুর সদর', 'Sherpur Sadar'], ['ঝিনাইগাতী', 'Jhenaigati'], ['নকলা', 'Nakla'], ['নালিতাবাড়ী', 'Nalitabari'], ['শ্রীবরদী', 'Sreebardi']]),
  },

  // -------- Rajshahi (50) --------
  {
    code: '10', divisionCode: '50', nameBn: 'বগুড়া', nameEn: 'Bogura', lat: 24.8465, lng: 89.3776,
    upazilas: u([['বগুড়া সদর', 'Bogura Sadar'], ['আদমদীঘি', 'Adamdighi'], ['ধুনট', 'Dhunat'], ['দুপচাঁচিয়া', 'Dupchanchia'], ['গাবতলী', 'Gabtali'], ['কাহালু', 'Kahaloo'], ['নন্দীগ্রাম', 'Nandigram'], ['সারিয়াকান্দি', 'Sariakandi'], ['শাজাহানপুর', 'Shajahanpur'], ['শেরপুর', 'Sherpur'], ['শিবগঞ্জ', 'Shibganj'], ['সোনাতলা', 'Sonatola']]),
  },
  {
    code: '38', divisionCode: '50', nameBn: 'জয়পুরহাট', nameEn: 'Joypurhat', lat: 25.0968, lng: 89.0227,
    upazilas: u([['জয়পুরহাট সদর', 'Joypurhat Sadar'], ['আক্কেলপুর', 'Akkelpur'], ['কালাই', 'Kalai'], ['ক্ষেতলাল', 'Khetlal'], ['পাঁচবিবি', 'Panchbibi']]),
  },
  {
    code: '64', divisionCode: '50', nameBn: 'নওগাঁ', nameEn: 'Naogaon', lat: 24.7936, lng: 88.9318,
    upazilas: u([['নওগাঁ সদর', 'Naogaon Sadar'], ['আত্রাই', 'Atrai'], ['বদলগাছী', 'Badalgachhi'], ['ধামইরহাট', 'Dhamoirhat'], ['মান্দা', 'Manda'], ['মহাদেবপুর', 'Mohadevpur'], ['নিয়ামতপুর', 'Niamatpur'], ['পত্নীতলা', 'Patnitala'], ['পোরশা', 'Porsha'], ['রাণীনগর', 'Raninagar'], ['সাপাহার', 'Sapahar']]),
  },
  {
    code: '69', divisionCode: '50', nameBn: 'নাটোর', nameEn: 'Natore', lat: 24.4206, lng: 89.0003,
    upazilas: u([['নাটোর সদর', 'Natore Sadar'], ['বাগাতিপাড়া', 'Bagatipara'], ['বড়াইগ্রাম', 'Baraigram'], ['গুরুদাসপুর', 'Gurudaspur'], ['লালপুর', 'Lalpur'], ['নলডাঙ্গা', 'Naldanga'], ['সিংড়া', 'Singra']]),
  },
  {
    code: '70', divisionCode: '50', nameBn: 'চাঁপাইনবাবগঞ্জ', nameEn: 'Chapainawabganj', lat: 24.5965, lng: 88.2775,
    upazilas: u([['চাঁপাইনবাবগঞ্জ সদর', 'Chapainawabganj Sadar'], ['ভোলাহাট', 'Bholahat'], ['গোমস্তাপুর', 'Gomastapur'], ['নাচোল', 'Nachole'], ['শিবগঞ্জ', 'Shibganj']]),
  },
  {
    code: '76', divisionCode: '50', nameBn: 'পাবনা', nameEn: 'Pabna', lat: 24.0064, lng: 89.2372,
    upazilas: u([['পাবনা সদর', 'Pabna Sadar'], ['আটঘরিয়া', 'Atgharia'], ['বেড়া', 'Bera'], ['ভাঙ্গুড়া', 'Bhangura'], ['চাটমোহর', 'Chatmohar'], ['ফরিদপুর', 'Faridpur'], ['ঈশ্বরদী', 'Ishwardi'], ['সাঁথিয়া', 'Santhia'], ['সুজানগর', 'Sujanagar']]),
  },
  {
    code: '81', divisionCode: '50', nameBn: 'রাজশাহী', nameEn: 'Rajshahi', lat: 24.3745, lng: 88.6042,
    upazilas: u([['বোয়ালিয়া', 'Boalia'], ['রাজপাড়া', 'Rajpara'], ['মতিহার', 'Motihar'], ['শাহমখদুম', 'Shah Makhdum'], ['বাঘা', 'Bagha'], ['বাগমারা', 'Bagmara'], ['চারঘাট', 'Charghat'], ['দুর্গাপুর', 'Durgapur'], ['গোদাগাড়ী', 'Godagari'], ['মোহনপুর', 'Mohanpur'], ['পবা', 'Paba'], ['পুঠিয়া', 'Puthia'], ['তানোর', 'Tanore']]),
  },
  {
    code: '88', divisionCode: '50', nameBn: 'সিরাজগঞ্জ', nameEn: 'Sirajganj', lat: 24.4534, lng: 89.7007,
    upazilas: u([['সিরাজগঞ্জ সদর', 'Sirajganj Sadar'], ['বেলকুচি', 'Belkuchi'], ['চৌহালি', 'Chauhali'], ['কামারখন্দ', 'Kamarkhanda'], ['কাজীপুর', 'Kazipur'], ['রায়গঞ্জ', 'Raiganj'], ['শাহজাদপুর', 'Shahjadpur'], ['তাড়াশ', 'Tarash'], ['উল্লাপাড়া', 'Ullahpara']]),
  },

  // -------- Rangpur (55) --------
  {
    code: '27', divisionCode: '55', nameBn: 'দিনাজপুর', nameEn: 'Dinajpur', lat: 25.6217, lng: 88.6354,
    upazilas: u([['দিনাজপুর সদর', 'Dinajpur Sadar'], ['বিরামপুর', 'Birampur'], ['বীরগঞ্জ', 'Birganj'], ['বিরল', 'Biral'], ['বোচাগঞ্জ', 'Bochaganj'], ['চিরিরবন্দর', 'Chirirbandar'], ['ফুলবাড়ী', 'Fulbari'], ['ঘোড়াঘাট', 'Ghoraghat'], ['হাকিমপুর', 'Hakimpur'], ['কাহারোল', 'Kaharole'], ['খানসামা', 'Khansama'], ['নবাবগঞ্জ', 'Nawabganj'], ['পার্বতীপুর', 'Parbatipur']]),
  },
  {
    code: '32', divisionCode: '55', nameBn: 'গাইবান্ধা', nameEn: 'Gaibandha', lat: 25.3288, lng: 89.5281,
    upazilas: u([['গাইবান্ধা সদর', 'Gaibandha Sadar'], ['ফুলছড়ি', 'Fulchhari'], ['গোবিন্দগঞ্জ', 'Gobindaganj'], ['পলাশবাড়ী', 'Palashbari'], ['সাদুল্লাপুর', 'Sadullapur'], ['সাঘাটা', 'Saghata'], ['সুন্দরগঞ্জ', 'Sundarganj']]),
  },
  {
    code: '49', divisionCode: '55', nameBn: 'কুড়িগ্রাম', nameEn: 'Kurigram', lat: 25.8054, lng: 89.6362,
    upazilas: u([['কুড়িগ্রাম সদর', 'Kurigram Sadar'], ['ভূরুঙ্গামারী', 'Bhurungamari'], ['চর রাজিবপুর', 'Char Rajibpur'], ['চিলমারী', 'Chilmari'], ['ফুলবাড়ী', 'Phulbari'], ['নাগেশ্বরী', 'Nageshwari'], ['রাজারহাট', 'Rajarhat'], ['রৌমারী', 'Raomari'], ['উলিপুর', 'Ulipur']]),
  },
  {
    code: '52', divisionCode: '55', nameBn: 'লালমনিরহাট', nameEn: 'Lalmonirhat', lat: 25.9923, lng: 89.2847,
    upazilas: u([['লালমনিরহাট সদর', 'Lalmonirhat Sadar'], ['আদিতমারী', 'Aditmari'], ['হাতীবান্ধা', 'Hatibandha'], ['কালীগঞ্জ', 'Kaliganj'], ['পাটগ্রাম', 'Patgram']]),
  },
  {
    code: '73', divisionCode: '55', nameBn: 'নীলফামারী', nameEn: 'Nilphamari', lat: 25.9318, lng: 88.856,
    upazilas: u([['নীলফামারী সদর', 'Nilphamari Sadar'], ['ডিমলা', 'Dimla'], ['ডোমার', 'Domar'], ['জলঢাকা', 'Jaldhaka'], ['কিশোরগঞ্জ', 'Kishoreganj'], ['সৈয়দপুর', 'Saidpur']]),
  },
  {
    code: '77', divisionCode: '55', nameBn: 'পঞ্চগড়', nameEn: 'Panchagarh', lat: 26.3411, lng: 88.5542,
    upazilas: u([['পঞ্চগড় সদর', 'Panchagarh Sadar'], ['আটোয়ারী', 'Atwari'], ['বোদা', 'Boda'], ['দেবীগঞ্জ', 'Debiganj'], ['তেঁতুলিয়া', 'Tetulia']]),
  },
  {
    code: '85', divisionCode: '55', nameBn: 'রংপুর', nameEn: 'Rangpur', lat: 25.7439, lng: 89.2752,
    upazilas: u([['রংপুর সদর', 'Rangpur Sadar'], ['বদরগঞ্জ', 'Badarganj'], ['গঙ্গাচড়া', 'Gangachhara'], ['কাউনিয়া', 'Kaunia'], ['মিঠাপুকুর', 'Mithapukur'], ['পীরগাছা', 'Pirgachha'], ['পীরগঞ্জ', 'Pirganj'], ['তারাগঞ্জ', 'Taraganj']]),
  },
  {
    code: '94', divisionCode: '55', nameBn: 'ঠাকুরগাঁও', nameEn: 'Thakurgaon', lat: 26.0337, lng: 88.4617,
    upazilas: u([['ঠাকুরগাঁও সদর', 'Thakurgaon Sadar'], ['বালিয়াডাঙ্গী', 'Baliadangi'], ['হরিপুর', 'Haripur'], ['পীরগঞ্জ', 'Pirganj'], ['রাণীশংকৈল', 'Ranisankail']]),
  },

  // -------- Sylhet (60) --------
  {
    code: '36', divisionCode: '60', nameBn: 'হবিগঞ্জ', nameEn: 'Habiganj', lat: 24.3749, lng: 91.4155,
    upazilas: u([['হবিগঞ্জ সদর', 'Habiganj Sadar'], ['আজমিরীগঞ্জ', 'Ajmiriganj'], ['বাহুবল', 'Bahubal'], ['বানিয়াচং', 'Baniyachong'], ['চুনারুঘাট', 'Chunarughat'], ['লাখাই', 'Lakhai'], ['মাধবপুর', 'Madhabpur'], ['নবীগঞ্জ', 'Nabiganj'], ['শায়েস্তাগঞ্জ', 'Shaistaganj']]),
  },
  {
    code: '58', divisionCode: '60', nameBn: 'মৌলভীবাজার', nameEn: 'Moulvibazar', lat: 24.4829, lng: 91.7774,
    upazilas: u([['মৌলভীবাজার সদর', 'Moulvibazar Sadar'], ['বড়লেখা', 'Barlekha'], ['জুড়ী', 'Juri'], ['কমলগঞ্জ', 'Kamalganj'], ['কুলাউড়া', 'Kulaura'], ['রাজনগর', 'Rajnagar'], ['শ্রীমঙ্গল', 'Sreemangal']]),
  },
  {
    code: '90', divisionCode: '60', nameBn: 'সুনামগঞ্জ', nameEn: 'Sunamganj', lat: 25.0658, lng: 91.395,
    upazilas: u([['সুনামগঞ্জ সদর', 'Sunamganj Sadar'], ['বিশ্বম্ভরপুর', 'Bishwamvarpur'], ['ছাতক', 'Chhatak'], ['দিরাই', 'Derai'], ['ধর্মপাশা', 'Dharamapasha'], ['দোয়ারাবাজার', 'Dowarabazar'], ['জগন্নাথপুর', 'Jagannathpur'], ['জামালগঞ্জ', 'Jamalganj'], ['মধ্যনগর', 'Madhyanagar'], ['শাল্লা', 'Sulla'], ['শান্তিগঞ্জ', 'Shantiganj'], ['তাহিরপুর', 'Tahirpur']]),
  },
  {
    code: '91', divisionCode: '60', nameBn: 'সিলেট', nameEn: 'Sylhet', lat: 24.8949, lng: 91.8687,
    upazilas: u([['সিলেট সদর', 'Sylhet Sadar'], ['বালাগঞ্জ', 'Balaganj'], ['বিয়ানীবাজার', 'Beanibazar'], ['বিশ্বনাথ', 'Bishwanath'], ['কোম্পানীগঞ্জ', 'Companiganj'], ['দক্ষিণ সুরমা', 'Dakshin Surma'], ['ফেঞ্চুগঞ্জ', 'Fenchuganj'], ['গোলাপগঞ্জ', 'Golapganj'], ['গোয়াইনঘাট', 'Gowainghat'], ['জৈন্তাপুর', 'Jaintiapur'], ['কানাইঘাট', 'Kanaighat'], ['ওসমানীনগর', 'Osmani Nagar'], ['জকিগঞ্জ', 'Zakiganj']]),
  },
];
