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
      width: Math.round(viewport?.width || document.documentElement.clientWidth || window.innerWidth),
      height: Math.round(viewport?.height || document.documentElement.clientHeight || window.innerHeight)
    };
  };

  const refreshScale = () => {
    if (resizeFrame) cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      const { width, height } = getSize();
      const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches || false;
      const profile = getViewportProfile(width, height, { coarsePointer });
      game?.registry?.set('viewportProfile', profile);
      root.dataset.orientation = profile.orientation;
      root.dataset.device = profile.deviceClass;
      root.dataset.compact = String(profile.compact);
      root.dataset.input = profile.inputMode;
      root.dataset.density = profile.density;
      root.dataset.touchTarget = String(profile.touchTarget);
      root.dataset.fullscreen = String(Boolean(document.fullscreenElement || document.webkitFullscreenElement));
      root.style.setProperty('--viewport-width', `${width}px`);
      root.style.setProperty('--viewport-height', `${height}px`);
      root.style.setProperty('--game-scale', String(profile.scale));
      root.style.setProperty('--game-gutter-x', `${profile.horizontalSpace}px`);
      root.style.setProperty('--game-gutter-y', `${profile.verticalSpace}px`);
      root.style.setProperty('--ui-scale', String(profile.uiScale));
      root.style.setProperty('--touch-target', `${profile.touchTarget}px`);
      if (rotateOverlay) rotateOverlay.hidden = !profile.landscapeRequired || width > 900;
      game?.scale?.refresh();
    });
  };

  const isFullscreen = () => Boolean(document.fullscreenElement || document.webkitFullscreenElement);

  const requestImmersiveMode = async () => {
    // Fullscreen and orientation locking require a browser-approved user gesture.
    // Browsers that do not support either API simply retain the normal web layout.
    let enteredFullscreen = isFullscreen();
    if (!enteredFullscreen) {
      try {
        const request = root.requestFullscreen || root.webkitRequestFullscreen;
        if (request) {
          await request.call(root);
          enteredFullscreen = isFullscreen();
        }
      } catch {
        enteredFullscreen = false;
      }
    }

    if (enteredFullscreen) {
      try {
        if (screen.orientation?.lock) await screen.orientation.lock('landscape');
      } catch {
        // iOS Safari and some browsers do not expose or permit orientation locking.
      }
    }
    refreshScale();
  };

  const toggleFullscreen = async () => {
    try {
      if (isFullscreen()) {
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

  // Auto mode requests fullscreen once, on the first actual player gesture.
  // This is intentionally not attempted on page load: browsers reject it.
  root.addEventListener('pointerup', (event) => {
    if (event.target === fullscreenButton || event.target === rotateAction) return;
    if (immersiveAttempted || isFullscreen()) return;
    immersiveAttempted = true;
    void requestImmersiveMode();
  }, { passive: true });

  const updateFullscreenControl = () => {
    const active = isFullscreen();
    if (fullscreenButton) {
      fullscreenButton.textContent = active ? '⤢' : '⛶';
      fullscreenButton.setAttribute('aria-label', active ? 'Exit fullscreen' : 'Enter fullscreen');
      fullscreenButton.setAttribute('aria-pressed', String(active));
      fullscreenButton.title = active ? 'Exit fullscreen' : 'Fullscreen';
    }
    refreshScale();
  };

  document.addEventListener('fullscreenchange', updateFullscreenControl);
  document.addEventListener('webkitfullscreenchange', updateFullscreenControl);
  window.addEventListener('resize', refreshScale, { passive: true });
  window.addEventListener('orientationchange', refreshScale, { passive: true });
  window.addEventListener('pageshow', refreshScale, { passive: true });
  window.matchMedia?.('(pointer: coarse)').addEventListener?.('change', refreshScale);
  window.visualViewport?.addEventListener('resize', refreshScale, { passive: true });
  window.visualViewport?.addEventListener('scroll', refreshScale, { passive: true });
  refreshScale();

  return game;
}
