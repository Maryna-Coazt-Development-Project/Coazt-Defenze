import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIVE_TOWER_IDS, TOWER_DEFINITIONS, TOWER_SPECIALISATIONS } from '../game/data/towers.js';
import { createTowerState, getUpgradeCost, upgradeTower, specialiseTower, getSellRefund } from '../game/systems/towerSystem.js';

test('specialisation records its upgrade cost in total tower spending for every tower family', () => {
  for (const typeId of ACTIVE_TOWER_IDS) {
    const initial = createTowerState(typeId, 0, 0);
    const firstUpgradeCost = getUpgradeCost(initial);
    const levelTwo = upgradeTower(initial);
    const specialisationCost = getUpgradeCost(levelTwo);
    const choice = TOWER_SPECIALISATIONS[typeId][0];
    const specialised = specialiseTower(levelTwo, choice.id);

    assert.equal(specialised.level, 3, typeId);
    assert.equal(specialised.specialisation, choice.id, typeId);
    assert.equal(specialised.totalSpent, TOWER_DEFINITIONS[typeId].cost + firstUpgradeCost + specialisationCost, typeId);
    assert.equal(levelTwo.totalSpent, TOWER_DEFINITIONS[typeId].cost + firstUpgradeCost, 'input state remains unchanged');
    assert.equal(getSellRefund(specialised), Math.floor(specialised.totalSpent * 0.70), typeId);
  }
});

test('invalid or out-of-sequence specialisations do not alter tower state', () => {
  const levelOne = createTowerState('marksman', 0, 0);
  const levelTwo = upgradeTower(levelOne);
  assert.equal(specialiseTower(levelOne, TOWER_SPECIALISATIONS.marksman[0].id), null);
  assert.equal(specialiseTower(levelTwo, 'not-a-specialisation'), null);
  assert.equal(levelOne.level, 1);
  assert.equal(levelTwo.level, 2);
});

test('selling an unupgraded tower refunds seventy percent of its purchase cost', () => {
  const tower = createTowerState('artillery', 0, 0);
  assert.equal(getSellRefund(tower), Math.floor(TOWER_DEFINITIONS.artillery.cost * 0.70));
});
