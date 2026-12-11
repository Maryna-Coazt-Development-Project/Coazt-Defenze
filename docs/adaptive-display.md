# Adaptive display system

Coazt Defenze uses a 1000 × 600 logical world as its compatibility baseline. The physical display size is independent of gameplay coordinates, enemy paths, tower placement, combat calculations, and save snapshots.

## Display policy

- Scaling: adaptive, using Phaser `Scale.EXPAND`.
- Preferred orientation: landscape.
- Fullscreen: automatically requested after the first player gesture where the browser permits it; a visible control remains available as a fallback.
- Aspect ratio: preserve proportions; never stretch the game world.
- Device support: desktop, laptop, tablet, mobile landscape, and ultrawide screens.

## Expanded world

Phaser expands the visible world dimensions to match the parent container. `attachAdaptiveViewport` centers the legacy 1000 × 600 scene area in that expanded world, paints the newly exposed space with an ambient background, and updates camera scroll whenever the scale manager emits a resize event.

This approach keeps the existing scene coordinates and saved game format stable while allowing wider and taller displays to show more surrounding world space.

## Browser limitations

Fullscreen and orientation locking are gated by browser support and user activation. They are attempted from a real player gesture, not on page load. If a browser rejects either request, the game remains playable in its normal browser viewport. Portrait phones receive a landscape guidance overlay.

## Validation

The viewport test suite covers desktop, tablet, mobile, ultrawide, expanded-world sizing, camera centering, and invalid dimensions. The repository workflow runs all tests and the production build for pull requests.
