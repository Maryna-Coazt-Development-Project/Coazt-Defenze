export const GAME_VIEWPORT = Object.freeze({ width: 1000, height: 600, aspectRatio: 5 / 3 });

const clampDimension = (value) => Math.max(1, Number.isFinite(Number(value)) ? Number(value) : 1);

/**
 * Produces a stable display profile for the responsive game shell.
 *
 * The game world deliberately keeps its 1000x600 logical coordinate system:
 * saves, paths, tower positions and combat calculations therefore remain
 * independent of the physical device resolution. Phaser.Scale.FIT uses the
 * returned scale to render the complete world without stretching or cropping.
 */
export function getViewportProfile(width, height) {
  const safeWidth = clampDimension(width);
  const safeHeight = clampDimension(height);
  const scale = Math.min(safeWidth / GAME_VIEWPORT.width, safeHeight / GAME_VIEWPORT.height);
  const orientation = safeWidth >= safeHeight ? 'landscape' : 'portrait';
  const shortestSide = Math.min(safeWidth, safeHeight);
  const aspectRatio = safeWidth / safeHeight;
  const deviceClass = shortestSide < 500
    ? 'mobile'
    : shortestSide < 900
      ? 'tablet'
      : safeWidth >= 1600
        ? 'desktop'
        : 'laptop';

  const renderedWidth = GAME_VIEWPORT.width * scale;
  const renderedHeight = GAME_VIEWPORT.height * scale;
  const horizontalSpace = Math.max(0, (safeWidth - renderedWidth) / 2);
  const verticalSpace = Math.max(0, (safeHeight - renderedHeight) / 2);

  return Object.freeze({
    width: safeWidth,
    height: safeHeight,
    orientation,
    deviceClass,
    compact: shortestSide < 420,
    landscapeRequired: orientation !== 'landscape',
    scale,
    aspectRatio,
    renderedWidth,
    renderedHeight,
    horizontalSpace,
    verticalSpace,
    // The shell paints these regions with the game's ambient background. The
    // canvas itself remains aspect-correct so interactive coordinates do not drift.
    gutters: Object.freeze({
      left: horizontalSpace,
      right: horizontalSpace,
      top: verticalSpace,
      bottom: verticalSpace
    })
  });
}
