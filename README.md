# Coazt Defenze

A browser-based game project by Maryna Coazt Development Project.

## Phase 1: Foundation

This phase establishes the repository, Vite build setup, Phaser dependency, responsive website shell and GitHub Pages deployment workflow.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- Git

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build

```bash
npm run build
npm run preview
```

The production website is generated in `dist/`.

## GitHub Pages

The included GitHub Actions workflow builds the project and deploys `dist/` to GitHub Pages.

Repository settings:
1. Open Settings.
2. Open Pages.
3. Under Build and deployment, choose GitHub Actions.

The Vite base path is currently `/Coazt-Defenze/`. If the repository name changes, update `vite.config.js` to match.

## Planned development phases

1. Repository and website foundation.
2. Playable Phaser game.
3. Supabase authentication and player profiles.
4. Secure score submission and leaderboards.
5. Realtime community chat and moderation.
6. Testing and release.

## Security

Do not commit real secrets. A Supabase publishable/anon key may be used in the browser with correctly configured Row Level Security. Never expose a Supabase service-role or secret key in frontend code.
