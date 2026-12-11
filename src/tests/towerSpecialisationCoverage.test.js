import test from 'node:test';
import assert from 'node:assert/strict';
import { TOWER_SPECIALISATIONS } from '../game/data/towers.js';
import { createTowerState, upgradeTower, specialiseTower, getTowerStats } from '../game/systems/towerSystem.js';

function statsFor(typeId, branchIndex) {
  const levelTwo = upgradeTower(createTowerState(typeId, 0, 0));
  const choice = TOWER_SPECIALISATIONS[typeId][branchIndex];
  const specialised = specialiseTower(levelTwo, choice.id);
  assert.ok(specialised, `${typeId}/${choice.id} can be purchased`);
  return { base: getTowerStats(levelTwo), specialised: getTowerStats(specialised) };
}

test('all twelve specialisations change the combat stat their descriptions promise', () => {
  const sniper = statsFor('marksman', 0);
  assert.ok(sniper.specialised.range > sniper.base.range);
  assert.ok(sniper.specialised.damage > sniper.base.damage);
  assert.ok(sniper.specialised.armorPierce > 0);
  assert.ok(sniper.specialised.criticalChance > 0);

  const rapid = statsFor('marksman', 1);
  assert.ok(rapid.specialised.fireRate < rapid.base.fireRate);

  const explosive = statsFor('artillery', 0);
  assert.ok(explosive.specialised.splashRadius > explosive.base.splashRadius);

  const bombardment = statsFor('artillery', 1);
  assert.ok(bombardment.specialised.damage > bombardment.base.damage);
  assert.ok(bombardment.specialised.fireRate < bombardment.base.fireRate);
  assert.ok(bombardment.specialised.splashRadius > bombardment.base.splashRadius);

  const disruption = statsFor('arcane', 0);
  assert.equal(disruption.specialised.slow, true);
  assert.ok(disruption.specialised.range > disruption.base.range);

  const highPower = statsFor('arcane', 1);
  assert.ok(highPower.specialised.damage > highPower.base.damage);

  const heavy = statsFor('barracks', 0);
  assert.ok(heavy.specialised.defenderHp > heavy.base.defenderHp);
  assert.ok(heavy.specialised.damage > heavy.base.damage);

  const combat = statsFor('barracks', 1);
  assert.ok(combat.specialised.fireRate < combat.base.fireRate);
  assert.ok(combat.specialised.defenderHp > combat.base.defenderHp);

  const deepFreeze = statsFor('frost', 0);
  assert.ok(deepFreeze.specialised.slowDuration > deepFreeze.base.slowDuration);

  const shatter = statsFor('frost', 1);
  assert.ok(shatter.specialised.shatterMultiplier > 1);
  assert.ok(shatter.specialised.damage > shatter.base.damage);

  const overload = statsFor('tesla', 0);
  assert.ok(overload.specialised.chainCount > overload.base.chainCount);
  assert.ok(overload.specialised.chainDamage > overload.base.chainDamage);

  const capacitor = statsFor('tesla', 1);
  assert.ok(capacitor.specialised.range > capacitor.base.range);
  assert.ok(capacitor.specialised.fireRate < capacitor.base.fireRate);
});
