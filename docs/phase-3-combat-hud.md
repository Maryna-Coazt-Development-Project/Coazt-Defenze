# Phase 3 — Combat HUD and battlefield interface

## Scope

- Rebuild the combat header into a consistent coastal-frontier command strip with clearer hierarchy for operation, wave, score, gold, base health and actions.
- Separate resource metrics into compact framed cells and keep the primary wave action visually distinct from pause.
- Add a live wave-progress indicator that counts queued and living hostiles, plus a visible hostile total and field-ready state.
- Keep the battlefield's 1000×600 logical coordinate system, wave rules, enemy behavior, rewards, controls and save schema unchanged.
- Keep keyboard shortcuts (Space, P, Escape) and pointer controls working.

## Implementation

- `PlayScene.makeHud()` builds the new command strip and initializes live telemetry.
- `updateCombatHud()` refreshes hostile count and progress during active simulation and keeps resource values current.
- `src/game/systems/combatHud.js` contains pure, testable wave-progress calculations.
- Pause/resume updates the command-strip action label.

## Validation

- `src/tests/combatHud.test.js` covers queued/living hostile accounting, clamping, empty waves and defeated/malformed entries.
- Existing gameplay, battlefield, tower, progression and save systems are not changed by this phase.
