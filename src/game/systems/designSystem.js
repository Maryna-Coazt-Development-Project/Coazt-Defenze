export const COAZT_THEME = Object.freeze({
  colors: Object.freeze({
    ink: 0x061522, deep: 0x0a1d2b, panel: 0x102638, panelRaised: 0x17384a,
    sea: 0x164354, seaLight: 0x79b8c8, gold: 0xd7b477, goldLight: 0xf0d49b,
    parchment: 0xf2f3ef, muted: 0xb6c8d0, subdued: 0x82949e,
    success: 0x8fc4a5, danger: 0xb86c5c
  }),
  typography: Object.freeze({ display: 'bold', heading: 'bold', body: 'normal', eyebrowSpacing: 2, headingSpacing: 1 }),
  geometry: Object.freeze({ radius: 8, panelStroke: 1, buttonHeight: 44, compactButtonHeight: 40, contentInset: 24 }),
  motion: Object.freeze({ hoverAlpha: 0.86, pressAlpha: 0.76 })
});

const toColor = (value, fallback) => Number.isFinite(value) ? value : fallback;

/** Adds a quiet, repeatable coastal-and-gold frame behind scene content. */
export function attachSceneIdentity(scene, options = {}) {
  if (!scene?.add?.graphics) return () => {};
  const accent = toColor(options.accent, COAZT_THEME.colors.gold);
  const graphics = scene.add.graphics().setDepth(1);
  graphics.lineStyle(1, accent, 0.2)
    .lineBetween(20, 18, 92, 18).lineBetween(20, 18, 20, 42)
    .lineBetween(908, 18, 980, 18).lineBetween(980, 18, 980, 42)
    .lineBetween(20, 582, 92, 582).lineBetween(20, 558, 20, 582)
    .lineBetween(908, 582, 980, 582).lineBetween(980, 558, 980, 582);
  graphics.fillStyle(accent, 0.42).fillCircle(20, 18, 2).fillCircle(980, 18, 2)
    .fillCircle(20, 582, 2).fillCircle(980, 582, 2);
  const destroy = () => graphics.destroy();
  scene.events?.once('shutdown', destroy);
  scene.events?.once('destroy', destroy);
  return destroy;
}

/** Standard panel primitive for menus and in-game overlays. */
export function createIdentityPanel(scene, x, y, width, height, options = {}) {
  const accent = toColor(options.accent, COAZT_THEME.colors.gold);
  const fill = toColor(options.fill, COAZT_THEME.colors.deep);
  const alpha = Number.isFinite(options.alpha) ? options.alpha : 0.97;
  const container = scene.add.container(x, y);
  const shadow = scene.add.rectangle(3, 5, width, height, 0x000000, 0.28);
  const surface = scene.add.rectangle(0, 0, width, height, fill, alpha)
    .setStrokeStyle(options.strokeWidth || 1, accent, options.strokeAlpha ?? 0.78);
  const trim = scene.add.rectangle(0, -height / 2 + 2, width - 4, 3, accent, 0.88);
  container.add([shadow, surface, trim]);
  return container;
}

/** Standard pointer/touch button with shared visual feedback and hit sizing. */
export function createIdentityButton(scene, x, y, width, label, callback, options = {}) {
  const accent = toColor(options.accent, COAZT_THEME.colors.gold);
  const profile = scene.registry?.get('viewportProfile');
  const touchHeight = options.touch ? (profile?.touchTarget || 48) / Math.max(0.5, profile?.scale || 1) : 0;
  const height = Math.max(options.height || COAZT_THEME.geometry.buttonHeight, touchHeight);
  const fill = toColor(options.fill, accent);
  const textColor = options.textColor || (options.darkText === false ? '#edf3f6' : '#14232b');
  const container = scene.add.container(x, y);
  const surface = scene.add.rectangle(0, 0, width, height, fill, 1)
    .setStrokeStyle(1, toColor(options.stroke, accent), 0.95)
    .setInteractive({ useHandCursor: true });
  const baseFontSize = Number.parseFloat(options.fontSize || '11px') || 11;
  const fontScale = options.touch ? 1 / Math.max(0.65, profile?.scale || 1) : 1;
  const text = scene.add.text(0, 0, label, {
    fontSize: `${Math.round(baseFontSize * fontScale)}px`, color: textColor, fontStyle: 'bold',
    letterSpacing: options.letterSpacing ?? 0.7, align: 'center',
    wordWrap: { width: width - 18 }
  }).setOrigin(0.5);
  container.add([surface, text]);
  surface.on('pointerover', () => surface.setAlpha(COAZT_THEME.motion.hoverAlpha));
  surface.on('pointerout', () => surface.setAlpha(1));
  surface.on('pointerdown', () => { surface.setAlpha(COAZT_THEME.motion.pressAlpha); callback?.(); });
  surface.on('pointerup', () => surface.setAlpha(COAZT_THEME.motion.hoverAlpha));
  return { container, surface, text, height };
}

/** Shared title hierarchy for screens that need a reusable heading. */
export function createIdentityHeading(scene, x, y, title, subtitle = '', options = {}) {
  const titleText = scene.add.text(x, y, title, {
    fontSize: options.fontSize || '25px', color: options.color || '#f2f3ef',
    fontStyle: 'bold', letterSpacing: options.letterSpacing ?? 1.4
  }).setOrigin(options.originX ?? 0, 0);
  const children = [titleText];
  if (subtitle) children.push(scene.add.text(x, y + (options.subtitleOffset || 36), subtitle, {
    fontSize: options.subtitleSize || '11px', color: options.subtitleColor || '#b6c8d0',
    lineSpacing: 4
  }).setOrigin(options.originX ?? 0, 0));
  const accent = options.accent || 0xd7b477;
  children.push(scene.add.rectangle(x, y + (options.ruleOffset || 29), options.ruleWidth || 42, 2, accent)
    .setOrigin(options.originX ?? 0, 0.5));
  return scene.add.container(0, 0, children);
}
