import test from 'node:test';
import assert from 'node:assert/strict';
import { TOWER_DEFINITIONS } from '../game/data/towers.js';
import { ENEMY_DEFINITIONS } from '../game/data/enemies.js';
import { calculateDamage, isTargetable } from '../game/systems/combatMath.js';

test('every active tower has an explicit valid target layer and damage profile', () => {
  const validLayers = new Set(['ground', 'air']);
  for (const [id, tower] of Object.entries(TOWER_DEFINITIONS)) {
    assert.equal(tower.id, id);
    assert.ok(Array.isArray(tower.targetLayers) && tower.targetLayers.length > 0, id);
    assert.ok(tower.targetLayers.every(layer => validLayers.has(layer)), id);
    assert.ok(['physical', 'magic'].includes(tower.damageType), id);
    assert.ok(tower.damage > 0 && tower.range > 0 && tower.fireRate > 0, id);
  }
});

test('every implemented enemy has a valid layer and non-negative defensive stats', () => {
  for (const [id, enemy] of Object.entries(ENEMY_DEFINITIONS)) {
    assert.equal(enemy.id, id);
    assert.ok(['ground', 'air'].includes(enemy.layer), id);
    assert.ok(enemy.health > 0 && enemy.speed > 0, id);
    assert.ok(enemy.armor >= 0 && enemy.magicResistance >= 0, id);
  }
});

test('the complete tower/enemy matchup matrix follows each tower target-layer rule', () => {
  for (const tower of Object.values(TOWER_DEFINITIONS)) {
    for (const enemy of Object.values(ENEMY_DEFINITIONS)) {
      assert.equal(
        isTargetable(tower, enemy),
        tower.targetLayers.includes(enemy.layer),
        `${tower.id} -> ${enemy.id} (${enemy.layer})`
      );
    }
  }
});

test('physical and magical towers mitigate against the correct enemy defence across the roster', () => {
  for (const tower of Object.values(TOWER_DEFINITIONS)) {
    for (const enemy of Object.values(ENEMY_DEFINITIONS)) {
      const expectedDefence = tower.damageType === 'magic' ? enemy.magicResistance : enemy.armor;
      assert.equal(
        calculateDamage({
          baseDamage: 10,
          armor: enemy.armor,
          resistance: enemy.magicResistance,
          damageType: tower.damageType
        }),
        Math.max(0, 10 - expectedDefence),
        `${tower.id} vs ${enemy.id}`
      );
    }
  }
});

test('all currently implemented enemy layers are covered by at least one active tower', () => {
  const layers = new Set(Object.values(ENEMY_DEFINITIONS).map(enemy => enemy.layer));
  for (const layer of layers) {
    assert.ok(
      Object.values(TOWER_DEFINITIONS).some(tower => tower.targetLayers.includes(layer)),
      `No active tower can target ${layer} enemies`
    );
  }
});
