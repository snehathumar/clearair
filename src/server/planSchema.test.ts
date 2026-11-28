import test from 'node:test';
import assert from 'node:assert/strict';
import { extractLiveAirMetrics } from './gemini.ts';
import { parseSmogPlanResponse } from './planSchema.ts';

test('parseSmogPlanResponse normalizes enums and clamps out-of-bounds numbers', () => {
  const raw = JSON.stringify({
    cityBrief: 'Cold inversion keeps PM2.5 elevated until early afternoon.',
    ventilationWindow: '13:00 - 14:30',
    ventilationRationale: 'Afternoon sun disperses surface soot.',
    routines: [
      {
        id: '1',
        timeBlock: 'Afternoon',
        category: 'Transit Commute',
        title: 'Take metro',
        action: 'Use rail instead of driving.',
        directImpactExplanation: 'Cuts cold-start tailpipe emissions.',
        co2SavedKgPerDay: -5,
        pm25AvoidedGramsPerDay: 2.34,
        indoorPm25ReductionPct: 95,
      },
    ],
    iaqHacks: [
      {
        id: 'h1',
        title: 'Box fan filter',
        costTier: 'DIY build',
        roomFocus: 'Bedroom',
        steps: 'Attach MERV-13 filter.',
        scienceMechanism: 'Captures fine soot.',
        indoorPm25ReductionPct: 55,
        co2SavedKgPerDay: 0.1,
        pm25AvoidedGramsPerDay: 0.2,
      },
    ],
    swaps: [
      {
        id: 's1',
        domain: 'Mobility',
        currentHabit: 'Solo drive',
        sustainableAlternative: 'Carpool pod',
        directImpactExplanation: 'Halves cold starts.',
        co2SavedKgPerDay: 2.5,
        pm25AvoidedGramsPerDay: 1.1,
        indoorPm25ReductionPct: 0,
        monthlySavingsLabel: '$40 saved',
      },
    ],
    communityActions: [
      {
        id: 'c1',
        title: 'Idle-free zone',
        participantsTarget: '10 families',
        description: 'Engines off at pickup.',
        neighborhoodImpact: 'Cuts curb PM2.5.',
      },
    ],
    shareablePledgeText: 'Join our clean winter routine.',
  });

  const plan = parseSmogPlanResponse(raw, 'Lahore', 'AI Tailored · 09:00');
  assert.equal(plan.city, 'Lahore');
  assert.equal(plan.source, 'ai');
  assert.equal(plan.routines[0].timeBlock, 'Midday');
  assert.equal(plan.routines[0].category, 'Commute');
  assert.equal(plan.routines[0].co2SavedKgPerDay, 0);
  assert.equal(plan.routines[0].pm25AvoidedGramsPerDay, 2.3);
  assert.equal(plan.routines[0].indoorPm25ReductionPct, 80);
  assert.equal(plan.iaqHacks[0].costTier, 'DIY');
  assert.equal(plan.swaps[0].domain, 'Mobility');
  assert.equal(plan.communityActions.length, 1);
});

test('extractLiveAirMetrics parses AQI and PM2.5 values safely', () => {
  const m1 = extractLiveAirMetrics('Current AQI is 245 with PM2.5 around 164.2 ug/m3 today.');
  assert.equal(m1.estimatedAqi, 245);
  assert.equal(m1.estimatedPm25, 164.2);

  const m2 = extractLiveAirMetrics('No numeric readings reported in summary.');
  assert.equal(m2.estimatedAqi, null);
  assert.equal(m2.estimatedPm25, null);
});
