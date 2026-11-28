import test from 'node:test';
import assert from 'node:assert/strict';
import { CITY_PRESETS } from './presets.ts';
import { buildImpactLedgerItems, validateProfileInput } from '../utils/impactCalculator.ts';

test('all preset cities contain valid profiles, non-empty sections, and unique action IDs', () => {
  const cities = Object.keys(CITY_PRESETS);
  assert.ok(cities.length >= 3);

  for (const cityName of cities) {
    const preset = CITY_PRESETS[cityName];
    const validation = validateProfileInput(preset.profile);
    assert.equal(validation.valid, true, `${cityName} profile should be valid`);

    assert.ok(preset.plan.routines.length >= 3, `${cityName} should have routines`);
    assert.ok(preset.plan.iaqHacks.length >= 1, `${cityName} should have IAQ hacks`);
    assert.ok(preset.plan.swaps.length >= 1, `${cityName} should have sustainable swaps`);
    assert.ok(preset.plan.communityActions.length >= 1, `${cityName} should have community actions`);
    assert.ok(preset.plan.shareablePledgeText.trim().length > 20);

    const ledgerItems = buildImpactLedgerItems(
      preset.plan.routines,
      preset.plan.iaqHacks,
      preset.plan.swaps
    );
    const uniqueIds = new Set(ledgerItems.map((i) => i.id));
    assert.equal(uniqueIds.size, ledgerItems.length, `${cityName} item IDs must be unique`);
  }
});
