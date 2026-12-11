// Keeps flat defensive abilities proportional to enemy health as waves scale.
export function getEnemyDefensiveStats(definition, healthScale = 1) {
  const scale = Number.isFinite(healthScale) && healthScale > 0 ? healthScale : 1;
  return {
    shieldHp: Math.max(0, (Number(definition?.shield) || 0) * scale),
    regenAmount: Math.max(0, (Number(definition?.regenAmount) || 0) * scale),
    healAmount: Math.max(0, (Number(definition?.healAmount) || 0) * scale)
  };
}

export function getSpawnHealthScale({ waveHealthScale = 1, difficultyMultiplier = 1, isBoss = false, isMiniBoss = false } = {}) {
  const waveScale = Number.isFinite(waveHealthScale) && waveHealthScale > 0 ? waveHealthScale : 1;
  const difficultyScale = Number.isFinite(difficultyMultiplier) && difficultyMultiplier > 0 ? difficultyMultiplier : 1;
  const encounterScale = isBoss ? 1.65 : isMiniBoss ? 1.3 : 1;
  return waveScale * difficultyScale * encounterScale;
}
