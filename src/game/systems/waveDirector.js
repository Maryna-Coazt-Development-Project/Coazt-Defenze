// Deterministic wave planning. Preserve Phase 2 pacing while separating
// wave rules from the Phaser scene.
export function createWavePlan(waveNumber, baseCount = 10) {
  const wave = Math.max(1, Math.floor(Number(waveNumber) || 1));
  const count = Math.max(1, Math.floor(baseCount));
  const interval = Math.max(0.62, 1.55 - wave * 0.045);
  const healthScale = (2 + Math.floor((wave - 1) * 0.8)) / 2;
  const speedScale = (56 + wave * 3) / 59;

  return Object.freeze({
    wave,
    enemyTypeId: 'infantry',
    count,
    spawnInterval: interval,
    healthScale,
    speedScale
  });
}
