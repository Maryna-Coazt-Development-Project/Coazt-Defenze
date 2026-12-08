import { createGame } from './game/createGame.js';

export function initializeGame() {
  const game = createGame();
  const root = document.querySelector('#game-root');
  const fullscreenButton = document.querySelector('#fullscreen-button');

  const refreshScale = () => {
    // Mobile browsers can report the final viewport a moment after rotation.
    requestAnimationFrame(() => game?.scale?.refresh());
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

  return game;
}
