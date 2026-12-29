# Handoff

State of Veldra at the current head, 21 December 2026. Written to be read at the
start of a fresh session.

## Where the work lives

| | |
|---|---|
| Repository | `github.com/drsamonline/Veldra` |
| Game | `play/` — static ES modules, three.js, no build step |
| Landing page | repository root |
| Live | `drsamonline.github.io/Veldra/play/` |
| Free play | append `?free=1&seed=5` |

## Current state

| Measure | Value |
|---|---|
| Head | see `git log -1` |
| Build stamp | `BUILD` in `play/src/main.js`, shown bottom left in game; `package.json` carries the same number |
| Checks | 253 — 128 in the browser suite, 125 headless. The headless suite was run at this head; the browser suite is run by CI |
| Workflows | three, all green |
| Zones | 18, every model in use |
| Resources | 5 — wood, stone, food, gold, iron |
| Ages | 3 — timber, stone, castle |
| Campaign | 15 missions, 4 acts |
| Music | 5 tracks by mood |
| Audio library | 80 files, 7.2 MB, Ogg Vorbis |
| Assets | 93 MB; the 60 MB gate is relaxed by decision |
| Difficulty | Three tiers — easy, normal, hard |
| Campaign playthrough | 15 of 15 at Easy, Normal and Hard |
| Lairs | Three nests, opened one per act |
| Character appearance | Confirmed on screen at `v0.8.1`: heads, faces and hair |

## Files worth knowing

| File | Holds |
|---|---|
| `play/src/config.js` | ZONES, HERO classes, HORDE, RESOURCES, UNLOCKS, age plans |
| `play/src/world.js` | MODEL_NAMES, model loading, head grafting, audio object, camera |
| `play/src/sim.js` | economy, build queue, horde, combat, ages, storage |
| `play/src/people.js` | villager roles, targets, sheltering |
| `play/src/events.js` | the seven dawn events and what each choice does |
| `play/src/world.js` — `nodesNear`, `hideNode` | the finite trees and rocks |
| `play/src/hero.js` | classes, exploration sites |
| `play/src/main.js` | CONTROLS, HUD, campaign, saves |
| `play/src/anim.js` | animator, KayKit clip aliases, rig bind poses |
| `tools/test.mjs` | 128 browser checks |
| `tools/headless-checks.mjs` | 125 simulation checks, no browser |
| `tools/missions.mjs` | Scripted player that plays the campaign |
| `tools/three-loader.mjs` | Resolves `three` for Node from `play/vendor` |
| `tools/glb.py` | Packs a base64 glTF into a GLB, and verifies what it wrote |
| `tools/assets_manifest.py` | Holds `ASSETS.json` to the binary files on disk |
| `docs/PLAYTEST.md` | Campaign results, tier comparison, findings |
| `docs/TEXTURES.md` | The texture pack, what was taken, and why the rest was not |
| The asset library | `drsamonline/GAMEASSETS` holds every kit whole; this repository carries only what the game loads |
| `play/src/world.js` — `buildHairCap` | Hair, cut from the skull, because the kit has none |
| `docs/PLAYTEST.md` | The campaign as played, per tier |
| `docs/BACKLOG.md` | open work ranked by severity and effort |
| `docs/STATUS.md` | every completed step, numbered |

## Rules that are not negotiable

| Rule | Detail |
|---|---|
| Saves | Browser storage plus file export. No cloud, no server, no telemetry |
| Docs | Neutral reference voice. No second person, no instructions to a reader, no citation markers |
| Assets | Every addition weighed against the 60 MB release gate |
| Art | The Aethelgard art and code belong to the same author and are reusable |

## Traps this project has already sprung

| Trap | What happens |
|---|---|
| `metalness` left at 1 | A metal with no environment map renders black — this made every character a silhouette |
| Stripping textures from a glTF | Removing an image without reindexing what points at it sends every base colour to image 0 |
| Forcing a rig's root bone to identity | Fixes one rig and lays every other flat; each rig needs its own bind pose |
| Measuring a character by its skeleton | The KayKit skeleton stops at the neck, so the model comes out twice its size |
| Naming a detail mesh by guesswork | The base character calls its hair `Hair`, not `face`; a filter without it paints hair as skin |
| A HUD that re-applies state every frame | Undoes any test that sets that state |
| A price that is displayed but never charged | Every zone was free; placement is the only moment a cost can be taken |
| A reset that lists fields by hand | A second run inherited the first one's kills and research |
| A cloned material never freed | Every dead enemy left a material on the GPU; `ownMaterial` marks it and `disposeObject` frees it |
| A model whose authored axis disagrees with its plot | The wall stood across its own plot until the zone carried a base yaw |
| Telling two rigs apart by a bone they share | Both the KayKit and the outfit rigs carry a bone called `root`; keying off it put every villager in a T-pose |
| Deleting an asset a deployed client still asks for | Packing the models into GLB deleted the glTF files, and every browser holding the previous build lost every model. Both ship now |
| Assuming an art kit has hair | No model in this kit does; the base character is a bald skull with brows. Every human was bald until a cap was cut from the head geometry |
| Chromium left behind by a killed run | Nine of them took the pod's load average to 18 and every command began to time out |

## Sandbox limits

| Limit | Effect |
|---|---|
| Software GL at about one frame a second | Booting the game and rendering a frame exceeds the pod's memory and time |
| 1.6 GB memory, 300 s per command | A game boot plus screenshot does not fit |
| Screen verification | Happens on the user's machine, not here |
| Simulation | Runs headless in Node in about a second; the campaign, economy and difficulty are all playable without a browser |

## Next

`docs/BACKLOG.md` holds the ranked list. Appearance and the three balance items the
playthrough raised are closed. What is left is repo weight against the release gate, and one
animation clamp.
