import test from 'node:test';
import assert from 'node:assert/strict';
import { GAME_SAVE_KEY, createGameSaveStore } from '../game/systems/gameSave.js';

function memoryStorage() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key)
  };
}

const snapshot = {
  version: 1, mode: 'campaign', campaignId: 'campaign-1', difficultyId: 'hard',
  credits: 125, lives: 4, wave: 3, score: 850,
  towers: [{ padIndex: 2, typeId: 'marksman', level: 3, specialisation: 'sniper', totalSpent: 180 }],
  castleState: { tier: 2, maxLives: 8, lives: 4 }
};

test('game save persists and reloads a complete preparation snapshot', () => {
  const storage = memoryStorage();
  const store = createGameSaveStore(storage);
  assert.equal(store.save(snapshot), true);
  assert.deepEqual(JSON.parse(storage.getItem(GAME_SAVE_KEY)), snapshot);
  assert.deepEqual(store.get(), snapshot);
  assert.equal(store.hasSave(), true);
});

test('game save accepts legacy snapshots without difficulty and rejects invalid difficulty ids', () => {
  const store = createGameSaveStore(memoryStorage());
  const { difficultyId, ...legacySnapshot } = snapshot;
  assert.equal(store.save(legacySnapshot), true);
  assert.equal(store.save({ ...snapshot, difficultyId: 'nightmare' }), false);
});

test('game save rejects malformed snapshots', () => {
  const store = createGameSaveStore(memoryStorage());
  assert.equal(store.save({ ...snapshot, credits: -1 }), false);
  assert.equal(store.save({ ...snapshot, towers: [{ ...snapshot.towers[0], level: 4 }] }), false);
  assert.equal(store.get(), null);
});

test('game save clears stored and in-memory snapshots', () => {
  const storage = memoryStorage();
  const store = createGameSaveStore(storage);
  store.save(snapshot);
  store.clear();
  assert.equal(store.get(), null);
  assert.equal(store.hasSave(), false);
  assert.equal(storage.getItem(GAME_SAVE_KEY), null);
});

test('game save remains available in memory when browser storage is unavailable', () => {
  const store = createGameSaveStore(null);
  assert.equal(store.save(snapshot), false);
  assert.deepEqual(store.get(), snapshot);
});
