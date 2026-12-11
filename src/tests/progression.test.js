import test from 'node:test';
import assert from 'node:assert/strict';
import { ACHIEVEMENTS, PROGRESS_KEY, createProgressStore, isTowerUnlocked, getTowerUnlockRequirement } from '../game/systems/progression.js';

function memoryStorage() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key)
  };
}

test('progress counters persist and unlock milestone achievements', () => {
  const storage = memoryStorage();
  const store = createProgressStore(storage);
  store.record({ type: 'enemy-killed' });
  for (let i = 0; i < 5; i += 1) store.record({ type: 'tower-built' });
  for (let i = 1; i <= 5; i += 1) store.record({ type: 'wave-cleared', wave: i, mode: 'campaign' });
  const progress = createProgressStore(storage).get();
  assert.equal(progress.totalKills, 1);
  assert.equal(progress.towersBuilt, 5);
  assert.equal(progress.wavesCleared, 5);
  assert.ok(progress.unlocked.includes('first-blood'));
  assert.ok(progress.unlocked.includes('builder'));
  assert.ok(progress.unlocked.includes('wave-breaker'));
  assert.equal(storage.getItem(PROGRESS_KEY) !== null, true);
});

test('boss, campaign, and endless milestones are tracked independently', () => {
  const store = createProgressStore(memoryStorage());
  store.record({ type: 'enemy-killed', boss: true });
  store.record({ type: 'campaign-completed', campaignId: 'campaign-1' });
  store.record({ type: 'wave-cleared', wave: 10, mode: 'endless' });
  const progress = store.get();
  assert.equal(progress.bossesDefeated, 1);
  assert.equal(progress.campaignsCompleted, 1);
  assert.equal(progress.highestEndlessWave, 10);
  assert.ok(progress.unlocked.includes('boss-hunter'));
  assert.ok(progress.unlocked.includes('frontier-guardian'));
  assert.ok(progress.unlocked.includes('endless-veteran'));
});

test('unknown events and malformed stored progress cannot corrupt counters', () => {
  const storage = memoryStorage();
  storage.setItem(PROGRESS_KEY, JSON.stringify({ version: 1, totalKills: -4 }));
  const store = createProgressStore(storage);
  assert.equal(store.record({ type: 'unknown' }).totalKills, 0);
  assert.equal(store.record({ type: 'enemy-killed' }).totalKills, 1);
});

test('progress remains available in memory when browser storage is unavailable', () => {
  const store = createProgressStore(null);
  store.record({ type: 'enemy-killed' });
  assert.equal(store.get().totalKills, 1);
  assert.equal(ACHIEVEMENTS.length, 7);
});

test('advanced towers unlock only after their progression milestones', () => {
  const store = createProgressStore(memoryStorage());
  assert.equal(isTowerUnlocked('marksman', store.get()), true);
  assert.equal(isTowerUnlocked('frost', store.get()), false);
  assert.equal(getTowerUnlockRequirement('frost'), 'Clear 3 waves');
  assert.equal(isTowerUnlocked('tesla', store.get()), false);
  for (let wave = 1; wave <= 3; wave += 1) store.record({ type: 'wave-cleared', wave, mode: 'campaign' });
  assert.equal(isTowerUnlocked('frost', store.get()), true);
  assert.equal(isTowerUnlocked('tesla', store.get()), false);
  store.record({ type: 'enemy-killed', boss: true });
  assert.equal(isTowerUnlocked('tesla', store.get()), true);
});
