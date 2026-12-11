import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUDIO_CUES,
  AUDIO_SETTINGS_KEY,
  DEFAULT_AUDIO_SETTINGS,
  createAudioSettingsStore,
  playCue
} from '../game/systems/audio.js';

test('gameplay audio cues define valid synthesized note sequences', () => {
  assert.ok(AUDIO_CUES.build.length > 0);
  assert.ok(AUDIO_CUES.victory.length > AUDIO_CUES.defeat.length);
  for (const notes of Object.values(AUDIO_CUES)) {
    assert.ok(notes.every(note => note.frequency > 0 && note.duration > 0));
  }
});

test('audio settings load defaults and persist clamped category volumes', () => {
  const values = new Map();
  const storage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value)
  };
  const store = createAudioSettingsStore(storage);
  assert.deepEqual(store.get(), DEFAULT_AUDIO_SETTINGS);
  const saved = store.update({ master: 1.4, effects: -1, muted: true });
  assert.equal(saved.master, 1);
  assert.equal(saved.effects, 0);
  assert.equal(saved.muted, true);
  assert.equal(JSON.parse(values.get(AUDIO_SETTINGS_KEY)).muted, true);
  assert.deepEqual(store.get(), saved);
});

test('audio settings tolerate unavailable or malformed storage', () => {
  const store = createAudioSettingsStore({
    getItem: () => '{bad json',
    setItem: () => { throw new Error('storage blocked'); }
  });
  assert.deepEqual(store.get(), DEFAULT_AUDIO_SETTINGS);
  assert.equal(store.update({ music: 0.25 }).music, 0.25);
});

test('audio safely no-ops when disabled, unknown, muted, or unavailable', () => {
  assert.equal(playCue(null, 'build'), false);
  assert.equal(playCue({ context: {} }, 'build'), false);
  assert.equal(playCue({ context: {} }, 'missing'), false);
});
