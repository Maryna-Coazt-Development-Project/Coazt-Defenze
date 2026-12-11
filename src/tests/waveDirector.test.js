import test from 'node:test';
import assert from 'node:assert/strict';
import { ENEMY_DEFINITIONS } from '../game/data/enemies.js';
import { createWavePlan, buildSpawnQueue } from '../game/systems/waveDirector.js';

test('wave plans only reference implemented enemies and queue the declared count', () => {
  for (let wave = 1; wave <= 50; wave += 1) {
    const plan = createWavePlan(wave, 'endless', 'endless-frontier');
    assert.ok(plan.groups.length > 0, `wave ${wave} has groups`);
    for (const group of plan.groups) {
      assert.ok(ENEMY_DEFINITIONS[group.typeId]?.implemented, `wave ${wave}: ${group.typeId}`);
      assert.ok(Number.isInteger(group.count) && group.count > 0, `wave ${wave}: positive count`);
    }
    assert.equal(plan.count, plan.groups.reduce((sum, group) => sum + group.count, 0));
    assert.equal(buildSpawnQueue(plan).length, plan.count);
    assert.ok(plan.healthScale >= 1);
    assert.ok(plan.speedScale >= 1 && plan.speedScale <= 1.45);
  }
});

test('major bosses and mini-boss assaults occupy separate milestones', () => {
  for (const wave of [10, 20, 30, 40, 50]) {
    const plan = createWavePlan(wave, 'campaign', 'campaign-1');
    assert.equal(plan.bossWave, true);
    assert.equal(plan.massAssault, false);
    assert.ok(plan.groups.some(group => group.typeId === 'boss'));
    assert.ok(!plan.groups.some(group => ENEMY_DEFINITIONS[group.typeId]?.miniBoss));
  }
  for (const [wave, expected] of [[5, 'mini_brute'], [15, 'mini_warden'], [25, 'mini_shaman'], [35, 'mini_brute']]) {
    const plan = createWavePlan(wave, 'endless', 'endless-frontier');
    assert.equal(plan.massAssault, true);
    assert.ok(plan.groups.some(group => group.typeId === expected));
  }
});

test('campaign wave plans retain their ten-wave limit data source', () => {
  const plan = createWavePlan(10, 'campaign', 'campaign-1');
  assert.equal(plan.campaignId, 'campaign-1');
  assert.equal(plan.wave, 10);
  assert.equal(plan.event, 'boss-assault');
});
