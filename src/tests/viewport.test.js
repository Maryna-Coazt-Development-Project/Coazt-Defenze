import test from 'node:test';
import assert from 'node:assert/strict';
import { getViewportProfile, getTouchTargetSize } from '../game/systems/viewport.js';

test('landscape laptop uses landscape profile and preserves the game aspect ratio', () => {
  const profile = getViewportProfile(1920, 1080);
  assert.equal(profile.orientation, 'landscape');
  assert.equal(profile.renderedWidth / profile.renderedHeight, 5 / 3);
  assert.equal(profile.scale, 1.8);
});

test('phone portrait is detected and fit never exceeds the viewport', () => {
  const profile = getViewportProfile(390, 844);
  assert.equal(profile.orientation, 'portrait');
  assert.equal(profile.compact, true);
  assert.ok(profile.renderedWidth <= 390);
  assert.ok(profile.renderedHeight <= 844);
});

test('tablet landscape profile is calculated without stretching', () => {
  const profile = getViewportProfile(1180, 820);
  assert.equal(profile.orientation, 'landscape');
  assert.equal(profile.renderedWidth, 1180);
  assert.equal(profile.renderedHeight, 708);
});

test('invalid dimensions are safely clamped', () => {
  const profile = getViewportProfile(0, -10);
  assert.ok(profile.scale > 0);
  assert.ok(Number.isFinite(profile.renderedWidth));
});

test('touch targets expand in logical pixels when the game is scaled down', () => {
  assert.equal(getTouchTargetSize(0.5), 88);
  assert.equal(getTouchTargetSize(0.75), 59);
});

test('touch targets do not shrink below the requested CSS-pixel minimum', () => {
  assert.equal(getTouchTargetSize(1.5), 30);
  assert.equal(getTouchTargetSize(1, 56), 56);
});
