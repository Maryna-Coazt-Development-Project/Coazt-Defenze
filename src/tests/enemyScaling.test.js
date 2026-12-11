import test from 'node:test';
import assert from 'node:assert/strict';
import { ENEMY_DEFINITIONS } from '../game/data/enemies.js';
import { getEnemyDefensiveStats } from '../game/systems/enemyScaling.js';

test('enemy defensive abilities preserve their catalogue values on the first wave', () => {
  const shield = getEnemyDefensiveStats(ENEMY_DEFINITIONS.shieldbearer, 1);
  const regen = getEnemyDefensiveStats(ENEMY_DEFINITIONS.regenerator, 1);
  const support = getEnemyDefensiveStats(ENEMY_DEFINITIONS.support, 1);
  assert.equal(shield.shieldHp, 5);
  assert.equal(regen.regenAmount, .65);
  assert.equal(support.healAmount, .45);
});

test('shields, regeneration, and support healing scale proportionally with wave health', () => {
  const scale = 5.24;
  const shield = getEnemyDefensiveStats(ENEMY_DEFINITIONS.shieldbearer, scale);
  const regen = getEnemyDefensiveStats(ENEMY_DEFINITIONS.regenerator, scale);
  const support = getEnemyDefensiveStats(ENEMY_DEFINITIONS.support, scale);
  assert.equal(shield.shieldHp, 5 * scale);
  assert.equal(regen.regenAmount, .65 * scale);
  assert.equal(support.healAmount, .45 * scale);
});

test('invalid or non-positive health scales safely fall back to base defensive values', () => {
  for (const scale of [0, -2, NaN, Infinity, undefined]) {
    const stats = getEnemyDefensiveStats(ENEMY_DEFINITIONS.regenerator, scale);
    assert.equal(stats.regenAmount, .65);
  }
});

test('enemies without defensive abilities receive zero shield and healing values', () => {
  const stats = getEnemyDefensiveStats(ENEMY_DEFINITIONS.infantry, 4);
  assert.deepEqual(stats, { shieldHp: 0, regenAmount: 0, healAmount: 0 });
});
