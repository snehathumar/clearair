import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildImpactLedgerItems,
  calculateHouseholdImpact,
  classifyAqi,
  estimatePm25FromAqi,
  filterRoutines,
  validateProfileInput,
} from './impactCalculator';
import type { IaqHack, RoutineStep, SustainableSwap } from '../types/air';

test('classifyAqi returns accurate severity tiers and labels', () => {
  assert.equal(classifyAqi(35).label, 'Good');
  assert.equal(classifyAqi(88).label, 'Moderate');
  assert.equal(classifyAqi(135).label, 'Sensitive Groups');
  assert.equal(classifyAqi(180).label, 'Unhealthy');
  assert.equal(classifyAqi(265).label, 'Very Unhealthy');
  assert.equal(classifyAqi(340).label, 'Hazardous');
});

test('estimatePm25FromAqi converts EPA AQI breakpoints monotonically', () => {
  assert.equal(estimatePm25FromAqi(50), 12);
  assert.ok(estimatePm25FromAqi(150) > 50 && estimatePm25FromAqi(150) <= 56);
  assert.ok(estimatePm25FromAqi(300) >= 249);
});

test('calculateHouseholdImpact applies multiplicative reduction and 92% cap', () => {
  const routines: RoutineStep[] = [
    {
      id: 'r1',
      timeBlock: 'Morning',
      category: 'Commute',
      title: 'Metro commute',
      action: 'Use rail instead of solo car.',
      directImpactExplanation: 'Cuts tailpipe NOx and CO2.',
      co2SavedKgPerDay: 2.4,
      pm25AvoidedGramsPerDay: 1.2,
      indoorPm25ReductionPct: 0,
    },
  ];
  const hacks: IaqHack[] = [
    {
      id: 'h1',
      title: 'Corsi-Rosenthal Box',
      costTier: 'DIY',
      roomFocus: 'Living Room',
      steps: 'Assemble 4 MERV-13 filters.',
      scienceMechanism: 'Captures fine soot.',
      indoorPm25ReductionPct: 60,
      co2SavedKgPerDay: 0.1,
      pm25AvoidedGramsPerDay: 0.2,
    },
    {
      id: 'h2',
      title: 'Window Weatherstripping',
      costTier: 'Low Cost',
      roomFocus: 'Bedrooms',
      steps: 'Seal window gaps.',
      scienceMechanism: 'Blocks winter infiltration.',
      indoorPm25ReductionPct: 60,
      co2SavedKgPerDay: 0.5,
      pm25AvoidedGramsPerDay: 0.1,
    },
    {
      id: 'h3',
      title: 'Exhaust Hood + Wet Mop',
      costTier: 'Free',
      roomFocus: 'Kitchen',
      steps: 'Vent cooking steam.',
      scienceMechanism: 'Removes cooking aerosols.',
      indoorPm25ReductionPct: 60,
      co2SavedKgPerDay: 0.2,
      pm25AvoidedGramsPerDay: 0.3,
    },
  ];
  const swaps: SustainableSwap[] = [];

  const items = buildImpactLedgerItems(routines, hacks, swaps);
  const summary = calculateHouseholdImpact(200, items, ['r1', 'h1', 'h2', 'h3']);

  assert.equal(summary.adoptedCount, 4);
  assert.equal(summary.dailyCo2SavedKg, 3.2);
  assert.equal(summary.monthlyCo2SavedKg, 96);
  // 1 - 0.4^3 = 0.936 -> capped at 92%
  assert.equal(summary.indoorPm25ReductionPct, 92);
  assert.equal(summary.baselineIndoorPm25, 130);
  assert.equal(summary.projectedIndoorPm25, 10.4);
});

test('validateProfileInput rejects empty city and out-of-range AQI', () => {
  const invalid = validateProfileInput({ city: ' ', aqi: 1200, householdSize: 0 });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.city);
  assert.ok(invalid.errors.aqi);
  assert.ok(invalid.errors.householdSize);

  const valid = validateProfileInput({ city: 'Delhi NCR', aqi: 310, householdSize: 4 });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('filterRoutines filters by time block and search term', () => {
  const sample: RoutineStep[] = [
    {
      id: '1',
      timeBlock: 'Morning',
      category: 'Indoor Air',
      title: 'Seal bedroom doors',
      action: 'Use draft stopper',
      directImpactExplanation: 'Reduces PM2.5 entry',
      co2SavedKgPerDay: 0.2,
      pm25AvoidedGramsPerDay: 0.1,
      indoorPm25ReductionPct: 18,
    },
    {
      id: '2',
      timeBlock: 'Midday',
      category: 'Outdoor Timing',
      title: 'Brief solar ventilation',
      action: 'Open windows at 14:00',
      directImpactExplanation: 'Flushes CO2 when inversion lifts',
      co2SavedKgPerDay: 0,
      pm25AvoidedGramsPerDay: 0,
      indoorPm25ReductionPct: 10,
    },
  ];

  assert.equal(filterRoutines(sample, 'Morning', '').length, 1);
  assert.equal(filterRoutines(sample, 'All', 'inversion').length, 1);
  assert.equal(filterRoutines(sample, 'Evening', '').length, 0);
});
