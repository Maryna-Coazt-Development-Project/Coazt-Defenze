import test from 'node:test';
import assert from 'node:assert/strict';
import { COAZT_THEME } from '../game/systems/designSystem.js';

test('the unified identity exposes one shared coastal palette', () => {
  assert.equal(COAZT_THEME.colors.ink, 0x061522);
  assert.equal(COAZT_THEME.colors.deep, 0x0a1d2b);
  assert.equal(COAZT_THEME.colors.gold, 0xd7b477);
  assert.equal(COAZT_THEME.colors.seaLight, 0x79b8c8);
});

test('shared geometry preserves accessible touch target defaults', () => {
  assert.ok(COAZT_THEME.geometry.buttonHeight >= 44);
  assert.ok(COAZT_THEME.geometry.compactButtonHeight >= 40);
});
