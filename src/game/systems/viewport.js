export const GAME_VIEWPORT = Object.freeze({ width: 1000, height: 600, aspectRatio: 5 / 3 });

const clampDimension = value => Math.max(1, Number.isFinite(Number(value)) ? Number(value) : 1);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/**
 * Classifies a physical viewport and provides presentation hints. These hints
 * never modify world coordinates, gameplay state or persisted save data.
 */
export function getViewportProfile(width, height, options = {}) {
  const safeWidth = clampDimension(width);
  const safeHeight = clampDimension(height);
  const scale = Math.min(safeWidth / GAME_VIEWPORT.width, safeHeight / GAME_VIEWPORT.height);
  const orientation = safeWidth >= safeHeight ? 'landscape' : 'portrait';
  const shortestSide = Math.min(safeWidth, safeHeight);
  const deviceClass = shortestSide < 500 ? 'mobile'
    : shortestSide < 900 ? 'tablet'
      : safeWidth >= 1600 ? 'desktop' : 'laptop';
  const worldWidth = safeWidth / scale;
  const worldHeight = safeHeight / scale;
  const coarsePointer = Boolean(options.coarsePointer);
  const compact = shortestSide < 420;
  const uiScale = clamp(shortestSide / 720, deviceClass === 'mobile' ? 0.86 : 0.94, 1.12);

  return Object.freeze({
    width: safeWidth, height: safeHeight, orientation, deviceClass, compact,
    landscapeRequired: orientation !== 'landscape',
    scale, aspectRatio: safeWidth / safeHeight, worldWidth, worldHeight,
    extraWorldWidth: Math.max(0, worldWidth - GAME_VIEWPORT.width),
    extraWorldHeight: Math.max(0, worldHeight - GAME_VIEWPORT.height),
    renderedWidth: safeWidth, renderedHeight: safeHeight,
    horizontalSpace: 0, verticalSpace: 0,
    inputMode: coarsePointer ? 'touch' : 'pointer',
    touchTarget: coarsePointer || deviceClass !== 'desktop' ? 48 : 44,
    uiScale,
    density: compact ? 'compact' : deviceClass === 'desktop' ? 'comfortable' : 'standard',
    gutters: Object.freeze({ left: 0, right: 0, top: 0, bottom: 0 })
  });
}

/** Camera scroll needed to center the original logical world in an expanded view. */
export function getAdaptiveCameraOffset(width, height) {
  const safeWidth = Math.max(GAME_VIEWPORT.width, clampDimension(width));
  const safeHeight = Math.max(GAME_VIEWPORT.height, clampDimension(height));
  return Object.freeze({
    x: (GAME_VIEWPORT.width - safeWidth) / 2,
    y: (GAME_VIEWPORT.height - safeHeight) / 2
  });
}

/**
 * Center the legacy world in Phaser's EXPAND viewport and paint newly exposed
 * space. The viewport profile is available through the scene registry for
 * scene-specific HUD positioning and future responsive controls.
 */
export function attachAdaptiveViewport(scene) {
  const camera = scene?.cameras?.main;
  const scaleManager = scene?.scale;
  if (!camera || !scaleManager) return () => {};

  const backdrop = scene.add.graphics().setDepth(-10000);
  const apply = gameSize => {
    const width = Math.max(GAME_VIEWPORT.width, Number(gameSize?.width || scaleManager.gameSize?.width || GAME_VIEWPORT.width));
    const height = Math.max(GAME_VIEWPORT.height, Number(gameSize?.height || scaleManager.gameSize?.height || GAME_VIEWPORT.height));
    const profile = getViewportProfile(width, height, {
      coarsePointer: Boolean(scene.input?.manager?.activePointer?.wasTouch)
    });
    const offset = getAdaptiveCameraOffset(width, height);
    camera.setScroll(offset.x, offset.y);
    scene.registry?.set('viewportProfile', profile);
    backdrop.clear();
    backdrop.fillGradientStyle(0x061522, 0x0b2637, 0x123746, 0x071522, 1)
      .fillRect(offset.x, offset.y, width, height);
  };

  apply(scaleManager.gameSize);
  scaleManager.on('resize', apply);
  const detach = () => scaleManager.off('resize', apply);
  scene.events?.once('shutdown', detach);
  scene.events?.once('destroy', detach);
  return detach;
}
