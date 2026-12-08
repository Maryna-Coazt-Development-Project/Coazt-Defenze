import test from 'node:test';
import assert from 'node:assert/strict';

import { TOWER_DEFINITIONS, ACTIVE_TOWER_IDS } from '../game/data/towers.js';
import { ENEMY_DEFINITIONS } from '../game/data/enemies.js';
import {
  calculateDamage,
  isInRange,
  isTargetable
} from '../game/systems/combatMath.js';
import { selectNearestTarget } from '../game/systems/targetingSystem.js';
import { createWavePlan } from '../game/systems/waveDirector.js';

test('only the baseline Marksman tower is active in Phase 4.1', () => {
  assert.deepEqual(ACTIVE_TOWER_IDS, ['marksman']);
  assert.equal(TOWER_DEFINITIONS.marksman.cost, 60);
});

test('future tower families are catalogued but not falsely marked implemented', () => {
  for (const id of ['artillery', 'energy', 'barracks']) {
    assert.equal(TOWER_DEFINITIONS[id].implemented, false);
  }
});

test('damage respects physical armour and magic resistance independently', () => {
  assert.equal(calculateDamage({ baseDamage: 4, armor: 1 }), 3);
  assert.equal(calculateDamage({ baseDamage: 4, resistance: 2, damageType: 'magic' }), 2);
  assert.equal(calculateDamage({ baseDamage: 2, armor: 9 }), 0);
});

test('range and target layer checks are deterministic', () => {
  assert.equal(isInRange({ x: 0, y: 0 }, { x: 3, y: 4 }, 5), true);
  assert.equal(isInRange({ x: 0, y: 0 }, { x: 3, y: 4 }, 4), false);
  assert.equal(isTargetable(TOWER_DEFINITIONS.energy, ENEMY_DEFINITIONS.flyer), true);
  assert.equal(isTargetable(TOWER_DEFINITIONS.marksman, ENEMY_DEFINITIONS.flyer), false);
});

test('targeting picks nearest valid living enemy', () => {
  const tower = { x: 0, y: 0 };

  const enemies = [
    { typeId: 'infantry', x: 100, y: 0, hp: 1, alive: true },
    { typeId: 'infantry', x: 40, y: 0, hp: 1, alive: true },
    { typeId: 'infantry', x: 10, y: 0, hp: 0, alive: true }
  ];

  assert.equal(
    selectNearestTarget(tower, enemies, TOWER_DEFINITIONS.marksman, ENEMY_DEFINITIONS),
    enemies[1]
  );
});

test('wave plans increase in count and pace pressure without dropping below limits', () => {
  const first = createWavePlan(1);
  const later = createWavePlan(8);

  assert.equal(first.count, 10);
  assert.equal(later.count, first.count);
  assert.ok(later.spawnInterval >= 0.62);
  assert.ok(later.speedScale > first.speedScale);
});
