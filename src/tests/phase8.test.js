import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGNS, ENDLESS_MAP, getCampaign, getBattlefield } from '../game/data/campaigns.js';
import { buildSpawnQueue, createWavePlan } from '../game/systems/waveDirector.js';
import { ENEMY_DEFINITIONS } from '../game/data/enemies.js';

test('five campaign operations each define a distinct route and battlefield', () => {
  assert.equal(CAMPAIGNS.length, 5);
  assert.equal(new Set(CAMPAIGNS.map(map => map.title)).size, 5);
  assert.equal(new Set(CAMPAIGNS.map(map => JSON.stringify(map.path))).size, 5);
  assert.ok(CAMPAIGNS.every(map => map.path.length >= 8 && map.pads.length >= 8));
});

test('every campaign has its own boss profile and ten-wave mission length', () => {
  assert.equal(new Set(CAMPAIGNS.map(map => map.bossId)).size, 5);
  assert.ok(CAMPAIGNS.every(map => map.waves === 10 && map.boss.health >= 100 && map.boss.ability));
});

test('campaign and endless map selection resolve to the correct battlefield', () => {
  assert.equal(getCampaign('campaign-3').title, 'Sunscar Basin');
  assert.equal(getBattlefield('campaign', 'campaign-5').title, 'Blacktide Ruins');
  assert.equal(getBattlefield('endless').id, ENDLESS_MAP.id);
});

test('wave five and every fifth non-boss milestone create a mass assault', () => {
  for (const wave of [5, 15, 25, 35]) {
    const plan = createWavePlan(wave, 'endless');
    assert.equal(plan.event, 'mass-assault');
    assert.ok(plan.count >= 25);
    assert.ok(plan.groups.some(group => group.typeId === 'scout'));
  }
});

test('wave ten and every tenth wave adds one boss with a mixed escort', () => {
  for (const wave of [10, 20, 30]) {
    const plan = createWavePlan(wave, 'endless');
    assert.equal(plan.event, 'boss-assault');
    assert.equal(plan.groups.filter(group => group.typeId === 'boss').length, 1);
    assert.ok(plan.groups.length >= 5);
    assert.ok(plan.count > 20);
    assert.ok(plan.bossId);
  }
});

test('campaign boss wave uses the selected campaign boss', () => {
  const plan = createWavePlan(10, 'campaign', 'campaign-4');
  assert.equal(plan.bossId, 'frost-wyrm');
  assert.equal(buildSpawnQueue(plan).filter(enemy => enemy.typeId === 'boss')[0].bossId, 'frost-wyrm');
});

test('spawn queue exactly matches the planned enemy count and preserves boss entries', () => {
  const plan = createWavePlan(10, 'campaign', 'campaign-2');
  const queue = buildSpawnQueue(plan);
  assert.equal(queue.length, plan.count);
  assert.equal(queue.filter(enemy => enemy.typeId === 'boss').length, 1);
  assert.ok(queue.some(enemy => enemy.typeId === 'infantry'));
  assert.ok(queue.some(enemy => enemy.typeId === 'support'));
});

test('all planned enemy families have active combat definitions', () => {
  const types = new Set([1, 2, 4, 5, 8, 10, 15, 20].flatMap(wave => createWavePlan(wave, 'endless').groups.map(group => group.typeId)));
  for (const type of types) assert.equal(ENEMY_DEFINITIONS[type]?.implemented, true, `${type} should be implemented`);
});

test('endless difficulty scales health and speed while campaign stays finite', () => {
  const early = createWavePlan(1, 'endless');
  const late = createWavePlan(40, 'endless');
  assert.ok(late.healthScale > early.healthScale);
  assert.ok(late.speedScale > early.speedScale);
  assert.equal(getCampaign('campaign-1').waves, 10);
});

test('build pads are safely offset from each battlefield route', () => {
  const distanceToSegment = (point, start, end) => {
    const [x, y] = point;
    const [x1, y1] = start;
    const [x2, y2] = end;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const denominator = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / denominator));
    return Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy));
  };
  for (const map of [...CAMPAIGNS, ENDLESS_MAP]) {
    for (const pad of map.pads) {
      const distance = Math.min(...map.path.slice(1).map((point, index) => distanceToSegment(pad, map.path[index], point)));
      assert.ok(distance >= 40, `${map.title} has a build pad too close to the enemy route: ${pad}`);
    }
  }
});
