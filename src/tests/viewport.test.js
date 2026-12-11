import test from 'node:test';
import assert from 'node:assert/strict';
import { GAME_VIEWPORT, getViewportProfile } from '../game/systems/viewport.js';

test('landscape laptop uses landscape profile and preserves the game aspect ratio', () => {
  const profile = getViewportProfile(1920, 1080);
  assert.equal(profile.orientation, 'landscape');
  assert.equal(profile.deviceClass, 'desktop');
  assert.equal(profile.renderedWidth / profile.renderedHeight, GAME_VIEWPORT.aspectRatio);
  assert.equal(profile.scale, 1.8);
});

test('phone portrait is detected and requests the landscape experience', () => {
  const profile = getViewportProfile(390, 844);
  assert.equal(profile.orientation, 'portrait');
  assert.equal(profile.deviceClass, 'mobile');
  assert.equal(profile.compact, true);
  assert.equal(profile.landscapeRequired, true);
  assert.ok(profile.renderedWidth <= 390);
  assert.ok(profile.renderedHeight <= 844);
});

test('tablet landscape profile is calculated without stretching', () => {
  const profile = getViewportProfile(1180, 820);
  assert.equal(profile.orientation, 'landscape');
  assert.equal(profile.deviceClass, 'tablet');
  assert.equal(profile.renderedWidth, 1180);
  assert.equal(profile.renderedHeight, 708);
  assert.equal(profile.gutters.top, 56);
  assert.equal(profile.gutters.bottom, 56);
});

test('ultrawide displays retain the logical game ratio and report horizontal gutters', () => {
  const profile = getViewportProfile(3440, 1440);
  assert.equal(profile.deviceClass, 'desktop');
  assert.equal(profile.renderedWidth, 2400);
  assert.equal(profile.renderedHeight, 1440);
  assert.equal(profile.gutters.left, 520);
  assert.equal(profile.gutters.right, 520);
});

test('landscape phone is classified as mobile without requesting rotation', () => {
  const profile = getViewportProfile(844, 390);
  assert.equal(profile.orientation, 'landscape');
  assert.equal(profile.deviceClass, 'mobile');
  assert.equal(profile.landscapeRequired, false);
});

test('invalid dimensions are safely clamped', () => {
  const profile = getViewportProfile(0, -10);
  assert.ok(profile.scale > 0);
  assert.ok(Number.isFinite(profile.renderedWidth));
  assert.ok(Number.isFinite(profile.renderedHeight));
});
