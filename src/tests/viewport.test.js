import test from 'node:test';
import assert from 'node:assert/strict';
import { GAME_VIEWPORT, getAdaptiveCameraOffset, getViewportProfile } from '../game/systems/viewport.js';

test('landscape laptop expands the logical world to fill the viewport', () => {
  const profile = getViewportProfile(1920, 1080);
  assert.equal(profile.orientation, 'landscape');
  assert.equal(profile.deviceClass, 'desktop');
  assert.equal(profile.scale, 1.8);
  assert.ok(Math.abs(profile.worldWidth - 1066.6666666666667) < 0.000001);
  assert.equal(profile.worldHeight, GAME_VIEWPORT.height);
  assert.equal(profile.renderedWidth, 1920);
  assert.equal(profile.renderedHeight, 1080);
  assert.equal(profile.gutters.left, 0);
});

test('phone portrait is detected and requests the landscape experience', () => {
  const profile = getViewportProfile(390, 844);
  assert.equal(profile.orientation, 'portrait');
  assert.equal(profile.deviceClass, 'mobile');
  assert.equal(profile.compact, true);
  assert.equal(profile.landscapeRequired, true);
  assert.equal(profile.renderedWidth, 390);
  assert.equal(profile.renderedHeight, 844);
});

test('tablet landscape exposes additional world height without stretching', () => {
  const profile = getViewportProfile(1180, 820);
  assert.equal(profile.orientation, 'landscape');
  assert.equal(profile.deviceClass, 'tablet');
  assert.equal(profile.scale, 1.18);
  assert.equal(profile.worldWidth, 1000);
  assert.ok(profile.worldHeight > GAME_VIEWPORT.height);
  assert.equal(profile.gutters.top, 0);
});

test('ultrawide displays expose additional world width and remain centered', () => {
  const profile = getViewportProfile(3440, 1440);
  assert.equal(profile.deviceClass, 'desktop');
  assert.equal(profile.scale, 2.4);
  assert.ok(Math.abs(profile.worldWidth - 1433.3333333333333) < 0.000001);
  assert.equal(profile.worldHeight, 600);
  const offset = getAdaptiveCameraOffset(profile.worldWidth, profile.worldHeight);
  assert.ok(offset.x < 0);
  assert.equal(offset.y, 0);
});

test('landscape phone is classified as mobile without requesting rotation', () => {
  const profile = getViewportProfile(844, 390);
  assert.equal(profile.orientation, 'landscape');
  assert.equal(profile.deviceClass, 'mobile');
  assert.equal(profile.landscapeRequired, false);
});

test('adaptive camera offsets center the base world in expanded dimensions', () => {
  assert.deepEqual(getAdaptiveCameraOffset(1200, 700), { x: -100, y: -50 });
  assert.deepEqual(getAdaptiveCameraOffset(1000, 600), { x: 0, y: 0 });
});

test('touch profiles expose larger controls and compact mobile density', () => {
  const profile = getViewportProfile(844, 390, { coarsePointer: true });
  assert.equal(profile.inputMode, 'touch');
  assert.equal(profile.touchTarget, 48);
  assert.equal(profile.density, 'compact');
  assert.ok(profile.uiScale >= 0.86);
});

test('desktop pointer profiles use comfortable control sizing', () => {
  const profile = getViewportProfile(1920, 1080);
  assert.equal(profile.inputMode, 'pointer');
  assert.equal(profile.touchTarget, 44);
  assert.equal(profile.density, 'comfortable');
});

test('invalid dimensions are safely clamped', () => {
  const profile = getViewportProfile(0, -10);
  assert.ok(profile.scale > 0);
  assert.ok(Number.isFinite(profile.worldWidth));
  assert.ok(Number.isFinite(profile.worldHeight));
});
