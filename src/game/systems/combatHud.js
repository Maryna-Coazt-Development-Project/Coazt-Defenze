/** Pure combat HUD calculations shared by the live scene and tests. */
export function getCombatHudProgress(totalCount, queuedCount, enemies = []) {
  const total = Math.max(0, Number.isFinite(totalCount) ? Math.floor(totalCount) : 0);
  const queued = Math.max(0, Number.isFinite(queuedCount) ? Math.floor(queuedCount) : 0);
  const alive = Array.isArray(enemies) ? enemies.filter(enemy => enemy?.alive).length : 0;
  const remaining = Math.min(total, queued + alive);
  const resolved = Math.max(0, total - remaining);
  return {
    total,
    remaining,
    resolved,
    progress: total > 0 ? resolved / total : 0
  };
}
