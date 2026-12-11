export const CASTLE_TIERS = Object.freeze({
  1: Object.freeze({ tier: 1, name: 'Decent Castle', maxLives: 5, addedLives: 0, cost: 0, archer: false }),
  2: Object.freeze({ tier: 2, name: 'Normal Castle', maxLives: 8, addedLives: 3, cost: 180, archer: false }),
  3: Object.freeze({ tier: 3, name: 'Big Castle', maxLives: 10, addedLives: 2, cost: 260, archer: true })
});

export function createCastleState() {
  return { tier: 1, lives: 5, maxLives: 5 };
}

export function getCastleUpgradeCost(state) {
  if (!state || state.tier >= 3) return null;
  return CASTLE_TIERS[state.tier + 1].cost;
}

export function upgradeCastle(state) {
  if (!state || state.tier >= 3) return null;
  const next = CASTLE_TIERS[state.tier + 1];
  const bonusLives = state.bonusLives || 0;
  return {
    tier: next.tier,
    maxLives: next.maxLives + bonusLives,
    lives: Math.min(next.maxLives + bonusLives, Math.max(0, state.lives) + next.addedLives),
    ...(state.bonusLives !== undefined ? { bonusLives: state.bonusLives } : {})
  };
}

export function applyCastleBreach(state, penalty = 1) {
  if (!state) return null;
  const livesLost = typeof penalty === 'number' && Number.isFinite(penalty)
    ? Math.max(1, Math.floor(penalty))
    : penalty ? 4 : 1;
  const lives = Math.max(0, state.lives - livesLost);
  return { ...state, lives, defeated: lives === 0 };
}
