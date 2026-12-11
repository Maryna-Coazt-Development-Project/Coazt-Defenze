# Phase 1 — Tower, upgrade, battlefield and persistence audit

**Audit baseline:** `main` at merge commit `52d2c6cff5d88c95c9bbdaf232a442ecb96c54bc` (PR #23 is merged).
**Scope:** inspect the live game implementation before changing battlefield art, combat HUD, tower detail panels or upgrade behavior. This document records the implemented behavior, the actual data values, and the gaps that later phases must address. It does not rebalance combat or alter save data.

## 1. Runtime ownership

- The game boots `EnhancedPlayScene`, which extends `PlayScene`. The base scene owns battlefield rendering, tower placement, tower combat, wave/HUD behavior, tower menus and game-save snapshots.
- `EnhancedPlayScene` adds the castle tier system, castle menu/art and its level-three archer. Treat `EnhancedPlayScene` as the active battlefield implementation; do not redesign the dormant/legacy scene in isolation.
- The logical battlefield is 1000×600. The map data is consumed by `PlayScene` and battlefield effects; the active route can be changed by battlefield effects and drawn as an overlay.
- The current visual identity and adaptive viewport system are already merged on `main` (PR #23). Future phases should extend those shared tokens rather than create a second visual language.

## 2. Complete tower catalogue

There are **six active tower IDs**. The first four are initially available; Frost and Tesla have progression unlock requirements. Values below are the live level-one definitions from `src/game/data/towers.js`. Attack interval is expressed in seconds; lower is faster.

| ID / display name | Role | Build cost | Range | Damage | Attack interval | Targets | Special behavior |
|---|---|---:|---:|---:|---:|---|---|
| `marksman` — Marksman Tower | Precision damage | 60 | 155 | 2 | 0.72s | Ground | Physical single target |
| `artillery` — Artillery Tower | Area damage | 100 | 175 | 4 | 2.10s | Ground | Physical splash, radius 62 |
| `arcane` — Arcane Tower | Magical damage | 110 | 165 | 3 | 1.15s | Ground + air | Magic single target |
| `barracks` — Barracks Tower | Defence / blocking | 85 | 88 | 1 | 1.00s | Ground | Deploys defenders that block and fight |
| `frost` — Frost Spire (the Frost/Froster tower) | Crowd control | 95 | 145 | 2.4 | 1.05s | Ground + air | Magic damage and slow |
| `tesla` — Tesla Coil | Chain damage | 125 | 150 | 2.1 | 1.30s | Ground + air | Magic chain; 2 targets, 0.65 chain damage factor |

### Tower identity and visual progression

All six tower IDs have exactly three authored visual tiers in `src/game/data/towerVisuals.js`:

| Tower | Level 1 | Level 2 | Level 3 |
|---|---|---|---|
| Marksman | Outpost | Watchtower | Eagle Bastion |
| Artillery | Field Battery | Siege Battery | Ironclad Foundry |
| Arcane | Runestone Spire | Astral Tower | Celestial Sanctum |
| Barracks | Militia Lodge | Garrison Keep | Warrior Citadel |
| Frost | Frost Beacon | Glacier Spire | Winterheart Sanctum |
| Tesla | Storm Coil | Thunder Engine | Tempest Dynamo |

The visual profile helper clamps requested levels to 1–3. Specialisation visual treatments are also defined for both branches of every tower.

## 3. Shared upgrade and specialisation rules

The live generic system in `src/game/systems/towerSystem.js` applies to **all six towers**, including Frost and Tesla:

1. Build at level 1; the tower's initial cost is recorded as `totalSpent`.
2. Upgrade level 1 → 2 for `ceil(buildCost × 0.8)`.
3. Specialise level 2 → 3 for `ceil(buildCost × 1.25)`; choose one of two tower-specific branches.
4. Level 3 is the maximum. There is no further upgrade action.
5. Selling refunds 70% of recorded total spending, rounded down.

| Tower | Level 2 → 3 branch A | Branch B |
|---|---|---|
| Marksman | Sniper — range ×1.35, damage ×1.8, interval ×1.15; armour pierce and critical-hit stats | Rapid-fire — interval ×0.48, damage ×1.1 |
| Artillery | Explosive — splash radius ×1.65, damage ×1.15 | Bombardment — damage ×1.55, interval ×0.9, range ×1.05 |
| Arcane | Disruption — range ×1.1 and slow effect | High-power — damage ×1.85, interval ×1.15 |
| Barracks | Heavy defenders — damage ×1.6, interval ×1.1, defender HP ×1.8 | Combat defenders — damage ×1.2, interval ×0.65, defender HP ×1.15 |
| Frost | Deep Freeze — range ×1.1, damage ×1.15, slow duration 3.4s | Shatter — damage ×1.65, interval ×1.1, shatter multiplier 1.65 |
| Tesla | Overload — damage ×1.25, interval ×1.15, chain targets 4, chain damage factor 0.9 | Capacitor — range ×1.25, damage ×1.1, interval ×0.8, chain targets 2 |

The shared level-two multiplier is damage ×1.5, range ×1.08 and attack interval ×0.9. The system currently applies it whenever `tower.level >= 2`; specialisation multipliers are then applied to the relevant stats. The `TOWER_LEVEL_MULTIPLIERS` export in `towers.js` duplicates this data but is not the source used by `getTowerStats` (the system currently hardcodes the values).

**Frost and Tesla audit result:** neither tower is missing upgrade definitions. Both have build definitions, unlock rules, two specialisations, three visual tiers, shared upgrade/sell/stat logic and level-three visual variants. Their generic upgrade path is covered by `towerOverhaul.test.js`. Later phases should preserve and visibly expose this behavior, then verify it in the running scene and saved-game restore flow.

## 4. Unlock rules

- Marksman, Artillery, Arcane and Barracks are initially available.
- Frost unlocks after 3 cleared waves.
- Tesla unlocks after defeating a boss.
- The unlock rules are implemented in `progression.js` and queried by the gameplay scene for tower availability.
- Save restoration checks that a saved tower ID exists, but does not re-check its current unlock requirement. This appears intentional for preserving previously built towers in a valid save; later changes must not strand legitimate saved towers.

## 5. Battlefield catalogue

The repository contains **five campaign battlefields** and **three Endless battlefields** (eight selectable battlefield definitions total). Each map defines a biome, palette, route waypoint list, eight build pads, water-line geometry, scenery placements and boss profile. Campaign maps each define ten waves; Endless maps use an infinite wave count.

| Mode / ID | Battlefield | Biome | Route waypoints | Build pads | Boss |
|---|---|---|---:|---:|---|
| Campaign 1 | Saltwind Coast | Coastal grasslands | 10 | 8 | Breakwater Brute |
| Campaign 2 | Whisperwood Crossing | Ancient forest | 10 | 8 | Verdant Matriarch |
| Campaign 3 | Sunscar Basin | Redstone desert | 10 | 8 | Dune Colossus |
| Campaign 4 | Frostgate Pass | Frozen highlands | 10 | 8 | Frost Wyrm |
| Campaign 5 | Blacktide Ruins | Ruined harbour | 10 | 8 | Blacktide Leviathan |
| Endless | Stormfront Frontier | Endless coastal frontier | 10 | 8 | Stormfront Tyrant |
| Endless | Sunscar Expanse | Endless redstone desert | 10 | 8 | Dune Tyrant |
| Endless | Frostbound Ridge | Endless frozen highlands | 10 | 8 | Glacier Tyrant |

### Existing battlefield rendering

- Terrain is drawn procedurally with Phaser Graphics: ground/alt-ground/hill palette, a subtle grid, water line, scenery objects (trees, palms, rocks, crystals and ruins), a layered road and command-base/castle area.
- The route is rendered with a dark road edge, road fill and centre line. The active route can be overlaid when battlefield effects alter it.
- Build pads are explicit coordinates in each map definition. Hazards and weather overlays are supplied by `battlefieldEffects.js`.
- Current map definitions are data-rich enough to distinguish the eight layouts, but the art renderer is still a small set of repeated primitive scenery shapes. The data does not yet define richer terrain regions, elevation contours, obstacle collision, decorative clusters or individually authored landmark compositions.
- The map has clear path and pad data for gameplay, but the current visual language does not yet provide a full map legend or a consistently explicit visual distinction between buildable pads, impassable scenery, hazards and decoration. Later battlefield work must improve legibility without changing route/pad coordinates accidentally.

## 6. Castle system

The active enhanced scene has three castle tiers:

| Tier | Name | Max lives | Upgrade cost | Added lives | Extra ability |
|---|---|---:|---:|---:|---|
| 1 | Decent Castle | 5 | — | — | Base castle |
| 2 | Normal Castle | 8 | 180 | +3 | Larger castle |
| 3 | Big Castle | 10 | 260 | +2 | Castle archer becomes active |

Difficulty life bonuses are carried into castle max/current lives. Castle tier and lives are included in the preparation save snapshot.

## 7. Save, restore and compatibility contract

- Preparation saves use key `coazt-defenze-game-save-v1`, schema version 1.
- A snapshot stores mode, campaign/map ID, difficulty, credits, lives, score, wave, towers and castle state.
- Each saved tower stores pad index, type ID, level (1–3), specialisation and total spending. Restore rebuilds the tower from its current definition and reapplies those saved progression fields.
- Saving is permitted between waves and is rejected while a wave is active or the run has ended.
- Browser localStorage is preferred; an in-memory fallback is retained when storage is unavailable.
- Player progression and unlocks are stored separately under `coazt-defenze-progress-v1`.
- **Compatibility requirement:** retain save key/version and existing tower IDs, pad indices, specialisation IDs and castle fields unless a deliberate migration is added with tests. Do not silently rename `frost` to `froster`; the existing persisted ID is `frost`.

## 8. Gaps and implementation risks recorded for later phases

1. **HUD and tower detail density:** the current tower menu shows name/level, visual tier name, damage, range and attack interval, plus upgrade/specialisation/sell actions. It does not consistently explain target layers, damage type, splash/slow/chain mechanics, branch effects, defender behavior, next-level stat deltas or a complete cost breakdown.
2. **Placeholder copy:** upgrade and notice labels contain the generic phrases “GOOD DESIGN” / “GREAT DESIGN”; replace these with clear action language during the interface phase.
3. **Duplicated balance source:** level multipliers are duplicated in `towers.js` and hardcoded in `towerSystem.js`. Consolidate to one authoritative source when changing upgrade behavior.
4. **Map readability:** gameplay geometry exists, but map decoration is primitive and there is no complete legend distinguishing road, pads, hazard zones, obstacles and decorative scenery.
5. **Visual/gameplay validation:** unit tests cover data and pure systems, but they do not prove that every tower's upgrade controls are readable/clickable in the actual scene or that every battlefield is visually legible at desktop and mobile sizes. Add targeted scene-level or browser validation in later phases.
6. **Naming consistency:** the canonical tower ID is `frost`, its displayed name is Frost Spire, and “Froster” is the user's informal name. Keep the stable ID while making the interface label unambiguous.

## 9. Phase 1 completion checklist

- [x] Identify the active battlefield scene and the code that owns it.
- [x] Enumerate all six tower definitions and their real level-one stats.
- [x] Enumerate all upgrade costs, level rules and branch effects for all six towers.
- [x] Verify three visual tiers and two specialisations exist for every tower.
- [x] Verify Frost and Tesla use the same upgrade/sell/stat path as the other towers.
- [x] Record tower unlock requirements.
- [x] Enumerate all five campaign and three Endless battlefield definitions.
- [x] Record route, build-pad, scenery, hazard and weather data ownership.
- [x] Record castle tiers and upgrade behavior.
- [x] Record save schema, persisted tower fields and compatibility constraints.
- [x] Add an automated inventory contract test to guard the audit assumptions.

**Phase 1 outcome:** the repository now has a traceable baseline for the redesign. No gameplay balance, save schema, map coordinates or tower IDs were changed during this audit.
