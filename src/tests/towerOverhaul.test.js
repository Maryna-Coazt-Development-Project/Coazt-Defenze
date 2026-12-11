import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIVE_TOWER_IDS, TOWER_DEFINITIONS, TOWER_SPECIALISATIONS } from '../game/data/towers.js';
import { TOWER_VISUAL_TIERS, getTowerVisualProfile } from '../game/data/towerVisuals.js';
import { createTowerState, getUpgradeCost, upgradeTower, specialiseTower, getTowerStats, getSellRefund } from '../game/systems/towerSystem.js';

test('every tower has three visual tiers and two distinct specialisation branches', () => {
  for (const id of ACTIVE_TOWER_IDS) {
    assert.equal(TOWER_VISUAL_TIERS[id].length, 3, id);
    assert.equal(TOWER_SPECIALISATIONS[id].length, 2, id);
    assert.equal(getTowerVisualProfile(id, 3).level, 3, id);
  }
});

test('all six towers can reach level three and preserve upgrade spending', () => {
  for (const id of ACTIVE_TOWER_IDS) {
    const base = createTowerState(id, 0, 0);
    const levelTwo = upgradeTower(base);
    const levelThree = specialiseTower(levelTwo, TOWER_SPECIALISATIONS[id][0].id);
    const expected = TOWER_DEFINITIONS[id].cost + getUpgradeCost(base) + getUpgradeCost(levelTwo);
    assert.equal(levelThree.level, 3, id);
    assert.equal(levelThree.totalSpent, expected, id);
    assert.equal(getSellRefund(levelThree), Math.floor(expected * .7), id);
    assert.ok(getTowerStats(levelThree).damage > 0, id);
    assert.ok(getTowerStats(levelThree).range > 0, id);
  }
});

test('specialisation mechanics are represented in live combat stats', () => {
  const make = (type, index) => {
    const base = createTowerState(type, 0, 0);
    return specialiseTower(upgradeTower(base), TOWER_SPECIALISATIONS[type][index].id);
  };
  assert.equal(getTowerStats(make('marksman', 0)).armorPierce, 2);
  assert.equal(getTowerStats(make('marksman', 0)).criticalChance, .2);
  assert.equal(getTowerStats(make('arcane', 0)).slow, true);
  assert.equal(getTowerStats(make('frost', 0)).slowDuration, 3.4);
  assert.equal(getTowerStats(make('frost', 1)).shatterMultiplier, 1.65);
  assert.equal(getTowerStats(make('tesla', 0)).chainCount, 4);
  assert.equal(getTowerStats(make('tesla', 0)).chainDamage, .9);
  assert.equal(getTowerStats(make('barracks', 0)).defenderHp, 1.8);
});

test('Artillery Bombardment increases firing frequency as its description promises', () => {
  const base = upgradeTower(createTowerState('artillery', 0, 0));
  const bombardment = specialiseTower(base, 'bombardment');
  const baseStats = getTowerStats(base);
  const bombardmentStats = getTowerStats(bombardment);
  assert.ok(bombardmentStats.fireRate < baseStats.fireRate);
  assert.ok(bombardmentStats.damage > baseStats.damage);
  assert.ok(bombardmentStats.splashRadius > 0);
});

test('invalid specialisation choices and out-of-order upgrades are rejected', () => {
  const base = createTowerState('marksman', 0, 0);
  assert.equal(specialiseTower(base, 'sniper'), null);
  assert.equal(specialiseTower(upgradeTower(base), 'missing'), null);
});
