export const TUTORIAL_KEY = 'coazt-defenze-tutorial-seen-v1';
let seenInMemory = false;
function getStorage() { try { return globalThis.localStorage || null; } catch { return null; } }
export function shouldShowTutorial(storage = getStorage()) {
  try {
    if (storage?.getItem(TUTORIAL_KEY) === 'true') seenInMemory = true;
  } catch { /* use in-memory state */ }
  return !seenInMemory;
}
export function markTutorialSeen(storage = getStorage()) {
  seenInMemory = true;
  try { storage?.setItem(TUTORIAL_KEY, 'true'); } catch { /* session remains marked */ }
  return true;
}
