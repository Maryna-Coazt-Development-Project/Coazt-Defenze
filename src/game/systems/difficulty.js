export const DIFFICULTY_KEY = 'coazt-defenze-difficulty-v1';
export const DIFFICULTIES = Object.freeze({
  easy: Object.freeze({ id: 'easy', label: 'Easy', healthMultiplier: .82, rewardMultiplier: 1.15, creditBonus: 45, livesBonus: 5 }),
  normal: Object.freeze({ id: 'normal', label: 'Normal', healthMultiplier: 1, rewardMultiplier: 1, creditBonus: 0, livesBonus: 0 }),
  hard: Object.freeze({ id: 'hard', label: 'Hard', healthMultiplier: 1.25, rewardMultiplier: 1.2, creditBonus: 0, livesBonus: -3 })
});
let selected = 'normal';
function getStorage() { try { return globalThis.localStorage || null; } catch { return null; } }
export function setDifficulty(id, storage = getStorage()) {
  if (!Object.hasOwn(DIFFICULTIES, id)) return false;
  selected = id;
  try { storage?.setItem(DIFFICULTY_KEY, id); } catch { /* retain in-memory preference */ }
  return true;
}
export function getDifficulty(storage = getStorage()) {
  try {
    const stored = storage?.getItem(DIFFICULTY_KEY);
    if (Object.hasOwn(DIFFICULTIES, stored)) selected = stored;
  } catch { /* use in-memory preference */ }
  return DIFFICULTIES[selected];
}
