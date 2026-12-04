/**
 * Bangladesh National Pay Scale 2026 (জাতীয় বেতনস্কেল, ২০২৬) & MPO Teacher-Employee Salary Engine
 *
 * Source Authority:
 * গণপ্রজাতন্ত্রী বাংলাদেশ সরকার, অর্থ মন্ত্রণালয়, অর্থ বিভাগ (বাস্তবায়ন-১ অনুবিভাগ)
 * চাকরি (বেতন ও ভাতাদি) আদেশ, ২০২৬ — এস. আর. ও. নং ৩৪৭-আইন/২০২৬
 * বাংলাদেশ গেজেট, অতিরিক্ত সংখ্যা, বৃহস্পতিবার, ১৭ সেপ্টেম্বর ২০২৬ (০২ আশ্বিন ১৪৩৩ বঙ্গাব্দ)
 * পৃষ্ঠা ২৫১৯৩–২৫২১১
 */

import { numberToWordsBn, numberToWordsEn, toBanglaDigits } from './banglaAndPolicyLogic';

export type PayCalcLocale = 'bn' | 'en';

export type PayScale2026LocationTier =
  | 'dhaka_city_corp' // ঢাকা উত্তর ও দক্ষিণ সিটি কর্পোরেশন এলাকা (অনুচ্ছেদ ১৫(৬) কলাম ২)
  | 'other_city_savar_coxs' // খুলনা, রাজশাহী, চট্টগ্রাম, সিলেট, বরিশাল, নারায়ণগঞ্জ, কুমিল্লা, রংপুর, গাজীপুর, ময়মনসিংহ ও বগুড়া সিটি কর্পোরেশন এবং সাভার ও কক্সবাজার পৌর এলাকা (কলাম ৩)
  | 'other_places'; // অন্যান্য স্থানের জন্য — জেলা ও উপজেলা (কলাম ৪)

export type PayScaleImplementationStage =
  | 'full_2026_gazette' // ১ জানুয়ারি ২০২৮ হতে পূর্ণ মূল বেতন + ২০২৬ গেজেটের সকল নতুন ভাতা
  | 'phase3_jul2027' // ১ জুলাই ২০২৭ হতে শতভাগ মূল বেতন (২০২৭ বার্ষিক ইনক্রিমেন্টসহ) + প্রচলিত ভাতা
  | 'phase2_jan2027' // ১ জানুয়ারি ২০২৭ – ৩০ জুন ২০২৭: ৭০% (১ম–৯ম) / ৭৫% (১০ম–২০তম) বর্ধিত মূল বেতন
  | 'phase1_jul2026'; // ১ জুলাই ২০২৬ – ৩১ ডিসেম্বর ২০২৬: ৪০% (১ম–৯ম) / ৫০% (১০ম–২০তম) বর্ধিত মূল বেতন

export type SpecialPostingZone = 'none' | 'hill_sadar' | 'hill_other_upazila' | 'haor_island_char';

export interface GradeScaleComparisonRow {
  gradeId: string; // 'cabinet_sec' | 'senior_sec' | '1' .. '20'
  gradeNumber: number; // 0 for special posts, 1..20 for grades 1..20
  titleBn: string;
  titleEn: string;
  designationExamplesBn: string;
  designationExamplesEn: string;
  steps2015: number[];
  steps2026: number[];
  isFixedPay: boolean;
}

/**
 * Verbatim Step-by-Step Schedule from অনুচ্ছেদ ৩(১) ও ৩(২), পৃষ্ঠা ২৫১৯৬–২৫১৯৯
 * বাংলাদেশ গেজেট, অতিরিক্ত, সেপ্টেম্বর ১৭, ২০২৬
 */
export const NATIONAL_PAY_SCALE_2026_TABLE: GradeScaleComparisonRow[] = [
  {
    gradeId: 'cabinet_sec',
    gradeNumber: 0,
    titleBn: 'বিশেষ ধাপ-১ (মন্ত্রিপরিষদ সচিব / মুখ্য সচিব)',
    titleEn: 'Special Grade-1 (Cabinet Secretary / Principal Secretary)',
    designationExamplesBn: 'মন্ত্রিপরিষদ সচিব, প্রধানমন্ত্রীর মুখ্য সচিব ও সমমর্যাদার পদ',
    designationExamplesEn: 'Cabinet Secretary, Principal Secretary to PM & Equivalent',
    steps2015: [86000],
    steps2026: [172000],
    isFixedPay: true,
  },
  {
    gradeId: 'senior_sec',
    gradeNumber: 0,
    titleBn: 'বিশেষ ধাপ-২ (সিনিয়র সচিব ও সমমর্যাদা)',
    titleEn: 'Special Grade-2 (Senior Secretary & Equivalent)',
    designationExamplesBn: 'সিনিয়র সচিব ও সমমর্যাদার পদ',
    designationExamplesEn: 'Senior Secretary & Equivalent Posts',
    steps2015: [82000],
    steps2026: [164000],
    isFixedPay: true,
  },
  {
    gradeId: '1',
    gradeNumber: 1,
    titleBn: 'গ্রেড-১ (সচিব / মহাপরিচালক / পূর্ণ অধ্যাপক সিলেকশন গ্রেড)',
    titleEn: 'Grade-1 (Secretary / Director General / Senior Professor)',
    designationExamplesBn: 'সচিব, প্রধান প্রকৌশলী, মহাপরিচালক (গ্রেড-১)',
    designationExamplesEn: 'Secretary, Chief Engineer, Director General (Grade-1)',
    steps2015: [78000],
    steps2026: [156000],
    isFixedPay: true,
  },
  {
    gradeId: '2',
    gradeNumber: 2,
    titleBn: 'গ্রেড-২ (অতিরিক্ত সচিব ও সমমর্যাদা)',
    titleEn: 'Grade-2 (Additional Secretary & Equivalent)',
    designationExamplesBn: 'অতিরিক্ত সচিব, বিশ্ববিদ্যালয় অধ্যাপক (গ্রেড-২)',
    designationExamplesEn: 'Additional Secretary, University Professor (Grade-2)',
    steps2015: [66000, 68480, 71050, 73720, 76490],
    steps2026: [132000, 135700, 139400, 143200, 147200, 151200, 153000],
    isFixedPay: false,
  },
  {
    gradeId: '3',
    gradeNumber: 3,
    titleBn: 'গ্রেড-৩ (যুগ্মসচিব / অধ্যাপক)',
    titleEn: 'Grade-3 (Joint Secretary / Professor)',
    designationExamplesBn: 'যুগ্মসচিব, অধ্যাপক, পরিচালক',
    designationExamplesEn: 'Joint Secretary, Professor, Director',
    steps2015: [56500, 58760, 61120, 63570, 66120, 68770, 71530, 74400],
    steps2026: [113000, 117000, 121100, 125300, 129700, 134300, 139000, 143800, 148800],
    isFixedPay: false,
  },
  {
    gradeId: '4',
    gradeNumber: 4,
    titleBn: 'গ্রেড-৪ (উপসচিব / ডিগ্রি কলেজ অধ্যক্ষ)',
    titleEn: 'Grade-4 (Deputy Secretary / Degree College Principal)',
    designationExamplesBn: 'উপসচিব, অধ্যক্ষ (স্নাতক/সম্মান কলেজ ও কামিল মাদ্রাসা)',
    designationExamplesEn: 'Deputy Secretary, Principal (Degree College / Kamil Madrasah)',
    steps2015: [50000, 52000, 54080, 56250, 58500, 60840, 63280, 65820, 68460, 71200],
    steps2026: [100000, 103500, 107200, 110900, 114800, 118800, 123000, 127300, 131700, 136300, 142400],
    isFixedPay: false,
  },
  {
    gradeId: '5',
    gradeNumber: 5,
    titleBn: 'গ্রেড-৫ (সহযোগী অধ্যাপক / উপাধ্যক্ষ)',
    titleEn: 'Grade-5 (Associate Professor / Vice Principal)',
    designationExamplesBn: 'সহযোগী অধ্যাপক, উপাধ্যক্ষ, সিনিয়র স্কেল কর্মকর্তা',
    designationExamplesEn: 'Associate Professor, Vice Principal, Senior Scale Officer',
    steps2015: [43000, 44940, 46970, 49090, 51300, 53610, 56030, 58560, 61200, 63960, 66840, 69850],
    steps2026: [86000, 89500, 93100, 96800, 100700, 104700, 108900, 113200, 117700, 122500, 127400, 132400, 139700],
    isFixedPay: false,
  },
  {
    gradeId: '6',
    gradeNumber: 6,
    titleBn: 'গ্রেড-৬ (সিনিয়র সহকারী সচিব / সহকারী অধ্যাপক)',
    titleEn: 'Grade-6 (Senior Assistant Secretary / Assistant Professor)',
    designationExamplesBn: 'সিনিয়র সহকারী সচিব, সহকারী অধ্যাপক, নির্বাহী প্রকৌশলী',
    designationExamplesEn: 'Senior Assistant Secretary, Assistant Professor, Executive Engineer',
    steps2015: [35500, 37280, 39150, 41110, 43170, 45330, 47600, 49980, 52480, 55110, 57870, 60770, 63810, 67010],
    steps2026: [71000, 74600, 78300, 82200, 86400, 90700, 95200, 100000, 104900, 110200, 115700, 121500, 127600, 134000],
    isFixedPay: false,
  },
  {
    gradeId: '7',
    gradeNumber: 7,
    titleBn: 'গ্রেড-৭ (প্রধান শিক্ষক / সুপার / উপ-পরিচালক)',
    titleEn: 'Grade-7 (Headmaster / Superintendent / Deputy Director)',
    designationExamplesBn: 'মাধ্যমিক বিদ্যালয় প্রধান শিক্ষক, দাখিল মাদ্রাসা সুপার, উপ-পরিচালক',
    designationExamplesEn: 'High School Headmaster, Madrasah Superintendent, Deputy Director',
    steps2015: [29000, 30450, 31980, 33580, 35260, 37030, 38890, 40840, 42890, 45040, 47300, 49670, 52160, 54770, 57510, 60390, 63410],
    steps2026: [58000, 60900, 64000, 67200, 70500, 74100, 77800, 81700, 85700, 90000, 94500, 99200, 104200, 109400, 114900, 120600, 126800],
    isFixedPay: false,
  },
  {
    gradeId: '8',
    gradeNumber: 8,
    titleBn: 'গ্রেড-৮ (সহকারী প্রধান শিক্ষক / জ্যেষ্ঠ প্রভাষক)',
    titleEn: 'Grade-8 (Assistant Headmaster / Senior Lecturer)',
    designationExamplesBn: 'সহকারী প্রধান শিক্ষক, জ্যেষ্ঠ প্রভাষক, ১ম শ্রেণির সিনিয়র নন-ক্যাডার',
    designationExamplesEn: 'Assistant Headmaster, Senior Lecturer, Senior Class-I Officer',
    steps2015: [23000, 24150, 25360, 26630, 27970, 29370, 30840, 32390, 34010, 35720, 37510, 39390, 41360, 43430, 45610, 47900, 50300, 52820, 55470],
    steps2026: [46000, 48300, 50800, 53300, 56000, 58800, 61700, 64800, 68000, 71400, 75000, 78700, 82700, 86800, 91100, 95700, 100500, 105500, 110800],
    isFixedPay: false,
  },
  {
    gradeId: '9',
    gradeNumber: 9,
    titleBn: 'গ্রেড-৯ (বিসিএস ক্যাডার এন্ট্রি / প্রভাষক / ১ম শ্রেণির কর্মকর্তা)',
    titleEn: 'Grade-9 (BCS Cadre Entry / Lecturer / Class-I Officer)',
    designationExamplesBn: 'সহকারী সচিব, মেডিকেল অফিসার, সহকারী প্রকৌশলী, কলেজ ও মাদ্রাসা প্রভাষক',
    designationExamplesEn: 'Assistant Secretary, Medical Officer, Assistant Engineer, College Lecturer',
    steps2015: [22000, 23100, 24260, 25480, 26760, 28100, 29510, 30990, 32540, 34170, 35880, 37680, 39570, 41550, 43630, 45820, 48120, 50530, 53060],
    steps2026: [44000, 46200, 48600, 51000, 53500, 56200, 59000, 62000, 65100, 68300, 71700, 75300, 79100, 83000, 87200, 91500, 96100, 100900, 105900],
    isFixedPay: false,
  },
  {
    gradeId: '10',
    gradeNumber: 10,
    titleBn: 'গ্রেড-১০ (উপ-সহকারী প্রকৌশলী / বিএড প্রাপ্ত সহকারী শিক্ষক / সিনিয়র নার্স)',
    titleEn: 'Grade-10 (Sub-Assistant Engineer / Trained Assistant Teacher / Senior Nurse)',
    designationExamplesBn: '২য় শ্রেণির কর্মকর্তা, উপ-সহকারী প্রকৌশলী, সিনিয়র স্টাফ নার্স, বিএড সহকারী শিক্ষক',
    designationExamplesEn: 'Class-II Officer, Sub-Assistant Engineer, Senior Staff Nurse, Trained Teacher',
    steps2015: [16000, 16800, 17640, 18530, 19460, 20440, 21470, 22550, 23680, 24870, 26120, 27430, 28810, 30260, 31780, 33370, 35040, 36800, 38640],
    steps2026: [32000, 33600, 35300, 37100, 38900, 40900, 42900, 45100, 47300, 49700, 52200, 54800, 57500, 60400, 63400, 66600, 69900, 73400, 77300],
    isFixedPay: false,
  },
  {
    gradeId: '11',
    gradeNumber: 11,
    titleBn: 'গ্রেড-১১ (প্রাথমিক প্রধান শিক্ষক / বিএড বিহীন সহকারী শিক্ষক)',
    titleEn: 'Grade-11 (Primary Head Teacher / Untrained Assistant Teacher)',
    designationExamplesBn: 'সরকারি প্রাথমিক প্রধান শিক্ষক, এমপিও সহকারী শিক্ষক (প্রারম্ভিক), ইবতেদায়ী প্রধান',
    designationExamplesEn: 'Govt Primary Head Teacher, MPO Entry Assistant Teacher, Ebtedayee Head',
    steps2015: [12500, 13130, 13790, 14480, 15210, 15980, 16780, 17620, 18510, 19440, 20420, 21450, 22530, 23660, 24850, 26100, 27410, 28790, 30230],
    steps2026: [25000, 26300, 27600, 29000, 30400, 32000, 33600, 35200, 37000, 38800, 40800, 42800, 44900, 47200, 49500, 52000, 54600, 57300, 60500],
    isFixedPay: false,
  },
  {
    gradeId: '12',
    gradeNumber: 12,
    titleBn: 'গ্রেড-১২ (তত্ত্বাবধায়ক ও কারিগরি পদ)',
    titleEn: 'Grade-12 (Senior Supervisory & Technical Post)',
    designationExamplesBn: 'সিনিয়র টেকনিশিয়ান, সুপারভাইজার, ইউনিয়ন ভূমি উপ-সহকারী কর্মকর্তা',
    designationExamplesEn: 'Senior Technician, Supervisor, Union Land Sub-Assistant Officer',
    steps2015: [11300, 11870, 12470, 13100, 13760, 14450, 15180, 15940, 16740, 17580, 18460, 19390, 20360, 21380, 22450, 23580, 24760, 26000, 27300],
    steps2026: [24300, 25600, 26800, 28200, 29600, 31100, 32600, 34200, 36000, 37700, 39600, 41600, 43700, 45900, 48200, 50600, 53100, 55700, 58700],
    isFixedPay: false,
  },
  {
    gradeId: '13',
    gradeNumber: 13,
    titleBn: 'গ্রেড-১৩ (প্রাথমিক সহকারী শিক্ষক / কম্পিউটার অপারেটর)',
    titleEn: 'Grade-13 (Primary Assistant Teacher / Computer Operator)',
    designationExamplesBn: 'সরকারি প্রাথমিক বিদ্যালয় সহকারী শিক্ষক, কম্পিউটার অপারেটর, সাঁটলিপিকার',
    designationExamplesEn: 'Govt Primary School Assistant Teacher, Computer Operator, Stenographer',
    steps2015: [11000, 11550, 12130, 12740, 13380, 14050, 14760, 15500, 16280, 17100, 17960, 18860, 19810, 20810, 21860, 22960, 24110, 25320, 26590],
    steps2026: [24000, 25200, 26500, 27800, 29200, 30700, 32200, 33800, 35500, 37300, 39100, 41100, 43200, 45300, 47600, 49900, 52400, 55100, 58000],
    isFixedPay: false,
  },
  {
    gradeId: '14',
    gradeNumber: 14,
    titleBn: 'গ্রেড-১৪ (উচ্চমান সহকারী / সাঁট-মুদ্রাক্ষরিক)',
    titleEn: 'Grade-14 (Upper Division Assistant / Steno-Typist)',
    designationExamplesBn: 'উচ্চমান সহকারী, সাঁট-মুদ্রাক্ষরিক কাম কম্পিউটার অপারেটর, ড্রাফটসম্যান',
    designationExamplesEn: 'Upper Division Assistant, Steno-Typist cum Computer Operator, Draftsman',
    steps2015: [10200, 10710, 11250, 11820, 12420, 13050, 13710, 14400, 15120, 15880, 16680, 17520, 18400, 19320, 20290, 21310, 22380, 23500, 24680],
    steps2026: [23500, 24700, 26000, 27300, 28600, 30000, 31500, 33100, 34800, 36500, 38300, 40200, 42300, 44400, 46600, 48900, 51300, 53900, 56800],
    isFixedPay: false,
  },
  {
    gradeId: '15',
    gradeNumber: 15,
    titleBn: 'গ্রেড-১৫ (টেকনিশিয়ান / ভারী গাড়িচালক)',
    titleEn: 'Grade-15 (Technician / Heavy Vehicle Driver)',
    designationExamplesBn: 'টেকনিশিয়ান, ভারী গাড়িচালক, ফিল্ড সুপারভাইজার',
    designationExamplesEn: 'Technician, Heavy Vehicle Driver, Field Supervisor',
    steps2015: [9700, 10190, 10700, 11240, 11810, 12410, 13040, 13700, 14390, 15110, 15870, 16670, 17510, 18390, 19310, 20280, 21300, 22370, 23490],
    steps2026: [22800, 24000, 25200, 26400, 27800, 29100, 30600, 32100, 33700, 35400, 37200, 39000, 41000, 43000, 45200, 47400, 49800, 52300, 55200],
    isFixedPay: false,
  },
  {
    gradeId: '16',
    gradeNumber: 16,
    titleBn: 'গ্রেড-১৬ (অফিস সহকারী কাম কম্পিউটার মুদ্রাক্ষরিক / হালকা গাড়িচালক)',
    titleEn: 'Grade-16 (Office Assistant cum Computer Typist / Light Driver)',
    designationExamplesBn: 'অফিস সহকারী কাম কম্পিউটার মুদ্রাক্ষরিক, গাড়িচালক, জুনিয়র শিক্ষক, ল্যাব সহকারী',
    designationExamplesEn: 'Office Assistant cum Computer Typist, Driver, Junior Teacher, Lab Assistant',
    steps2015: [9300, 9770, 10260, 10780, 11320, 11890, 12490, 13120, 13780, 14470, 15200, 15960, 16760, 17600, 18480, 19410, 20390, 21410, 22490],
    steps2026: [21900, 23000, 24200, 25400, 26700, 28000, 29400, 30900, 32400, 34000, 35700, 37500, 39400, 41300, 43400, 45600, 47900, 50200, 52900],
    isFixedPay: false,
  },
  {
    gradeId: '17',
    gradeNumber: 17,
    titleBn: 'গ্রেড-১৭ (রেকর্ড কিপার / জুনিয়র টেকনিশিয়ান)',
    titleEn: 'Grade-17 (Record Keeper / Junior Technician)',
    designationExamplesBn: 'রেকর্ড কিপার, জুনিয়র মেকানিক, ক্যাশ সরকার',
    designationExamplesEn: 'Record Keeper, Junior Mechanic, Cash Sarkar',
    steps2015: [9000, 9450, 9930, 10430, 10960, 11510, 12090, 12700, 13340, 14010, 14720, 15460, 16240, 17060, 17920, 18820, 19770, 20760, 21800],
    steps2026: [21400, 22500, 23600, 24800, 26100, 27400, 28700, 30200, 31700, 33200, 34900, 36700, 38500, 40400, 42400, 44500, 46800, 49100, 51900],
    isFixedPay: false,
  },
  {
    gradeId: '18',
    gradeNumber: 18,
    titleBn: 'গ্রেড-১৮ (ডেসপাচ রাইডার / ফটোকপি অপারেটর / দক্ষ সহায়ক)',
    titleEn: 'Grade-18 (Despatch Rider / Machine Operator / Skilled Support)',
    designationExamplesBn: 'ডেসপাচ রাইডার, ফটোকপি অপারেটর, ফায়ারম্যান, নার্সিং এটেনডেন্ট',
    designationExamplesEn: 'Despatch Rider, Machine Operator, Fireman, Nursing Attendant',
    steps2015: [8800, 9240, 9710, 10200, 10710, 11250, 11820, 12420, 13050, 13710, 14400, 15120, 15880, 16680, 17520, 18400, 19320, 20290, 21310],
    steps2026: [21000, 22100, 23200, 24400, 25600, 26900, 28200, 29600, 31100, 32600, 34300, 36000, 37800, 39600, 41600, 43700, 45900, 48200, 50900],
    isFixedPay: false,
  },
  {
    gradeId: '19',
    gradeNumber: 19,
    titleBn: 'গ্রেড-১৯ (ল্যাবরেটরি বেয়ারার / প্রহরী সহায়ক)',
    titleEn: 'Grade-19 (Laboratory Bearer / Security Support)',
    designationExamplesBn: 'ল্যাবরেটরি বেয়ারার, বুক সর্টার, চেইনম্যান',
    designationExamplesEn: 'Laboratory Bearer, Book Sorter, Chainman',
    steps2015: [8500, 8930, 9380, 9850, 10350, 10870, 11420, 12000, 12600, 13230, 13900, 14600, 15330, 16100, 16910, 17760, 18650, 19590, 20570],
    steps2026: [20500, 21600, 22700, 23800, 25000, 26200, 27500, 28900, 30300, 31900, 33400, 35100, 36900, 38700, 40600, 42700, 44800, 47000, 49600],
    isFixedPay: false,
  },
  {
    gradeId: '20',
    gradeNumber: 20,
    titleBn: 'গ্রেড-২০ (অফিস সহায়ক / নৈশ প্রহরী / পরিচ্ছন্নতাকর্মী)',
    titleEn: 'Grade-20 (Office Sahayak / Night Guard / Support Staff)',
    designationExamplesBn: 'অফিস সহায়ক, নৈশ প্রহরী, মালী, নিরাপত্তা প্রহরী, পরিচ্ছন্নতাকর্মী',
    designationExamplesEn: 'Office Sahayak, Night Guard, Gardener, Security Guard, Cleaner',
    steps2015: [8250, 8670, 9110, 9570, 10050, 10560, 11090, 11650, 12240, 12860, 13510, 14190, 14900, 15650, 16440, 17270, 18140, 19050, 20010],
    steps2026: [20000, 21000, 22100, 23200, 24400, 25600, 26900, 28200, 29600, 31100, 32600, 34300, 36000, 37800, 39600, 41600, 43700, 45900, 48400],
    isFixedPay: false,
  },
];

export interface MpoDesignationPreset {
  id: string;
  gradeId: string;
  institutionCategoryBn: string;
  institutionCategoryEn: string;
  shortTitleBn: string;
  shortTitleEn: string;
  titleBn: string;
  titleEn: string;
}

export const MPO_DESIGNATION_PRESETS: MpoDesignationPreset[] = [
  {
    id: 'mpo_principal_degree',
    gradeId: '4',
    institutionCategoryBn: 'কলেজ ও মাদ্রাসা',
    institutionCategoryEn: 'College & Madrasah',
    shortTitleBn: 'অধ্যক্ষ · গ্রেড-৪',
    shortTitleEn: 'Principal · Grade 4',
    titleBn: 'অধ্যক্ষ (কলেজ ও কামিল মাদ্রাসা) — গ্রেড ৪',
    titleEn: 'Principal (Degree College & Kamil Madrasah) — Grade 4',
  },
  {
    id: 'mpo_vice_principal',
    gradeId: '5',
    institutionCategoryBn: 'কলেজ ও মাদ্রাসা',
    institutionCategoryEn: 'College & Madrasah',
    shortTitleBn: 'উপাধ্যক্ষ · গ্রেড-৫',
    shortTitleEn: 'Vice Principal · Grade 5',
    titleBn: 'উপাধ্যক্ষ / উচ্চ মাধ্যমিক অধ্যক্ষ — গ্রেড ৫',
    titleEn: 'Vice Principal / HSC College Principal — Grade 5',
  },
  {
    id: 'mpo_asst_professor',
    gradeId: '6',
    institutionCategoryBn: 'কলেজ ও মাদ্রাসা',
    institutionCategoryEn: 'College & Madrasah',
    shortTitleBn: 'সহকারী অধ্যাপক · গ্রেড-৬',
    shortTitleEn: 'Assistant Professor · Grade 6',
    titleBn: 'সহকারী অধ্যাপক — গ্রেড ৬',
    titleEn: 'Assistant Professor — Grade 6',
  },
  {
    id: 'mpo_headmaster_school',
    gradeId: '7',
    institutionCategoryBn: 'মাধ্যমিক বিদ্যালয় ও মাদ্রাসা',
    institutionCategoryEn: 'High School & Madrasah',
    shortTitleBn: 'প্রধান শিক্ষক / সুপার · গ্রেড-৭',
    shortTitleEn: 'Headmaster / Super · Grade 7',
    titleBn: 'প্রধান শিক্ষক / সুপার — গ্রেড ৭',
    titleEn: 'Headmaster / Superintendent — Grade 7',
  },
  {
    id: 'mpo_asst_headmaster_sr_lecturer',
    gradeId: '8',
    institutionCategoryBn: 'স্কুল, কলেজ ও মাদ্রাসা',
    institutionCategoryEn: 'School, College & Madrasah',
    shortTitleBn: 'সহকারী প্রধান শিক্ষক · গ্রেড-৮',
    shortTitleEn: 'Asst. Headmaster · Grade 8',
    titleBn: 'সহকারী প্রধান শিক্ষক / জ্যেষ্ঠ প্রভাষক — গ্রেড ৮',
    titleEn: 'Assistant Headmaster / Senior Lecturer — Grade 8',
  },
  {
    id: 'mpo_lecturer',
    gradeId: '9',
    institutionCategoryBn: 'কলেজ, মাদ্রাসা ও কারিগরি',
    institutionCategoryEn: 'College, Madrasah & Technical',
    shortTitleBn: 'প্রভাষক · গ্রেড-৯',
    shortTitleEn: 'Lecturer · Grade 9',
    titleBn: 'প্রভাষক — গ্রেড ৯',
    titleEn: 'Lecturer — Grade 9',
  },
  {
    id: 'mpo_asst_teacher_bed',
    gradeId: '10',
    institutionCategoryBn: 'মাধ্যমিক বিদ্যালয় ও মাদ্রাসা',
    institutionCategoryEn: 'High School & Madrasah',
    shortTitleBn: 'সহকারী শিক্ষক (বিএড) · গ্রেড-১০',
    shortTitleEn: 'Asst. Teacher (B.Ed) · Grade 10',
    titleBn: 'সহকারী শিক্ষক (বিএড প্রাপ্ত) — গ্রেড ১০',
    titleEn: 'Assistant Teacher (B.Ed Trained) — Grade 10',
  },
  {
    id: 'mpo_asst_teacher_entry',
    gradeId: '11',
    institutionCategoryBn: 'মাধ্যমিক বিদ্যালয় ও মাদ্রাসা',
    institutionCategoryEn: 'High School & Madrasah',
    shortTitleBn: 'সহকারী শিক্ষক · গ্রেড-১১',
    shortTitleEn: 'Asst. Teacher (Entry) · Grade 11',
    titleBn: 'সহকারী শিক্ষক (প্রারম্ভিক) — গ্রেড ১১',
    titleEn: 'Assistant Teacher (Entry) — Grade 11',
  },
  {
    id: 'mpo_demonstrator_librarian',
    gradeId: '10',
    institutionCategoryBn: 'কলেজ ও কারিগরি',
    institutionCategoryEn: 'College & Technical',
    shortTitleBn: 'প্রদর্শক / গ্রন্থাগারিক · গ্রেড-১০',
    shortTitleEn: 'Demonstrator / Librarian · Grade 10',
    titleBn: 'প্রদর্শক / গ্রন্থাগারিক — গ্রেড ১০',
    titleEn: 'Demonstrator / Librarian — Grade 10',
  },
  {
    id: 'mpo_asst_librarian',
    gradeId: '11',
    institutionCategoryBn: 'স্কুল, কলেজ ও মাদ্রাসা',
    institutionCategoryEn: 'School, College & Madrasah',
    shortTitleBn: 'সহকারী গ্রন্থাগারিক · গ্রেড-১১',
    shortTitleEn: 'Assistant Librarian · Grade 11',
    titleBn: 'সহকারী গ্রন্থাগারিক — গ্রেড ১১',
    titleEn: 'Assistant Librarian — Grade 11',
  },
  {
    id: 'mpo_junior_teacher_office_asst',
    gradeId: '16',
    institutionCategoryBn: 'স্কুল, কলেজ ও মাদ্রাসা',
    institutionCategoryEn: 'School, College & Madrasah',
    shortTitleBn: 'অফিস সহকারী / ল্যাব সহকারী · গ্রেড-১৬',
    shortTitleEn: 'Office / Lab Assistant · Grade 16',
    titleBn: 'জুনিয়র শিক্ষক / অফিস সহকারী — গ্রেড ১৬',
    titleEn: 'Junior Teacher / Office Assistant — Grade 16',
  },
  {
    id: 'mpo_4th_class_staff',
    gradeId: '20',
    institutionCategoryBn: 'স্কুল, কলেজ ও মাদ্রাসা',
    institutionCategoryEn: 'School, College & Madrasah',
    shortTitleBn: 'অফিস সহায়ক · গ্রেড-২০',
    shortTitleEn: 'Office Support Staff · Grade 20',
    titleBn: 'অফিস সহায়ক / নিরাপত্তাকর্মী — গ্রেড ২০',
    titleEn: 'Office Support Staff — Grade 20',
  },
];

export function getGradeScaleRow(gradeId: string): GradeScaleComparisonRow {
  return (
    NATIONAL_PAY_SCALE_2026_TABLE.find((g) => g.gradeId === String(gradeId)) ??
    NATIONAL_PAY_SCALE_2026_TABLE.find((g) => g.gradeId === '9')!
  );
}

export interface PayFixation2026Result {
  gradeId: string;
  gradeNumber: number;
  gradeTitleBn: string;
  gradeTitleEn: string;
  step2015OneBased: number;
  basic2015On30June2026: number;
  initialBasic2015: number;
  diffFrom2015Initial: number;
  initialBasic2026: number;
  rawTargetBasic2026: number;
  clause5FixedStep2026: number;
  clause5FixedBasic2026: number;
  exactStepMatchInClause5: boolean;
  hasJuly1Increment2026: boolean;
  determinedStep2026On1July2026: number;
  determinedBasic2026On1July2026: number;
  nextFiscalYearStep2026On1July2027: number;
  nextFiscalYearBasic2026On1July2027: number;
  totalFullScaleBasicIncrease: number;
  phase1RatioPercent: number; // 40% for grades 1-9, 50% for grades 10-20
  phase1PayableBasicJulDec2026: number;
  phase2RatioPercent: number; // 70% for grades 1-9, 75% for grades 10-20
  phase2PayableBasicJanJun2027: number;
  phase3PayableBasicJul2027Onwards: number;
}

/**
 * Implements অনুচ্ছেদ ৫ (জাতীয় বেতনস্কেল, ২০২৬ এ বেতন নির্ধারণ), অনুচ্ছেদ ৯(২) (১ জুলাই ২০২৬ ইনক্রিমেন্ট)
 * এবং অনুচ্ছেদ ১(৩) (ধাপভিত্তিক মূল বেতন কার্যকরকরণ: ৪০%/৫০%, ৭০%/৭৫% এবং ১০০%)
 */
export function fixBasicPay2015To2026(
  gradeId: string,
  step2015OneBased: number,
  hasSixMonthsQualifyingServiceOnJuly2026 = true
): PayFixation2026Result {
  const row = getGradeScaleRow(gradeId);
  const clampedStep2015 = Math.max(1, Math.min(row.steps2015.length, Math.floor(step2015OneBased || 1)));
  const basic2015 = row.steps2015[clampedStep2015 - 1];
  const initialBasic2015 = row.steps2015[0];
  const initialBasic2026 = row.steps2026[0];

  // অনুচ্ছেদ ৫(ক) ও ৫(খ):
  // বর্তমান বেতনস্কেলে প্রাপ্ত মূল বেতন হইতে একই স্কেলের প্রারম্ভিক ধাপের বেতন বিয়োগ করিলে পার্থক্যের পরিমাণ হয় (basic2015 - initialBasic2015)
  // অতঃপর জাতীয় বেতনস্কেল, ২০২৬ এর প্রারম্ভিক ধাপের সহিত যোগ করিতে হইবে
  const diffFrom2015Initial = basic2015 - initialBasic2015;
  const rawTargetBasic2026 = initialBasic2026 + diffFrom2015Initial;

  let clause5Idx = 0;
  let exactStepMatchInClause5 = false;

  if (row.isFixedPay || clampedStep2015 === 1) {
    clause5Idx = 0;
    exactStepMatchInClause5 = true;
  } else {
    const foundIdx = row.steps2026.findIndex((s) => s >= rawTargetBasic2026);
    if (foundIdx === -1) {
      clause5Idx = row.steps2026.length - 1;
      exactStepMatchInClause5 = row.steps2026[clause5Idx] === rawTargetBasic2026;
    } else {
      clause5Idx = foundIdx;
      exactStepMatchInClause5 = row.steps2026[foundIdx] === rawTargetBasic2026;
    }
  }

  const clause5FixedStep2026 = clause5Idx + 1;
  const clause5FixedBasic2026 = row.steps2026[clause5Idx];

  // অনুচ্ছেদ ৯(২): প্রথমে বেতন নির্ধারণ করিয়া ১ জুলাই ২০২৬ তারিখে ১টি বার্ষিক বেতনবৃদ্ধি প্রদেয় হইবে (চাকরির মেয়াদ ন্যূনতম ৬ মাস হইলে)
  const applyJuly2026Increment = Boolean(hasSixMonthsQualifyingServiceOnJuly2026) && !row.isFixedPay;
  const determinedIdx2026 = applyJuly2026Increment
    ? Math.min(row.steps2026.length - 1, clause5Idx + 1)
    : clause5Idx;

  const determinedStep2026On1July2026 = determinedIdx2026 + 1;
  const determinedBasic2026On1July2026 = row.steps2026[determinedIdx2026];

  // ১ জুলাই ২০২৭ তারিখে বার্ষিক বেতনবৃদ্ধিসহ শতভাগ মূল বেতন (অনুচ্ছেদ ১(৩)(গ))
  const jul2027Idx = row.isFixedPay
    ? determinedIdx2026
    : Math.min(row.steps2026.length - 1, determinedIdx2026 + 1);
  const nextFiscalYearStep2026On1July2027 = jul2027Idx + 1;
  const nextFiscalYearBasic2026On1July2027 = row.steps2026[jul2027Idx];

  const totalFullScaleBasicIncrease = determinedBasic2026On1July2026 - basic2015;

  // অনুচ্ছেদ ১(৩)(ক) ও (খ): ৯ম গ্রেড ও তদূর্ধ্বের জন্য ৪০% ও ৭০%; ১০ম-২০তম গ্রেডের জন্য ৫০% ও ৭৫%
  const isGrade9OrAbove = row.gradeNumber <= 9; // 0 (special) or 1..9
  const phase1RatioPercent = isGrade9OrAbove ? 40 : 50;
  const phase2RatioPercent = isGrade9OrAbove ? 70 : 75;

  const phase1PayableBasicJulDec2026 = Math.round(
    basic2015 + (totalFullScaleBasicIncrease * phase1RatioPercent) / 100
  );
  const phase2PayableBasicJanJun2027 = Math.round(
    basic2015 + (totalFullScaleBasicIncrease * phase2RatioPercent) / 100
  );

  return {
    gradeId: row.gradeId,
    gradeNumber: row.gradeNumber,
    gradeTitleBn: row.titleBn,
    gradeTitleEn: row.titleEn,
    step2015OneBased: clampedStep2015,
    basic2015On30June2026: basic2015,
    initialBasic2015,
    diffFrom2015Initial,
    initialBasic2026,
    rawTargetBasic2026,
    clause5FixedStep2026,
    clause5FixedBasic2026,
    exactStepMatchInClause5,
    hasJuly1Increment2026: applyJuly2026Increment,
    determinedStep2026On1July2026,
    determinedBasic2026On1July2026,
    nextFiscalYearStep2026On1July2027,
    nextFiscalYearBasic2026On1July2027,
    totalFullScaleBasicIncrease,
    phase1RatioPercent,
    phase1PayableBasicJulDec2026,
    phase2RatioPercent,
    phase2PayableBasicJanJun2027,
    phase3PayableBasicJul2027Onwards: nextFiscalYearBasic2026On1July2027,
  };
}

/**
 * অনুচ্ছেদ ১৫(৬) সারণি (পৃষ্ঠা ২৫২০৬): জাতীয় বেতনস্কেল, ২০২৬ অনুযায়ী বাড়ি ভাড়া ভাতা
 */
export function calculateHouseRent2026Gazette(
  basicPay2026: number,
  gradeNumber: number,
  location: PayScale2026LocationTier
): { amount: number; ratePercent: number } {
  let ratePercent = 30;

  if (gradeNumber >= 16 && gradeNumber <= 20) {
    // গ্রেড-২০ হইতে গ্রেড-১৬ পর্যন্ত
    ratePercent =
      location === 'dhaka_city_corp' ? 60 : location === 'other_city_savar_coxs' ? 50 : 45;
  } else if (gradeNumber >= 10 && gradeNumber <= 15) {
    // গ্রেড-১৫ হইতে গ্রেড-১০ পর্যন্ত
    ratePercent =
      location === 'dhaka_city_corp' ? 50 : location === 'other_city_savar_coxs' ? 40 : 35;
  } else if (gradeNumber >= 5 && gradeNumber <= 9) {
    // গ্রেড-৯ হইতে গ্রেড-৫ পর্যন্ত
    ratePercent =
      location === 'dhaka_city_corp' ? 45 : location === 'other_city_savar_coxs' ? 35 : 30;
  } else {
    // গ্রেড-৪ হইতে গ্রেড-১ ও তদূর্ধ্ব (gradeNumber <= 4)
    ratePercent =
      location === 'dhaka_city_corp' ? 40 : location === 'other_city_savar_coxs' ? 30 : 25;
  }

  return {
    ratePercent,
    amount: Math.round((basicPay2026 * ratePercent) / 100),
  };
}

/**
 * জাতীয় বেতনস্কেল ২০১৫ অনুযায়ী ৩০ জুন ২০২৬ তারিখে প্রাপ্য বাড়ি ভাড়া ভাতা (অনুচ্ছেদ ১৫(১) অনুসারে ৩১ ডিসেম্বর ২০২৭ পর্যন্ত বলবৎ)
 */
export function calculateHouseRent2015Legacy(
  basicPay2015: number,
  location: PayScale2026LocationTier
): { amount: number; ratePercent: number; minimumFloor: number } {
  if (location === 'dhaka_city_corp') {
    if (basicPay2015 <= 9700) {
      return { ratePercent: 65, minimumFloor: 5600, amount: Math.max(5600, Math.round(basicPay2015 * 0.65)) };
    }
    if (basicPay2015 <= 16000) {
      return { ratePercent: 60, minimumFloor: 6400, amount: Math.max(6400, Math.round(basicPay2015 * 0.6)) };
    }
    if (basicPay2015 <= 35500) {
      return { ratePercent: 55, minimumFloor: 9600, amount: Math.max(9600, Math.round(basicPay2015 * 0.55)) };
    }
    return { ratePercent: 50, minimumFloor: 19500, amount: Math.max(19500, Math.round(basicPay2015 * 0.5)) };
  }

  if (location === 'other_city_savar_coxs') {
    if (basicPay2015 <= 9700) {
      return { ratePercent: 55, minimumFloor: 5000, amount: Math.max(5000, Math.round(basicPay2015 * 0.55)) };
    }
    if (basicPay2015 <= 16000) {
      return { ratePercent: 50, minimumFloor: 5400, amount: Math.max(5400, Math.round(basicPay2015 * 0.5)) };
    }
    if (basicPay2015 <= 35500) {
      return { ratePercent: 45, minimumFloor: 8000, amount: Math.max(8000, Math.round(basicPay2015 * 0.45)) };
    }
    return { ratePercent: 40, minimumFloor: 16000, amount: Math.max(16000, Math.round(basicPay2015 * 0.4)) };
  }

  // অন্যান্য স্থান (জেলা ও উপজেলা)
  if (basicPay2015 <= 9700) {
    return { ratePercent: 50, minimumFloor: 4500, amount: Math.max(4500, Math.round(basicPay2015 * 0.5)) };
  }
  if (basicPay2015 <= 16000) {
    return { ratePercent: 45, minimumFloor: 4800, amount: Math.max(4800, Math.round(basicPay2015 * 0.45)) };
  }
  if (basicPay2015 <= 35500) {
    return { ratePercent: 40, minimumFloor: 7000, amount: Math.max(7000, Math.round(basicPay2015 * 0.4)) };
  }
  return { ratePercent: 35, minimumFloor: 13800, amount: Math.max(13800, Math.round(basicPay2015 * 0.35)) };
}

export interface GovtSalary2026Input {
  gradeId: string;
  step2015OneBased: number;
  hasSixMonthsServiceOnJul2026: boolean;
  location: PayScale2026LocationTier;
  currentAgeYears: number;
  isOverFiftyForMedical?: boolean;
  retirementAgeYears: number; // 59 general, 60 freedom fighter
  childrenCount: 0 | 1 | 2;
  specialNeedsChildrenCount: 0 | 1 | 2;
  hasChargeAllowance: boolean; // অনুচ্ছেদ ২০: ৳1,500
  hasWashingAllowance: boolean; // অনুচ্ছেদ ২৩: ৳300
  hasTrainingDeputation: boolean; // অনুচ্ছেদ ২৭: ৯ম গ্রেড ও তদূর্ধ্ব ১০%
  specialPostingZone: SpecialPostingZone; // অনুচ্ছেদ ২৫ ও ২৬: পাহাড়ি / হাওড়-দ্বীপ-চর ২০%
  livesInGovtQuarter: boolean; // অনুচ্ছেদ ১৫(২): সরকারি বাসস্থানে বসবাস করিলে বাড়ি ভাড়া প্রাপ্য হইবেন না
  gpfSubscriptionPercent: number; // সাধারণ ভবিষ্য তহবিল (GPF) ৫%–২৫% (ঐচ্ছিক কর্তন)
  employeeName?: string;
  designation?: string;
  workplace?: string;
}

export interface AllowanceLineItem2026 {
  id: string;
  labelBn: string;
  labelEn: string;
  clauseRefBn: string;
  clauseRefEn: string;
  amount2015Legacy: number;
  amount2026Gazette: number;
}

export interface StageSalarySnapshot {
  stageId: PayScaleImplementationStage | 'legacy_2015';
  stageTitleBn: string;
  stageTitleEn: string;
  effectivePeriodBn: string;
  effectivePeriodEn: string;
  basicPay: number;
  houseRentAllowance: number;
  medicalAllowance: number;
  educationAllowance: number;
  tiffinAllowance: number;
  conveyanceAllowance: number;
  mobileAllowance: number;
  washingAllowance: number;
  chargeAllowance: number;
  hillOrHaorAllowance: number;
  trainingDeputationAllowance: number;
  specialNeedsChildAllowance: number;
  totalAllowances: number;
  grossMonthlySalary: number;
  gpfDeduction: number;
  benevolentAndInsuranceDeduction: number;
  netTakeHomeSalary: number;
  festivalBonusEach: number;
  baishakhiAllowance: number;
  annualTotalPackage: number;
}

export interface GovtSalary2026CalculationResult {
  fixation: PayFixation2026Result;
  houseRentRate2026Percent: number;
  houseRentRate2015Percent: number;
  legacy2015Snapshot: StageSalarySnapshot;
  phase1JulDec2026Snapshot: StageSalarySnapshot;
  phase2JanJun2027Snapshot: StageSalarySnapshot;
  phase3JulDec2027Snapshot: StageSalarySnapshot;
  full2026GazetteSnapshot: StageSalarySnapshot;
  allowanceLineItems: AllowanceLineItem2026[];
  full2026GrossInWordsBn: string;
  full2026GrossInWordsEn: string;
  monthlyIncreaseOver2015Gross: number;
  monthlyIncreasePercent: number;
}

export function calculateGovtSalary2026(input: GovtSalary2026Input): GovtSalary2026CalculationResult {
  const fixation = fixBasicPay2015To2026(
    input.gradeId,
    input.step2015OneBased,
    input.hasSixMonthsServiceOnJul2026
  );

  const gradeNum = fixation.gradeNumber; // 0 for special posts, 1..20
  const age = Math.max(18, Math.min(75, Math.floor(input.currentAgeYears || 35)));

  // ১. বাড়ি ভাড়া ভাতা (অনুচ্ছেদ ১৫)
  const hr2015 = calculateHouseRent2015Legacy(fixation.basic2015On30June2026, input.location);
  const hr2026OnDeterminedBasic = calculateHouseRent2026Gazette(
    fixation.determinedBasic2026On1July2026,
    gradeNum,
    input.location
  );

  const effectiveHr2015 = input.livesInGovtQuarter ? 0 : hr2015.amount;
  const effectiveHr2026 = input.livesInGovtQuarter ? 0 : hr2026OnDeterminedBasic.amount;

  // ২. চিকিৎসা ভাতা (অনুচ্ছেদ ১৩): ৫০ বৎসর বয়স পর্যন্ত মাসিক ৩০০০ টাকা, ৫০ বৎসর ১ দিন হইতে পিআরএল পর্যন্ত ৪০০০ টাকা
  const isOverFiftyMed =
    input.isOverFiftyForMedical !== undefined ? input.isOverFiftyForMedical : age > 50;
  const medical2015 = 1500;
  const medical2026 = isOverFiftyMed ? 4000 : 3000;

  // ৩. শিক্ষা সহায়ক ভাতা (অনুচ্ছেদ ১৮): প্রতি সন্তান ৫০০ টাকা, সর্বোচ্চ ২ সন্তানের জন্য ১০০০ টাকা
  const eduAllowance = input.childrenCount === 1 ? 500 : input.childrenCount >= 2 ? 1000 : 0;

  // ৪. টিফিন ভাতা (অনুচ্ছেদ ১৯): ১১তম–২০তম গ্রেডের কর্মচারীগণ মাসিক ৫০০ টাকা (২০১৫ স্কেলে ছিল ২০০ টাকা)
  const isGrade11To20 = gradeNum >= 11 && gradeNum <= 20;
  const tiffin2015 = isGrade11To20 ? 200 : 0;
  const tiffin2026 = isGrade11To20 ? 500 : 0;

  // ৫. যাতায়াত ভাতা (অনুচ্ছেদ ২১): ১১তম–২০তম গ্রেডের ক্ষেত্রে সিটি কর্পোরেশন এলাকায় কর্মস্থল হইলে মাসিক ৬০০ টাকা (২০১৫ স্কেলে ছিল ৩০০ টাকা)
  const isCityCorpPosting =
    input.location === 'dhaka_city_corp' || input.location === 'other_city_savar_coxs';
  const conveyance2015 = isGrade11To20 && isCityCorpPosting ? 300 : 0;
  const conveyance2026 = isGrade11To20 && isCityCorpPosting ? 600 : 0;

  // ৬. মোবাইল ভাতা (অনুচ্ছেদ ২২): ৫ম গ্রেড ও তদূর্ধ্ব মাসিক ৫০০ টাকা; ৬ষ্ঠ–২০তম গ্রেড মাসিক ১৫০ টাকা
  const mobile2015 = 0;
  const mobile2026 = gradeNum <= 5 ? 500 : 150;

  // ৭. ধোলাই ভাতা (অনুচ্ছেদ ২৩): প্রযোজ্য কর্মচারীদের মাসিক ৩০০ টাকা (২০১৫ স্কেলে ছিল ১০০ টাকা)
  const washing2015 = input.hasWashingAllowance ? 100 : 0;
  const washing2026 = input.hasWashingAllowance ? 300 : 0;

  // ৮. কার্যভার ভাতা (অনুচ্ছেদ ২০): চলতি বা অতিরিক্ত দায়িত্ব পালনের জন্য মাসিক ১৫০০ টাকা
  const charge2015 = input.hasChargeAllowance ? 1500 : 0;
  const charge2026 = input.hasChargeAllowance ? 1500 : 0;

  // ৯. পাহাড়ি / হাওড়-দ্বীপ-চর ভাতা (অনুচ্ছেদ ২৫ ও ২৬): মূল বেতনের ২০% হারে সর্বোচ্চ ৫০০০ (অন্যান্য পার্বত্য উপজেলায় ৫৫০০)
  const calcZoneAllowance = (basic: number): number => {
    if (input.specialPostingZone === 'none') return 0;
    const raw20 = Math.round(basic * 0.2);
    if (input.specialPostingZone === 'hill_other_upazila') return Math.min(5500, raw20);
    return Math.min(5000, raw20);
  };
  const zone2015 = calcZoneAllowance(fixation.basic2015On30June2026);
  const zone2026 = calcZoneAllowance(fixation.determinedBasic2026On1July2026);

  // ১০. প্রশিক্ষণ প্রতিষ্ঠানে প্রেষণ ভাতা (অনুচ্ছেদ ২৭): ৯ম গ্রেড ও তদূর্ধ্ব মূল বেতনের ১০% হারে
  const isGrade9OrAbove = gradeNum <= 9;
  const training2015 =
    input.hasTrainingDeputation && isGrade9OrAbove
      ? Math.round(fixation.basic2015On30June2026 * 0.1)
      : 0;
  const training2026 =
    input.hasTrainingDeputation && isGrade9OrAbove
      ? Math.round(fixation.determinedBasic2026On1July2026 * 0.1)
      : 0;

  // ১১. বিশেষ চাহিদাসম্পন্ন (প্রতিবন্ধী) সন্তান ভাতা (অনুচ্ছেদ ২৮): জনপ্রতি মাসিক ৩০০০ টাকা, অনধিক ২ সন্তানের জন্য সর্বোচ্চ ৬০০০ টাকা
  const specialChild2015 = 0;
  const specialChild2026 =
    input.specialNeedsChildrenCount === 1
      ? 3000
      : input.specialNeedsChildrenCount >= 2
      ? 6000
      : 0;

  const gpfRate = Math.max(0, Math.min(25, Number(input.gpfSubscriptionPercent) || 0));

  const buildSnapshot = (params: {
    stageId: StageSalarySnapshot['stageId'];
    stageTitleBn: string;
    stageTitleEn: string;
    effectivePeriodBn: string;
    effectivePeriodEn: string;
    basicPay: number;
    use2026Allowances: boolean;
  }): StageSalarySnapshot => {
    const hr = params.use2026Allowances
      ? input.livesInGovtQuarter
        ? 0
        : calculateHouseRent2026Gazette(params.basicPay, gradeNum, input.location).amount
      : effectiveHr2015;
    const med = params.use2026Allowances ? medical2026 : medical2015;
    const edu = eduAllowance;
    const tif = params.use2026Allowances ? tiffin2026 : tiffin2015;
    const conv = params.use2026Allowances ? conveyance2026 : conveyance2015;
    const mob = params.use2026Allowances ? mobile2026 : mobile2015;
    const wash = params.use2026Allowances ? washing2026 : washing2015;
    const chg = params.use2026Allowances ? charge2026 : charge2015;
    const zn = params.use2026Allowances ? calcZoneAllowance(params.basicPay) : zone2015;
    const trn = params.use2026Allowances
      ? input.hasTrainingDeputation && isGrade9OrAbove
        ? Math.round(params.basicPay * 0.1)
        : 0
      : training2015;
    const spChild = params.use2026Allowances ? specialChild2026 : specialChild2015;

    const totalAllowances = hr + med + edu + tif + conv + mob + wash + chg + zn + trn + spChild;
    const grossMonthlySalary = params.basicPay + totalAllowances;
    const gpfDeduction = Math.round((params.basicPay * gpfRate) / 100);
    // সরকারি কর্মচারী কল্যাণ তহবিল ও যৌথ বীমা তহবিল আনুমানিক কর্তন (১৫০ + ১০০ = ২৫০ টাকা)
    const benevolentAndInsuranceDeduction = gpfRate > 0 ? 250 : 0;
    const netTakeHomeSalary = Math.max(
      0,
      grossMonthlySalary - gpfDeduction - benevolentAndInsuranceDeduction
    );

    const festivalBonusEach = params.basicPay;
    // অনুচ্ছেদ ১৪(১): আহরিত মূল বেতনের ১৫% হারে বাংলা নববর্ষ ভাতা (২০১৫ স্কেলে ছিল ২০%)
    const baishakhiRate = params.use2026Allowances ? 0.15 : 0.2;
    const baishakhiAllowance = Math.round(params.basicPay * baishakhiRate);
    const annualTotalPackage = grossMonthlySalary * 12 + festivalBonusEach * 2 + baishakhiAllowance;

    return {
      stageId: params.stageId,
      stageTitleBn: params.stageTitleBn,
      stageTitleEn: params.stageTitleEn,
      effectivePeriodBn: params.effectivePeriodBn,
      effectivePeriodEn: params.effectivePeriodEn,
      basicPay: params.basicPay,
      houseRentAllowance: hr,
      medicalAllowance: med,
      educationAllowance: edu,
      tiffinAllowance: tif,
      conveyanceAllowance: conv,
      mobileAllowance: mob,
      washingAllowance: wash,
      chargeAllowance: chg,
      hillOrHaorAllowance: zn,
      trainingDeputationAllowance: trn,
      specialNeedsChildAllowance: spChild,
      totalAllowances,
      grossMonthlySalary,
      gpfDeduction,
      benevolentAndInsuranceDeduction,
      netTakeHomeSalary,
      festivalBonusEach,
      baishakhiAllowance,
      annualTotalPackage,
    };
  };

  const legacy2015Snapshot = buildSnapshot({
    stageId: 'legacy_2015',
    stageTitleBn: 'জাতীয় বেতনস্কেল ২০১৫ (৩০ জুন ২০২৬ পর্যন্ত)',
    stageTitleEn: 'National Pay Scale 2015 (Up to 30 June 2026)',
    effectivePeriodBn: '৩০ জুন ২০২৬ তারিখে আহরিত বেতন',
    effectivePeriodEn: 'Salary drawn as of 30 June 2026',
    basicPay: fixation.basic2015On30June2026,
    use2026Allowances: false,
  });

  const phase1JulDec2026Snapshot = buildSnapshot({
    stageId: 'phase1_jul2026',
    stageTitleBn: `১ম পর্যায়: ${toBanglaDigits(fixation.phase1RatioPercent)}% বর্ধিত মূল বেতন (জুলাই–ডিসেম্বর ২০২৬)`,
    stageTitleEn: `Phase 1: ${fixation.phase1RatioPercent}% Basic Increase (Jul–Dec 2026)`,
    effectivePeriodBn: '১ জুলাই ২০২৬ – ৩১ ডিসেম্বর ২০২৬ (অনুচ্ছেদ ১(৩)(ক))',
    effectivePeriodEn: '1 July 2026 – 31 December 2026 (Clause 1(3)(a))',
    basicPay: fixation.phase1PayableBasicJulDec2026,
    use2026Allowances: false,
  });

  const phase2JanJun2027Snapshot = buildSnapshot({
    stageId: 'phase2_jan2027',
    stageTitleBn: `২য় পর্যায়: ${toBanglaDigits(fixation.phase2RatioPercent)}% বর্ধিত মূল বেতন (জানুয়ারি–জুন ২০২৭)`,
    stageTitleEn: `Phase 2: ${fixation.phase2RatioPercent}% Basic Increase (Jan–Jun 2027)`,
    effectivePeriodBn: '১ জানুয়ারি ২০২৭ – ৩০ জুন ২০২৭ (অনুচ্ছেদ ১(৩)(খ))',
    effectivePeriodEn: '1 January 2027 – 30 June 2027 (Clause 1(3)(b))',
    basicPay: fixation.phase2PayableBasicJanJun2027,
    use2026Allowances: false,
  });

  const phase3JulDec2027Snapshot = buildSnapshot({
    stageId: 'phase3_jul2027',
    stageTitleBn: '৩য় পর্যায়: ১০০% পূর্ণ মূল বেতন + ইনক্রিমেন্ট (জুলাই–ডিসেম্বর ২০২৭)',
    stageTitleEn: 'Phase 3: 100% Full Basic Pay + Increment (Jul–Dec 2027)',
    effectivePeriodBn: '১ জুলাই ২০২৭ – ৩১ ডিসেম্বর ২০২৭ (অনুচ্ছেদ ১(৩)(গ))',
    effectivePeriodEn: '1 July 2027 – 31 December 2027 (Clause 1(3)(c))',
    basicPay: fixation.phase3PayableBasicJul2027Onwards,
    use2026Allowances: false,
  });

  const full2026GazetteSnapshot = buildSnapshot({
    stageId: 'full_2026_gazette',
    stageTitleBn: 'জাতীয় বেতনস্কেল ২০২৬ (পূর্ণাঙ্গ মূল বেতন ও নতুন ভাতা কাঠামো)',
    stageTitleEn: 'National Pay Scale 2026 (100% Basic & New Gazette Allowances)',
    effectivePeriodBn: '১ জুলাই ২০২৬ নির্ধারিত মূল বেতন + ২০২৬ গেজেটের সকল নতুন ভাতা হার',
    effectivePeriodEn: 'Fixed 2026 Basic Pay + All New 2026 Gazette Allowance Rates',
    basicPay: fixation.determinedBasic2026On1July2026,
    use2026Allowances: true,
  });

  const allowanceLineItems: AllowanceLineItem2026[] = [
    {
      id: 'house_rent',
      labelBn: `বাড়ি ভাড়া ভাতা (${toBanglaDigits(hr2026OnDeterminedBasic.ratePercent)}% হার)`,
      labelEn: `House Rent Allowance (${hr2026OnDeterminedBasic.ratePercent}% Rate)`,
      clauseRefBn: 'অনুচ্ছেদ ১৫(৬)',
      clauseRefEn: 'Clause 15(6)',
      amount2015Legacy: effectiveHr2015,
      amount2026Gazette: effectiveHr2026,
    },
    {
      id: 'medical',
      labelBn: `চিকিৎসা ভাতা (${isOverFiftyMed ? 'বয়স ৫০+ বছর' : 'বয়স ৫০ বছর পর্যন্ত'})`,
      labelEn: `Medical Allowance (${isOverFiftyMed ? 'Age 50+ Years' : 'Up to Age 50'})`,
      clauseRefBn: 'অনুচ্ছেদ ১৩(১)',
      clauseRefEn: 'Clause 13(1)',
      amount2015Legacy: medical2015,
      amount2026Gazette: medical2026,
    },
    {
      id: 'mobile',
      labelBn: `মোবাইল ভাতা (${gradeNum <= 5 ? '১ম–৫ম গ্রেড' : '৬ষ্ঠ–২০তম গ্রেড'})`,
      labelEn: `Mobile Allowance (${gradeNum <= 5 ? 'Grades 1–5' : 'Grades 6–20'})`,
      clauseRefBn: 'অনুচ্ছেদ ২২',
      clauseRefEn: 'Clause 22',
      amount2015Legacy: mobile2015,
      amount2026Gazette: mobile2026,
    },
    {
      id: 'education',
      labelBn: `শিক্ষা সহায়ক ভাতা (${toBanglaDigits(input.childrenCount)} সন্তান)`,
      labelEn: `Education Allowance (${input.childrenCount} Child/Children)`,
      clauseRefBn: 'অনুচ্ছেদ ১৮(১)',
      clauseRefEn: 'Clause 18(1)',
      amount2015Legacy: eduAllowance,
      amount2026Gazette: eduAllowance,
    },
    {
      id: 'tiffin',
      labelBn: 'টিফিন ভাতা (১১তম–২০তম গ্রেড)',
      labelEn: 'Tiffin Allowance (Grades 11–20)',
      clauseRefBn: 'অনুচ্ছেদ ১৯',
      clauseRefEn: 'Clause 19',
      amount2015Legacy: tiffin2015,
      amount2026Gazette: tiffin2026,
    },
    {
      id: 'conveyance',
      labelBn: 'যাতায়াত ভাতা (সিটি কর্পোরেশন, ১১তম–২০তম গ্রেড)',
      labelEn: 'Conveyance Allowance (City Corp, Grades 11–20)',
      clauseRefBn: 'অনুচ্ছেদ ২১(১)',
      clauseRefEn: 'Clause 21(1)',
      amount2015Legacy: conveyance2015,
      amount2026Gazette: conveyance2026,
    },
  ];

  if (input.hasWashingAllowance) {
    allowanceLineItems.push({
      id: 'washing',
      labelBn: 'ধোলাই ভাতা',
      labelEn: 'Washing Allowance',
      clauseRefBn: 'অনুচ্ছেদ ২৩',
      clauseRefEn: 'Clause 23',
      amount2015Legacy: washing2015,
      amount2026Gazette: washing2026,
    });
  }

  if (input.hasChargeAllowance) {
    allowanceLineItems.push({
      id: 'charge',
      labelBn: 'কার্যভার ভাতা (চলতি/অতিরিক্ত দায়িত্ব)',
      labelEn: 'Charge Allowance (Current/Additional Charge)',
      clauseRefBn: 'অনুচ্ছেদ ২০',
      clauseRefEn: 'Clause 20',
      amount2015Legacy: charge2015,
      amount2026Gazette: charge2026,
    });
  }

  if (input.specialPostingZone !== 'none') {
    allowanceLineItems.push({
      id: 'zone_allowance',
      labelBn:
        input.specialPostingZone === 'haor_island_char'
          ? 'হাওড় / দ্বীপ / চর ভাতা (২০%)'
          : 'পাহাড়ি ভাতা (২০%)',
      labelEn:
        input.specialPostingZone === 'haor_island_char'
          ? 'Haor / Island / Char Allowance (20%)'
          : 'Hill Tract Allowance (20%)',
      clauseRefBn: input.specialPostingZone === 'haor_island_char' ? 'অনুচ্ছেদ ২৬' : 'অনুচ্ছেদ ২৫',
      clauseRefEn: input.specialPostingZone === 'haor_island_char' ? 'Clause 26' : 'Clause 25',
      amount2015Legacy: zone2015,
      amount2026Gazette: zone2026,
    });
  }

  if (input.hasTrainingDeputation && isGrade9OrAbove) {
    allowanceLineItems.push({
      id: 'training_deputation',
      labelBn: 'প্রশিক্ষণ প্রতিষ্ঠানে প্রেষণ ভাতা (১০%)',
      labelEn: 'Training Institute Deputation Allowance (10%)',
      clauseRefBn: 'অনুচ্ছেদ ২৭',
      clauseRefEn: 'Clause 27',
      amount2015Legacy: training2015,
      amount2026Gazette: training2026,
    });
  }

  if (input.specialNeedsChildrenCount > 0) {
    allowanceLineItems.push({
      id: 'special_needs_child',
      labelBn: `বিশেষ চাহিদাসম্পন্ন সন্তান ভাতা (${toBanglaDigits(input.specialNeedsChildrenCount)} জন)`,
      labelEn: `Special Needs Child Allowance (${input.specialNeedsChildrenCount})`,
      clauseRefBn: 'অনুচ্ছেদ ২৮',
      clauseRefEn: 'Clause 28',
      amount2015Legacy: specialChild2015,
      amount2026Gazette: specialChild2026,
    });
  }

  const monthlyIncreaseOver2015Gross =
    full2026GazetteSnapshot.grossMonthlySalary - legacy2015Snapshot.grossMonthlySalary;
  const monthlyIncreasePercent =
    legacy2015Snapshot.grossMonthlySalary > 0
      ? Number(
          ((monthlyIncreaseOver2015Gross / legacy2015Snapshot.grossMonthlySalary) * 100).toFixed(1)
        )
      : 0;

  return {
    fixation,
    houseRentRate2026Percent: hr2026OnDeterminedBasic.ratePercent,
    houseRentRate2015Percent: hr2015.ratePercent,
    legacy2015Snapshot,
    phase1JulDec2026Snapshot,
    phase2JanJun2027Snapshot,
    phase3JulDec2027Snapshot,
    full2026GazetteSnapshot,
    allowanceLineItems,
    full2026GrossInWordsBn: numberToWordsBn(full2026GazetteSnapshot.grossMonthlySalary, true),
    full2026GrossInWordsEn: numberToWordsEn(full2026GazetteSnapshot.grossMonthlySalary, true),
    monthlyIncreaseOver2015Gross,
    monthlyIncreasePercent,
  };
}

// ==========================================
// MPO TEACHER & EMPLOYEE SALARY CALCULATOR ENGINE
// ==========================================

export type MpoAllowancePolicyMode =
  | 'mpo_fixed_current' // বর্তমান এমপিও প্রজ্ঞাপন (১ জুলাই ২০২৬ হতে ১৫% বাড়ি ভাড়া সর্বনিম্ন ২,০০০ টাকা + ৫০০ চিকিৎসা + ৫০% উৎসব)
  | 'gazette_2026_full'; // জাতীয় বেতনস্কেল ২০২৬ গেজেটের সরকারি হার তুলনা

export interface MpoSalary2026Input {
  presetId: string;
  gradeId: string;
  step2015OneBased: number;
  hasSixMonthsServiceOnJul2026: boolean;
  allowanceMode: MpoAllowancePolicyMode;
  location: PayScale2026LocationTier;
  currentAgeYears: number;
  isOverFiftyForMedical?: boolean;
  retirementAgeYears: number; // MPO standard retirement age = 60 years
  childrenCount: 0 | 1 | 2;
  festivalBonusRatioPercent: 50 | 100; // বর্তমান এমপিও ৫০% (শিক্ষক ও কর্মচারী উভয়ই) অথবা সরকারি ১০০% তুলনা
  institutionContributionBdt?: number; // প্রতিষ্ঠান প্রদত্ত অতিরিক্ত ভাতা (যদি থাকে)
  teacherName?: string;
  designation?: string;
  institutionName?: string;
}

export interface MpoSalary2026Result {
  fixation: PayFixation2026Result;
  preset?: MpoDesignationPreset;
  basic2015: number;
  basic2026Full: number;
  basic2026Phase1JulDec2026: number;
  basic2026Phase2JanJun2027: number;
  houseRentAllowance: number;
  houseRentRateNoteBn: string;
  houseRentRateNoteEn: string;
  medicalAllowance: number;
  educationAllowance: number;
  mobileAllowance: number;
  tiffinAllowance: number;
  institutionContributionBdt: number;
  grossMonthlySalary2026: number;
  terbbRetirementDeduction6Percent: number; // অবসর সুবিধা বোর্ড ৬%
  welfareTrustDeduction4Percent: number; // কল্যাণ ট্রাস্ট ৪%
  totalMandatoryDeduction10Percent: number; // মোট ১০% কর্তন
  netBankReceivableMonthly2026: number; // ব্যাংকে জমা নিট মাসিক বেতন
  legacy2015NetBankReceivable: number;
  netMonthlyIncreaseOver2015: number;
  festivalBonusEach: number;
  baishakhiAllowance: number;
  annualNetTakeHomePackage: number;
  netBankInWordsBn: string;
  netBankInWordsEn: string;
}

export function calculateMpoSalary2026(input: MpoSalary2026Input): MpoSalary2026Result {
  const preset = MPO_DESIGNATION_PRESETS.find((p) => p.id === input.presetId);
  const effectiveGradeId = input.gradeId || preset?.gradeId || '9';

  const fixation = fixBasicPay2015To2026(
    effectiveGradeId,
    input.step2015OneBased,
    input.hasSixMonthsServiceOnJul2026
  );

  const gradeNum = fixation.gradeNumber;
  const age = Math.max(18, Math.min(75, Math.floor(input.currentAgeYears || 35)));
  const isOverFiftyMed =
    input.isOverFiftyForMedical !== undefined ? input.isOverFiftyForMedical : age > 50;
  const basic2026Full = fixation.determinedBasic2026On1July2026;
  const basic2015 = fixation.basic2015On30June2026;

  // সর্বশেষ অর্থ মন্ত্রণালয় / শিক্ষা মন্ত্রণালয়ের প্রজ্ঞাপন (১ জুলাই ২০২৬ হতে কার্যকর):
  // বাড়ি ভাড়া: মূল বেতনের ১৫% (সর্বনিম্ন ২,০০০ টাকা), চিকিৎসা ভাতা: ৫০০ টাকা, উৎসব ভাতা: ৫০% (শিক্ষক ও কর্মচারী উভয়ই)
  let houseRentAllowance = Math.max(2000, Math.round(basic2026Full * 0.15));
  let houseRentRateNoteBn = 'এমপিও ১৫% (সর্বনিম্ন ৳২,০০০)';
  let houseRentRateNoteEn = 'MPO 15% (Min ৳2,000)';
  let medicalAllowance = 500;
  let educationAllowance = 0;
  let mobileAllowance = 0;
  let tiffinAllowance = 0;

  if (input.allowanceMode === 'gazette_2026_full') {
    const hr2026 = calculateHouseRent2026Gazette(basic2026Full, gradeNum, input.location);
    houseRentAllowance = hr2026.amount;
    houseRentRateNoteBn = `সরকারি গেজেট হার (${toBanglaDigits(hr2026.ratePercent)}%)`;
    houseRentRateNoteEn = `Govt Gazette Rate (${hr2026.ratePercent}%)`;
    medicalAllowance = isOverFiftyMed ? 4000 : 3000;
    educationAllowance = input.childrenCount === 1 ? 500 : input.childrenCount >= 2 ? 1000 : 0;
    mobileAllowance = gradeNum <= 5 ? 500 : 150;
    tiffinAllowance = gradeNum >= 11 && gradeNum <= 20 ? 500 : 0;
  }

  const instExtra = Math.max(0, Math.round(Number(input.institutionContributionBdt) || 0));

  const grossMonthlySalary2026 =
    basic2026Full +
    houseRentAllowance +
    medicalAllowance +
    educationAllowance +
    mobileAllowance +
    tiffinAllowance +
    instExtra;

  // এমপিও শিক্ষক-কর্মচারীদের বাধ্যতামূলক ১০% কর্তন:
  // বেসরকারি শিক্ষা প্রতিষ্ঠান শিক্ষক ও কর্মচারী অবসর সুবিধা বোর্ড (TERBB) = মূল বেতনের ৬%
  // বেসরকারি শিক্ষা প্রতিষ্ঠান শিক্ষক ও কর্মচারী কল্যাণ ট্রাস্ট = মূল বেতনের ৪%
  const terbbRetirementDeduction6Percent = Math.round(basic2026Full * 0.06);
  const welfareTrustDeduction4Percent = Math.round(basic2026Full * 0.04);
  const totalMandatoryDeduction10Percent =
    terbbRetirementDeduction6Percent + welfareTrustDeduction4Percent;

  const netBankReceivableMonthly2026 =
    grossMonthlySalary2026 - totalMandatoryDeduction10Percent;

  // ৩০ জুন ২০২৬ তারিখে প্রচলিত এমপিও নিট বেতন (১ম ধাপ ৭.৫% সর্বনিম্ন ২,০০০ বাড়ি ভাড়া + ৫০০ চিকিৎসা - ১০% কর্তন)
  const legacy2015HouseRent = Math.max(2000, Math.round(basic2015 * 0.075));
  const legacy2015Gross = basic2015 + legacy2015HouseRent + 500 + instExtra;
  const legacy2015Ded10 = Math.round(basic2015 * 0.1);
  const legacy2015NetBankReceivable = legacy2015Gross - legacy2015Ded10;

  const netMonthlyIncreaseOver2015 =
    netBankReceivableMonthly2026 - legacy2015NetBankReceivable;

  const festivalRatio = input.festivalBonusRatioPercent ?? 50;
  const festivalBonusEach = Math.round((basic2026Full * festivalRatio) / 100);
  const baishakhiAllowance = Math.round(
    basic2026Full * (input.allowanceMode === 'gazette_2026_full' ? 0.15 : 0.2)
  );

  const annualNetTakeHomePackage =
    netBankReceivableMonthly2026 * 12 + festivalBonusEach * 2 + baishakhiAllowance;

  return {
    fixation,
    preset,
    basic2015,
    basic2026Full,
    basic2026Phase1JulDec2026: fixation.phase1PayableBasicJulDec2026,
    basic2026Phase2JanJun2027: fixation.phase2PayableBasicJanJun2027,
    houseRentAllowance,
    houseRentRateNoteBn,
    houseRentRateNoteEn,
    medicalAllowance,
    educationAllowance,
    mobileAllowance,
    tiffinAllowance,
    institutionContributionBdt: instExtra,
    grossMonthlySalary2026,
    terbbRetirementDeduction6Percent,
    welfareTrustDeduction4Percent,
    totalMandatoryDeduction10Percent,
    netBankReceivableMonthly2026,
    legacy2015NetBankReceivable,
    netMonthlyIncreaseOver2015,
    festivalBonusEach,
    baishakhiAllowance,
    annualNetTakeHomePackage,
    netBankInWordsBn: numberToWordsBn(netBankReceivableMonthly2026, true),
    netBankInWordsEn: numberToWordsEn(netBankReceivableMonthly2026, true),
  };
}

// ==========================================
// FISCAL YEAR INCREMENT & RETIREMENT TIMELINE ENGINE
// ==========================================

export interface FiscalYearTimelineRow {
  fiscalYearLabelBn: string; // যেমন: ২০২৬-২৭
  fiscalYearLabelEn: string; // e.g. 2026-27
  julyStartYear: number;
  employeeAgeYears: number;
  gradeId: string;
  gradeNumber: number;
  stepNumber: number;
  maxStepsInGrade: number;
  isAtMaxStepCeiling: boolean;
  milestoneNoteBn: string;
  milestoneNoteEn: string;
  basicPay: number;
  annualIncrementAdded: number;
  houseRentAllowance: number;
  medicalAllowance: number;
  otherAllowances: number;
  grossMonthlySalary: number;
  mandatoryDeduction: number;
  netMonthlySalary: number;
  festivalAndBaishakhiBonuses: number;
  annualTotalEarnings: number;
}

export interface RetirementTimelineProjection {
  isMpoMode: boolean;
  rows: FiscalYearTimelineRow[];
  yearsUntilRetirement: number;
  retirementFiscalYearBn: string;
  retirementFiscalYearEn: string;
  startingBasic2026: number;
  finalBasicAtRetirement: number;
  finalGrossMonthlyAtRetirement: number;
  cumulativeCareerEarningsToRetirement: number;
  estimatedMonthlyNetPensionAtRetirement: number; // সরকারি পেনশন (মূল বেতনের ৪৫%), এমপিওতে ০
  estimatedLumpSumGratuityAtRetirement: number; // সরকারি আনুতোষিক গ্র্যাচুইটি, এমপিওতে ০
}

export function generateRetirementSalaryTimeline(params: {
  gradeId: string;
  initialStep2026OneBased: number;
  currentAgeYears: number;
  retirementAgeYears: number;
  location: PayScale2026LocationTier;
  childrenCount: 0 | 1 | 2;
  isMpoMode?: boolean;
  mpoAllowanceMode?: MpoAllowancePolicyMode;
  mpoFestivalRatioPercent?: 50 | 100;
  livesInGovtQuarter?: boolean;
  gpfOrMpoDeductionPercent?: number;
}): RetirementTimelineProjection {
  const isMpo = Boolean(params.isMpoMode);
  const row = getGradeScaleRow(params.gradeId);
  const startAge = Math.max(18, Math.min(64, Math.floor(params.currentAgeYears || 35)));
  const retAge = Math.max(startAge + 1, Math.min(67, Math.floor(params.retirementAgeYears || (isMpo ? 60 : 59))));
  const yearsUntilRetirement = retAge - startAge;

  const rows: FiscalYearTimelineRow[] = [];
  let currentStepIdx = Math.max(
    0,
    Math.min(row.steps2026.length - 1, (params.initialStep2026OneBased || 1) - 1)
  );
  let prevBasic = row.steps2026[currentStepIdx];
  let cumulativeCareerEarningsToRetirement = 0;

  for (let yrOffset = 0; yrOffset <= yearsUntilRetirement; yrOffset++) {
    const julyYear = 2026 + yrOffset;
    const nextYearShort = String((julyYear + 1) % 100).padStart(2, '0');
    const fyEn = `${julyYear}-${nextYearShort}`;
    const fyBn = `${toBanglaDigits(julyYear)}-${toBanglaDigits(nextYearShort)}`;
    const age = startAge + yrOffset;

    if (yrOffset > 0 && !row.isFixedPay) {
      currentStepIdx = Math.min(row.steps2026.length - 1, currentStepIdx + 1);
    }

    const basicPay = row.steps2026[currentStepIdx];
    const annualIncrementAdded = yrOffset === 0 ? 0 : basicPay - prevBasic;
    prevBasic = basicPay;

    const isAtMaxStepCeiling = currentStepIdx === row.steps2026.length - 1;

    let houseRentAllowance = 0;
    let medicalAllowance = age > 50 ? 4000 : 3000;
    let otherAllowances = 0;

    if (isMpo && params.mpoAllowanceMode === 'mpo_fixed_current') {
      houseRentAllowance = Math.max(2000, Math.round(basicPay * 0.15));
      medicalAllowance = 500;
      otherAllowances = 0;
    } else {
      houseRentAllowance = params.livesInGovtQuarter
        ? 0
        : calculateHouseRent2026Gazette(basicPay, row.gradeNumber, params.location).amount;
      const edu = params.childrenCount === 1 ? 500 : params.childrenCount >= 2 ? 1000 : 0;
      const mob = row.gradeNumber <= 5 ? 500 : 150;
      const tif = row.gradeNumber >= 11 && row.gradeNumber <= 20 ? 500 : 0;
      const conv =
        row.gradeNumber >= 11 &&
        row.gradeNumber <= 20 &&
        (params.location === 'dhaka_city_corp' || params.location === 'other_city_savar_coxs')
          ? 600
          : 0;
      otherAllowances = edu + mob + tif + conv;
    }

    const grossMonthlySalary = basicPay + houseRentAllowance + medicalAllowance + otherAllowances;
    const dedPercent =
      params.gpfOrMpoDeductionPercent !== undefined
        ? params.gpfOrMpoDeductionPercent
        : isMpo
        ? 10
        : 0;
    const mandatoryDeduction = Math.round((basicPay * dedPercent) / 100);
    const netMonthlySalary = Math.max(0, grossMonthlySalary - mandatoryDeduction);

    const festivalFactor = isMpo
      ? ((params.mpoFestivalRatioPercent ?? 50) / 100) * 2
      : 2;
    const baishakhiFactor =
      isMpo && params.mpoAllowanceMode === 'mpo_fixed_current' ? 0.2 : 0.15;
    const festivalAndBaishakhiBonuses = Math.round(
      basicPay * (festivalFactor + baishakhiFactor)
    );
    const annualTotalEarnings =
      (isMpo ? netMonthlySalary : grossMonthlySalary) * 12 + festivalAndBaishakhiBonuses;
    cumulativeCareerEarningsToRetirement += annualTotalEarnings;

    let milestoneNoteBn =
      yrOffset === 0
        ? '১ জুলাই ২০২৬ পে-ফিক্সেশন প্রারম্ভিক বছর'
        : isAtMaxStepCeiling
        ? 'স্কেলের সর্বোচ্চ ধাপ (সিলিং)'
        : `বার্ষিক ইনক্রিমেন্ট (+৳${toBanglaDigits(annualIncrementAdded.toLocaleString())})`;
    let milestoneNoteEn =
      yrOffset === 0
        ? '1 July 2026 Pay Fixation Base Year'
        : isAtMaxStepCeiling
        ? 'Maximum Scale Step Reached'
        : `Annual Increment (+৳${annualIncrementAdded.toLocaleString()})`;

    if (yrOffset === yearsUntilRetirement) {
      milestoneNoteBn = isMpo
        ? `অবসর বছর (বয়স ${toBanglaDigits(age)} বছর)`
        : `অবসর / পিআরএল বছর (বয়স ${toBanglaDigits(age)} বছর)`;
      milestoneNoteEn = isMpo
        ? `Retirement Year (Age ${age})`
        : `Retirement / PRL Year (Age ${age})`;
    } else if (age === 51 && !(isMpo && params.mpoAllowanceMode === 'mpo_fixed_current')) {
      milestoneNoteBn += ' · চিকিৎসা ভাতা ৳৪,০০০-এ উন্নীত';
      milestoneNoteEn += ' · Medical Allowance steps up to ৳4,000';
    }

    rows.push({
      fiscalYearLabelBn: fyBn,
      fiscalYearLabelEn: fyEn,
      julyStartYear: julyYear,
      employeeAgeYears: age,
      gradeId: row.gradeId,
      gradeNumber: row.gradeNumber,
      stepNumber: currentStepIdx + 1,
      maxStepsInGrade: row.steps2026.length,
      isAtMaxStepCeiling,
      milestoneNoteBn,
      milestoneNoteEn,
      basicPay,
      annualIncrementAdded,
      houseRentAllowance,
      medicalAllowance,
      otherAllowances,
      grossMonthlySalary,
      mandatoryDeduction,
      netMonthlySalary,
      festivalAndBaishakhiBonuses,
      annualTotalEarnings,
    });
  }

  const lastRow = rows[rows.length - 1];
  const finalBasicAtRetirement = lastRow.basicPay;
  // সরকারি পেনশন বিধি (অনুচ্ছেদ ৭): এমপিও শিক্ষক-কর্মচারীগণ সরকারি মাসিক পেনশন পান না (অবসর বোর্ড ও কল্যাণ ট্রাস্ট থেকে এককালীন অনুদান পান)
  const estimatedMonthlyNetPensionAtRetirement = isMpo
    ? 0
    : Math.round(finalBasicAtRetirement * 0.45);
  const estimatedLumpSumGratuityAtRetirement = isMpo
    ? 0
    : Math.round(finalBasicAtRetirement * 0.45 * 230);

  return {
    isMpoMode: isMpo,
    rows,
    yearsUntilRetirement,
    retirementFiscalYearBn: lastRow.fiscalYearLabelBn,
    retirementFiscalYearEn: lastRow.fiscalYearLabelEn,
    startingBasic2026: rows[0].basicPay,
    finalBasicAtRetirement,
    finalGrossMonthlyAtRetirement: lastRow.grossMonthlySalary,
    cumulativeCareerEarningsToRetirement,
    estimatedMonthlyNetPensionAtRetirement,
    estimatedLumpSumGratuityAtRetirement,
  };
}

/**
 * অনুচ্ছেদ ৮(১)(খ) সারণি (পৃষ্ঠা ২৫২০২): অবসরভোগী ও আজীবন পারিবারিক পেনশনভোগীদের নিট পেনশন বৃদ্ধি ক্যালকুলেটর
 */
export interface PensionIncrease2026Result {
  existingNetPensionOn30June2026: number;
  slabLabelBn: string;
  slabLabelEn: string;
  increaseRatePercent: number;
  minFloorBdt: number;
  maxCeilingBdt: number;
  determinedNetPension2026: number;
  totalNetPensionIncrease: number;
  phase1JulDec2026NetPension: number;
  phase2JanJun2027NetPension: number;
  baishakhiAllowance15Percent: number;
  festivalBonusEach: number;
}

export function calculatePensionIncrease2026(
  existingNetPensionBdt: number
): PensionIncrease2026Result {
  const current = Math.max(1, Math.round(Number(existingNetPensionBdt) || 9000));

  let increaseRatePercent = 100;
  let minFloorBdt = 10000;
  let maxCeilingBdt = 18000;
  let slabLabelBn = 'সর্বনিম্ন – ৯,০০০ টাকা';
  let slabLabelEn = 'Minimum – BDT 9,000';

  if (current <= 9000) {
    increaseRatePercent = 100;
    minFloorBdt = 10000;
    maxCeilingBdt = 18000;
    slabLabelBn = 'সর্বনিম্ন – ৯,০০০ টাকা (১০০% বৃদ্ধি)';
    slabLabelEn = 'Minimum – BDT 9,000 (100% Increase)';
  } else if (current <= 20000) {
    increaseRatePercent = 75;
    minFloorBdt = 18001;
    maxCeilingBdt = 35000;
    slabLabelBn = '৯,০০১ – ২০,০০০ টাকা (৭৫% বৃদ্ধি)';
    slabLabelEn = 'BDT 9,001 – 20,000 (75% Increase)';
  } else if (current <= 30000) {
    increaseRatePercent = 65;
    minFloorBdt = 35001;
    maxCeilingBdt = 49000;
    slabLabelBn = '২০,০০১ – ৩০,০০০ টাকা (৬৫% বৃদ্ধি)';
    slabLabelEn = 'BDT 20,001 – 30,000 (65% Increase)';
  } else if (current <= 40000) {
    increaseRatePercent = 60;
    minFloorBdt = 49001;
    maxCeilingBdt = 62000;
    slabLabelBn = '৩০,০০১ – ৪০,০০০ টাকা (৬০% বৃদ্ধি)';
    slabLabelEn = 'BDT 30,001 – 40,000 (60% Increase)';
  } else {
    increaseRatePercent = 55;
    minFloorBdt = 62001;
    maxCeilingBdt = 70200;
    slabLabelBn = '৪০,০০১ ও তদূর্ধ্ব (৫৫% বৃদ্ধি)';
    slabLabelEn = 'BDT 40,001 & Above (55% Increase)';
  }

  const rawIncreased = Math.round(current * (1 + increaseRatePercent / 100));
  // অনুচ্ছেদ ৮(১)(খ) শর্ত: ইতোমধ্যে ৭০,২০০ টাকার অতিরিক্ত নিট পেনশন উত্তোলন করিলে বিদ্যমান নিট পেনশন বহাল থাকিবে
  const determinedNetPension2026 =
    current > 70200
      ? current
      : Math.max(minFloorBdt, Math.min(maxCeilingBdt, rawIncreased));

  const totalNetPensionIncrease = Math.max(0, determinedNetPension2026 - current);

  // অনুচ্ছেদ ১(৩)(ঙ) ও (চ): নিট পেনশন স্ল্যাব ২০০০১ ও তদূর্ধ্বের ক্ষেত্রে ৪০% ও ৭০%; ১ হইতে ২০০০০ টাকার ক্ষেত্রে ৫০% ও ৭৫%
  const isAbove20000 = current >= 20001;
  const p1Ratio = isAbove20000 ? 0.4 : 0.5;
  const p2Ratio = isAbove20000 ? 0.7 : 0.75;

  return {
    existingNetPensionOn30June2026: current,
    slabLabelBn,
    slabLabelEn,
    increaseRatePercent,
    minFloorBdt,
    maxCeilingBdt,
    determinedNetPension2026,
    totalNetPensionIncrease,
    phase1JulDec2026NetPension: Math.round(current + totalNetPensionIncrease * p1Ratio),
    phase2JanJun2027NetPension: Math.round(current + totalNetPensionIncrease * p2Ratio),
    baishakhiAllowance15Percent: Math.round(determinedNetPension2026 * 0.15),
    festivalBonusEach: determinedNetPension2026,
  };
}

// ==========================================
// COMPACT PURE-LANGUAGE UI FORMATTERS & FACEBOOK SHARE HELPER
// ==========================================

export function formatShortGradeName(
  row: GradeScaleComparisonRow,
  locale: PayCalcLocale
): string {
  if (row.gradeId === 'cabinet_sec') {
    return locale === 'bn' ? 'মন্ত্রিপরিষদ সচিব' : 'Cabinet Secretary';
  }
  if (row.gradeId === 'senior_sec') {
    return locale === 'bn' ? 'সিনিয়র সচিব' : 'Senior Secretary';
  }
  return locale === 'bn'
    ? `গ্রেড-${toBanglaDigits(row.gradeNumber)}`
    : `Grade ${row.gradeNumber}`;
}

export function formatCompactGradeOption(
  row: GradeScaleComparisonRow,
  locale: PayCalcLocale
): string {
  const shortGrade = formatShortGradeName(row, locale);
  const start2015 = Math.round(row.steps2015[0]).toLocaleString('en-IN');
  const start2026 = Math.round(row.steps2026[0]).toLocaleString('en-IN');
  if (locale === 'bn') {
    return `${shortGrade} · ৳${toBanglaDigits(start2015)} → ৳${toBanglaDigits(start2026)}`;
  }
  return `${shortGrade} · ৳${start2015} → ৳${start2026}`;
}

export function formatCompactStepOption(
  stepOneBased: number,
  amount2015: number,
  locale: PayCalcLocale
): string {
  const formatted = Math.round(amount2015).toLocaleString('en-IN');
  if (locale === 'bn') {
    return `ধাপ-${toBanglaDigits(stepOneBased)} · ৳${toBanglaDigits(formatted)}`;
  }
  return `Step ${stepOneBased} · ৳${formatted}`;
}

export function formatCompactLocationOption(
  location: PayScale2026LocationTier,
  locale: PayCalcLocale
): string {
  if (location === 'dhaka_city_corp') {
    return locale === 'bn' ? 'ঢাকা সিটি' : 'Dhaka City';
  }
  if (location === 'other_city_savar_coxs') {
    return locale === 'bn'
      ? 'অন্যান্য সিটি, সাভার ও কক্সবাজার'
      : 'Other City Corps, Savar & Cox’s Bazar';
  }
  return locale === 'bn' ? 'জেলা ও উপজেলা' : 'District & Upazila';
}

export function getCanonicalSalaryCalculatorUrl(mode: 'govt' | 'mpo'): string {
  return mode === 'mpo'
    ? 'https://vibedesk.si/calculators/mpo-salary-calculator/'
    : 'https://vibedesk.si/calculators/salary-calculator/';
}

export function buildSalaryShareCaption(
  mode: 'govt' | 'mpo',
  locale: PayCalcLocale,
  shareUrl?: string
): string {
  const targetUrl = (shareUrl && shareUrl.trim()) || getCanonicalSalaryCalculatorUrl(mode);
  if (locale === 'bn') {
    const calcName =
      mode === 'mpo' ? 'VibeDesk এমপিও বেতন ক্যালকুলেটর' : 'VibeDesk সরকারি বেতন ক্যালকুলেটর';
    return `আমি ${calcName} দিয়ে জাতীয় বেতন স্কেল অনুযায়ী বেতন কত হবে দেখে নিলাম। আপনিও ট্রাই করুন: ${targetUrl}`;
  }
  const calcNameEn =
    mode === 'mpo'
      ? 'VibeDesk MPO Salary Calculator'
      : 'VibeDesk Government Salary Calculator';
  return `I checked my salary under the National Pay Scale using the ${calcNameEn}. Try it yourself: ${targetUrl}`;
}

export function buildFacebookShareUrl(shareUrl: string, quoteText?: string): string {
  const params = new URLSearchParams();
  params.set('u', shareUrl);
  if (quoteText && quoteText.trim()) {
    params.set('quote', quoteText.trim());
  }
  return `https://www.facebook.com/sharer/sharer.php?${params.toString()}`;
}

// ==========================================
// DATE OF BIRTH → EXACT AGE & RETIREMENT DATE ENGINE
// ==========================================

const BN_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

const EN_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export interface DobAgeAndRetirementInfo {
  isValid: boolean;
  dobIso: string;
  dobFormattedBn: string;
  dobFormattedEn: string;
  ageYears: number;
  ageMonths: number;
  ageDays: number;
  ageSummaryBn: string;
  ageSummaryEn: string;
  isOverFiftyForMedical: boolean;
  retirementAgeYears: number;
  retirementDateIso: string;
  retirementDateBn: string;
  retirementDateEn: string;
  yearsRemainingToRetirement: number;
  errorBn?: string;
  errorEn?: string;
}

function parseStrictIsoDate(iso: string): { year: number; month: number; day: number } | null {
  if (!iso || typeof iso !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const test = new Date(Date.UTC(year, month - 1, day));
  if (
    test.getUTCFullYear() !== year ||
    test.getUTCMonth() !== month - 1 ||
    test.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

function formatDateByLocale(
  year: number,
  month: number,
  day: number,
  locale: PayCalcLocale
): string {
  if (locale === 'bn') {
    return `${toBanglaDigits(day)} ${BN_MONTHS[month - 1]} ${toBanglaDigits(year)}`;
  }
  return `${day} ${EN_MONTHS[month - 1]} ${year}`;
}

export function deriveAgeAndRetirementFromDob(
  dobIso: string,
  retirementAgeYears: number,
  referenceDateIso?: string
): DobAgeAndRetirementInfo {
  const safeRetAge = Math.max(55, Math.min(67, Math.floor(retirementAgeYears || 59)));
  const fallbackInvalid = (errorBn: string, errorEn: string): DobAgeAndRetirementInfo => ({
    isValid: false,
    dobIso: dobIso || '',
    dobFormattedBn: '—',
    dobFormattedEn: '—',
    ageYears: 34,
    ageMonths: 0,
    ageDays: 0,
    ageSummaryBn: '—',
    ageSummaryEn: '—',
    isOverFiftyForMedical: false,
    retirementAgeYears: safeRetAge,
    retirementDateIso: '',
    retirementDateBn: '—',
    retirementDateEn: '—',
    yearsRemainingToRetirement: Math.max(1, safeRetAge - 34),
    errorBn,
    errorEn,
  });

  const dob = parseStrictIsoDate(dobIso);
  if (!dob) {
    return fallbackInvalid('সঠিক জন্ম তারিখ নির্বাচন করুন', 'Please select a valid date of birth');
  }

  let ref: { year: number; month: number; day: number };
  if (referenceDateIso) {
    const parsedRef = parseStrictIsoDate(referenceDateIso);
    if (!parsedRef) {
      const now = new Date();
      ref = { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
    } else {
      ref = parsedRef;
    }
  } else {
    const now = new Date();
    ref = { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
  }

  const dobUtc = Date.UTC(dob.year, dob.month - 1, dob.day);
  const refUtc = Date.UTC(ref.year, ref.month - 1, ref.day);
  if (dobUtc > refUtc) {
    return fallbackInvalid('ভবিষ্যতের জন্ম তারিখ গ্রহণযোগ্য নয়', 'Future date of birth is not valid');
  }

  let years = ref.year - dob.year;
  let months = ref.month - dob.month;
  let days = ref.day - dob.day;

  if (days < 0) {
    const prevMonthLastDay = new Date(Date.UTC(ref.year, ref.month - 1, 0)).getUTCDate();
    days += prevMonthLastDay;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  if (years < 18 || years > 66) {
    return fallbackInvalid(
      'চাকরির বয়স ১৮ থেকে ৬৬ বছরের মধ্যে হতে হবে',
      'Service age must be between 18 and 66 years'
    );
  }

  // অনুচ্ছেদ ১৩: ৫০ বৎসর ১ দিন বয়স পূর্ণ হইলে চিকিৎসা ভাতা ৩,০০০ হইতে ৪,০০০ টাকায় উন্নীত হয়
  const isOverFiftyForMedical = years > 50 || (years === 50 && (months > 0 || days >= 1));

  // অবসরের তারিখ: জন্ম তারিখের সাথে অবসরের বয়স যোগ (লিপ ইয়ার ২৯ ফেব্রুয়ারি হলে ২৮ ফেব্রুয়ারি)
  const retYear = dob.year + safeRetAge;
  const maxDayInRetMonth = new Date(Date.UTC(retYear, dob.month, 0)).getUTCDate();
  const retDay = Math.min(dob.day, maxDayInRetMonth);
  const retirementDateIso = `${retYear}-${String(dob.month).padStart(2, '0')}-${String(
    retDay
  ).padStart(2, '0')}`;

  const yearsRemainingToRetirement = Math.max(0, safeRetAge - years);

  const ageSummaryBn =
    months > 0
      ? `${toBanglaDigits(years)} বছর ${toBanglaDigits(months)} মাস`
      : `${toBanglaDigits(years)} বছর`;
  const ageSummaryEn =
    months > 0 ? `${years} yrs ${months} mos` : `${years} yrs`;

  return {
    isValid: true,
    dobIso,
    dobFormattedBn: formatDateByLocale(dob.year, dob.month, dob.day, 'bn'),
    dobFormattedEn: formatDateByLocale(dob.year, dob.month, dob.day, 'en'),
    ageYears: years,
    ageMonths: months,
    ageDays: days,
    ageSummaryBn,
    ageSummaryEn,
    isOverFiftyForMedical,
    retirementAgeYears: safeRetAge,
    retirementDateIso,
    retirementDateBn: formatDateByLocale(retYear, dob.month, retDay, 'bn'),
    retirementDateEn: formatDateByLocale(retYear, dob.month, retDay, 'en'),
    yearsRemainingToRetirement,
  };
}


