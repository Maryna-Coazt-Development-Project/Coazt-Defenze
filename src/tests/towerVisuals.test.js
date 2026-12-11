import test from 'node:test';
import assert from 'node:assert/strict';
import { TOWER_VISUAL_TIERS, getTowerVisualProfile } from '../game/data/towerVisuals.js';

test('all six tower families have exactly three distinct physical designs', () => {
  assert.deepEqual(Object.keys(TOWER_VISUAL_TIERS), ['marksman', 'artillery', 'arcane', 'barracks', 'frost', 'tesla']);
  for (const [family, tiers] of Object.entries(TOWER_VISUAL_TIERS)) {
    assert.equal(tiers.length, 3, `${family} must have three designs`);
    assert.deepEqual(tiers.map(tier => tier.level), [1, 2, 3]);
    assert.equal(new Set(tiers.map(tier => tier.structure)).size, 3, `${family} designs must be structurally distinct`);
    assert.ok(tiers.every(tier => tier.details.length > 10));
  }
});

test('visual profile lookup is clamped to the three supported levels', () => {
  assert.equal(getTowerVisualProfile('marksman', 0).level, 1);
  assert.equal(getTowerVisualProfile('arcane', 99).level, 3);
  assert.equal(getTowerVisualProfile('barracks', 2).designName, 'Garrison Keep');
  assert.throws(() => getTowerVisualProfile('unknown', 1));
});
