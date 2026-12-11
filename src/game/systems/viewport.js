export const GAME_VIEWPORT = Object.freeze({ width: 1000, height: 600, aspectRatio: 5 / 3 });

/**
 * Describes how the fixed logical battlefield fits inside a real viewport.
 * Phaser.Scale.FIT performs the actual canvas scaling; this pure helper is
 * used by the shell and tests to keep orientation/device decisions consistent.
 */
export function getViewportProfile(width, height) {
  const safeWidth = Math.max(1, Number(width) || 1);
  const safeHeight = Math.max(1, Number(height) || 1);
  const scale = Math.min(safeWidth / GAME_VIEWPORT.width, safeHeight / GAME_VIEWPORT.height);

  return Object.freeze({
    orientation: safeWidth >= safeHeight ? 'landscape' : 'portrait',
    compact: Math.min(safeWidth, safeHeight) < 420,
    scale,
    renderedWidth: GAME_VIEWPORT.width * scale,
    renderedHeight: GAME_VIEWPORT.height * scale,
    horizontalSpace: Math.max(0, (safeWidth - GAME_VIEWPORT.width * scale) / 2),
    verticalSpace: Math.max(0, (safeHeight - GAME_VIEWPORT.height * scale) / 2)
  });
}

/** Return a logical hit-area dimension that stays at least the requested
 * number of CSS pixels after Phaser scales the fixed game canvas. */
export function getTouchTargetSize(displayScale, minimumPixels = 44) {
  const scale = Math.max(0.1, Number(displayScale) || 1);
  const minimum = Math.max(1, Number(minimumPixels) || 44);
  return Math.ceil(minimum / scale);
}
