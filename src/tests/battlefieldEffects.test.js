import test from 'node:test';
import assert from 'node:assert/strict';
import { getBattlefieldProfile, getWeatherForWave, getHazardEffectAt, getBattlefieldRoute } from '../game/systems/battlefieldEffects.js';

test('each battlefield receives a distinct, deterministic environmental profile', () => {
  const coast = getBattlefieldProfile({ id: 'campaign-1' });
  const desert = getBattlefieldProfile({ id: 'campaign-3' });
  assert.ok(coast.hazards.length > 0);
  assert.notEqual(coast.hazards[0].type, desert.hazards[0].type);
  assert.equal(getBattlefieldProfile({ id: 'unknown' }).hazards.length, 0);
});

test('weather changes every two waves and exposes bounded gameplay modifiers', () => {
  const profile = getBattlefieldProfile({ id: 'endless-dunes' });
  assert.equal(getWeatherForWave(profile, 1).id, 'clear');
  assert.equal(getWeatherForWave(profile, 2).id, 'clear');
  assert.equal(getWeatherForWave(profile, 3).id, 'heat');
  assert.ok(getWeatherForWave(profile, 3).rangeMultiplier < 1);
});

test('hazard queries apply damage or slowing only inside the danger radius', () => {
  const hazards = getBattlefieldProfile({ id: 'campaign-4' }).hazards;
  const inside = getHazardEffectAt(hazards, 605, 345);
  const outside = getHazardEffectAt(hazards, 700, 345);
  assert.equal(inside.slowMultiplier, 0.62);
  assert.equal(outside.slowMultiplier, 1);
  assert.equal(outside.damage, 0);
});

test('selected battlefields alternate routes every two waves without changing endpoints', () => {
  const battlefield = { id: 'campaign-1', path: [[-35, 300], [955, 360]] };
  const profile = getBattlefieldProfile(battlefield);
  const first = getBattlefieldRoute(battlefield, profile, 1);
  const alternate = getBattlefieldRoute(battlefield, profile, 3);
  assert.notDeepEqual(first, alternate);
  assert.deepEqual(first[0], alternate[0]);
  assert.deepEqual(first.at(-1), alternate.at(-1));
  assert.deepEqual(getBattlefieldRoute({ id: 'other', path: [[0, 1], [2, 3]] }, {}, 1), [[0, 1], [2, 3]]);
});
