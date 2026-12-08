# Coazt Defenze — Phase 3: Full-Screen Game Experience

This update transforms the existing Phaser game into a full-screen game application. It is not a separate promotional website.

## What changed
- Replaced the conventional website landing page with an in-game main menu rendered by Phaser.
- Added a guest deployment route directly into the existing tower-defense gameplay.
- Added a registered-player information panel. Real accounts are intentionally deferred until Phase 6 and require Supabase setup.
- Added in-game pause, resume, return-to-menu, redeploy and main-menu controls.
- Added a browser fullscreen control and responsive game container.
- Preserved the existing Phase 2 tower-defense mechanics: enemy pathing, turret placement, automatic targeting, credits, score, waves and base integrity.

## Files to replace / add
Replace these existing files:
- `index.html`
- `src/main.js`
- `src/app.js`
- `src/game/createGame.js`
- `src/game/scenes/PlayScene.js`
- `src/styles/main.css`
- `src/styles/phase2-game.css`

Add this new file:
- `src/game/scenes/MainMenuScene.js`

Do not delete other project files. Keep the existing `package.json`, `vite.config.js`, `src/game/gameConfig.js`, workflow and other repository files unchanged.

## Test locally
Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

## Current limitations
- Guest gameplay is available, but guest progress is not saved.
- Registered-player login/signup is not active yet.
- Supabase is not required for Phase 3. Connect it in Phase 6 before implementing real accounts and cloud saves.
- This phase improves the application flow and presentation; it does not yet add the full illustrated asset library, advanced towers, heroes, campaign maps or boss encounters. Those belong to later gameplay phases.

## Deployment
Keep the repository's existing Vite base path and GitHub Actions deployment workflow. This update does not require changes to either.
