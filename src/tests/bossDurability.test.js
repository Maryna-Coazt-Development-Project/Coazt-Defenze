import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGNS, ENDLESS_MAPS } from '../game/data/campaigns.js';
import { getSpawnHealthScale } from '../game/systems/enemyScaling.js';

test('standard, mini-boss, and major boss health retain their encounter multipliers', () => {
  assert.equal(getSpawnHealthScale({ waveHealthScale: 1, difficultyMultiplier: 1 }), 1);
  assert.equal(getSpawnHealthScale({ waveHealthScale: 1, difficultyMultiplier: 1, isMiniBoss: true }), 1.3);
  assert.equal(getSpawnHealthScale({ waveHealthScale: 1, difficultyMultiplier: 1, isBoss: true }), 1.65);
});

test('boss and mini-boss health scale with both wave progression and difficulty', () => {
  const waveScale = 4.2;
  const hard = 1.25;
  assert.equal(getSpawnHealthScale({ waveHealthScale: waveScale, difficultyMultiplier: hard, isBoss: true }), waveScale * hard * 1.65);
  assert.equal(getSpawnHealthScale({ waveHealthScale: waveScale, difficultyMultiplier: hard, isMiniBoss: true }), waveScale * hard * 1.3);
});

test('all campaign and endless bosses have valid durability and implemented abilities', () => {
  const supportedAbilities = new Set(['reinforce', 'summon', 'heal', 'armor', 'frost']);
  for (const battlefield of [...CAMPAIGNS, ...ENDLESS_MAPS]) {
    assert.ok(battlefield.boss.health > 0, battlefield.id);
    assert.ok(battlefield.boss.speed > 0, battlefield.id);
    assert.ok(battlefield.boss.armor >= 0, battlefield.id);
    assert.ok(battlefield.boss.magicResistance >= 0, battlefield.id);
    assert.ok(supportedAbilities.has(battlefield.boss.ability), battlefield.id);
    assert.ok(battlefield.boss.abilityLabel, battlefield.id);
  }
});

test('invalid encounter scale inputs safely fall back to baseline', () => {
  assert.equal(getSpawnHealthScale({ waveHealthScale: 0, difficultyMultiplier: -1, isBoss: true }), 1.65);
  assert.equal(getSpawnHealthScale({ waveHealthScale: NaN, difficultyMultiplier: Infinity }), 1);
});
