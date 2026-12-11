export const CASTLE_TIERS = Object.freeze({
  1: Object.freeze({ tier: 1, name: 'Decent Castle', maxLives: 5, addedLives: 0, cost: 0, archer: false }),
  2: Object.freeze({ tier: 2, name: 'Normal Castle', maxLives: 8, addedLives: 3, cost: 180, archer: false }),
  3: Object.freeze({ tier: 3, name: 'Big Castle', maxLives: 10, addedLives: 2, cost: 260, archer: true })
});

export function createCastleState() {
  return { tier: 1, lives: 5, maxLives: 5, bonusLives: 0 };
}

export function getCastleUpgradeCost(state) {
  if (!state || state.tier >= 3) return null;
  return CASTLE_TIERS[state.tier + 1].cost;
}

export function upgradeCastle(state) {
  if (!state || state.tier >= 3) return null;
  const next = CASTLE_TIERS[state.tier + 1];
  return {
    tier: next.tier,
    maxLives: next.maxLives + (state.bonusLives || 0),
    lives: Math.min(next.maxLives + (state.bonusLives || 0), Math.max(0, state.lives) + next.addedLives)
  };
}

export function applyCastleBreach(state, isBoss = false) {
  if (!state) return null;
  if (isBoss) return { ...state, lives: 0, defeated: true };
  const lives = Math.max(0, state.lives - 1);
  return { ...state, lives, defeated: lives === 0 };
}
