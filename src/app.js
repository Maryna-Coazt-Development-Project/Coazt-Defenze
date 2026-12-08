import { createGame } from './game/createGame.js';
import { getViewportProfile } from './game/systems/viewport.js';

export function initializeGame() {
  const game = createGame();
  const root = document.querySelector('#game-root');
  const fullscreenButton = document.querySelector('#fullscreen-button');
  const rotateHint = document.querySelector('#rotate-hint');

  const refreshScale = () => {
    const profile = getViewportProfile(window.innerWidth, window.innerHeight);
    if (root) {
      root.dataset.orientation = profile.orientation;
      root.dataset.compact = String(profile.compact);
    }
    if (rotateHint) rotateHint.hidden = profile.orientation !== 'portrait';
    if (game?.scale) requestAnimationFrame(() => game.scale.refresh());
  };

  fullscreenButton?.addEventListener('click', async () => {
    try {
      if (!document.fullscreenElement) await root?.requestFullscreen?.();
      else await document.exitFullscreen?.();
    } catch {
      fullscreenButton.textContent = 'Fullscreen unavailable';
    }
  });

  document.addEventListener('fullscreenchange', () => {
    if (fullscreenButton) {
      fullscreenButton.textContent = document.fullscreenElement ? '⤢' : '⛶';
      fullscreenButton.setAttribute('aria-label', document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen');
    }
    refreshScale();
  });

  window.addEventListener('resize', refreshScale, { passive: true });
  window.addEventListener('orientationchange', refreshScale, { passive: true });
  window.visualViewport?.addEventListener('resize', refreshScale, { passive: true });
  refreshScale();

  return game;
}
