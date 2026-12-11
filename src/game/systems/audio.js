export const AUDIO_CUES = Object.freeze({
  build: Object.freeze([{ frequency: 520, duration: .08 }, { frequency: 760, duration: .1, delay: .07 }]),
  wave: Object.freeze([{ frequency: 260, duration: .12 }, { frequency: 390, duration: .16, delay: .1 }]),
  clear: Object.freeze([{ frequency: 440, duration: .12 }, { frequency: 587, duration: .12, delay: .12 }, { frequency: 784, duration: .2, delay: .24 }]),
  victory: Object.freeze([{ frequency: 392, duration: .16 }, { frequency: 523, duration: .16, delay: .15 }, { frequency: 659, duration: .24, delay: .3 }]),
  defeat: Object.freeze([{ frequency: 330, duration: .2 }, { frequency: 247, duration: .28, delay: .16 }])
});

export function playCue(soundManager, cue, enabled = true) {
  const notes = AUDIO_CUES[cue];
  const context = soundManager?.context;
  if (!enabled || !notes || !context?.createOscillator || !context?.createGain) return false;

  const startNotes = () => {
    const startAt = context.currentTime;
    for (const note of notes) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = startAt + (note.delay || 0);
      const end = start + note.duration;
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(note.frequency, start);
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(.055, start + .012);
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
