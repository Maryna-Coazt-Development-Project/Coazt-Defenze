import test from 'node:test';
import assert from 'node:assert/strict';
import { getCombatHudProgress } from '../game/systems/combatHud.js';

test('combat HUD reports queued and living hostiles as remaining', () => {
  const enemies = [{ alive: true }, { alive: false }, { alive: true }];
  assert.deepEqual(getCombatHudProgress(8, 3, enemies), {
    total: 8, remaining: 5, resolved: 3, progress: 3 / 8
  });
});

test('combat HUD clamps hostile counts and handles empty waves safely', () => {
  assert.deepEqual(getCombatHudProgress(4, 9, [{ alive: true }]), {
    total: 4, remaining: 4, resolved: 0, progress: 0
  });
  assert.deepEqual(getCombatHudProgress(0, 0, []), {
    total: 0, remaining: 0, resolved: 0, progress: 0
  });
});

test('combat HUD ignores defeated and malformed enemy entries', () => {
  assert.deepEqual(getCombatHudProgress(5, 1, [null, { alive: false }, { alive: true }]), {
    total: 5, remaining: 2, resolved: 3, progress: 0.6
  });
});
