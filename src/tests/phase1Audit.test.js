import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIVE_TOWER_IDS, TOWER_DEFINITIONS, TOWER_SPECIALISATIONS } from '../game/data/towers.js';
import { TOWER_VISUAL_TIERS } from '../game/data/towerVisuals.js';
import { CAMPAIGNS, ENDLESS_MAPS } from '../game/data/campaigns.js';
import { getUpgradeCost, createTowerState, upgradeTower, specialiseTower, getTowerStats } from '../game/systems/towerSystem.js';

test('phase 1 inventory: every active tower has complete gameplay, upgrade and visual records', () => {
  assert.equal(ACTIVE_TOWER_IDS.length, 6);
  for (const id of ACTIVE_TOWER_IDS) {
    const definition = TOWER_DEFINITIONS[id];
    assert.ok(definition.cost > 0, id);
    assert.ok(definition.range > 0, id);
    assert.ok(definition.damage > 0, id);
    assert.ok(definition.fireRate > 0, id);
    assert.ok(Array.isArray(definition.targetLayers) && definition.targetLayers.length > 0, id);
    assert.equal(TOWER_SPECIALISATIONS[id].length, 2, id);
    assert.equal(TOWER_VISUAL_TIERS[id].length, 3, id);

    const levelOne = createTowerState(id, 0, 0);
    const levelTwo = upgradeTower(levelOne);
    assert.equal(levelTwo.level, 2, id);
    assert.equal(getUpgradeCost(levelOne), Math.ceil(definition.cost * 0.8), id);
    const levelThree = specialiseTower(levelTwo, TOWER_SPECIALISATIONS[id][0].id);
    assert.equal(levelThree.level, 3, id);
    assert.ok(getTowerStats(levelThree).damage > 0, id);
    assert.ok(getTowerStats(levelThree).range > 0, id);
  }
});

test('phase 1 inventory: Frost and Tesla are included in the common upgrade contract', () => {
  for (const id of ['frost', 'tesla']) {
    const levelOne = createTowerState(id, 0, 0);
    const levelTwo = upgradeTower(levelOne);
    const levelThree = specialiseTower(levelTwo, TOWER_SPECIALISATIONS[id][1].id);
    assert.equal(levelThree.level, 3, id);
    assert.ok(levelThree.specialisation, id);
  }
});

test('phase 1 inventory: all selectable battlefields have route and build-pad geometry', () => {
  assert.equal(CAMPAIGNS.length, 5);
  assert.equal(ENDLESS_MAPS.length, 3);
  for (const map of [...CAMPAIGNS, ...ENDLESS_MAPS]) {
    assert.ok(map.id);
    assert.ok(map.biome);
    assert.ok(map.palette);
    assert.equal(map.path.length, 10, map.id);
    assert.equal(map.pads.length, 8, map.id);
    assert.ok(map.scenery.length > 0, map.id);
    assert.ok(map.boss?.name, map.id);
  }
});
