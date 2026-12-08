import test from 'node:test';
import assert from 'node:assert/strict';
import { createCampaignProgressStore, CAMPAIGN_PROGRESS_KEY } from '../game/systems/campaignProgression.js';

function fakeStorage() {
  const values = new Map();
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}

test('only campaign one is unlocked at the start', () => {
  const store = createCampaignProgressStore(fakeStorage());
  assert.deepEqual(store.getProgress().unlocked, ['campaign-1']);
  assert.equal(store.isUnlocked('campaign-2'), false);
});

test('completing a campaign unlocks exactly the next campaign', () => {
  const store = createCampaignProgressStore(fakeStorage());
  assert.equal(store.complete('campaign-1'), true);
  assert.deepEqual(store.getProgress().unlocked, ['campaign-1', 'campaign-2']);
  assert.equal(store.isUnlocked('campaign-3'), false);
});

test('locked campaigns cannot be marked complete out of order', () => {
  const store = createCampaignProgressStore(fakeStorage());
  assert.equal(store.complete('campaign-4'), false);
  assert.deepEqual(store.getProgress().completed, []);
});

test('completion persists and unlocks campaigns sequentially', () => {
  const storage = fakeStorage();
  const first = createCampaignProgressStore(storage);
  first.complete('campaign-1');
  first.complete('campaign-2');
  const reloaded = createCampaignProgressStore(storage);
  assert.deepEqual(reloaded.getProgress().completed, ['campaign-1', 'campaign-2']);
  assert.deepEqual(reloaded.getProgress().unlocked, ['campaign-1', 'campaign-2', 'campaign-3']);
  assert.ok(storage.getItem(CAMPAIGN_PROGRESS_KEY));
});
