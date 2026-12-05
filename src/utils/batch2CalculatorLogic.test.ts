import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateTimberVolume,
  convertVoriPartsToGrams,
  convertGramsToVoriParts,
  calculateJewelleryBill,
  calculateBricksForWall,
  calculateTilesNeeded,
  calculateSoilSandVolume,
  calculateRodWeight,
  calculateHouseConstructionCost,
  calculateCashOutCharge,
  calculateCompoundInterest,
  calculateMonthlyBudget,
  calculateDailyBusinessProfit,
} from './batch2CalculatorLogic.ts';

test('Timber calculator separates Hoppus round-log CFT from sawn timber CFT', () => {
  // Round log: girth 48 in -> (48/4)^2 * 10 / 144 = 144 * 10 / 144 = 10.0 CFT
  // Sawn plank: 2 in * 12 in * 12 ft / 144 = 2.0 CFT
  const res = calculateTimberVolume(
    [
      { id: '1', mode: 'round-log', girthInches: 48, lengthFt: 10, quantity: 1 },
      { id: '2', mode: 'sawn', thicknessInches: 2, widthInches: 12, lengthFt: 12, quantity: 3 },
    ],
    2000
  );
  assert.equal(res.items[0].totalCft, 10);
  assert.equal(res.items[1].totalCft, 6);
  assert.equal(res.totalCft, 16);
  assert.equal(res.totalCost, 32000);
});

test('Gold converter matches BD BAJUS standard (1 Vori = 11.664g = 16 Ana = 96 Roti = 960 Point)', () => {
  const oneVori = convertVoriPartsToGrams(1, 0, 0, 0);
  assert.equal(oneVori.totalGrams, 11.664);

  const halfVori = convertVoriPartsToGrams(0, 8, 0, 0);
  assert.equal(halfVori.totalVoriDecimal, 0.5);
  assert.equal(halfVori.totalGrams, 5.832);

  const back = convertGramsToVoriParts(11.664);
  assert.equal(back.vori, 1);
  assert.equal(back.ana, 0);
  assert.equal(back.roti, 0);
});

test('Gold jewellery bill never double-applies purity to an already karat-specific BAJUS rate', () => {
  // 1 Vori at 22K rate 140,000 BDT/vori + 6% making (8,400) + 5% VAT on subtotal (7,420) = 155,820
  const bill = calculateJewelleryBill({
    totalGrams: 11.664,
    rateAmount: 140000,
    rateUnit: 'per-vori',
    rateAlreadyKaratSpecific: true,
    karatPurityRatio: 22 / 24, // Must be ignored when rateAlreadyKaratSpecific is true!
    makingMode: 'percent',
    makingValue: 6,
    vatPercent: 5,
  });
  assert.equal(bill.metalValue, 140000);
  assert.equal(bill.makingCharge, 8400);
  assert.equal(bill.subtotalBeforeVat, 148400);
  assert.equal(bill.vatAmount, 7420);
  assert.equal(bill.grandTotal, 155820);
});

test('Tiles calculator applies waste BEFORE rounding purchasable pieces and boxes', () => {
  // 100 sq ft floor, 24x24 inch tile (4 sq ft each), 10% waste => 110 sq ft => 27.5 tiles => ceil = 28 pieces
  // 4 pieces/box => ceil(28/4) = 7 boxes
  const res = calculateTilesNeeded({
    areaSqFt: 100,
    tileLengthInches: 24,
    tileWidthInches: 24,
    wastePercent: 10,
    piecesPerBox: 4,
    pricePerSqFt: 100,
  });
  assert.equal(res.singleTileSqFt, 4);
  assert.equal(res.exactPiecesWithWaste, 27.5);
  assert.equal(res.purchasablePieces, 28);
  assert.equal(res.boxesNeeded, 7);
});

test('Brick calculator deducts door/window openings and applies waste before ceiling', () => {
  // 10ft x 10ft wall = 100 sq ft minus 20 sq ft door = 80 sq ft net; 10-inch thickness -> 66.67 CFT
  const res = calculateBricksForWall({
    wallLengthFt: 10,
    wallHeightFt: 10,
    wallThicknessInches: 10,
    openingsSqFt: 20,
    wastePercent: 5,
    bricksPerCft: 12,
    pricePerBrick: 12,
  });
  assert.equal(res.netAreaSqFt, 80);
  assert.equal(res.exactBricksNoWaste, 800);
  assert.equal(res.totalBricksWithWaste, 840);
  assert.equal(res.estimatedBrickCost, 10080);
});

test('Soil/Sand and MS Rod weight formulas follow standard Bangladesh civil engineering ratios', () => {
  const sand = calculateSoilSandVolume({
    lengthFt: 20,
    widthFt: 15,
    depthFt: 2,
    compactionBulkingPercent: 10,
    truckCapacityCft: 250,
    pricePerCft: 55,
  });
  assert.equal(sand.exactVolumeCft, 600);
  assert.equal(sand.adjustedVolumeCft, 660);
  assert.equal(sand.truckLoadsRoundedUp, 3);

  // 16mm rod: 16^2 / 162.2 = 1.578 kg/m -> 10m x 10 pcs = 157.83 kg
  const rod = calculateRodWeight(
    [{ id: 'r1', diameterMm: 16, lengthPerPiece: 10, lengthUnit: 'meter', piecesCount: 10 }],
    95
  );
  assert.equal(rod.rows[0].weightPerMeterKg, 1.578);
  assert.equal(rod.totalWeightKg, 157.83);
});

test('House construction cost rolls up area × floors × rate + extras cleanly', () => {
  const house = calculateHouseConstructionCost({
    floorAreaSqFt: 1200,
    floorsCount: 2,
    ratePerSqFt: 2200,
    extraFoundationOrPilingCost: 300000,
  });
  assert.equal(house.totalBuiltUpSqFt, 2400);
  assert.equal(house.baseConstructionCost, 5280000);
  assert.equal(house.grandTotalCost, 5580000);
});

test('Cash-out charge distinguishes net-receive vs balance-inside accurately', () => {
  const net = calculateCashOutCharge({
    amount: 10000,
    chargePercent: 1.85,
    direction: 'net-receive',
  });
  assert.equal(net.withdrawableCash, 10000);
  assert.equal(net.chargeAmount, 185);
  assert.equal(net.totalDeductedFromWallet, 10185);

  const inside = calculateCashOutCharge({
    amount: 10185,
    chargePercent: 1.85,
    direction: 'balance-inside',
  });
  assert.equal(inside.withdrawableCash, 10000);
  assert.equal(inside.chargeAmount, 185);
  assert.equal(inside.totalDeductedFromWallet, 10185);
});

test('Compound interest, monthly budget, and daily business profit compute accurate financial metrics', () => {
  // 100,000 at 10% compounded annually for 2 years = 121,000 (simple = 120,000, extra = 1,000)
  const ci = calculateCompoundInterest({
    principal: 100000,
    annualRatePercent: 10,
    years: 2,
    compoundsPerYear: 1,
  });
  assert.equal(ci.finalBalance, 121000);
  assert.equal(ci.simpleInterestEquivalent, 20000);
  assert.equal(ci.extraEarnedByCompounding, 1000);

  const budget = calculateMonthlyBudget(50000, [
    { id: '1', label: 'Rent', category: 'needs', amount: 15000 },
    { id: '2', label: 'Food', category: 'needs', amount: 12000 },
    { id: '3', label: 'Dining', category: 'wants', amount: 8000 },
    { id: '4', label: 'DPS', category: 'savings', amount: 10000 },
  ]);
  assert.equal(budget.remainingBalance, 5000);
  assert.equal(budget.effectiveSavingsRatePercent, 30);

  const profit = calculateDailyBusinessProfit({
    unitPurchaseCost: 80,
    unitSellingPrice: 120,
    dailyUnitsSold: 50,
    dailyOperatingExpense: 800,
    workingDaysPerMonth: 26,
  });
  assert.equal(profit.unitProfit, 40);
  assert.equal(profit.dailyNetProfit, 1200);
  assert.equal(profit.monthlyNetProfit, 31200);
  assert.equal(profit.breakEvenDailyUnits, 20);
});
