export const AUDIO_SETTINGS_KEY = 'coazt-defenze-audio-settings-v1';

export const DEFAULT_AUDIO_SETTINGS = Object.freeze({
  master: 0.8,
  music: 0.55,
  effects: 0.8,
  ambient: 0.45,
  muted: false
});

export const AUDIO_CUES = Object.freeze({
  ui: Object.freeze([{ frequency: 620, duration: .045, wave: 'sine' }]),
  build: Object.freeze([{ frequency: 520, duration: .08 }, { frequency: 760, duration: .1, delay: .07 }]),
  upgrade: Object.freeze([{ frequency: 440, duration: .08 }, { frequency: 660, duration: .1, delay: .08 }, { frequency: 880, duration: .14, delay: .17 }]),
  sell: Object.freeze([{ frequency: 780, duration: .06 }, { frequency: 560, duration: .1, delay: .07 }]),
  wave: Object.freeze([{ frequency: 260, duration: .12 }, { frequency: 390, duration: .16, delay: .1 }]),
  hit: Object.freeze([{ frequency: 170, duration: .055, wave: 'square' }]),
  kill: Object.freeze([{ frequency: 460, duration: .06 }, { frequency: 690, duration: .08, delay: .045 }]),
  frost: Object.freeze([{ frequency: 1040, duration: .11, wave: 'sine' }, { frequency: 780, duration: .1, delay: .04 }]),
  electric: Object.freeze([{ frequency: 1250, duration: .045, wave: 'sawtooth' }, { frequency: 420, duration: .09, delay: .04, wave: 'square' }]),
  boss: Object.freeze([{ frequency: 110, duration: .28, wave: 'sawtooth' }, { frequency: 82, duration: .34, delay: .16, wave: 'triangle' }]),
  ability: Object.freeze([{ frequency: 330, duration: .12 }, { frequency: 495, duration: .14, delay: .1 }, { frequency: 740, duration: .18, delay: .2 }]),
  clear: Object.freeze([{ frequency: 440, duration: .12 }, { frequency: 587, duration: .12, delay: .12 }, { frequency: 784, duration: .2, delay: .24 }]),
  victory: Object.freeze([{ frequency: 392, duration: .16 }, { frequency: 523, duration: .16, delay: .15 }, { frequency: 659, duration: .24, delay: .3 }]),
  defeat: Object.freeze([{ frequency: 330, duration: .2 }, { frequency: 247, duration: .28, delay: .16 }])
});

function getStorage() {
  try {
    return typeof globalThis !== 'undefined' ? globalThis.localStorage || null : null;
  } catch {
    return null;
  }
}

function normaliseSettings(value = {}) {
  const settings = {};
  for (const key of ['master', 'music', 'effects', 'ambient']) {
    const candidate = Number(value[key]);
    settings[key] = Number.isFinite(candidate)
      ? Math.max(0, Math.min(1, candidate))
      : DEFAULT_AUDIO_SETTINGS[key];
  }
  settings.muted = Boolean(value.muted);
  return settings;
}

export function createAudioSettingsStore(storage = getStorage()) {
  let memorySettings = { ...DEFAULT_AUDIO_SETTINGS };
  const get = () => {
    try {
      const raw = storage?.getItem(AUDIO_SETTINGS_KEY);
      if (raw) memorySettings = normaliseSettings(JSON.parse(raw));
    } catch { /* Keep the last valid in-memory settings. */ }
    return { ...memorySettings };
  };
  const update = patch => {
    memorySettings = normaliseSettings({ ...memorySettings, ...patch });
    try {
      storage?.setItem(AUDIO_SETTINGS_KEY, JSON.stringify(memorySettings));
    } catch { /* Audio settings remain available for this session. */ }
    return { ...memorySettings };
  };
  return { get, update };
}

const audioSettings = createAudioSettingsStore();
export const getAudioSettings = () => audioSettings.get();
export const updateAudioSettings = patch => audioSettings.update(patch);

export function playCue(soundManager, cue, enabled = true) {
  const notes = AUDIO_CUES[cue];
  const context = soundManager?.context;
  if (!enabled || !notes || !context?.createOscillator || !context?.createGain) return false;

  const settings = getAudioSettings();
  if (settings.muted || settings.master <= 0 || settings.effects <= 0) return false;

  const startNotes = () => {
    const startAt = context.currentTime;
    const outputGain = settings.master * settings.effects;
    for (const note of notes) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = startAt + (note.delay || 0);
      const end = start + note.duration;
      oscillator.type = note.wave || 'triangle';
      oscillator.frequency.setValueAtTime(note.frequency, start);
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(.0001, .055 * outputGain), start + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, end);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(end + .02);
    }
  };

  try {
    if (context.state === 'suspended' && typeof context.resume === 'function') {
      context.resume().then(startNotes).catch(() => {});
    } else {
      startNotes();
    }
    return true;
  } catch {
    return false;
  }
}
