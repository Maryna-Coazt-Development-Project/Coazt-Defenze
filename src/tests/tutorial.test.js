import test from 'node:test';
import assert from 'node:assert/strict';
import { TUTORIAL_KEY, markTutorialSeen, shouldShowTutorial } from '../game/systems/tutorial.js';

function storage() { const values = new Map(); return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }; }

test('tutorial is shown until acknowledged and then persisted', () => {
  const store = storage();
  assert.equal(shouldShowTutorial(store), true);
  markTutorialSeen(store);
  assert.equal(store.getItem(TUTORIAL_KEY), 'true');
  assert.equal(shouldShowTutorial(store), false);
});
