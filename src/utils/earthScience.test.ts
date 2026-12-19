import test from 'node:test';
import assert from 'node:assert/strict';
import {
  simulateVolcano,
  computeWaveArrivals,
  estimateDistanceFromLag,
  calculateAmplitudeRatio,
  calculateEnergyRatio,
  describeMagnitude,
  calculatePlateSpeedCmPerYear,
  computeDistanceTimeCurvePoint,
  computeOriginTime,
  parseStationLag,
  MERCALLI_SCALE,
} from './earthScience';

test('basaltic magma (<50% silica) with low gas produces a shield volcano', () => {
  const result = simulateVolcano(48, 25);
  assert.equal(result.magmaId, 'basaltic');
  assert.equal(result.typeId, 'shield');
  assert.ok(result.viscosityScore < 40);
});

test('andesitic magma (50-60% silica) produces moderate cinder volcano', () => {
  const result = simulateVolcano(55, 50);
  assert.equal(result.magmaId, 'andesitic');
  assert.equal(result.typeId, 'cinder');
});

test('rhyolitic magma (>60% silica) produces an explosive composite volcano', () => {
  const result = simulateVolcano(68, 80);
  assert.equal(result.magmaId, 'rhyolitic');
  assert.equal(result.typeId, 'composite');
  assert.ok(result.explosivityIndex >= 70);
});

test('seismic wave arrivals obey P < S < Surface order', () => {
  const arrivals = computeWaveArrivals(400);
  assert.ok(arrivals.pTimeSec < arrivals.sTimeSec);
  assert.ok(arrivals.sTimeSec < arrivals.surfaceTimeSec);
  assert.equal(arrivals.spLagSec, Number((arrivals.sTimeSec - arrivals.pTimeSec).toFixed(1)));
});

test('distance estimate inverts wave lag time accurately', () => {
  const distance = 350;
  const arrivals = computeWaveArrivals(distance);
  const recovered = estimateDistanceFromLag(arrivals.spLagSec);
  assert.ok(Math.abs(recovered - distance) <= 2);
});

test('Richter scale matches textbook 10x amplitude and 32x energy per step', () => {
  assert.equal(calculateAmplitudeRatio(7, 8), 10);
  assert.equal(calculateAmplitudeRatio(7, 9), 100);
  assert.equal(calculateEnergyRatio(7, 8), 32);
  assert.equal(calculateEnergyRatio(7, 9), 1024);
});

test('Mercalli scale includes all 12 Roman levels from textbook table 6-2', () => {
  assert.equal(MERCALLI_SCALE.length, 12);
  assert.equal(MERCALLI_SCALE[0].roman, 'I');
  assert.equal(MERCALLI_SCALE[11].roman, 'XII');
});

test('describeMagnitude classifies weak vs major quakes', () => {
  assert.equal(describeMagnitude(3).label, 'ضعيف جداً');
  assert.equal(describeMagnitude(7.6).label, 'كبير');
  assert.equal(describeMagnitude(8.9).label, 'عنيف جداً / كارثي');
});

test('calculatePlateSpeedCmPerYear reproduces Hawaii textbook problem (500 km / 4.7 Ma = 10.6 cm/yr)', () => {
  assert.equal(calculatePlateSpeedCmPerYear(500, 4.7), 10.6);
});

test('Distance-time travel curve and origin time reproduce textbook worked example (6 min lag -> 09:52)', () => {
  const pt = computeDistanceTimeCurvePoint(4350);
  assert.equal(pt.pMinutes, 8.0);
  assert.equal(pt.sMinutes, 14.0);
  assert.equal(pt.lagMinutes, 6.0);
  assert.equal(computeOriginTime(10, 0, pt.pMinutes), '09:52');
});

test('parseStationLag matches Saudi Seismic Network lab readings (BISH, UQSK, AFIF)', () => {
  assert.equal(parseStationLag('08:39:02', '08:44:02').lagText, '5:00');
  assert.equal(parseStationLag('08:35:22', '08:37:57').lagText, '2:35');
  assert.equal(parseStationLag('08:35:38', '08:38:17').lagText, '2:39');
});

