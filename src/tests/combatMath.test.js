import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateDamage, isTargetable, isInRange } from '../game/systems/combatMath.js';
import { TOWER_DEFINITIONS } from '../game/data/towers.js';
import { ENEMY_DEFINITIONS } from '../game/data/enemies.js';

test('physical and magical damage use the matching defence stat', () => {
  assert.equal(calculateDamage({ baseDamage: 8, armor: 3, resistance: 1, damageType: 'physical' }), 5);
  assert.equal(calculateDamage({ baseDamage: 8, armor: 3, resistance: 1, damageType: 'magic' }), 7);
});

test('damage calculations never return negative damage', () => {
  assert.equal(calculateDamage({ baseDamage: 2, armor: 9 }), 0);
  assert.equal(calculateDamage({ baseDamage: -4, armor: 0 }), 0);
});

test('tower target layers are respected by direct attacks and splash effects', () => {
  const artillery = TOWER_DEFINITIONS.artillery;
  assert.equal(isTargetable(artillery, ENEMY_DEFINITIONS.infantry), true);
  assert.equal(isTargetable(artillery, ENEMY_DEFINITIONS.flyer), false);
  assert.equal(isTargetable(TOWER_DEFINITIONS.arcane, ENEMY_DEFINITIONS.flyer), true);
  assert.equal(isTargetable(TOWER_DEFINITIONS.tesla, ENEMY_DEFINITIONS.infantry), true);
});

test('range checks include the boundary and reject invalid inputs', () => {
  assert.equal(isInRange({ x: 0, y: 0 }, { x: 3, y: 4 }, 5), true);
  assert.equal(isInRange({ x: 0, y: 0 }, { x: 3, y: 4 }, 4.99), false);
  assert.equal(isInRange(null, { x: 0, y: 0 }, 5), false);
  assert.equal(isInRange({ x: 0, y: 0 }, { x: 0, y: 0 }, -1), false);
});
