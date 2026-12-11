export const GAME_SAVE_KEY = 'coazt-defenze-game-save-v1';

function getStorage() {
  try {
    return typeof globalThis !== 'undefined' ? globalThis.localStorage || null : null;
  } catch {
    return null;
  }
}

function isValidSave(value) {
  return Boolean(
    value && value.version === 1 &&
    (value.mode === 'campaign' || value.mode === 'endless') &&
    typeof value.campaignId === 'string' &&
    (value.difficultyId === undefined || ['easy', 'normal', 'hard'].includes(value.difficultyId)) &&
    Number.isFinite(value.credits) && value.credits >= 0 &&
    Number.isFinite(value.lives) && value.lives >= 0 &&
    Number.isFinite(value.wave) && value.wave >= 0 &&
    Number.isFinite(value.score) && value.score >= 0 &&
    Array.isArray(value.towers) && value.towers.every(tower =>
      tower && Number.isInteger(tower.padIndex) && tower.padIndex >= 0 &&
      typeof tower.typeId === 'string' && Number.isInteger(tower.level) && tower.level >= 1 && tower.level <= 3 &&
      Number.isFinite(tower.totalSpent) && tower.totalSpent >= 0 &&
      (tower.specialisation === null || typeof tower.specialisation === 'string')
    )
  );
}

export function createGameSaveStore(storage = getStorage()) {
  let memorySave = null;
  const get = () => {
    try {
      const raw = storage?.getItem(GAME_SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (isValidSave(parsed)) {
          memorySave = parsed;
          return parsed;
        }
      }
    } catch { /* fall back to the in-memory save */ }
    return memorySave && isValidSave(memorySave) ? memorySave : null;
  };
  const save = snapshot => {
    if (!isValidSave(snapshot)) return false;
    memorySave = JSON.parse(JSON.stringify(snapshot));
    try {
      if (!storage) return false;
      storage.setItem(GAME_SAVE_KEY, JSON.stringify(memorySave));
      return true;
    } catch {
      return false;
    }
  };
  const clear = () => {
    memorySave = null;
    try { storage?.removeItem(GAME_SAVE_KEY); } catch { /* storage may be unavailable */ }
  };
  return { get, save, clear, hasSave: () => Boolean(get()) };
}

const store = createGameSaveStore();
export const getGameSave = () => store.get();
export const saveGame = snapshot => store.save(snapshot);
export const clearGameSave = () => store.clear();
export const hasGameSave = () => store.hasSave();
