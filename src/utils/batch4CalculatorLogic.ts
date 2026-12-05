/**
 * Pure calculation engines for Batch 4: Inheritance (Bangladesh Muslim Sunni Hanafi & Hindu Dayabhaga),
 * Zakat, Pregnancy, Period/Ovulation, Adult BMI & Child WHO Growth Reference, Calorie (BMR/TDEE), and CKD-EPI 2021 eGFR.
 */

// ============================================================================
// EXACT RATIONAL FRACTION UTILITIES (FOR INHERITANCE)
// ============================================================================

export interface Fraction {
  num: number;
  den: number;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0 ? 1 : x;
}

export function frac(num: number, den = 1): Fraction {
  if (den === 0) return { num: 0, den: 1 };
  if (num === 0) return { num: 0, den: 1 };
  const sign = den < 0 ? -1 : 1;
  const g = gcd(num, den);
  return { num: (sign * Math.round(num)) / g, den: Math.abs(Math.round(den)) / g };
}

export function addFrac(a: Fraction, b: Fraction): Fraction {
  return frac(a.num * b.den + b.num * a.den, a.den * b.den);
}

export function subFrac(a: Fraction, b: Fraction): Fraction {
  return frac(a.num * b.den - b.num * a.den, a.den * b.den);
}

export function mulFrac(a: Fraction, b: Fraction): Fraction {
  return frac(a.num * b.num, a.den * b.den);
}

export function divFrac(a: Fraction, b: Fraction): Fraction {
  if (b.num === 0) return frac(0, 1);
  return frac(a.num * b.den, a.den * b.num);
}

export function fracToNumber(f: Fraction): number {
  return f.den === 0 ? 0 : f.num / f.den;
}

export function formatFraction(f: Fraction): string {
  if (f.num === 0) return '0';
  if (f.den === 1) return String(f.num);
  return `${f.num}/${f.den}`;
}

// ============================================================================
// 1. INHERITANCE CALCULATOR (MUSLIM HANAFI & HINDU DAYABHAGA — BANGLADESH)
// ============================================================================

export type InheritanceLawSystem = 'muslim-hanafi' | 'hindu-dayabhaga';

export interface MuslimHeirsInput {
  deceasedGender: 'male' | 'female';
  totalEstateAmount: number;
  totalLandShotok: number;
  funeralAndDebts: number;
  wasiyatAmount: number; // Capped at 1/3 of net estate after debts under Islamic law
  husband: number; // 0 or 1 (only if deceased is female)
  wives: number; // 0 to 4 (only if deceased is male)
  sons: number;
  daughters: number;
  father: number; // 0 or 1
  mother: number; // 0 or 1
  paternalGrandfather: number; // 0 or 1
  grandmother: number; // 0 or 1
  fullBrothers: number;
  fullSisters: number;
}

export interface InheritanceShareRow {
  relationId: string;
  relationBn: string;
  relationEn: string;
  count: number;
  groupFraction: Fraction;
  individualFraction: Fraction;
  groupPercent: number;
  individualPercent: number;
  groupAmount: number;
  individualAmount: number;
  groupLandShotok: number;
  individualLandShotok: number;
  basisBn: string;
  basisEn: string;
  blocked?: boolean;
}

export interface InheritanceResult {
  lawSystem: InheritanceLawSystem;
  supported: boolean;
  unsupportedReasonBn?: string;
  unsupportedReasonEn?: string;
  distributableEstate: number;
  distributableLandShotok: number;
  appliedWasiyat: number;
  wasiyatCappedNoteBn?: string;
  wasiyatCappedNoteEn?: string;
  adjustmentType: 'exact' | 'awl' | 'radd' | 'baitul-mal' | 'dayabhaga';
  rows: InheritanceShareRow[];
  totalAllocatedFraction: Fraction;
}

export function calculateMuslimHanafiInheritance(input: MuslimHeirsInput): InheritanceResult {
  const grossEstate = Math.max(0, input.totalEstateAmount);
  const deductions = Math.max(0, input.funeralAndDebts);
  const netAfterDebts = Math.max(0, grossEstate - deductions);
  const maxWasiyat = Math.floor(netAfterDebts / 3);
  const requestedWasiyat = Math.max(0, input.wasiyatAmount);
  const appliedWasiyat = Math.min(requestedWasiyat, maxWasiyat);
  const distributableEstate = Math.max(0, netAfterDebts - appliedWasiyat);
  const distributableLandShotok = Math.max(0, input.totalLandShotok);

  const wasiyatCappedNoteBn =
    requestedWasiyat > maxWasiyat && netAfterDebts > 0
      ? 'ইসলামি আইন অনুযায়ী ওসিয়ত ঋণ ও দাফন-কাফন বাদে অবশিষ্ট সম্পত্তির সর্বোচ্চ ১/৩ অংশ পর্যন্ত কার্যকর হয় (সকল ওয়ারিশের সম্মতি ছাড়া)।'
      : undefined;
  const wasiyatCappedNoteEn =
    requestedWasiyat > maxWasiyat && netAfterDebts > 0
      ? 'Under Islamic law, a will (Wasiyat) is capped at 1/3rd of net estate after debts unless all heirs consent.'
      : undefined;

  const husband = input.deceasedGender === 'female' ? Math.min(1, Math.max(0, Math.floor(input.husband))) : 0;
  const wives = input.deceasedGender === 'male' ? Math.min(4, Math.max(0, Math.floor(input.wives))) : 0;
  const sons = Math.max(0, Math.floor(input.sons));
  const daughters = Math.max(0, Math.floor(input.daughters));
  const father = Math.min(1, Math.max(0, Math.floor(input.father)));
  const mother = Math.min(1, Math.max(0, Math.floor(input.mother)));
  const grandfather = Math.min(1, Math.max(0, Math.floor(input.paternalGrandfather)));
  const grandmother = Math.min(1, Math.max(0, Math.floor(input.grandmother)));
  const fullBrothers = Math.max(0, Math.floor(input.fullBrothers));
  const fullSisters = Math.max(0, Math.floor(input.fullSisters));

  const hasChildren = sons > 0 || daughters > 0;
  const totalSiblings = fullBrothers + fullSisters;
  const hasMultipleSiblings = totalSiblings >= 2;

  // Track active sharer fractions
  interface RawAllocation {
    id: string;
    relationBn: string;
    relationEn: string;
    count: number;
    fixedShare: Fraction;
    asabaShare: Fraction;
    isSpouse: boolean;
    basisBn: string;
    basisEn: string;
    blocked?: boolean;
  }

  const allocations: RawAllocation[] = [];

  // 1. Spouse
  if (husband > 0) {
    allocations.push({
      id: 'husband',
      relationBn: 'স্বামী',
      relationEn: 'Husband',
      count: 1,
      fixedShare: hasChildren ? frac(1, 4) : frac(1, 2),
      asabaShare: frac(0, 1),
      isSpouse: true,
      basisBn: hasChildren ? 'সন্তান থাকায় ১/৪ (আসহাবুল ফুরুজ)' : 'সন্তান না থাকায় ১/২ (আসহাবুল ফুরুজ)',
      basisEn: hasChildren ? '1/4 fixed (with children)' : '1/2 fixed (no children)',
    });
  }
  if (wives > 0) {
    allocations.push({
      id: 'wives',
      relationBn: wives > 1 ? 'স্ত্রীগণ' : 'স্ত্রী',
      relationEn: wives > 1 ? 'Wives' : 'Wife',
      count: wives,
      fixedShare: hasChildren ? frac(1, 8) : frac(1, 4),
      asabaShare: frac(0, 1),
      isSpouse: true,
      basisBn: hasChildren ? 'সন্তান থাকায় সম্মিলিত ১/৮' : 'সন্তান না থাকায় সম্মিলিত ১/৪',
      basisEn: hasChildren ? '1/8 collective (with children)' : '1/4 collective (no children)',
    });
  }

  // 2. Umariyyatayn check (Spouse + Father + Mother, no children, <2 siblings)
  const isUmariyyatayn =
    (husband > 0 || wives > 0) &&
    father > 0 &&
    mother > 0 &&
    !hasChildren &&
    !hasMultipleSiblings;

  const spouseShare = husband > 0 ? frac(1, 2) : wives > 0 ? frac(1, 4) : frac(0, 1);

  // 3. Mother
  if (mother > 0) {
    let motherShare = frac(1, 3);
    let basisBn = 'সন্তান বা একাধিক ভাইবোন না থাকায় ১/৩';
    let basisEn = '1/3 fixed (no children or ≥2 siblings)';
    if (hasChildren || hasMultipleSiblings) {
      motherShare = frac(1, 6);
      basisBn = 'সন্তান বা ২+ ভাইবোন থাকায় ১/৬';
      basisEn = '1/6 fixed (with children or ≥2 siblings)';
    } else if (isUmariyyatayn) {
      motherShare = mulFrac(subFrac(frac(1, 1), spouseShare), frac(1, 3));
      basisBn = 'উমারিয়্যাতাইন নীতি: স্বামী/স্ত্রীর অংশ বাদে অবশিষ্টের ১/৩';
      basisEn = 'Umariyyatayn rule: 1/3 of remainder after spouse';
    }
    allocations.push({
      id: 'mother',
      relationBn: 'মাতা',
      relationEn: 'Mother',
      count: 1,
      fixedShare: motherShare,
      asabaShare: frac(0, 1),
      isSpouse: false,
      basisBn,
      basisEn,
    });
  }

  // 4. Grandmother (blocked by Mother)
  if (grandmother > 0) {
    if (mother > 0) {
      allocations.push({
        id: 'grandmother',
        relationBn: 'দাদি / নানি',
        relationEn: 'Grandmother',
        count: 1,
        fixedShare: frac(0, 1),
        asabaShare: frac(0, 1),
        isSpouse: false,
        basisBn: 'মাতা জীবিত থাকায় বঞ্চিত (হজব)',
        basisEn: 'Blocked by Mother (Hajb)',
        blocked: true,
      });
    } else {
      allocations.push({
        id: 'grandmother',
        relationBn: 'দাদি / নানি',
        relationEn: 'Grandmother',
        count: 1,
        fixedShare: frac(1, 6),
        asabaShare: frac(0, 1),
        isSpouse: false,
        basisBn: 'মাতা না থাকায় ১/৬ (আসহাবুল ফুরুজ)',
        basisEn: '1/6 fixed (no mother)',
      });
    }
  }

  // 5. Father
  if (father > 0) {
    const fatherFixed = hasChildren ? frac(1, 6) : frac(0, 1);
    allocations.push({
      id: 'father',
      relationBn: 'পিতা',
      relationEn: 'Father',
      count: 1,
      fixedShare: fatherFixed,
      asabaShare: frac(0, 1),
      isSpouse: false,
      basisBn:
        sons > 0
          ? 'পুত্র থাকায় ১/৬ (আসহাবুল ফুরুজ)'
          : daughters > 0
          ? 'কন্যা থাকায় ১/৬ + অবশিষ্টভোগী (আসাবা)'
          : 'সন্তান না থাকায় অবশিষ্টভোগী (আসাবা)',
      basisEn:
        sons > 0
          ? '1/6 fixed (with son)'
          : daughters > 0
          ? '1/6 fixed + residuary (Asaba)'
          : 'Residuary (Asaba)',
    });
  }

  // 6. Paternal Grandfather (blocked by Father; in Hanafi blocks siblings)
  if (grandfather > 0) {
    if (father > 0) {
      allocations.push({
        id: 'grandfather',
        relationBn: 'দাদা (পিতামহ)',
        relationEn: 'Paternal Grandfather',
        count: 1,
        fixedShare: frac(0, 1),
        asabaShare: frac(0, 1),
        isSpouse: false,
        basisBn: 'পিতা জীবিত থাকায় বঞ্চিত (হজব)',
        basisEn: 'Blocked by Father (Hajb)',
        blocked: true,
      });
    } else {
      allocations.push({
        id: 'grandfather',
        relationBn: 'দাদা (পিতামহ)',
        relationEn: 'Paternal Grandfather',
        count: 1,
        fixedShare: hasChildren ? frac(1, 6) : frac(0, 1),
        asabaShare: frac(0, 1),
        isSpouse: false,
        basisBn:
          sons > 0
            ? 'পিতা না থাকায় ও পুত্র থাকায় ১/৬'
            : daughters > 0
            ? '১/৬ + অবশিষ্টভোগী (আসাবা)'
            : 'অবশিষ্টভোগী (আসাবা)',
        basisEn:
          sons > 0
            ? '1/6 fixed (no father, with son)'
            : daughters > 0
            ? '1/6 fixed + residuary (Asaba)'
            : 'Residuary (Asaba)',
      });
    }
  }

  // 7. Sons & Daughters
  if (sons > 0) {
    allocations.push({
      id: 'sons',
      relationBn: sons > 1 ? 'পুত্রগণ' : 'পুত্র',
      relationEn: sons > 1 ? 'Sons' : 'Son',
      count: sons,
      fixedShare: frac(0, 1),
      asabaShare: frac(0, 1),
      isSpouse: false,
      basisBn: daughters > 0 ? 'অবশিষ্টভোগী (আসাবা — পুত্র:কন্যা = ২:১)' : 'অবশিষ্টভোগী (আসাবা)',
      basisEn: daughters > 0 ? 'Residuary (Asaba — Son:Daughter = 2:1)' : 'Residuary (Asaba)',
    });
  }
  if (daughters > 0) {
    if (sons > 0) {
      allocations.push({
        id: 'daughters',
        relationBn: daughters > 1 ? 'কন্যাগণ' : 'কন্যা',
        relationEn: daughters > 1 ? 'Daughters' : 'Daughter',
        count: daughters,
        fixedShare: frac(0, 1),
        asabaShare: frac(0, 1),
        isSpouse: false,
        basisBn: 'পুত্রের সাথে অবশিষ্টভোগী (আসাবা — ২:১ অনুপাত)',
        basisEn: 'Residuary with Son (2:1 ratio)',
      });
    } else {
      allocations.push({
        id: 'daughters',
        relationBn: daughters > 1 ? 'কন্যাগণ' : 'কন্যা',
        relationEn: daughters > 1 ? 'Daughters' : 'Daughter',
        count: daughters,
        fixedShare: daughters === 1 ? frac(1, 2) : frac(2, 3),
        asabaShare: frac(0, 1),
        isSpouse: false,
        basisBn: daughters === 1 ? 'একক কন্যা ১/২ (আসহাবুল ফুরুজ)' : 'একাধিক কন্যা সম্মিলিত ২/৩',
        basisEn: daughters === 1 ? '1/2 fixed (single daughter)' : '2/3 collective (multiple daughters)',
      });
    }
  }

  // 8. Full Brothers & Sisters (blocked in Hanafi by Son, Father, or Paternal Grandfather)
  const siblingsBlocked = sons > 0 || father > 0 || grandfather > 0;
  if (fullBrothers > 0) {
    allocations.push({
      id: 'fullBrothers',
      relationBn: fullBrothers > 1 ? 'আপন ভাইগণ' : 'আপন ভাই',
      relationEn: fullBrothers > 1 ? 'Full Brothers' : 'Full Brother',
      count: fullBrothers,
      fixedShare: frac(0, 1),
      asabaShare: frac(0, 1),
      isSpouse: false,
      basisBn: siblingsBlocked
        ? 'পুত্র, পিতা বা দাদার উপস্থিতিতে বঞ্চিত (হানাফি হজব)'
        : fullSisters > 0
        ? 'অবশিষ্টভোগী (আসাবা — ভাই:বোন = ২:১)'
        : 'অবশিষ্টভোগী (আসাবা)',
      basisEn: siblingsBlocked
        ? 'Blocked by Son, Father, or Paternal Grandfather (Hanafi Hajb)'
        : fullSisters > 0
        ? 'Residuary (Asaba — Brother:Sister = 2:1)'
        : 'Residuary (Asaba)',
      blocked: siblingsBlocked,
    });
  }
  if (fullSisters > 0) {
    const sisterFixed =
      !siblingsBlocked && fullBrothers === 0 && daughters === 0
        ? fullSisters === 1
          ? frac(1, 2)
          : frac(2, 3)
        : frac(0, 1);

    allocations.push({
      id: 'fullSisters',
      relationBn: fullSisters > 1 ? 'আপন বোনগণ' : 'আপন বোন',
      relationEn: fullSisters > 1 ? 'Full Sisters' : 'Full Sister',
      count: fullSisters,
      fixedShare: sisterFixed,
      asabaShare: frac(0, 1),
      isSpouse: false,
      basisBn: siblingsBlocked
        ? 'পুত্র, পিতা বা দাদার উপস্থিতিতে বঞ্চিত (হানাফি হজব)'
        : fullBrothers > 0
        ? 'ভাইয়ের সাথে অবশিষ্টভোগী (আসাবা — ২:১)'
        : daughters > 0
        ? 'কন্যার সাথে অবশিষ্টভোগী (আসাবা মা‘আল গাইর)'
        : fullSisters === 1
        ? 'একক বোন ১/২ (আসহাবুল ফুরুজ)'
        : 'একাধিক বোন সম্মিলিত ২/৩',
      basisEn: siblingsBlocked
        ? 'Blocked by Son, Father, or Paternal Grandfather (Hanafi Hajb)'
        : fullBrothers > 0
        ? 'Residuary with Full Brother (2:1)'
        : daughters > 0
        ? 'Residuary with Daughter (Asaba ma‘al ghayr)'
        : fullSisters === 1
        ? '1/2 fixed (single full sister)'
        : '2/3 collective (multiple full sisters)',
      blocked: siblingsBlocked,
    });
  }

  if (allocations.length === 0) {
    return {
      lawSystem: 'muslim-hanafi',
      supported: true,
      distributableEstate,
      distributableLandShotok,
      appliedWasiyat,
      wasiyatCappedNoteBn,
      wasiyatCappedNoteEn,
      adjustmentType: 'baitul-mal',
      rows: [],
      totalAllocatedFraction: frac(0, 1),
    };
  }

  // Sum fixed shares
  let totalFixed = frac(0, 1);
  for (const a of allocations) {
    totalFixed = addFrac(totalFixed, a.fixedShare);
  }

  let adjustmentType: InheritanceResult['adjustmentType'] = 'exact';
  const totalFixedVal = fracToNumber(totalFixed);

  if (totalFixedVal > 1) {
    // AWL: proportionally scale down all fixed shares so sum = 1
    adjustmentType = 'awl';
    for (const a of allocations) {
      if (a.fixedShare.num > 0) {
        a.fixedShare = divFrac(a.fixedShare, totalFixed);
      }
    }
  } else if (totalFixedVal < 1) {
    const remainder = subFrac(frac(1, 1), totalFixed);

    // Distribute remainder to highest-priority Asaba
    if (sons > 0) {
      const totalParts = sons * 2 + daughters;
      const sonAlloc = allocations.find((a) => a.id === 'sons')!;
      sonAlloc.asabaShare = mulFrac(remainder, frac(sons * 2, totalParts));
      if (daughters > 0) {
        const dAlloc = allocations.find((a) => a.id === 'daughters')!;
        dAlloc.asabaShare = mulFrac(remainder, frac(daughters, totalParts));
      }
    } else if (father > 0) {
      const fAlloc = allocations.find((a) => a.id === 'father')!;
      fAlloc.asabaShare = remainder;
    } else if (grandfather > 0) {
      const gfAlloc = allocations.find((a) => a.id === 'grandfather')!;
      gfAlloc.asabaShare = remainder;
    } else if (fullBrothers > 0) {
      const totalParts = fullBrothers * 2 + fullSisters;
      const bAlloc = allocations.find((a) => a.id === 'fullBrothers')!;
      bAlloc.asabaShare = mulFrac(remainder, frac(fullBrothers * 2, totalParts));
      if (fullSisters > 0) {
        const sAlloc = allocations.find((a) => a.id === 'fullSisters')!;
        sAlloc.asabaShare = mulFrac(remainder, frac(fullSisters, totalParts));
      }
    } else if (fullSisters > 0 && daughters > 0) {
      // Asaba ma'al ghayr
      const sAlloc = allocations.find((a) => a.id === 'fullSisters')!;
      sAlloc.asabaShare = remainder;
    } else {
      // RADD (Hanafi): return surplus proportionally to non-spouse blood Quranic sharers
      const raddEligible = allocations.filter((a) => !a.isSpouse && a.fixedShare.num > 0);
      if (raddEligible.length > 0) {
        adjustmentType = 'radd';
        let raddBase = frac(0, 1);
        for (const r of raddEligible) raddBase = addFrac(raddBase, r.fixedShare);
        for (const r of raddEligible) {
          const extra = mulFrac(remainder, divFrac(r.fixedShare, raddBase));
          r.asabaShare = extra;
          r.basisBn += ' + রাদ্দ (অবশিষ্ট ফেরত)';
          r.basisEn += ' + Radd (surplus return)';
        }
      } else {
        // Only spouse exists -> in modern BD judicial practice, spouse receives remaining estate if no other heir
        const spouseAlloc = allocations.find((a) => a.isSpouse);
        if (spouseAlloc) {
          adjustmentType = 'radd';
          spouseAlloc.asabaShare = remainder;
          spouseAlloc.basisBn += ' + অন্যান্য কোনো ওয়ারিশ না থাকায় অবশিষ্ট অংশ';
          spouseAlloc.basisEn += ' + Residue (no other blood heirs)';
        }
      }
    }
  }

  let totalAllocatedFraction = frac(0, 1);
  const rows: InheritanceShareRow[] = allocations.map((a) => {
    const groupFraction = addFrac(a.fixedShare, a.asabaShare);
    const individualFraction = a.count > 0 ? divFrac(groupFraction, frac(a.count, 1)) : frac(0, 1);
    totalAllocatedFraction = addFrac(totalAllocatedFraction, groupFraction);

    const gVal = fracToNumber(groupFraction);
    const iVal = fracToNumber(individualFraction);

    return {
      relationId: a.id,
      relationBn: a.relationBn,
      relationEn: a.relationEn,
      count: a.count,
      groupFraction,
      individualFraction,
      groupPercent: Math.round(gVal * 10000) / 100,
      individualPercent: Math.round(iVal * 10000) / 100,
      groupAmount: Math.round(distributableEstate * gVal),
      individualAmount: Math.round(distributableEstate * iVal),
      groupLandShotok: Math.round(distributableLandShotok * gVal * 1000) / 1000,
      individualLandShotok: Math.round(distributableLandShotok * iVal * 1000) / 1000,
      basisBn: a.basisBn,
      basisEn: a.basisEn,
      blocked: a.blocked,
    };
  });

  return {
    lawSystem: 'muslim-hanafi',
    supported: true,
    distributableEstate,
    distributableLandShotok,
    appliedWasiyat,
    wasiyatCappedNoteBn,
    wasiyatCappedNoteEn,
    adjustmentType,
    rows,
    totalAllocatedFraction,
  };
}

export interface HinduDayabhagaInput {
  deceasedGender: 'male' | 'female';
  totalEstateAmount: number;
  totalLandShotok: number;
  widow: number; // 0 or 1
  sons: number;
  unmarriedDaughters: number;
  marriedDaughtersWithSons: number;
  father: number;
  mother: number;
  fullBrothers: number;
}

export function calculateHinduDayabhagaInheritance(input: HinduDayabhagaInput): InheritanceResult {
  const estate = Math.max(0, input.totalEstateAmount);
  const land = Math.max(0, input.totalLandShotok);

  if (input.deceasedGender === 'female') {
    return {
      lawSystem: 'hindu-dayabhaga',
      supported: false,
      unsupportedReasonBn:
        'বাংলাদেশে প্রচলিত হিন্দু দায়ভাগ আইনে নারীর স্ত্রীধন (যৌতুক, আয়ৌতুক, পিতৃদত্ত ইত্যাদি) উৎসভেদে আলাদা উত্তরাধিকার ক্রম অনুসরণ করে। সঠিক বণ্টনের জন্য অভিজ্ঞ দেওয়ানি আইনজীবীর পরামর্শ নিন।',
      unsupportedReasonEn:
        'Under Bangladesh Hindu Dayabhaga law, female Stridhan succession depends on the source of acquisition (Yautuka, Ayautuka, Pitridatta, etc.). Please consult a Bangladesh civil lawyer for exact Stridhan succession.',
      distributableEstate: estate,
      distributableLandShotok: land,
      appliedWasiyat: 0,
      adjustmentType: 'dayabhaga',
      rows: [],
      totalAllocatedFraction: frac(0, 1),
    };
  }

  const widow = Math.min(1, Math.max(0, Math.floor(input.widow)));
  const sons = Math.max(0, Math.floor(input.sons));
  const unmarriedDaughters = Math.max(0, Math.floor(input.unmarriedDaughters));
  const marriedDaughters = Math.max(0, Math.floor(input.marriedDaughtersWithSons));
  const father = Math.min(1, Math.max(0, Math.floor(input.father)));
  const mother = Math.min(1, Math.max(0, Math.floor(input.mother)));
  const brothers = Math.max(0, Math.floor(input.fullBrothers));

  const rows: InheritanceShareRow[] = [];

  const pushRow = (
    id: string,
    bn: string,
    en: string,
    count: number,
    groupFraction: Fraction,
    basisBn: string,
    basisEn: string,
    blocked = false
  ) => {
    const indFrac = count > 0 ? divFrac(groupFraction, frac(count, 1)) : frac(0, 1);
    const gVal = fracToNumber(groupFraction);
    const iVal = fracToNumber(indFrac);
    rows.push({
      relationId: id,
      relationBn: bn,
      relationEn: en,
      count,
      groupFraction,
      individualFraction: indFrac,
      groupPercent: Math.round(gVal * 10000) / 100,
      individualPercent: Math.round(iVal * 10000) / 100,
      groupAmount: Math.round(estate * gVal),
      individualAmount: Math.round(estate * iVal),
      groupLandShotok: Math.round(land * gVal * 1000) / 1000,
      individualLandShotok: Math.round(land * iVal * 1000) / 1000,
      basisBn,
      basisEn,
      blocked,
    });
  };

  // Tier 1: Sons & Widow (Hindu Women's Rights to Property Act 1937 + Dayabhaga in BD)
  if (sons > 0 || widow > 0) {
    const totalHeads = sons + widow;
    if (widow > 0) {
      pushRow(
        'widow',
        'বিধবা স্ত্রী',
        'Widow',
        1,
        frac(1, totalHeads),
        sons > 0
          ? 'হিন্দু নারীর সম্পত্তি অধিকার আইন ১৯৩৭ অনুযায়ী পুত্রের সমান অংশ (সীমিত জীবনস্বত্ব)'
          : 'পুত্র না থাকায় সম্পূর্ণ অংশ (হিন্দু নারীর জীবনস্বত্ব)',
        sons > 0
          ? 'Equal share with son under 1937 Act (Hindu woman’s limited estate)'
          : 'Full share in absence of sons (limited estate)'
      );
    }
    if (sons > 0) {
      pushRow(
        'sons',
        sons > 1 ? 'পুত্রগণ' : 'পুত্র',
        sons > 1 ? 'Sons' : 'Son',
        sons,
        frac(sons, totalHeads),
        'দায়ভাগ আইনে ১ম শ্রেণির সপিণ্ড ওয়ারিশ (সমান অংশ)',
        'Primary Sapinda heirs under Dayabhaga (equal shares)'
      );
    }
    if (unmarriedDaughters > 0) {
      pushRow(
        'unmarriedDaughters',
        'অবিবাহিত কন্যা',
        'Unmarried Daughters',
        unmarriedDaughters,
        frac(0, 1),
        'পুত্র বা বিধবা স্ত্রীর উপস্থিতিতে উত্তরাধিকার অংশ ০ (ভরণপোষণ ও বিবাহ ব্যয় প্রাপ্য)',
        '0 ownership share in presence of son/widow (maintenance & marriage right applies)',
        true
      );
    }
    if (marriedDaughters > 0) {
      pushRow(
        'marriedDaughters',
        'বিবাহিত কন্যা',
        'Married Daughters',
        marriedDaughters,
        frac(0, 1),
        'পুত্র বা বিধবা স্ত্রীর উপস্থিতিতে অংশ ০',
        'Excluded in presence of son or widow',
        true
      );
    }
  } else if (unmarriedDaughters > 0) {
    // Tier 2a: Unmarried daughters take precedence over married daughters in Dayabhaga
    pushRow(
      'unmarriedDaughters',
      'অবিবাহিত কন্যা',
      'Unmarried Daughters',
      unmarriedDaughters,
      frac(1, 1),
      'পুত্র ও বিধবা না থাকায় দায়ভাগ আইনে অবিবাহিত কন্যা অগ্রাধিকার পান',
      'Unmarried daughters inherit first under Dayabhaga when no son/widow exists'
    );
    if (marriedDaughters > 0) {
      pushRow(
        'marriedDaughters',
        'বিবাহিত কন্যা',
        'Married Daughters',
        marriedDaughters,
        frac(0, 1),
        'অবিবাহিত কন্যার উপস্থিতিতে বিবাহিত কন্যা বঞ্চিত',
        'Excluded while unmarried daughter exists',
        true
      );
    }
  } else if (marriedDaughters > 0) {
    // Tier 2b: Married daughters having or likely to have male issue
    pushRow(
      'marriedDaughters',
      'পুত্রবতী / সম্ভাব্য পুত্রবতী বিবাহিত কন্যা',
      'Married Daughters (with/capable of male issue)',
      marriedDaughters,
      frac(1, 1),
      'অবিবাহিত কন্যা না থাকায় দায়ভাগ ক্রম অনুযায়ী সমান অংশ (জীবনস্বত্ব)',
      'Inherit equally under Dayabhaga priority (limited estate)'
    );
  } else if (father > 0) {
    pushRow('father', 'পিতা', 'Father', 1, frac(1, 1), 'দায়ভাগ ক্রম অনুযায়ী পিতা (মাতার পূর্বে)', 'Father inherits prior to mother under Dayabhaga');
    if (mother > 0) {
      pushRow('mother', 'মাতা', 'Mother', 1, frac(0, 1), 'দায়ভাগ আইনে পিতার উপস্থিতিতে মাতা পরবর্তী ক্রমে থাকেন', 'Deferred behind father under Dayabhaga', true);
    }
  } else if (mother > 0) {
    pushRow('mother', 'মাতা', 'Mother', 1, frac(1, 1), 'পিতা ও সন্তান না থাকায় মাতা (জীবনস্বত্ব)', 'Mother inherits in absence of children and father');
  } else if (brothers > 0) {
    pushRow('brothers', 'আপন ভাই', 'Full Brothers', brothers, frac(1, 1), 'পূর্ববর্তী শ্রেণি না থাকায় সহোদর ভাইগণ সমান অংশ', 'Full brothers inherit equally');
  }

  let totalFrac = frac(0, 1);
  for (const r of rows) totalFrac = addFrac(totalFrac, r.groupFraction);

  return {
    lawSystem: 'hindu-dayabhaga',
    supported: true,
    distributableEstate: estate,
    distributableLandShotok: land,
    appliedWasiyat: 0,
    adjustmentType: 'dayabhaga',
    rows,
    totalAllocatedFraction: totalFrac,
  };
}

// ============================================================================
// 2. ZAKAT CALCULATOR (EDITABLE DATED NISAB)
// ============================================================================

export type NisabStandard = 'silver' | 'gold';

export interface ZakatInput {
  cashAndBank: number;
  savingsAndFdr: number;
  goldGrams: number;
  goldPricePerGram: number;
  silverGrams: number;
  silverPricePerGram: number;
  businessInventory: number;
  receivables: number;
  immediateLiabilities: number;
  nisabStandard: NisabStandard;
}

export interface ZakatResult {
  goldValue: number;
  silverValue: number;
  totalAssets: number;
  netZakatableWealth: number;
  nisabThreshold: number;
  zakatApplicable: boolean;
  zakatPayable: number;
}

export const GOLD_NISAB_GRAMS = 87.48; // 7.5 Tola / Vori
export const SILVER_NISAB_GRAMS = 612.36; // 52.5 Tola / Vori

export function calculateZakat(input: ZakatInput): ZakatResult {
  const goldValue = Math.round(Math.max(0, input.goldGrams) * Math.max(0, input.goldPricePerGram));
  const silverValue = Math.round(Math.max(0, input.silverGrams) * Math.max(0, input.silverPricePerGram));
  const totalAssets =
    Math.max(0, input.cashAndBank) +
    Math.max(0, input.savingsAndFdr) +
    goldValue +
    silverValue +
    Math.max(0, input.businessInventory) +
    Math.max(0, input.receivables);

  const liabilities = Math.max(0, input.immediateLiabilities);
  const netZakatableWealth = Math.max(0, totalAssets - liabilities);

  const nisabThreshold =
    input.nisabStandard === 'gold'
      ? Math.round(GOLD_NISAB_GRAMS * Math.max(0, input.goldPricePerGram))
      : Math.round(SILVER_NISAB_GRAMS * Math.max(0, input.silverPricePerGram));

  const zakatApplicable = nisabThreshold > 0 && netZakatableWealth >= nisabThreshold;
  const zakatPayable = zakatApplicable ? Math.round(netZakatableWealth * 0.025) : 0;

  return {
    goldValue,
    silverValue,
    totalAssets,
    netZakatableWealth,
    nisabThreshold,
    zakatApplicable,
    zakatPayable,
  };
}

// ============================================================================
// 3. PREGNANCY DUE DATE & GESTATIONAL AGE CALCULATOR
// ============================================================================

export type PregnancyMethod = 'lmp' | 'conception' | 'ultrasound';

export interface PregnancyInput {
  method: PregnancyMethod;
  referenceDateIso: string; // LMP date, Conception date, or Ultrasound date
  todayIso: string;
  cycleLengthDays?: number; // Default 28 for LMP
  ultrasoundWeeks?: number;
  ultrasoundDays?: number;
}

export interface PregnancyResult {
  valid: boolean;
  eddIso: string;
  gestationalDays: number;
  weeks: number;
  days: number;
  trimester: 1 | 2 | 3;
  daysRemaining: number;
  estimatedConceptionIso: string;
}

function parseUtcDate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

function addDaysUtc(dt: Date, days: number): Date {
  return new Date(dt.getTime() + days * 86400000);
}

function toIsoUtc(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculatePregnancyTimeline(input: PregnancyInput): PregnancyResult {
  const ref = parseUtcDate(input.referenceDateIso);
  const today = parseUtcDate(input.todayIso);
  if (!ref || !today) {
    return {
      valid: false,
      eddIso: '',
      gestationalDays: 0,
      weeks: 0,
      days: 0,
      trimester: 1,
      daysRemaining: 0,
      estimatedConceptionIso: '',
    };
  }

  let lmpEquivalent: Date;
  if (input.method === 'lmp') {
    const cycleOffset = Math.max(21, Math.min(40, input.cycleLengthDays ?? 28)) - 28;
    lmpEquivalent = addDaysUtc(ref, cycleOffset);
  } else if (input.method === 'conception') {
    lmpEquivalent = addDaysUtc(ref, -14);
  } else {
    const gaAtScan = Math.max(0, (input.ultrasoundWeeks ?? 0) * 7 + (input.ultrasoundDays ?? 0));
    lmpEquivalent = addDaysUtc(ref, -gaAtScan);
  }

  const edd = addDaysUtc(lmpEquivalent, 280);
  const conception = addDaysUtc(lmpEquivalent, 14);
  const rawDays = Math.floor((today.getTime() - lmpEquivalent.getTime()) / 86400000);
  const gestationalDays = Math.max(0, rawDays);
  const weeks = Math.floor(gestationalDays / 7);
  const days = gestationalDays % 7;
  const trimester: 1 | 2 | 3 = weeks < 13 ? 1 : weeks < 28 ? 2 : 3;
  const daysRemaining = Math.round((edd.getTime() - today.getTime()) / 86400000);

  return {
    valid: true,
    eddIso: toIsoUtc(edd),
    gestationalDays,
    weeks,
    days,
    trimester,
    daysRemaining,
    estimatedConceptionIso: toIsoUtc(conception),
  };
}

// ============================================================================
// 4. PERIOD & OVULATION ESTIMATOR
// ============================================================================

export interface PeriodOvulationInput {
  lastPeriodStartIso: string;
  cycleLengthDays: number; // 21 to 40
}

export interface PeriodOvulationResult {
  valid: boolean;
  nextPeriodIso: string;
  estimatedOvulationIso: string;
  fertileWindowStartIso: string;
  fertileWindowEndIso: string;
  upcomingCycles: Array<{ periodStartIso: string; ovulationIso: string }>;
}

export function calculatePeriodAndOvulation(input: PeriodOvulationInput): PeriodOvulationResult {
  const start = parseUtcDate(input.lastPeriodStartIso);
  const cycle = Math.max(21, Math.min(40, Math.round(input.cycleLengthDays || 28)));
  if (!start) {
    return {
      valid: false,
      nextPeriodIso: '',
      estimatedOvulationIso: '',
      fertileWindowStartIso: '',
      fertileWindowEndIso: '',
      upcomingCycles: [],
    };
  }

  const nextPeriod = addDaysUtc(start, cycle);
  // Luteal phase averages ~14 days prior to next period
  const ovulation = addDaysUtc(nextPeriod, -14);
  const fertileStart = addDaysUtc(ovulation, -5);
  const fertileEnd = addDaysUtc(ovulation, 1);

  const upcomingCycles = [1, 2, 3].map((idx) => {
    const p = addDaysUtc(start, cycle * idx);
    const o = addDaysUtc(p, -14);
    return { periodStartIso: toIsoUtc(p), ovulationIso: toIsoUtc(o) };
  });

  return {
    valid: true,
    nextPeriodIso: toIsoUtc(nextPeriod),
    estimatedOvulationIso: toIsoUtc(ovulation),
    fertileWindowStartIso: toIsoUtc(fertileStart),
    fertileWindowEndIso: toIsoUtc(fertileEnd),
    upcomingCycles,
  };
}

// ============================================================================
// 5. ADULT BMI & CHILD GROWTH REFERENCE (STRICTLY SEPARATED)
// ============================================================================

export interface AdultBmiResult {
  bmi: number;
  whoCategoryBn: string;
  whoCategoryEn: string;
  asianRiskNoteBn: string;
  asianRiskNoteEn: string;
  healthyMinKg: number;
  healthyMaxKg: number;
}

export function calculateAdultBmi(weightKg: number, heightCm: number): AdultBmiResult {
  const hM = Math.max(0.5, heightCm / 100);
  const bmi = Math.round((Math.max(0, weightKg) / (hM * hM)) * 10) / 10;
  const healthyMinKg = Math.round(18.5 * hM * hM * 10) / 10;
  const healthyMaxKg = Math.round(24.9 * hM * hM * 10) / 10;

  let whoCategoryBn = 'স্বাভাবিক ওজন';
  let whoCategoryEn = 'Normal Weight';
  if (bmi < 18.5) {
    whoCategoryBn = 'কম ওজন (Underweight)';
    whoCategoryEn = 'Underweight';
  } else if (bmi < 25) {
    whoCategoryBn = 'স্বাভাবিক ওজন (Normal)';
    whoCategoryEn = 'Normal Weight';
  } else if (bmi < 30) {
    whoCategoryBn = 'অতিরিক্ত ওজন (Overweight)';
    whoCategoryEn = 'Overweight';
  } else {
    whoCategoryBn = 'স্থূলতা (Obese)';
    whoCategoryEn = 'Obese';
  }

  let asianRiskNoteBn = 'দক্ষিণ এশীয় নির্দেশিকা অনুযায়ী বিএমআই ১৮.৫–২২.৯ সবচেয়ে কম ঝুঁকিপূর্ণ।';
  let asianRiskNoteEn = 'South Asian clinical guidance treats 18.5–22.9 as lowest cardiometabolic risk.';
  if (bmi >= 23 && bmi < 25) {
    asianRiskNoteBn = 'WHO অনুযায়ী স্বাভাবিক হলেও দক্ষিণ এশীয়/বাংলাদেশি মানদণ্ডে ২৩+ অতিরিক্ত ওজন ঝুঁকির সূচনা হিসেবে ধরা হয়।';
    asianRiskNoteEn = 'Normal by global WHO cutoff, but South Asian clinical guidelines flag BMI ≥ 23 as elevated overweight risk.';
  } else if (bmi >= 25) {
    asianRiskNoteBn = 'দক্ষিণ এশীয় মানদণ্ডে বিএমআই ২৫+ বাড়তি স্বাস্থ্যঝুঁকি নির্দেশ করে।';
    asianRiskNoteEn = 'South Asian guidelines classify BMI ≥ 25 as obesity-level cardiometabolic risk.';
  }

  return {
    bmi,
    whoCategoryBn,
    whoCategoryEn,
    asianRiskNoteBn,
    asianRiskNoteEn,
    healthyMinKg,
    healthyMaxKg,
  };
}

// Simplified WHO 2007 median BMI-for-age reference points (ages 5–18) — NEVER uses adult 18.5-24.9 cutoffs!
const WHO_CHILD_MEDIAN_BMI: Record<'boy' | 'girl', Record<number, { low: number; median: number; high: number }>> = {
  boy: {
    5: { low: 13.0, median: 15.3, high: 16.6 },
    6: { low: 13.0, median: 15.3, high: 16.8 },
    7: { low: 13.1, median: 15.5, high: 17.0 },
    8: { low: 13.3, median: 15.7, high: 17.4 },
    9: { low: 13.5, median: 16.0, high: 17.9 },
    10: { low: 13.7, median: 16.4, high: 18.5 },
    11: { low: 14.1, median: 16.9, high: 19.2 },
    12: { low: 14.5, median: 17.5, high: 19.9 },
    13: { low: 14.9, median: 18.2, high: 20.8 },
    14: { low: 15.5, median: 19.0, high: 21.8 },
    15: { low: 16.0, median: 19.8, high: 22.7 },
    16: { low: 16.5, median: 20.5, high: 23.5 },
    17: { low: 16.9, median: 21.1, high: 24.3 },
    18: { low: 17.3, median: 21.7, high: 24.9 },
  },
  girl: {
    5: { low: 12.7, median: 15.2, high: 16.9 },
    6: { low: 12.7, median: 15.3, high: 17.0 },
    7: { low: 12.7, median: 15.4, high: 17.3 },
    8: { low: 12.9, median: 15.7, high: 17.7 },
    9: { low: 13.1, median: 16.1, high: 18.3 },
    10: { low: 13.5, median: 16.6, high: 19.0 },
    11: { low: 13.9, median: 17.2, high: 19.9 },
    12: { low: 14.4, median: 18.0, high: 20.8 },
    13: { low: 14.9, median: 18.8, high: 21.8 },
    14: { low: 15.4, median: 19.6, high: 22.7 },
    15: { low: 15.9, median: 20.2, high: 23.5 },
    16: { low: 16.2, median: 20.7, high: 24.1 },
    17: { low: 16.4, median: 21.0, high: 24.5 },
    18: { low: 16.4, median: 21.3, high: 24.8 },
  },
};

export interface ChildGrowthResult {
  supported: boolean;
  bmi: number;
  whoMedianBmi: number;
  screeningBandBn: string;
  screeningBandEn: string;
}

export function calculateChildBmiScreening(
  ageYears: number,
  sex: 'boy' | 'girl',
  weightKg: number,
  heightCm: number
): ChildGrowthResult {
  const age = Math.floor(ageYears);
  const hM = Math.max(0.4, heightCm / 100);
  const bmi = Math.round((Math.max(0, weightKg) / (hM * hM)) * 10) / 10;

  if (age < 5 || age > 18) {
    return {
      supported: false,
      bmi,
      whoMedianBmi: 0,
      screeningBandBn:
        age < 5
          ? '৫ বছরের কম বয়সী শিশুর ক্ষেত্রে WHO ওজন-বনাম-উচ্চতা ও বয়স-ভিত্তিক Z-score চার্ট অনুযায়ী শিশু বিশেষজ্ঞের মাধ্যমে মূল্যায়ন প্রয়োজন।'
          : '১৯ বছর বা তার বেশি বয়সীদের জন্য প্রাপ্তবয়স্ক BMI ট্যাব ব্যবহার করুন।',
      screeningBandEn:
        age < 5
          ? 'For children under 5, growth must be evaluated with WHO Weight-for-Length/Height Z-score charts by a pediatrician.'
          : 'For adults aged 19+, switch to the Adult BMI tab.',
    };
  }

  const ref = WHO_CHILD_MEDIAN_BMI[sex][age];
  let screeningBandBn = 'বয়স অনুযায়ী WHO স্বাভাবিক পরিসরের কাছাকাছি';
  let screeningBandEn = 'Within WHO BMI-for-age healthy screening range';

  if (bmi < ref.low) {
    screeningBandBn = 'বয়সভিত্তিক WHO রেফারেন্সের নিচে (কম ওজন ঝুঁকি — শিশু চিকিৎসকের পরামর্শ নিন)';
    screeningBandEn = 'Below WHO BMI-for-age reference range (thinness screening — consult pediatrician)';
  } else if (bmi > ref.high) {
    screeningBandBn = 'বয়সভিত্তিক WHO রেফারেন্সের উপরে (অতিরিক্ত ওজন ঝুঁকি — শিশু চিকিৎসকের পরামর্শ নিন)';
    screeningBandEn = 'Above WHO BMI-for-age reference range (overweight screening — consult pediatrician)';
  }

  return {
    supported: true,
    bmi,
    whoMedianBmi: ref.median,
    screeningBandBn,
    screeningBandEn,
  };
}

// ============================================================================
// 6. DAILY CALORIE (BMR & TDEE — MIFFLIN-ST JEOR)
// ============================================================================

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very-active';

export interface CalorieInput {
  sex: 'male' | 'female';
  ageYears: number;
  weightKg: number;
  heightCm: number;
  activity: ActivityLevel;
}

export interface CalorieResult {
  bmr: number;
  tdeeMaintenance: number;
  mildWeightLossKcal: number;
  mildWeightGainKcal: number;
  proteinGramsPerDay: number;
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  'very-active': 1.9,
};

export function calculateDailyCalories(input: CalorieInput): CalorieResult {
  const w = Math.max(0, input.weightKg);
  const h = Math.max(0, input.heightCm);
  const a = Math.max(15, Math.min(100, input.ageYears));
  const rawBmr = 10 * w + 6.25 * h - 5 * a + (input.sex === 'male' ? 5 : -161);
  const bmr = Math.max(0, Math.round(rawBmr));
  const tdeeMaintenance = Math.round(bmr * ACTIVITY_MULTIPLIERS[input.activity]);
  const safeMin = input.sex === 'male' ? 1500 : 1200;
  const mildWeightLossKcal = Math.max(safeMin, tdeeMaintenance - 400);
  const mildWeightGainKcal = tdeeMaintenance + 300;
  const proteinGramsPerDay = Math.round(w * 1.2);

  return {
    bmr,
    tdeeMaintenance,
    mildWeightLossKcal,
    mildWeightGainKcal,
    proteinGramsPerDay,
  };
}

// ============================================================================
// 7. eGFR KIDNEY FUNCTION (CKD-EPI 2021 RACE-FREE CREATININE EQUATION)
// ============================================================================

export interface EgfrInput {
  ageYears: number;
  sex: 'male' | 'female';
  creatinineValue: number;
  creatinineUnit: 'mg/dL' | 'umol/L';
}

export interface EgfrResult {
  supported: boolean;
  unsupportedReasonBn?: string;
  unsupportedReasonEn?: string;
  creatinineMgDl: number;
  egfr: number;
  kdigoStage: string;
  stageDescBn: string;
  stageDescEn: string;
}

export function calculateEgfrCkdEpi2021(input: EgfrInput): EgfrResult {
  if (input.ageYears < 18) {
    return {
      supported: false,
      unsupportedReasonBn:
        'CKD-EPI 2021 সূত্রটি কেবল ১৮ বছর বা তার বেশি বয়সী প্রাপ্তবয়স্কদের জন্য। শিশুদের জন্য Bedside Schwartz সূত্র ও শিশু নেফ্রোলজিস্টের পরামর্শ প্রযোজ্য।',
      unsupportedReasonEn:
        'The CKD-EPI 2021 equation is validated for adults aged 18+ only. Pediatric eGFR requires the Bedside Schwartz equation.',
      creatinineMgDl: 0,
      egfr: 0,
      kdigoStage: '',
      stageDescBn: '',
      stageDescEn: '',
    };
  }

  const scr =
    input.creatinineUnit === 'umol/L'
      ? Math.max(0.05, input.creatinineValue / 88.4)
      : Math.max(0.05, input.creatinineValue);

  const kappa = input.sex === 'female' ? 0.7 : 0.9;
  const alpha = input.sex === 'female' ? -0.241 : -0.302;
  const sexFactor = input.sex === 'female' ? 1.012 : 1.0;

  const ratio = scr / kappa;
  const minPart = Math.pow(Math.min(ratio, 1), alpha);
  const maxPart = Math.pow(Math.max(ratio, 1), -1.2);
  const agePart = Math.pow(0.9938, input.ageYears);

  const egfr = Math.round(142 * minPart * maxPart * agePart * sexFactor * 10) / 10;

  let kdigoStage = 'G1';
  let stageDescBn = 'স্বাভাবিক বা উচ্চ (≥ ৯০) — প্রস্রাবে প্রোটিন না থাকলে সাধারণত স্বাভাবিক';
  let stageDescEn = 'Normal or high (≥ 90)';

  if (egfr < 15) {
    kdigoStage = 'G5';
    stageDescBn = 'কিডনি বিকল পর্যায় (< ১৫) — জরুরি নেফ্রোলজিস্ট পরামর্শ প্রয়োজন';
    stageDescEn = 'Kidney failure (< 15) — urgent nephrology care';
  } else if (egfr < 30) {
    kdigoStage = 'G4';
    stageDescBn = 'গুরুতরভাবে কমে যাওয়া (১৫–২৯) — বিশেষজ্ঞ চিকিৎসকের তত্ত্বাবধান প্রয়োজন';
    stageDescEn = 'Severely decreased (15–29)';
  } else if (egfr < 45) {
    kdigoStage = 'G3b';
    stageDescBn = 'মাঝারি থেকে গুরুতর হ্রাস (৩০–৪৪)';
    stageDescEn = 'Moderately to severely decreased (30–44)';
  } else if (egfr < 60) {
    kdigoStage = 'G3a';
    stageDescBn = 'মৃদু থেকে মাঝারি হ্রাস (৪৫–৫৯)';
    stageDescEn = 'Mildly to moderately decreased (45–59)';
  } else if (egfr < 90) {
    kdigoStage = 'G2';
    stageDescBn = 'সামান্য কম (৬০–৮৯) — অন্যান্য কিডনি ক্ষতির লক্ষণ না থাকলে অনেক সময় স্বাভাবিক';
    stageDescEn = 'Mildly decreased (60–89)';
  }

  return {
    supported: true,
    creatinineMgDl: Math.round(scr * 100) / 100,
    egfr,
    kdigoStage,
    stageDescBn,
    stageDescEn,
  };
}
