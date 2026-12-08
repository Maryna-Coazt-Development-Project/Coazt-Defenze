COAZT DEFENZE — PHASE 4A RESPONSIVE FOUNDATION

This package contains replacement files and one new utility/test file.
It is designed for the repository's current main branch structure.

REPLACE these existing files with the matching files in this ZIP:
- index.html
- package.json
- src/app.js
- src/game/createGame.js
- src/game/scenes/PlayScene.js
- src/styles/main.css
- .github/workflows/deploy.yml

ADD these new files:
- src/game/systems/viewport.js
- src/tests/viewport.test.js

DELETE this obsolete file:
- src/game/gameConfig.js

Reason: it is an unused legacy Phaser configuration (1280x720/FIT with an empty
scene list). The real game is configured in src/game/createGame.js. Keeping two
competing configuration files invites future developers to edit the wrong one.
The current audited source imports createGame.js and does not import gameConfig.js.

RESPONSIVE DESIGN DECISION
- Phaser uses FIT rather than EXPAND. FIT scales the whole 1000x600 logical game
  uniformly, so the battlefield and HUD are not stretched or clipped by changing
  the visible world size.
- Landscape is the recommended play orientation for a tower-defense battlefield.
  A portrait phone shows a rotate hint; it remains possible to open the game, but
  the fixed 5:3 battlefield will be smaller in portrait. A dedicated portrait HUD
  is a separate design task and is not falsely claimed as complete here.
- Safe-area insets are respected for notches and fullscreen mobile layouts.
- Pointer input supports multi-touch; taps and mouse clicks use Phaser's same
  pointer events. The current game still uses its existing fixed logical layout.
- Device pixel ratio is capped at 2 to avoid unnecessarily heavy mobile rendering.

TESTING
Run:
  npm install
  npm test
  npm run build

The included tests validate the responsive viewport calculations. They do not
replace real-device gameplay checks. Test at minimum on a laptop browser, phone
in landscape and portrait, and a tablet before marking Phase 4A complete.

ANDROID / GITHUB UPLOAD
1. Download and extract the ZIP.
2. Open the repository on GitHub and upload/replace each listed file at the
   exact same path. Upload the src and .github folders with their folder paths
   preserved; do not upload the ZIP itself into the repository.
3. Delete src/game/gameConfig.js from GitHub (the GitHub file menu -> Delete file).
4. Commit the changes to main. GitHub Actions will run npm test before build/deploy.
5. Wait for the workflow to finish, then test the deployed game on real devices.

Do not delete src/game/createGame.js. It is now the single authoritative Phaser
configuration entry point.

PHASE 4A STATUS LIMITS
The code package and pure viewport tests are prepared. Node syntax checks and the
4 included viewport tests pass in the preparation environment. A Vite production
build could not be run here because dependencies were not installed; npm install
also timed out in this environment. GitHub Actions will perform the real build
once these files are committed. Phase 4A is not accepted until that deployment
and laptop/phone/tablet checks pass.
