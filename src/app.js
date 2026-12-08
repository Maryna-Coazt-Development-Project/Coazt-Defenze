import { createGame } from './game/createGame.js';

export function initializeGame() {
  const game = createGame();
  const root = document.querySelector('#game-root');
  const fullscreenButton = document.querySelector('#fullscreen-button');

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
    game?.scale?.refresh();
  });

  return game;
}
