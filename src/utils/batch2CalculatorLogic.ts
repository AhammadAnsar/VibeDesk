/**
 * VibeDesk Batch 2 Pure Calculation Engines
 * Everyday Bangladesh utility calculators:
 * - Timber Volume (Round Log Hoppus/Quarter-Girth vs Sawn Timber CFT)
 * - Gold & Silver (Vori–Ana–Roti–Point–Gram + Jewellery Bill without double-applying purity)
 * - Construction Suite (Bricks, Tiles with waste-before-rounding, Soil/Sand, MS Rod Weight, House Cost)
 * - Everyday Finance (bKash/Nagad Cash-Out Charge, Compound Interest, Budget, Daily Business Profit)
 */

// ============================================================================
// 1. TIMBER VOLUME CALCULATOR (কাঠের হিসাব — গোল কাঠ ও চিরাই কাঠ)
// ============================================================================

export type TimberMode = 'round-log' | 'sawn';

export interface TimberItemInput {
  id: string;
  mode: TimberMode;
  lengthFt: number;
  girthInches?: number; // For round-log Hoppus formula
  widthInches?: number; // For sawn timber
  thicknessInches?: number; // For sawn timber
  quantity: number;
}

export interface TimberItemResult {
  id: string;
  unitCft: number;
  totalCft: number;
  totalCubicMeters: number;
}

export interface TimberCalculationResult {
  items: TimberItemResult[];
  totalCft: number;
  totalCubicMeters: number;
  totalCost: number;
}

const CFT_TO_CUBIC_METERS = 0.0283168466;

export function calculateTimberVolume(
  items: TimberItemInput[],
  pricePerCft = 0
): TimberCalculationResult {
  const safeRate = Math.max(0, Number.isFinite(pricePerCft) ? pricePerCft : 0);
  const results: TimberItemResult[] = [];
  let totalCft = 0;

  for (const item of items) {
    const qty = Math.max(0, Number.isFinite(item.quantity) ? item.quantity : 0);
    const len = Math.max(0, Number.isFinite(item.lengthFt) ? item.lengthFt : 0);
    let unitCft = 0;

    if (item.mode === 'round-log') {
      // Hoppus / Quarter-Girth Formula: ((Girth in inches / 4)^2 * Length in feet) / 144
      const girth = Math.max(0, Number.isFinite(item.girthInches ?? 0) ? (item.girthInches ?? 0) : 0);
      const quarterGirth = girth / 4;
      unitCft = (quarterGirth * quarterGirth * len) / 144;
    } else {
      // Sawn Timber Formula: (Thickness_in * Width_in * Length_ft) / 144
      const w = Math.max(0, Number.isFinite(item.widthInches ?? 0) ? (item.widthInches ?? 0) : 0);
      const t = Math.max(0, Number.isFinite(item.thicknessInches ?? 0) ? (item.thicknessInches ?? 0) : 0);
      unitCft = (t * w * len) / 144;
    }

    const rowTotalCft = unitCft * qty;
    totalCft += rowTotalCft;
    results.push({
      id: item.id,
      unitCft: Math.round(unitCft * 10000) / 10000,
      totalCft: Math.round(rowTotalCft * 10000) / 10000,
      totalCubicMeters: Math.round(rowTotalCft * CFT_TO_CUBIC_METERS * 10000) / 10000,
    });
  }

  return {
    items: results,
    totalCft: Math.round(totalCft * 1000) / 1000,
    totalCubicMeters: Math.round(totalCft * CFT_TO_CUBIC_METERS * 1000) / 1000,
    totalCost: Math.round(totalCft * safeRate),
  };
}

// ============================================================================
// 2. GOLD & SILVER CALCULATOR (স্বর্ণ ও রুপার ওজন এবং গহনার দাম)
// ============================================================================

// Bangladesh BAJUS Standard: 1 Vori (Bhori) = 11.664 grams = 16 Ana = 96 Roti = 960 Point
export const GRAMS_PER_VORI = 11.664;
export const ANA_PER_VORI = 16;
export const ROTI_PER_ANA = 6;
export const POINT_PER_ROTI = 10;
export const POINTS_PER_VORI = 960; // 16 * 6 * 10

export interface VoriWeightBreakdown {
  vori: number;
  ana: number;
  roti: number;
  point: number;
  totalVoriDecimal: number;
  totalGrams: number;
  totalMilligrams: number;
}

export function convertVoriPartsToGrams(
  vori: number,
  ana: number,
  roti: number,
  point: number
): VoriWeightBreakdown {
  const safeV = Math.max(0, Number.isFinite(vori) ? vori : 0);
  const safeA = Math.max(0, Number.isFinite(ana) ? ana : 0);
  const safeR = Math.max(0, Number.isFinite(roti) ? roti : 0);
  const safeP = Math.max(0, Number.isFinite(point) ? point : 0);

  const totalPoints = safeV * POINTS_PER_VORI + safeA * 60 + safeR * 10 + safeP;
  const totalVoriDecimal = totalPoints / POINTS_PER_VORI;
  const totalGrams = totalVoriDecimal * GRAMS_PER_VORI;

  const normPoints = Math.round(totalPoints * 100) / 100;
  const normVori = Math.floor(normPoints / POINTS_PER_VORI);
  const remAfterVori = normPoints - normVori * POINTS_PER_VORI;
  const normAna = Math.floor(remAfterVori / 60);
  const remAfterAna = remAfterVori - normAna * 60;
  const normRoti = Math.floor(remAfterAna / 10);
  const normPoint = Math.round((remAfterAna - normRoti * 10) * 100) / 100;

  return {
    vori: normVori,
    ana: normAna,
    roti: normRoti,
    point: normPoint,
    totalVoriDecimal: Math.round(totalVoriDecimal * 100000) / 100000,
    totalGrams: Math.round(totalGrams * 1000) / 1000,
    totalMilligrams: Math.round(totalGrams * 1000),
  };
}

export function convertGramsToVoriParts(grams: number): VoriWeightBreakdown {
  const safeGrams = Math.max(0, Number.isFinite(grams) ? grams : 0);
  const totalVoriDecimal = safeGrams / GRAMS_PER_VORI;
  const totalPoints = totalVoriDecimal * POINTS_PER_VORI;
  return convertVoriPartsToGrams(0, 0, 0, totalPoints);
}

export type MakingChargeMode = 'percent' | 'per-vori' | 'flat';

export interface JewelleryBillInput {
  totalGrams: number;
  rateAmount: number;
  rateUnit: 'per-vori' | 'per-gram';
  /**
   * CRITICAL: Only apply a purity ratio if the user explicitly enters a 24K pure rate
   * and wants to estimate a lower karat from 24K. If they entered a 22K/21K/18K BAJUS rate
   * directly (the default), purityMultiplier MUST remain 1 so purity is NEVER double-applied.
   */
  rateAlreadyKaratSpecific: boolean;
  karatPurityRatio: number; // e.g., 22/24 = 0.916667, 21/24 = 0.875, 18/24 = 0.75, 1 for 24K
  makingMode: MakingChargeMode;
  makingValue: number;
  vatPercent: number; // Bangladesh jewellery VAT default 5%
}

export interface JewelleryBillResult {
  totalGrams: number;
  totalVori: number;
  effectiveRatePerGram: number;
  effectiveRatePerVori: number;
  metalValue: number;
  makingCharge: number;
  subtotalBeforeVat: number;
  vatAmount: number;
  grandTotal: number;
}

export function calculateJewelleryBill(input: JewelleryBillInput): JewelleryBillResult {
  const grams = Math.max(0, Number.isFinite(input.totalGrams) ? input.totalGrams : 0);
  const vori = grams / GRAMS_PER_VORI;
  const baseRate = Math.max(0, Number.isFinite(input.rateAmount) ? input.rateAmount : 0);
  const purityFactor = input.rateAlreadyKaratSpecific
    ? 1
    : Math.min(1, Math.max(0, input.karatPurityRatio));

  const effectiveRatePerGram =
    (input.rateUnit === 'per-vori' ? baseRate / GRAMS_PER_VORI : baseRate) * purityFactor;
  const effectiveRatePerVori = effectiveRatePerGram * GRAMS_PER_VORI;

  const metalValue = grams * effectiveRatePerGram;
  const safeMaking = Math.max(0, Number.isFinite(input.makingValue) ? input.makingValue : 0);
  let makingCharge = 0;
  if (input.makingMode === 'percent') {
    makingCharge = metalValue * (safeMaking / 100);
  } else if (input.makingMode === 'per-vori') {
    makingCharge = vori * safeMaking;
  } else {
    makingCharge = safeMaking;
  }

  const subtotalBeforeVat = metalValue + makingCharge;
  const safeVat = Math.max(0, Number.isFinite(input.vatPercent) ? input.vatPercent : 0);
  const vatAmount = subtotalBeforeVat * (safeVat / 100);
  const grandTotal = subtotalBeforeVat + vatAmount;

  return {
    totalGrams: Math.round(grams * 1000) / 1000,
    totalVori: Math.round(vori * 10000) / 10000,
    effectiveRatePerGram: Math.round(effectiveRatePerGram * 100) / 100,
    effectiveRatePerVori: Math.round(effectiveRatePerVori),
    metalValue: Math.round(metalValue),
    makingCharge: Math.round(makingCharge),
    subtotalBeforeVat: Math.round(subtotalBeforeVat),
    vatAmount: Math.round(vatAmount),
    grandTotal: Math.round(grandTotal),
  };
}

// ============================================================================
// 3. BRICK CALCULATOR (ইটের হিসাব ক্যালকুলেটর)
// ============================================================================

export interface BrickWallInput {
  wallLengthFt: number;
  wallHeightFt: number;
  wallThicknessInches: 5 | 10; // 5-inch half brick or 10-inch full brick
  openingsSqFt: number; // Doors & windows deduction
  wastePercent: number; // Typical 5% breakage/cutting waste
  bricksPerCft?: number; // BD standard clay brick with mortar ≈ 11.5–12 bricks per CFT (default 11.5)
  pricePerBrick?: number;
}

export interface BrickCalculationResult {
  grossAreaSqFt: number;
  netAreaSqFt: number;
  wallVolumeCft: number;
  exactBricksNoWaste: number;
  totalBricksWithWaste: number; // Rounded UP after applying waste
  estimatedCementBags: number; // Approx 1:5 mortar assumption
  estimatedSandCft: number;
  estimatedBrickCost: number;
}

export function calculateBricksForWall(input: BrickWallInput): BrickCalculationResult {
  const len = Math.max(0, Number.isFinite(input.wallLengthFt) ? input.wallLengthFt : 0);
  const height = Math.max(0, Number.isFinite(input.wallHeightFt) ? input.wallHeightFt : 0);
  const grossAreaSqFt = len * height;
  const openings = Math.max(0, Number.isFinite(input.openingsSqFt) ? input.openingsSqFt : 0);
  const netAreaSqFt = Math.max(0, grossAreaSqFt - openings);

  const thicknessFt = input.wallThicknessInches / 12;
  const wallVolumeCft = netAreaSqFt * thicknessFt;

  // Bangladesh standard brick with mortar: 9.5" × 4.5" × 2.75" + ~0.5" mortar => ~11.5 to 12 bricks/CFT
  const bricksPerCft =
    input.bricksPerCft && input.bricksPerCft > 0 ? input.bricksPerCft : 11.5;
  const exactBricksNoWaste = wallVolumeCft * bricksPerCft;

  const wastePct = Math.max(0, Number.isFinite(input.wastePercent) ? input.wastePercent : 0);
  // Apply waste BEFORE rounding up to purchasable whole bricks
  const totalBricksWithWaste = Math.ceil(exactBricksNoWaste * (1 + wastePct / 100));

  // Wet mortar volume ≈ 25% of wall volume; dry volume factor 1.33 -> dry mortar ≈ 0.3325 * wallVolumeCft
  // For standard 1:5 cement:sand ratio: cement volume = dryMortar / 6 (1 bag = 1.25 CFT), sand = dryMortar * 5 / 6
  const dryMortarCft = wallVolumeCft * 0.25 * 1.33;
  const estimatedCementBags = Math.ceil((dryMortarCft / 6 / 1.25) * 10) / 10;
  const estimatedSandCft = Math.ceil(((dryMortarCft * 5) / 6) * 10) / 10;
  const rate = Math.max(0, Number.isFinite(input.pricePerBrick ?? 0) ? (input.pricePerBrick ?? 0) : 0);

  return {
    grossAreaSqFt: Math.round(grossAreaSqFt * 100) / 100,
    netAreaSqFt: Math.round(netAreaSqFt * 100) / 100,
    wallVolumeCft: Math.round(wallVolumeCft * 100) / 100,
    exactBricksNoWaste: Math.round(exactBricksNoWaste * 10) / 10,
    totalBricksWithWaste,
    estimatedCementBags,
    estimatedSandCft,
    estimatedBrickCost: Math.round(totalBricksWithWaste * rate),
  };
}

// ============================================================================
// 4. TILES CALCULATOR (টাইলসের হিসাব ক্যালকুলেটর)
// ============================================================================

export interface TilesInput {
  areaSqFt: number;
  tileLengthInches: number;
  tileWidthInches: number;
  wastePercent: number; // Typical 5%–10% cutting waste
  piecesPerBox: number;
  pricePerSqFt?: number;
}

export interface TilesCalculationResult {
  netAreaSqFt: number;
  singleTileSqFt: number;
  areaWithWasteSqFt: number;
  exactPiecesWithWaste: number;
  purchasablePieces: number; // Waste applied BEFORE ceiling
  boxesNeeded: number;
  coveredAreaFromBoxesSqFt: number;
  estimatedTileCost: number;
}

export function calculateTilesNeeded(input: TilesInput): TilesCalculationResult {
  const netArea = Math.max(0, Number.isFinite(input.areaSqFt) ? input.areaSqFt : 0);
  const tLen = Math.max(0, Number.isFinite(input.tileLengthInches) ? input.tileLengthInches : 0);
  const tWid = Math.max(0, Number.isFinite(input.tileWidthInches) ? input.tileWidthInches : 0);
  const singleTileSqFt = (tLen * tWid) / 144;

  if (netArea <= 0 || singleTileSqFt <= 0) {
    return {
      netAreaSqFt: 0,
      singleTileSqFt: 0,
      areaWithWasteSqFt: 0,
      exactPiecesWithWaste: 0,
      purchasablePieces: 0,
      boxesNeeded: 0,
      coveredAreaFromBoxesSqFt: 0,
      estimatedTileCost: 0,
    };
  }

  const wastePct = Math.max(0, Number.isFinite(input.wastePercent) ? input.wastePercent : 0);
  // CRITICAL RULE: Apply waste percentage BEFORE rounding purchasable pieces or boxes
  const areaWithWasteSqFt = netArea * (1 + wastePct / 100);
  const exactPiecesWithWaste = areaWithWasteSqFt / singleTileSqFt;
  const purchasablePieces = Math.ceil(exactPiecesWithWaste);

  const perBox = Math.max(1, Math.floor(Number.isFinite(input.piecesPerBox) ? input.piecesPerBox : 1));
  const boxesNeeded = Math.ceil(purchasablePieces / perBox);
  const coveredAreaFromBoxesSqFt = boxesNeeded * perBox * singleTileSqFt;
  const rate = Math.max(0, Number.isFinite(input.pricePerSqFt ?? 0) ? (input.pricePerSqFt ?? 0) : 0);

  return {
    netAreaSqFt: Math.round(netArea * 100) / 100,
    singleTileSqFt: Math.round(singleTileSqFt * 10000) / 10000,
    areaWithWasteSqFt: Math.round(areaWithWasteSqFt * 100) / 100,
    exactPiecesWithWaste: Math.round(exactPiecesWithWaste * 100) / 100,
    purchasablePieces,
    boxesNeeded,
    coveredAreaFromBoxesSqFt: Math.round(coveredAreaFromBoxesSqFt * 100) / 100,
    estimatedTileCost: Math.round(coveredAreaFromBoxesSqFt * rate),
  };
}

// ============================================================================
// 5. SOIL & SAND VOLUME CALCULATOR (মাটি ও বালু পরিমাপ)
// ============================================================================

export interface SoilSandInput {
  lengthFt: number;
  widthFt: number;
  depthFt: number;
  compactionBulkingPercent?: number; // e.g. 0% exact or +15%–20% loose sand/soil filling
  truckCapacityCft: number; // e.g. 250 CFT mini truck or 500 CFT 6-wheeler
  pricePerCft?: number;
}

export interface SoilSandResult {
  exactVolumeCft: number;
  adjustedVolumeCft: number;
  adjustedVolumeCubicMeters: number;
  truckLoadsExact: number;
  truckLoadsRoundedUp: number;
  estimatedCost: number;
}

export function calculateSoilSandVolume(input: SoilSandInput): SoilSandResult {
  const l = Math.max(0, Number.isFinite(input.lengthFt) ? input.lengthFt : 0);
  const w = Math.max(0, Number.isFinite(input.widthFt) ? input.widthFt : 0);
  const d = Math.max(0, Number.isFinite(input.depthFt) ? input.depthFt : 0);
  const exactVolumeCft = l * w * d;
  const extraPct = Math.max(0, Number.isFinite(input.compactionBulkingPercent ?? 0) ? (input.compactionBulkingPercent ?? 0) : 0);
  const adjustedVolumeCft = exactVolumeCft * (1 + extraPct / 100);
  const truckCap = Math.max(1, Number.isFinite(input.truckCapacityCft) ? input.truckCapacityCft : 250);
  const truckLoadsExact = adjustedVolumeCft / truckCap;
  const rate = Math.max(0, Number.isFinite(input.pricePerCft ?? 0) ? (input.pricePerCft ?? 0) : 0);

  return {
    exactVolumeCft: Math.round(exactVolumeCft * 100) / 100,
    adjustedVolumeCft: Math.round(adjustedVolumeCft * 100) / 100,
    adjustedVolumeCubicMeters: Math.round(adjustedVolumeCft * CFT_TO_CUBIC_METERS * 1000) / 1000,
    truckLoadsExact: Math.round(truckLoadsExact * 100) / 100,
    truckLoadsRoundedUp: Math.ceil(truckLoadsExact),
    estimatedCost: Math.round(adjustedVolumeCft * rate),
  };
}

// ============================================================================
// 6. MS ROD WEIGHT CALCULATOR (রডের ওজন ক্যালকুলেটর — D²/162.2 ও D²/533)
// ============================================================================

export interface RodLineInput {
  id: string;
  diameterMm: number; // 8, 10, 12, 16, 20, 22, 25, 32
  lengthPerPiece: number;
  lengthUnit: 'feet' | 'meter';
  piecesCount: number;
}

export interface RodLineResult {
  id: string;
  weightPerFootKg: number;
  weightPerMeterKg: number;
  weightPerPieceKg: number;
  totalWeightKg: number;
}

export interface RodWeightSummary {
  rows: RodLineResult[];
  totalWeightKg: number;
  totalMetricTons: number;
  estimatedCost: number;
}

export function calculateRodWeight(
  rows: RodLineInput[],
  pricePerKg = 0
): RodWeightSummary {
  const safeRate = Math.max(0, Number.isFinite(pricePerKg) ? pricePerKg : 0);
  const results: RodLineResult[] = [];
  let totalWeightKg = 0;

  for (const row of rows) {
    const d = Math.max(0, Number.isFinite(row.diameterMm) ? row.diameterMm : 0);
    const len = Math.max(0, Number.isFinite(row.lengthPerPiece) ? row.lengthPerPiece : 0);
    const count = Math.max(0, Number.isFinite(row.piecesCount) ? row.piecesCount : 0);

    // Exact steel density 7850 kg/m³ => (π/4 * D² * 10^-6) * 7850 = D² / 162.1966 kg/m ≈ D² / 162.2
    const weightPerMeterKg = (d * d) / 162.2;
    const weightPerFootKg = (d * d) / 533;
    const weightPerPieceKg =
      row.lengthUnit === 'meter' ? weightPerMeterKg * len : weightPerFootKg * len;
    const rowKg = weightPerPieceKg * count;
    totalWeightKg += rowKg;

    results.push({
      id: row.id,
      weightPerFootKg: Math.round(weightPerFootKg * 1000) / 1000,
      weightPerMeterKg: Math.round(weightPerMeterKg * 1000) / 1000,
      weightPerPieceKg: Math.round(weightPerPieceKg * 100) / 100,
      totalWeightKg: Math.round(rowKg * 100) / 100,
    });
  }

  return {
    rows: results,
    totalWeightKg: Math.round(totalWeightKg * 100) / 100,
    totalMetricTons: Math.round((totalWeightKg / 1000) * 1000) / 1000,
    estimatedCost: Math.round(totalWeightKg * safeRate),
  };
}

// ============================================================================
// 7. HOUSE CONSTRUCTION COST ESTIMATOR (বাড়ি তৈরির খরচের হিসাব)
// ============================================================================

export interface HouseCostInput {
  floorAreaSqFt: number;
  floorsCount: number;
  ratePerSqFt: number; // Editable BDT/sq ft
  extraFoundationOrPilingCost: number;
}

export interface HouseCostBreakdownItem {
  id: string;
  labelBn: string;
  labelEn: string;
  percent: number;
  amount: number;
}

export interface HouseCostResult {
  totalBuiltUpSqFt: number;
  baseConstructionCost: number;
  extraCost: number;
  grandTotalCost: number;
  breakdown: HouseCostBreakdownItem[];
}

export function calculateHouseConstructionCost(input: HouseCostInput): HouseCostResult {
  const area = Math.max(0, Number.isFinite(input.floorAreaSqFt) ? input.floorAreaSqFt : 0);
  const floors = Math.max(0, Number.isFinite(input.floorsCount) ? input.floorsCount : 0);
  const rate = Math.max(0, Number.isFinite(input.ratePerSqFt) ? input.ratePerSqFt : 0);
  const extra = Math.max(
    0,
    Number.isFinite(input.extraFoundationOrPilingCost) ? input.extraFoundationOrPilingCost : 0
  );

  const totalBuiltUpSqFt = area * floors;
  const baseConstructionCost = Math.round(totalBuiltUpSqFt * rate);
  const grandTotalCost = Math.round(baseConstructionCost + extra);

  const shares: Array<{ id: string; labelBn: string; labelEn: string; percent: number }> = [
    { id: 'rod', labelBn: 'এমএস রড (স্টিল)', labelEn: 'MS Rod / Steel', percent: 24 },
    { id: 'cement', labelBn: 'সিমেন্ট', labelEn: 'Cement', percent: 15 },
    { id: 'brick-stone', labelBn: 'ইট, খোয়া ও পাথর', labelEn: 'Bricks & Stone Chips', percent: 15 },
    { id: 'sand', labelBn: 'বালু (সিলেট ও লোকাল)', labelEn: 'Sand (Sylhet & Local)', percent: 7 },
    { id: 'labour', labelBn: 'রাজমিস্ত্রি ও শ্রম খরচ', labelEn: 'Masonry & Labour', percent: 18 },
    {
      id: 'finishing',
      labelBn: 'টাইলস, রঙ, দরজা-জানালা, ইলেকট্রিক ও স্যানিটারি',
      labelEn: 'Finishing, Doors, Electrical & Plumbing',
      percent: 21,
    },
  ];

  const breakdown = shares.map((s) => ({
    ...s,
    amount: Math.round((baseConstructionCost * s.percent) / 100),
  }));

  return {
    totalBuiltUpSqFt: Math.round(totalBuiltUpSqFt * 100) / 100,
    baseConstructionCost,
    extraCost: Math.round(extra),
    grandTotalCost,
    breakdown,
  };
}

// ============================================================================
// 8. BKASH / NAGAD CASH-OUT CHARGE CALCULATOR (ক্যাশ আউট চার্জ)
// ============================================================================

export type CashOutDirection = 'net-receive' | 'balance-inside';

export interface CashOutInput {
  amount: number;
  chargePercent: number; // Editable: e.g. 1.85, 1.49, 1.25, 1.50
  direction: CashOutDirection;
}

export interface CashOutResult {
  withdrawableCash: number;
  chargeAmount: number;
  totalDeductedFromWallet: number;
  chargePerThousand: number;
}

export function calculateCashOutCharge(input: CashOutInput): CashOutResult {
  const amt = Math.max(0, Number.isFinite(input.amount) ? input.amount : 0);
  const pct = Math.max(0, Number.isFinite(input.chargePercent) ? input.chargePercent : 0);
  const rate = pct / 100;

  let withdrawableCash = 0;
  let chargeAmount = 0;
  let totalDeductedFromWallet = 0;

  if (input.direction === 'net-receive') {
    // User wants to receive `amt` cash in hand -> charge is added on top
    withdrawableCash = amt;
    chargeAmount = amt * rate;
    totalDeductedFromWallet = amt + chargeAmount;
  } else {
    // User has `amt` total wallet balance -> charge comes out of `amt`
    totalDeductedFromWallet = amt;
    withdrawableCash = rate > 0 ? amt / (1 + rate) : amt;
    chargeAmount = totalDeductedFromWallet - withdrawableCash;
  }

  return {
    withdrawableCash: Math.round(withdrawableCash * 100) / 100,
    chargeAmount: Math.round(chargeAmount * 100) / 100,
    totalDeductedFromWallet: Math.round(totalDeductedFromWallet * 100) / 100,
    chargePerThousand: Math.round(pct * 10 * 100) / 100,
  };
}

// ============================================================================
// 9. COMPOUND INTEREST CALCULATOR (চক্রবৃদ্ধি মুনাফা ক্যালকুলেটর)
// ============================================================================

export interface CompoundInterestInput {
  principal: number;
  annualRatePercent: number;
  years: number;
  compoundsPerYear: 1 | 2 | 4 | 12;
  monthlyContribution?: number;
}

export interface CompoundYearRow {
  year: number;
  totalDeposited: number;
  compoundBalance: number;
  compoundInterestEarned: number;
  simpleInterestBalance: number;
}

export interface CompoundInterestResult {
  totalDeposited: number;
  finalBalance: number;
  totalCompoundInterest: number;
  simpleInterestEquivalent: number;
  extraEarnedByCompounding: number;
  yearlySchedule: CompoundYearRow[];
}

export function calculateCompoundInterest(
  input: CompoundInterestInput
): CompoundInterestResult {
  const P = Math.max(0, Number.isFinite(input.principal) ? input.principal : 0);
  const r = Math.max(0, Number.isFinite(input.annualRatePercent) ? input.annualRatePercent : 0) / 100;
  const years = Math.max(0, Math.min(60, Math.floor(Number.isFinite(input.years) ? input.years : 0)));
  const n = input.compoundsPerYear;
  const monthlyAdd = Math.max(
    0,
    Number.isFinite(input.monthlyContribution ?? 0) ? (input.monthlyContribution ?? 0) : 0
  );

  const yearlySchedule: CompoundYearRow[] = [];
  let balance = P;
  let totalDeposited = P;
  const monthsPerCompound = 12 / n;
  const periodRate = r / n;

  for (let y = 1; y <= years; y++) {
    for (let m = 1; m <= 12; m++) {
      balance += monthlyAdd;
      totalDeposited += monthlyAdd;
      if (m % monthsPerCompound === 0) {
        balance += balance * periodRate;
      }
    }
    const simpleInterestForPrincipal = P * r * y;
    const simpleInterestForMonthly =
      monthlyAdd > 0 ? monthlyAdd * r * ((y * 12 * (y * 12 + 1)) / 24) : 0;
    const simpleBalance = totalDeposited + simpleInterestForPrincipal + simpleInterestForMonthly;

    yearlySchedule.push({
      year: y,
      totalDeposited: Math.round(totalDeposited),
      compoundBalance: Math.round(balance),
      compoundInterestEarned: Math.round(balance - totalDeposited),
      simpleInterestBalance: Math.round(simpleBalance),
    });
  }

  const finalBalance = yearlySchedule.length > 0 ? yearlySchedule[yearlySchedule.length - 1].compoundBalance : Math.round(P);
  const finalDeposited = yearlySchedule.length > 0 ? yearlySchedule[yearlySchedule.length - 1].totalDeposited : Math.round(P);
  const simpleBalanceEnd =
    yearlySchedule.length > 0 ? yearlySchedule[yearlySchedule.length - 1].simpleInterestBalance : Math.round(P);
  const totalCompoundInterest = Math.max(0, finalBalance - finalDeposited);
  const simpleInterestEquivalent = Math.max(0, simpleBalanceEnd - finalDeposited);

  return {
    totalDeposited: finalDeposited,
    finalBalance,
    totalCompoundInterest,
    simpleInterestEquivalent,
    extraEarnedByCompounding: Math.max(0, totalCompoundInterest - simpleInterestEquivalent),
    yearlySchedule,
  };
}

// ============================================================================
// 10. PERSONAL & FAMILY BUDGET CALCULATOR (বাজেট ও আয়-ব্যয়)
// ============================================================================

export interface BudgetExpenseItem {
  id: string;
  label: string;
  category: 'needs' | 'wants' | 'savings';
  amount: number;
}

export interface BudgetSummaryResult {
  totalIncome: number;
  totalNeeds: number;
  totalWants: number;
  totalPlannedSavings: number;
  totalAllocated: number;
  remainingBalance: number;
  effectiveSavingsRatePercent: number;
  needsPercent: number;
  wantsPercent: number;
  savingsPercent: number;
}

export function calculateMonthlyBudget(
  monthlyIncome: number,
  items: BudgetExpenseItem[]
): BudgetSummaryResult {
  const income = Math.max(0, Number.isFinite(monthlyIncome) ? monthlyIncome : 0);
  let totalNeeds = 0;
  let totalWants = 0;
  let totalPlannedSavings = 0;

  for (const item of items) {
    const val = Math.max(0, Number.isFinite(item.amount) ? item.amount : 0);
    if (item.category === 'needs') totalNeeds += val;
    else if (item.category === 'wants') totalWants += val;
    else totalPlannedSavings += val;
  }

  const totalAllocated = totalNeeds + totalWants + totalPlannedSavings;
  const remainingBalance = income - totalAllocated;
  const totalEffectiveSavings = totalPlannedSavings + Math.max(0, remainingBalance);

  const pct = (part: number) => (income > 0 ? Math.round((part / income) * 1000) / 10 : 0);

  return {
    totalIncome: Math.round(income),
    totalNeeds: Math.round(totalNeeds),
    totalWants: Math.round(totalWants),
    totalPlannedSavings: Math.round(totalPlannedSavings),
    totalAllocated: Math.round(totalAllocated),
    remainingBalance: Math.round(remainingBalance),
    effectiveSavingsRatePercent: pct(totalEffectiveSavings),
    needsPercent: pct(totalNeeds),
    wantsPercent: pct(totalWants),
    savingsPercent: pct(totalPlannedSavings),
  };
}

// ============================================================================
// 11. DAILY & MONTHLY BUSINESS PROFIT CALCULATOR (দৈনিক ও মাসিক লাভ–ক্ষতি)
// ============================================================================

export interface DailyProfitInput {
  unitPurchaseCost: number;
  unitSellingPrice: number;
  dailyUnitsSold: number;
  dailyOperatingExpense: number; // Shop rent/day, delivery, electricity, staff
  workingDaysPerMonth: number;
}

export interface DailyProfitResult {
  unitProfit: number;
  profitMarginPercent: number; // Profit / Selling Price
  markupPercent: number; // Profit / Purchase Cost
  dailyRevenue: number;
  dailyCostOfGoods: number;
  dailyGrossProfit: number;
  dailyNetProfit: number;
  monthlyNetProfit: number;
  breakEvenDailyUnits: number | null;
}

export function calculateDailyBusinessProfit(input: DailyProfitInput): DailyProfitResult {
  const cost = Math.max(0, Number.isFinite(input.unitPurchaseCost) ? input.unitPurchaseCost : 0);
  const sell = Math.max(0, Number.isFinite(input.unitSellingPrice) ? input.unitSellingPrice : 0);
  const qty = Math.max(0, Number.isFinite(input.dailyUnitsSold) ? input.dailyUnitsSold : 0);
  const opex = Math.max(
    0,
    Number.isFinite(input.dailyOperatingExpense) ? input.dailyOperatingExpense : 0
  );
  const days = Math.max(
    1,
    Math.min(31, Number.isFinite(input.workingDaysPerMonth) ? input.workingDaysPerMonth : 26)
  );

  const unitProfit = sell - cost;
  const profitMarginPercent = sell > 0 ? Math.round((unitProfit / sell) * 10000) / 100 : 0;
  const markupPercent = cost > 0 ? Math.round((unitProfit / cost) * 10000) / 100 : 0;

  const dailyRevenue = sell * qty;
  const dailyCostOfGoods = cost * qty;
  const dailyGrossProfit = unitProfit * qty;
  const dailyNetProfit = dailyGrossProfit - opex;
  const monthlyNetProfit = dailyNetProfit * days;

  const breakEvenDailyUnits = unitProfit > 0 ? Math.ceil(opex / unitProfit) : null;

  return {
    unitProfit: Math.round(unitProfit * 100) / 100,
    profitMarginPercent,
    markupPercent,
    dailyRevenue: Math.round(dailyRevenue),
    dailyCostOfGoods: Math.round(dailyCostOfGoods),
    dailyGrossProfit: Math.round(dailyGrossProfit),
    dailyNetProfit: Math.round(dailyNetProfit),
    monthlyNetProfit: Math.round(monthlyNetProfit),
    breakEvenDailyUnits,
  };
}
