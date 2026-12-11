import test from 'node:test';
import assert from 'node:assert/strict';
import { AUDIO_CUES, playCue } from '../game/systems/audio.js';

test('gameplay audio cues define short synthesized note sequences', () => {
  assert.ok(AUDIO_CUES.build.length > 0);
  assert.ok(AUDIO_CUES.victory.length > AUDIO_CUES.defeat.length);
  assert.ok(AUDIO_CUES.clear.every(note => note.frequency > 0 && note.duration > 0));
});

test('audio safely no-ops when disabled, unknown, or unavailable', () => {
  assert.equal(playCue(null, 'build'), false);
  assert.equal(playCue({ context: {} }, 'build'), false);
  assert.equal(playCue({ context: {} }, 'missing'), false);
});
