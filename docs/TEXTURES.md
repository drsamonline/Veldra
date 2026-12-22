# Texture pack

State of Veldra at the current head, 22 December 2026. Tables only.

The pack arrived as eight 7z volumes, 752 MB compressed, 827 MB unpacked: 1982 images in
four top-level categories. This is what it holds, what was taken into the repository, and
what each taken texture does in the game.

The whole pack lives in the asset library, not here: `drsamonline/GAMEASSETS` at
`kits/texture-pack-fx/`, with a manifest and a SHA-256 for every file. This repository
carries only the ten sprites the game loads.

## 1. What the pack holds

| Category | Images | Weight | Contents |
|---|---|---|---|
| 1. Normal | 942 | 128 MB | Single-frame effect sprites, the working set for a 2D-composited effect |
| 2. Flipbooks | 801 | 364 MB | Animation strips and sheets, 2 to 8 frames per effect |
| 3. Beams and Trails | 194 | 23 MB | Long directional strips for projectiles and energy |
| 4. Mob Psycho 100 Styled | 46 | 312 MB | 4K and 8K stylised frames, the heaviest single set |

| Sub-category of 1. Normal | Images | Weight | Note |
|---|---|---|---|
| Shockwaves and Rings | 165 | 20.7 MB | The strongest set for this game: clean rings and soft glows |
| Sigils | 102 | 30.8 MB | Magic circles, drawn detail that reads at close range only |
| Slashes or Crescents | 163 | 18.5 MB | Melee arcs |
| Impact | 69 | 7.2 MB | Bursts, stars, splats |
| Shards | 52 | 2.7 MB | Debris |
| Elements | 70 | 7.6 MB | Fire, smoke, lightning, water |
| Flares | 38 | 3.9 MB | Lens flares |
| Stars, Swirls, Specs or Wisps | 102 | 5.7 MB | Points of light |
| Cracks | 24 | 9.9 MB | Ground fractures |
| Misc | 111 | 13.6 MB | Snowflakes, ground decals, shields, auras, halos, splats |

## 2. What was taken into the repository

Ten sprites, 270 KB in total, at `play/assets/textures/fx/`. Each was resized to 256 pixels
or less, which is the most a sprite needs at this camera distance.

| File | Source | Size | Used for |
|---|---|---|---|
| `ring_soft.png` | 1. Normal/Shockwaves and Rings/1 (2).png | 256 | Ability rings, the default |
| `ring_feather.png` | 1. Normal/Shockwaves and Rings/148.png | 256 | Bastion abilities |
| `glow.png` | 1. Normal/Shockwaves and Rings/10 (2).png | 256 | Held for a soft radial core |
| `impact_star.png` | 1. Normal/Impact/100.png | 256 | A hit landing |
| `impact_splat.png` | 1. Normal/Impact/166.png | 128 | A unit dying |
| `spark_ring.png` | 1. Normal/Impact/157.png | 256 | Held for a tower hit |
| `ember_ring.png` | 1. Normal/Elements/Fire/Png_1.png | 256 | Ember abilities |
| `flake_a.png` | 1. Normal/Misc/Snowflakes/1.png | 128 | Winter snow |
| `flake_b.png` | 1. Normal/Misc/Snowflakes/4.png | 128 | Held for snow variation |
| `flake_c.png` | 1. Normal/Misc/Snowflakes/8.png | 128 | Held for snow variation |

## 3. Where they are wired in

| Effect | Module | Before | Now |
|---|---|---|---|
| Ability ring | `play/src/fx.js` `spawnRing` | A ring of geometry, flat colour | An additive sprite, one texture per hero class |
| Hit and death | `play/src/fx.js` `spawnBurst` | A sphere that grows and fades | An upright star for a hit, a splat for a death |
| Weather | `play/src/world.js` `startSnow` | Rain was a state with no picture | One `Points` cloud of 420 flakes that follows the camera and falls in winter |
| Loading | `play/src/world.js` `loadFxTextures` | — | Ten textures loaded beside the models, each optional |

A sprite that fails to load is not an error. Every effect falls back to the geometry it used
before, so a missing texture costs a look rather than a run.

## 4. What was not taken, and why

| Set | Images | Weight | Reason |
|---|---|---|---|
| Flipbooks | 801 | 364 MB | The effects in this game are one frame of growth and fade; a flipbook needs a frame budget and a player that reads at 70 m |
| Mob Psycho 100 styled | 46 | 312 MB | 4K and 8K frames, and a drawn style that does not match a flat-shaded low-poly town |
| Sigils | 102 | 30.8 MB | Detail that only reads within a few metres |
| Slashes | 163 | 18.5 MB | No melee arc exists to hang them on |
| Beams and Trails | 194 | 23 MB | The arrow tracer is a thin cylinder at range; a beam texture would be invisible at this size |
| Cracks, Shards, Flares, Stars, Swirls, Wisps | 333 | 35 MB | No system in the game asks for them yet |

## 5. Reproduction

| Step | Command or path |
|---|---|
| Concatenate the volumes | `cat Texture_Pack.7z.00{1..8} > textures.7z` |
| Unpack | `py7zr` `extractall` — the archive is a split 7z, so the volumes must be joined first |
| The ten sprites | `play/assets/textures/fx/` |
| The whole pack | `drsamonline/GAMEASSETS`, `kits/texture-pack-fx/files/` — 1983 files, 827 MB |
| The set is checked | `node tools/headless-checks.mjs` — every listed sprite must exist and the set must stay under half a megabyte |
