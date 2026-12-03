# Status

Record of what has been built, in order, with the commit that carries it. Updated as work
completes.

Last updated: 3 December 2026.

## Complete

| # | Step | State | Where it lives | Commit |
|---|---|---|---|---|
| 1 | Audit of both asset repositories: 20 CC0 kits, 9,183 files, 2.3 GB, with exact paths and format coverage | Done | `docs/ASSET_MANIFEST.md` | `38990bb` |
| 2 | Design plan: loop, 18 zones, auto-growth engine, horde curve, research tree, hero, exploration, map generation, 15-mission campaign | Done | `docs/Veldra_Design_Plan.pdf` | `38990bb` |
| 3 | Repository scaffold: README, `.gitignore`, docs folder | Done | root | `38990bb` |
| 4 | Generated sound-effect set, 39 one-shots from code | Done | `assets/audio/sfx/`, `tools/gen_sfx.py` | `d95ee1f` |
| 5 | Audio documentation: event map, mix targets, Three.js reference | Done | `docs/AUDIO.md` | `d95ee1f` |
| 6 | Design plan revised: audio gap closed, music gap named | Done | `docs/Veldra_Design_Plan.pdf` | `d95ee1f` |
| 7 | Licence audit of five supplied packs | Done | `docs/AUDIO.md` | `0776305` |
| 8 | Ambience converted from FLAC, 5 beds | Done | `assets/audio/ambience/` | `0776305` |
| 9 | Hero voice converted, 31 lines across melee and cast sets | Done | `assets/audio/voice/hero/` | `0776305` |
| 10 | Retro UI set converted, held as an alternative mix | Done | `assets/audio/retro/` | `0776305` |
| 11 | Three CC0 audio kits published to `GAMEASSETS` with `ASSET.md`, `manifest.json` and `LICENSE` | Done | `GAMEASSETS/kits/` | `ec31ac9`, `d4240bf`, `31a6cc6` |
| 12 | Catalogue rebuilt: 22 collections, 5,136 files, 1.2 GB; new `by-type/audio.md` | Done | `GAMEASSETS` | `fbe1e4a` |
| 13 | Two rejected packs recorded with reasons | Done | `GAMEASSETS/docs/exclusions.md` | `fbe1e4a` |

| 14 | Playable prototype: top-down 3D, zone placement, build queue, economy, auto-housing, tier upgrades, day/night, horde, garrison, walls, towers, SFX | Done | `index.html`, `src/` | pending push |
| 15 | 25 building and unit models extracted from the asset library, Three.js vendored, no build step | Done | `assets/models/`, `vendor/` | `077820c` |
| 16 | Research: 24 unlocks across three branches, three-card dawn draft, effects wired into production, storage, growth, upgrades, garrison, towers and walls | Done | `src/config.js`, `src/sim.js` | pending push |
| 17 | Ages: Charter plus a Tier 2 town centre opens Age 2, a 60-second build that steps the whole town up | Done | `src/sim.js` | pending push |
| 18 | Tier 3 gating: no building reaches Tier 3 in Age 1 without the research that unlocks it early | Done | `src/sim.js` | pending push |
| 19 | Pins: up to three build tasks jump the queue, clicked from the queue panel | Done | `src/main.js` | pending push |

| 20 | Repository restructured to the house layout: landing page at the root, game at `play/` | Done | `index.html`, `play/` | pending push |
| 21 | Landing page: hero, feature grid, loop table, screens, run instructions, sponsor block | Done | `index.html` | pending push |
| 22 | README rebuilt: banner card, badge rows, screenshots, status table, sponsor table | Done | `README.md`, `assets/readme/` | pending push |
| 23 | Screenshots captured from the running build at 1600×900 | Done | `assets/readme/` | pending push |
| 24 | Night lighting lifted so the horde is readable | Done | `play/src/world.js` | pending push |
| 25 | Licence, `.nojekyll` and `PAGES.json` added for GitHub Pages | Done | root | pending push |

## Open

| Item | State | Blocking what |
|---|---|---|
| Hero (M4) | Not started | Exploration, abilities, the action layer |
| Music | External. Flow soundtrack not in the repository; looping not prepared | Final mix |
| Interface art licence | Decision. Aethelgard art is PolyForm Noncommercial | Any paid release |
| Engine milestones M0 to M2 | Done, in prototype form | — |
| Engine milestone M3 | Done | — |
| Engine milestones M4 to M6 | Not started | Hero, map generation, campaign |
| Interface panels and fonts | Not started | Playable build |
| Particle VFX | Not started | Visual polish |
| Enemy animation | Not started | Horde legibility |
| Ground textures | Not started | Terrain |
| Third age art | Decision pending | Progression depth beyond two ages |

## Engine milestones

None of these have begun. The plan in `docs/Veldra_Design_Plan.pdf` section 15 sets out the
sequence.

| Milestone | Time | Deliverable |
|---|---|---|
| M0 Foundations | 1 week | Repo, top-down camera, glTF loader, FBX conversion, one test map |
| M1 The machine | 2 weeks | Zones, build queue, resource loop, auto-housing, upgrades |
| M2 First night | 2 weeks | Day/night clock, wave spawner, soldiers, walls, towers |
| M3 System layer | 2 weeks | Research draft, ages, Tier 3, happiness, pins |
| M4 Hero | 2 weeks | Hero controller, three classes, abilities, exploration |
| M5 World | 3 weeks | Seeded map generation, five biomes, resource guarantees |
| M6 Campaign | 4+ weeks | Fifteen missions, story, act transitions, UI, save |
