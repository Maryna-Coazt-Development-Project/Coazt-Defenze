export const PROGRESS_KEY = 'coazt-defenze-progress-v1';

export const ACHIEVEMENTS = Object.freeze([
  Object.freeze({ id: 'first-blood', title: 'First Blood', description: 'Defeat your first enemy.', test: stats => stats.totalKills >= 1 }),
  Object.freeze({ id: 'builder', title: 'Master Builder', description: 'Build five defence towers.', test: stats => stats.towersBuilt >= 5 }),
  Object.freeze({ id: 'wave-breaker', title: 'Wave Breaker', description: 'Clear five waves.', test: stats => stats.wavesCleared >= 5 }),
  Object.freeze({ id: 'boss-hunter', title: 'Boss Hunter', description: 'Defeat a campaign boss.', test: stats => stats.bossesDefeated >= 1 }),
  Object.freeze({ id: 'frontier-guardian', title: 'Frontier Guardian', description: 'Complete a campaign.', test: stats => stats.campaignsCompleted >= 1 }),
  Object.freeze({ id: 'endless-veteran', title: 'Endless Veteran', description: 'Reach wave 10 in Endless mode.', test: stats => stats.highestEndlessWave >= 10 }),
  Object.freeze({ id: 'battle-hardened', title: 'Battle Hardened', description: 'Defeat 100 enemies.', test: stats => stats.totalKills >= 100 })
]);

const EMPTY_PROGRESS = Object.freeze({
  version: 1, totalKills: 0, towersBuilt: 0, wavesCleared: 0,
  bossesDefeated: 0, campaignsCompleted: 0, highestWave: 0,
  highestEndlessWave: 0, unlocked: []
});

function validProgress(value) {
  return Boolean(value && value.version === 1 &&
    ['totalKills', 'towersBuilt', 'wavesCleared', 'bossesDefeated', 'campaignsCompleted', 'highestWave', 'highestEndlessWave']
      .every(key => Number.isInteger(value[key]) && value[key] >= 0) &&
    Array.isArray(value.unlocked) && value.unlocked.every(id => ACHIEVEMENTS.some(item => item.id === id)));
}

function copy(value) {
  return JSON.parse(JSON.stringify(value));
}

function storageOrNull() {
  try { return globalThis.localStorage || null; } catch { return null; }
}

export function createProgressStore(storage = storageOrNull()) {
  let memory = copy(EMPTY_PROGRESS);

  const read = () => {
    try {
      const parsed = JSON.parse(storage?.getItem(PROGRESS_KEY) || 'null');
      if (validProgress(parsed)) memory = parsed;
    } catch { /* retain in-memory progress */ }
    return copy(memory);
  };

  const write = value => {
    if (!validProgress(value)) return false;
    memory = copy(value);
    try {
      if (!storage) return false;
      storage.setItem(PROGRESS_KEY, JSON.stringify(memory));
      return true;
    } catch { return false; }
  };

  const record = event => {
    const next = read();
    if (event?.type === 'enemy-killed') {
      next.totalKills += 1;
      if (event.boss) next.bossesDefeated += 1;
    } else if (event?.type === 'tower-built') {
      next.towersBuilt += 1;
    } else if (event?.type === 'wave-cleared') {
      next.wavesCleared += 1;
      next.highestWave = Math.max(next.highestWave, Number(event.wave) || 0);
      if (event.mode === 'endless') next.highestEndlessWave = Math.max(next.highestEndlessWave, Number(event.wave) || 0);
    } else if (event?.type === 'campaign-completed') {
      next.campaignsCompleted += 1;
    } else {
      return read();
    }

    const unlocked = new Set(next.unlocked);
    for (const achievement of ACHIEVEMENTS) {
      if (!unlocked.has(achievement.id) && achievement.test(next)) unlocked.add(achievement.id);
    }
    next.unlocked = [...unlocked];
    write(next);
    return copy(next);
  };

  return { get: read, record, clear: () => { memory = copy(EMPTY_PROGRESS); try { storage?.removeItem(PROGRESS_KEY); } catch { /* optional storage */ } } };
}

const progressStore = createProgressStore();
export const getProgressSnapshot = () => progressStore.get();
export const recordProgressEvent = event => progressStore.record(event);
export const clearProgress = () => progressStore.clear();

export function isTowerUnlocked(towerId, snapshot = getProgressSnapshot()) {
  if (towerId === 'frost') return snapshot.wavesCleared >= 3;
  if (towerId === 'tesla') return snapshot.bossesDefeated >= 1;
  return ['marksman', 'artillery', 'arcane', 'barracks'].includes(towerId);
}

export function getTowerUnlockRequirement(towerId) {
  if (towerId === 'frost') return 'Clear 3 waves';
  if (towerId === 'tesla') return 'Defeat a boss';
  return null;
}
