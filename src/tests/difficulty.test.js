import test from 'node:test';
import assert from 'node:assert/strict';
import { DIFFICULTIES, DIFFICULTY_KEY, getDifficulty, setDifficulty } from '../game/systems/difficulty.js';

function storage() { const values = new Map(); return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }; }

test('difficulty preferences persist and expose distinct balance modifiers', () => {
  const store = storage();
  assert.equal(setDifficulty('hard', store), true);
  assert.equal(store.getItem(DIFFICULTY_KEY), 'hard');
  assert.equal(getDifficulty(store).healthMultiplier, 1.25);
  assert.ok(DIFFICULTIES.easy.livesBonus > DIFFICULTIES.normal.livesBonus);
  assert.equal(DIFFICULTIES.normal.healthMultiplier, 1);
});

test('invalid difficulty choices are rejected without changing the selection', () => {
  const store = storage();
  setDifficulty('easy', store);
  assert.equal(setDifficulty('impossible', store), false);
  assert.equal(getDifficulty(store).id, 'easy');
});
