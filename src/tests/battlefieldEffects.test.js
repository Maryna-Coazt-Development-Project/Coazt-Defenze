import test from 'node:test';
import assert from 'node:assert/strict';
import { getBattlefieldProfile, getWeatherForWave, getHazardEffectAt } from '../game/systems/battlefieldEffects.js';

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
