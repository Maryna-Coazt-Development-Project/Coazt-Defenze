import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGNS, ENDLESS_MAPS, getBattlefield } from '../game/data/campaigns.js';

test('endless mode exposes three distinct maps with valid paths and build pads', () => {
  assert.equal(ENDLESS_MAPS.length, 3);
  assert.equal(new Set(ENDLESS_MAPS.map(map => map.id)).size, 3);
  for (const map of ENDLESS_MAPS) {
    assert.ok(map.path.length >= 5);
    assert.ok(map.pads.length >= 6);
    assert.ok(map.palette);
  }
});

test('selected endless map is resolved by id and unknown ids fall back safely', () => {
  assert.equal(getBattlefield('endless', 'endless-dunes').title, 'Sunscar Expanse');
  assert.equal(getBattlefield('endless', 'endless-frost').title, 'Frostbound Ridge');
  assert.equal(getBattlefield('endless', 'unknown').id, 'endless-frontier');
});

test('campaign map catalogue remains intact', () => {
  assert.equal(CAMPAIGNS.length, 5);
  assert.equal(getBattlefield('campaign', 'campaign-5').title, 'Blacktide Ruins');
});
