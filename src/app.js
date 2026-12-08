import { createGame } from './game/createGame.js';
import { getViewportProfile } from './game/systems/viewport.js';

export function initializeGame() {
  const game = createGame();
  const root = document.querySelector('#game-root');
  const fullscreenButton = document.querySelector('#fullscreen-button');
  const rotateOverlay = document.querySelector('#rotate-overlay');
  const rotateAction = document.querySelector('#rotate-action');
  if (!root) return game;

  let immersiveAttempted = false;
  let resizeFrame = 0;

  const getSize = () => {
    const viewport = window.visualViewport;
    return {
      width: Math.round(viewport?.width || window.innerWidth),
      height: Math.round(viewport?.height || window.innerHeight)
    };
  };

  const refreshScale = () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      const { width, height } = getSize();
      const profile = getViewportProfile(width, height);
      root.dataset.orientation = profile.orientation;
      root.dataset.compact = String(profile.compact);
      root.dataset.fullscreen = String(Boolean(document.fullscreenElement));
      if (rotateOverlay) rotateOverlay.hidden = !(profile.orientation === 'portrait' && width <= 900);
      game?.scale?.refresh();
    });
  };

  const requestImmersiveMode = async () => {
    // Both APIs require a real user gesture on supported browsers.
    try {
      if (!document.fullscreenElement) {
        const request = root.requestFullscreen || root.webkitRequestFullscreen;
        if (request) await request.call(root);
      }
    } catch {
      // Fullscreen is optional; the game remains usable in the browser window.
    }

    try {
      if (screen.orientation?.lock) await screen.orientation.lock('landscape');
    } catch {
      // iOS Safari and some browsers do not expose or permit orientation locking.
    }
    refreshScale();
  };

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (exit) await exit.call(document);
      } else {
        await requestImmersiveMode();
      }
    } catch {
      // Keep the normal browser-window experience as a fallback.
    }
  };

  fullscreenButton?.addEventListener('click', toggleFullscreen);
  rotateAction?.addEventListener('click', requestImmersiveMode);

  // The first game tap (normally Play) requests immersive mode while the
  // browser still has a valid user-activation gesture.
  root.addEventListener('pointerup', (event) => {
    if (event.target === fullscreenButton || event.target === rotateAction) return;
    if (immersiveAttempted) return;
    immersiveAttempted = true;
    void requestImmersiveMode();
  }, { passive: true });

  document.addEventListener('fullscreenchange', () => {
    if (fullscreenButton) {
      fullscreenButton.textContent = document.fullscreenElement ? '⤢' : '⛶';
      fullscreenButton.setAttribute('aria-label', document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen');
      fullscreenButton.title = document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen';
    }
    refreshScale();
  });

  window.addEventListener('resize', refreshScale, { passive: true });
  window.addEventListener('orientationchange', refreshScale, { passive: true });
  window.visualViewport?.addEventListener('resize', refreshScale, { passive: true });
  refreshScale();

  return game;
}
