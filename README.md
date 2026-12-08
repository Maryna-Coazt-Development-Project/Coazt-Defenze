# Coazt Defenze — Phase 4B Tower & Weapon System

This package updates the existing Phase 4A repository; it is not a standalone replacement project. Keep all other repository files unchanged.

## Files to replace / add

Replace these existing files:
- `src/game/data/towers.js`
- `src/game/systems/combatMath.js`
- `src/game/scenes/PlayScene.js`
- `src/tests/phase4-1.test.js`

Add this new file:
- `src/game/systems/towerSystem.js`

## Implemented in this package
- Four selectable towers: Marksman, Artillery, Arcane and Barracks.
- Tower choice menu on every empty build pad, with costs, roles and descriptions.
- Credit checks and purchase deduction.
- Marksman precision attacks, Artillery splash damage, Arcane magic damage (including flying targets), and Barracks defenders that block ground enemies and attack them.
- Level 2 upgrades and Level 3 branching specialisations (two branches per family).
- Tower statistics update from upgrades and specialisations.
- Sell action with a 70% refund of total construction and upgrade spending.
- Automated tests for tower data, affordability, upgrade progression, specialisations, refunds, combat math, targeting and wave pacing.

## Apply from Android
1. Download and extract the ZIP.
2. Open the repository on GitHub and navigate to each path listed above.
3. Replace the complete contents of the matching files. Create `towerSystem.js` at the exact path.
4. Commit the changes to the default branch (or a Phase 4B branch).
5. Open GitHub Actions and confirm the test, build and Pages deployment jobs succeed.

Do not delete `src/game/createGame.js`, `src/game/data/enemies.js`, `src/game/systems/targetingSystem.js`, `src/game/systems/waveDirector.js`, `src/app.js`, or the Phase 4A viewport files.

## Verification status
The package includes automated Node tests. The game runtime build and live browser gameplay still need to be verified by GitHub Actions and a device test after the files are applied. This package does not claim those checks have already passed.
