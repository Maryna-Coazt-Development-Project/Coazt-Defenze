# Coazt Defenze

A browser-based coastal defense strategy game by Maryna Coazt Development Project.

## Development status
- Phase 1: Repository and website foundation.
- Phase 2: Playable Phaser prototype — turret placement, enemy waves, credits, lives and score.
- Phase 3: Supabase authentication and player profiles.
- Phase 4: Secure score submission and leaderboards.
- Phase 5: Realtime community chat and moderation.
- Phase 6: Testing and release.

## Run locally
Requires Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

## Build
```bash
npm run build
npm run preview
```

## GitHub Pages
Vite base path is `/Maryna-Defenze/`. In repository Settings → Pages, select GitHub Actions as the publishing source.

## Controls
- Click or tap an empty gold build pad to deploy a turret.
- Each turret costs 60 credits.
- Turrets automatically target enemies in range.
- Stop enemies before they reach the command base.

## Security
Never expose a Supabase service-role or secret key in frontend code. Configure Row Level Security before enabling public database access.
