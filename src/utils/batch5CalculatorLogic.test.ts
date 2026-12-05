import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBirthDateZodiac,
  calculateCattleLiveWeight,
  calculateCricketNrr,
  calculateSolarSizing,
  parseCricketOvers,
  searchBearings,
} from './batch5CalculatorLogic';

test('Cricket NRR parses 17.3 overs as 105 balls (17.5 overs), rejects 17.6, and applies all-out quota rule', () => {
  const valid = parseCricketOvers('17.3');
  assert.equal(valid.valid, true);
  assert.equal(valid.totalBalls, 105);
  assert.equal(valid.decimalOvers, 17.5);

  const invalid = parseCricketOvers('17.6');
  assert.equal(invalid.valid, false);
  assert.equal(invalid.error, 'balls_must_be_0_to_5');

  // All-out team scoring 140 in 17.3 overs of a 20-over match gets divided by full 20 overs (= 7.00 RR)
  const nrr = calculateCricketNrr([
    {
      id: 'm1',
      runsScored: 140,
      oversFacedRaw: '17.3',
      teamAllOut: true,
      runsConceded: 140,
      oversBowledRaw: '20',
      opponentAllOut: false,
      matchQuotaOvers: 20,
    },
  ]);
  assert.equal(nrr.valid, true);
  assert.equal(nrr.runRateFor, 7);
  assert.equal(nrr.netRunRate, 0);
});

test('Cattle live weight (Schaeffer formula), Solar sizing, Bearing lookup, and Zodiac methods work accurately', () => {
  // Girth 60", Length 50" => (3600 * 50)/300 = 600 lbs = ~272.2 kg
  const cow = calculateCattleLiveWeight({ heartGirthInches: 60, bodyLengthInches: 50, dressingPercent: 55 });
  assert.equal(cow.liveWeightLbs, 600);
  assert.ok(cow.liveWeightKg >= 272 && cow.liveWeightKg <= 272.5);

  const solar = calculateSolarSizing({
    dailyLoadWattHours: 5000,
    peakSunHoursPerDay: 4.2,
    systemEfficiency: 0.78,
    panelWattage: 550,
    backupDays: 1,
    batteryVoltage: 24,
    batteryDodPercent: 50,
  });
  assert.ok(solar.panelCount >= 3);
  assert.ok(solar.requiredBatteryAh > 0);

  const bearings = searchBearings({ boreMm: 20, outerMm: 47 });
  assert.equal(bearings[0]?.code, '6204');

  const tropical = calculateBirthDateZodiac(4, 15, 'western-tropical');
  const sidereal = calculateBirthDateZodiac(4, 15, 'vedic-sidereal-sun');
  assert.equal(tropical.signEn, 'Aries');
  assert.equal(sidereal.signEn, 'Mesha (Aries)');
});
