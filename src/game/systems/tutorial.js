export const TUTORIAL_KEY = 'coazt-defenze-tutorial-seen-v1';
let seenInMemory = false;
export function shouldShowTutorial(storage = globalThis.localStorage) {
  try {
    if (storage?.getItem(TUTORIAL_KEY) === 'true') seenInMemory = true;
  } catch { /* use in-memory state */ }
  return !seenInMemory;
}
export function markTutorialSeen(storage = globalThis.localStorage) {
  seenInMemory = true;
  try { storage?.setItem(TUTORIAL_KEY, 'true'); } catch { /* session remains marked */ }
  return true;
}
