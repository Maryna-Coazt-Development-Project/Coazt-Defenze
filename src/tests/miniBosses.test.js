import test from 'node:test';
import assert from 'node:assert/strict';
import { ENEMY_DEFINITIONS } from '../game/data/enemies.js';
import { createWavePlan, buildSpawnQueue } from '../game/systems/waveDirector.js';

test('mini-boss catalogue contains three distinct tactical encounters', () => {
  const miniBosses = Object.values(ENEMY_DEFINITIONS).filter(enemy => enemy.miniBoss);
  assert.deepEqual(miniBosses.map(enemy => enemy.id), ['mini_brute', 'mini_shaman', 'mini_warden']);
  assert.equal(new Set(miniBosses.map(enemy => enemy.ability)).size, 3);
  assert.ok(miniBosses.every(enemy => enemy.health >= 40 && enemy.reward >= 100));
});

test('mini-bosses appear on fifth waves while major bosses remain on tenth waves', () => {
  for (const wave of [5, 15, 25]) {
    const plan = createWavePlan(wave, 'endless');
    const miniBossGroup = plan.groups.find(group => ENEMY_DEFINITIONS[group.typeId]?.miniBoss);
    assert.ok(miniBossGroup, `expected mini-boss on wave ${wave}`);
    assert.equal(miniBossGroup.count, 1);
    assert.equal(plan.bossWave, false);
  }
  const majorBoss = createWavePlan(10, 'endless');
  assert.equal(majorBoss.bossWave, true);
  assert.ok(majorBoss.groups.some(group => group.typeId === 'boss'));
  assert.equal(majorBoss.groups.some(group => ENEMY_DEFINITIONS[group.typeId]?.miniBoss), false);
});

test('mini-bosses are included exactly once in the spawn queue', () => {
  const plan = createWavePlan(5, 'campaign', 'campaign-1');
  const queue = buildSpawnQueue(plan);
  assert.equal(queue.filter(item => ENEMY_DEFINITIONS[item.typeId]?.miniBoss).length, 1);
  assert.ok(queue.some(item => item.typeId === 'mini_brute'));
});
