import test from 'node:test';
import assert from 'node:assert/strict';
import { createCastleState, getCastleUpgradeCost, upgradeCastle, applyCastleBreach } from '../game/systems/castleSystem.js';

test('castle starts at five lives and has exactly three tiers', () => {
  assert.deepEqual(createCastleState(), { tier: 1, lives: 5, maxLives: 5 });
});

test('normal castle upgrade adds three lives and big castle adds two more', () => {
  let state = createCastleState();
  assert.equal(getCastleUpgradeCost(state), 180);
  state = upgradeCastle(state);
  assert.deepEqual(state, { tier: 2, lives: 8, maxLives: 8 });
  assert.equal(getCastleUpgradeCost(state), 260);
  state = upgradeCastle(state);
  assert.deepEqual(state, { tier: 3, lives: 10, maxLives: 10 });
  assert.equal(getCastleUpgradeCost(state), null);
  assert.equal(upgradeCastle(state), null);
});

test('castle upgrades add lives to the current remaining life count', () => {
  const upgraded = upgradeCastle({ tier: 1, lives: 2, maxLives: 5 });
  assert.deepEqual(upgraded, { tier: 2, lives: 5, maxLives: 8 });
});

test('difficulty bonus lives persist through both castle upgrades', () => {
  let state = { ...createCastleState(), lives: 7, maxLives: 7, bonusLives: 2 };
  state = upgradeCastle(state);
  assert.deepEqual(state, { tier: 2, lives: 10, maxLives: 10, bonusLives: 2 });
  state = upgradeCastle(state);
  assert.deepEqual(state, { tier: 3, lives: 12, maxLives: 12, bonusLives: 2 });
});

test('regular, mini-boss, and major-boss breaches apply their runtime life penalties', () => {
  assert.deepEqual(applyCastleBreach(createCastleState()), { tier: 1, lives: 4, maxLives: 5, defeated: false });
  assert.deepEqual(applyCastleBreach(createCastleState(), 2), { tier: 1, lives: 3, maxLives: 5, defeated: false });
  assert.deepEqual(applyCastleBreach(createCastleState(), 4), { tier: 1, lives: 1, maxLives: 5, defeated: false });
  assert.deepEqual(applyCastleBreach({ ...createCastleState(), lives: 3 }, 4), { tier: 1, lives: 0, maxLives: 5, defeated: true });
  assert.deepEqual(applyCastleBreach(createCastleState(), true), { tier: 1, lives: 1, maxLives: 5, defeated: false });
});
