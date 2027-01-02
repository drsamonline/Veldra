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

| 26 | Placement fix: the brush stays active, so a zone can be placed repeatedly; right-click or Esc cancels | Done | `play/src/main.js` | pending push |
| 27 | Speed control fix: digits belong to the palette, speed moved to buttons and `,` / `.` | Done | `play/src/main.js`, `play/index.html` | pending push |
| 28 | Camera widened: 50° field of view, 70 m default distance, 22–150 m range | Done | `play/src/world.js` | pending push |
| 29 | Drag-to-zoom on the middle button, plus two-finger pinch | Done | `play/src/world.js` | pending push |
| 30 | Building scale capped by height, so wide models no longer blow up into decks | Done | `play/src/sim.js`, `play/src/config.js` | pending push |
| 31 | Everything snaps to the terrain; units and enemies follow the surface | Done | `play/src/sim.js`, `play/src/world.js` | pending push |
| 32 | Plots cleared of trees and rocks when claimed | Done | `play/src/sim.js` | pending push |
| 33 | Ground extended 320 m past the map edge, fog pushed out, so no sky shows | Done | `play/src/world.js` | pending push |
| 34 | Responsive layout: no panel overlap at 900×600, 1280×720 or 1600×900 | Done | `play/index.html` | pending push |

| 35 | Hero: three classes, twelve abilities, auto-attack, aggro, levels, dawn revival | Done | `play/src/hero.js` | pending push |
| 36 | Exploration: fourteen sites with four reward types | Done | `play/src/hero.js` | pending push |
| 37 | Class picker, hero bar with health, experience and cooldown slots | Done | `play/index.html`, `play/src/main.js` | pending push |
| 38 | Camera follows the hero, yielding while the player drags | Done | `play/src/world.js` | pending push |

| 39 | Seeded maps: seed picks the biome and every scatter; `?seed=` reproduces a map exactly | Done | `play/src/world.js`, `play/src/main.js` | pending push |
| 40 | Five biomes changing tree density, scale, ground colour, sky and yields | Done | `play/src/config.js` | pending push |
| 41 | Three settlement sites offered at start, with beacons in the world | Done | `play/src/main.js` | pending push |
| 42 | New-map control and seed shown in the build stamp | Done | `play/index.html` | pending push |
| 43 | Balance: hero damage down, horde power +9% a night; hero now falls on nights 2 and 3 | Done | `play/src/config.js`, `play/src/sim.js` | pending push |

| 44 | Fixed: lumber camp and quarry had no model, so they were invisible | Done | `play/src/config.js` | pending push |
| 45 | Fixed: any building whose model fails to load now falls back to a visible block | Done | `play/src/sim.js` | pending push |
| 46 | Walls are a rotatable 2 m x 4 m segment and tile into continuous runs | Done | `play/src/config.js`, `play/src/sim.js` | pending push |
| 47 | Brush rotation with `R`; every non-square plot can face either way | Done | `play/src/main.js` | pending push |
| 48 | Zoom range widened to 12-260 m with a larger step per notch | Done | `play/src/world.js` | pending push |
| 49 | Touch: drag pans, pinch zooms, tap places; panels collapse behind a toggle on phones | Done | `play/src/main.js`, `play/index.html` | pending push |
| 50 | Hero spawns at the settlement instead of the map origin | Done | `play/src/hero.js`, `play/src/main.js` | pending push |
| 51 | Demolish with `X`, refunding half the build cost | Done | `play/src/main.js` | pending push |
| 52 | Dusk announces the incoming wave size; walls mend 25% at dawn | Done | `play/src/sim.js` | pending push |

| 53 | Save and load: one slot in localStorage, exact restore of seed, site, zones, tiers, research, population and hero | Done | `play/src/save.js` | pending push |
| 54 | Autosave at every dawn, manual save button, resume prompt on load, new-run discard | Done | `play/src/main.js` | pending push |
| 55 | Restored buildings swap back to their finished models | Done | `play/src/sim.js`, `play/src/save.js` | pending push |

| 56 | Audio was never initialised — `audio.init()` had no caller, so the game was silent. Now unlocks on the first gesture | Done | `play/src/main.js` | pending push |
| 57 | Ambience beds and 15 hero voice lines loaded and wired: rain loop per run, skipped in the desert | Done | `play/src/world.js` | pending push |
| 58 | Positional audio: distance attenuation and stereo panning from the camera | Done | `play/src/world.js` | pending push |
| 59 | Mute button in the top bar | Done | `play/index.html` | pending push |
| 60 | Units hop and sway while moving instead of sliding | Done | `play/src/sim.js` | pending push |

| 61 | Defeated units topple and sink instead of vanishing | Done | `play/src/sim.js` | pending push |
| 62 | Campaign: five missions with objectives, unlock chain kept in the browser, victory screen | Done | `play/src/missions.js`, `play/src/main.js` | pending push |
| 63 | Saves now record the mission, so resuming keeps the objective | Done | `play/src/save.js`, `play/src/main.js` | pending push |

| 64 | Gate zone: sits in a wall run, opens at dawn and closes at dusk, blocking pathing when shut | Done | `play/src/config.js`, `play/src/sim.js` | pending push |
| 65 | Villagers: up to 34 walk the town by day and shelter by houses at night | Done | `play/src/people.js` | pending push |
| 66 | Fixed: every character was a skinned mesh cloned without rebinding its skeleton, so villagers, soldiers, enemies and the hero all rendered collapsed. Clones now rebind, and scale is fitted from bone span | Done | `play/src/world.js` | pending push |
| 67 | Character textures downscaled 4096 to 512, cutting 73 MB to 2.7 MB and unblocking the load | Done | `play/assets/models/` | pending push |

| 68 | Touch rebuilt: one finger pans, two pinch and twist, no fight between them | Done | `play/src/world.js` | pending push |
| 69 | Camera rotation: ↺ ↻ buttons, plus two-finger twist | Done | `play/src/world.js`, `play/src/main.js` | pending push |
| 70 | Brush rotation button for touch | Done | `play/src/main.js` | pending push |
| 71 | Fixed: the follow-cam snapped back to the hero, so panning looked broken | Done | `play/src/world.js` | pending push |
| 72 | Progressive unlocks: eight of eleven zones gated behind town progress, shown locked in the palette | Done | `play/src/config.js`, `play/src/sim.js` | pending push |
| 73 | Anti-stall: a trickle of wood and stone while no producer exists | Done | `play/src/sim.js` | pending push |

| 74 | Character animation: 43 clips loaded from UAL1_Standard and retargeted onto villagers, soldiers, enemies and the hero; deaths play Death01 | Done | `play/src/anim.js`, `play/src/world.js` | pending push |

| 75 | Animation playback rate follows movement speed, so feet stop sliding | Done | `play/src/anim.js` | pending push |
| 76 | Music: a four-oscillator drone bed, brighter by day and darker at night | Done | `play/src/world.js` | pending push |

| 77 | Balance: wave budget 40×1.45 → 22×1.5, so night one no longer strips 85% of the centre | Done | `play/src/config.js` | pending push |
| 78 | The town centre mends 12% at every dawn | Done | `play/src/sim.js` | pending push |
| 79 | Villagers turn away from buildings instead of walking through them, and can leave a blocked cell rather than being trapped in it | Done | `play/src/people.js` | pending push |

| 80 | All five mission objectives verified against real state: survive, population 30, ten walls, population 45, Age 2 | Done | — | pending push |
| 81 | Walls now unlock at 10 people instead of behind a barracks, so mission 3 is playable as briefed | Done | `play/src/config.js` | pending push |

| 82 | Full end-to-end check after every change: 9 buildings, a night fought to zero enemies, centre at 3000/3000, 43 clips, 34 audio buffers, music running, no console errors | Done | — | pending push |

| 83 | Ability effects: a ground ring per cast, coloured by kind, plus a burst on every death | Done | `play/src/fx.js` | pending push |
| 84 | Music ducks to a third while enemies are on the field | Done | `play/src/world.js` | pending push |

| 85 | Campaign expanded from 5 to 15 missions, with four new objective types: hold, stockpile, kills, hero level | Done | `play/src/missions.js` | pending push |
| 86 | Kill counter and hero level mirrored onto the sim so objectives can read them | Done | `play/src/sim.js` | pending push |

| 87 | Measured a ten-night curve: food hit zero by night 4 and the town fell on 6. Farm output 0.6 → 0.9 and hunger 0.02 → 0.018 per person; food now holds to night 6 at 85 people | Done | `play/src/config.js` | pending push |
| 88 | Kill quotas cut from 80 and 150 to 40 and 70, against a measured ~6 kills a night with a light garrison | Done | `play/src/missions.js` | pending push |

| 89 | Fixed: the Charter card gated the whole second age but was drawn at random from 24 cards, so roughly half of six-night runs never saw it. It is now guaranteed once the centre reaches tier 2 | Done | `play/src/sim.js` | pending push |
| 90 | Age 2 verified end to end: centre auto-upgrades to tier 2, Charter offered and taken, canAdvanceAge true with the resources, age becomes 2 | Done | — | pending push |

| 91 | Saves export to a JSON file and import back, restoring seed, day, kills, zones and population exactly | Done | `play/src/main.js`, `play/src/save.js` | pushed |
| 92 | Kill count added to the save, closing audit finding 2 | Done | `play/src/save.js` | pushed |
| 93 | Cloud saves, server functions and telemetry recorded as blocked non-goals | Done | `docs/AUDIT.md` | pushed |

| 94 | Hero moves on touch: tap the ground with no zone armed | Done | `play/src/hero.js`, `play/src/main.js` | pushed |
| 95 | Import cycle broken: coordinate helpers moved to `world.js`, `people.js` no longer imports the simulation | Done | `play/src/world.js`, `play/src/sim.js` | pushed |
| 96 | Soldiers and archers use the Ranger character models instead of a creature, putting the 3.7 MB of loaded assets to work | Done | `play/src/config.js` | pushed |

| 97 | Research draft now uses the seeded RNG, so a seed reproduces the offer | Done | `play/src/sim.js` | pushed |
| 98 | Dead code removed: `resetPeople`, `resetHero`, `clearFx` | Done | `play/src/` | pushed |
| 99 | Unused retro audio deleted; burst geometry shared instead of allocated per death | Done | `play/assets/audio/`, `play/src/fx.js` | pushed |
| 100 | `docs/BACKLOG.md` rewritten to the current state | Done | `docs/BACKLOG.md` | pushed |

| 101 | Mission 2 played to completion: 46 people by day 3, centre held | Done | — | pushed |
| 102 | Mission 3 played to completion: 12 walls by day 3 | Done | — | pushed |
| 103 | Fixed: the wall-break sound passed `wall.x`, which buildings do not have, sending undefined into the stereo pan and throwing on an AudioParam. Every wall hit during a siege crashed the frame | Done | `play/src/sim.js`, `play/src/world.js` | pushed |
| 104 | Wall cost 15 stone to 8, so ten segments are reachable inside four nights | Done | `play/src/config.js` | pushed |

| 105 | Mission 4 played to completion: 45 people by day 3 in arid | Done | — | pushed |
| 106 | Age 2 balance: centre upgrade now costs wood and stone only, 90/60 base; starting gold 60 to 120; age cost 400/300/150 to 300/180/80; market gold 0.10 to 0.18 | Done | `play/src/sim.js`, `play/src/config.js` | pushed |
| 107 | Fixed: `initSim` reset resources to 60 gold, silently overriding the default | Done | `play/src/sim.js` | pushed |

| 108 | The age gate now names what is missing — "Age 2 · need 250 wood, 160 stone, 70 gold" — instead of appearing only when everything is already in hand | Done | `play/src/main.js` | pushed |
| 109 | Quarry output 0.35 to 0.45 stone a second, so the age's stone requirement is reachable | Done | `play/src/config.js` | pushed |
| 110 | Fixed a syntax error introduced while editing the age gate, caught before pushing: the page would not boot | Done | `play/src/main.js` | pushed |

| 111 | Centre upgrade base cost 90/60 to 40/30, so the town centre actually reaches tier 2 inside a run; before this it never did | Done | `play/src/sim.js` | pushed |
| 112 | Mission 5 moved from blighted to temperate and given eight nights; blighted was unwinnable before the charter arrived | Done | `play/src/missions.js` | pushed |

| 113 | Quarry output 0.45 to 0.8 stone a second. Stone was the universal bottleneck across every playthrough: walls, barracks, the centre upgrade and the age all competed for it | Done | `play/src/config.js` | pushed |
| 114 | With the quarry buff, mission 5 reached 14 walls and day 6, up from 3 walls and day 5 | Measured | — | pushed |

| 115 | Headless smoke suite: 24 checks over boot, placement, unlock gating, walls, the save round trip, all eight objective types, villager collision and tap-to-move | Done | `tools/test.mjs` | pushed |
| 116 | GitHub Actions runs the suite on every push and pull request | Done | `.github/workflows/test.yml` | pushed |

| 117 | Fixed: `.gitignore` carried an unanchored `build/`, which matched `play/assets/audio/sfx/build/`. Nine sound files were never committed, so build, harvest, mining and trade sounds were silent for every player. The test suite found it on its first CI run | Done | `.gitignore`, `play/assets/audio/sfx/build/` | pushed |

| 118 | Story layer: every mission carries a two-sentence briefing shown on its card and in the message log at start, and an epilogue shown on the victory panel | Done | `play/src/missions.js`, `play/src/main.js` | pushed |

| 119 | Gold mine zone: 30 wood and 20 stone, 0.14 gold a second, unlocked at 20 people — a second gold source so the second age no longer depends on one market | Done | `play/src/config.js` | pushed |
| 120 | The mission list fades at its lower edge instead of cutting a card in half | Done | `play/index.html` | pushed |

| 121 | Mission 5 played to completion: Age 2 on day 4, centre at full health | Done | — | pushed |
| 122 | Reverted four balance changes made on a misdiagnosis: quarry output, age stone, age gold and market gold all back to their original values. Mission 5 still completes | Done | `play/src/config.js` | pushed |
| 123 | Auto-upgrades now stand aside for the stock the second age needs, instead of spending it as fast as it arrives | Done | `play/src/sim.js` | pushed |
| 124 | Campaign waves grow at 1.3 a night, endless at 1.5 — missions have a night limit, endless does not | Done | `play/src/config.js`, `play/src/sim.js` | pushed |

| 125 | All fifteen missions played to completion | Done | — | pushed |
| 126 | Night limits are now enforced: at dawn past the limit with the objective unmet, the run ends with "Out of nights" | Done | `play/src/sim.js`, `play/src/main.js` | pushed |
| 127 | Every mission's night limit set from measurement plus one night of headroom; six had been completing past a limit that was only decorative | Done | `play/src/missions.js` | pushed |
| 128 | Mission 14 needed twenty standing walls, which is unreachable because walls fall overnight; it now needs fourteen | Done | `play/src/missions.js` | pushed |

| 129 | Fixed: villagers had no heads. The peasant outfit ships without one — the head is a separate modular part only the ranger outfit carries. Both are exported from the same 65-joint rig in the same order, so the ranger's head is grafted onto a peasant's skeleton at load | Done | `play/src/world.js` | pushed |
| 130 | Four checks assert every character model has a head | Done | `tools/test.mjs` | pushed |

| 131 | Tried the base-character head instead of the hood: it is welded into one body mesh, and clipping it left shoulder patches and a white material. Reverted to the hood graft, which is a separate part on the same rig and renders clean | Reverted | `play/src/world.js` | pushed |

| 132 | Villagers wear one of eight clothing colours, so a crowd reads as people rather than copies; the grafted head keeps its own material so faces stay natural | Done | `play/src/people.js` | pushed |
| 133 | Two checks cover clothing variety and that heads are never tinted | Done | `tools/test.mjs` | pushed |

| 134 | Ground texture: a tileable 512px grass tile generated from filtered noise, tiled 48 times over the terrain and multiplied with the biome vertex colours | Done | `play/assets/textures/ground.png`, `play/src/world.js` | pushed |
| 135 | A check asserts the ground plane carries a texture | Done | `tools/test.mjs` | pushed |

| 136 | Build palette carries a line icon per zone, drawn inline so it dims with a locked entry | Done | `play/src/icons.js`, `play/index.html` | pushed |
| 137 | A check asserts every palette entry has an icon | Done | `tools/test.mjs` | pushed |

| 138 | Audio master runs through a limiter (-8 dB, 12:1) so a large fight cannot clip; effects and ambience have separate buses | Done | `play/src/world.js` | pushed |
| 139 | Two checks cover the limiter and the buses, firing 24 effects at once | Done | `tools/test.mjs` | pushed |

| 140 | Scenery instanced: 260 tree, rock and gold meshes became five InstancedMeshes, taking the scene from 340 draw calls to 183 in a built town and 48 at boot | Done | `play/src/world.js`, `play/src/sim.js` | pushed |
| 141 | Clearing ground for a building now hides instances instead of removing objects from the scene | Done | `play/src/sim.js` | pushed |
| 142 | The build grid only shows while a brush is armed; it used to lie over the textured ground permanently | Done | `play/src/world.js`, `play/src/main.js` | pushed |
| 143 | Three performance budget checks: draw calls under 260, scenery instanced, geometries under 80 | Done | `tools/test.mjs` | pushed |

| 144 | Villager parts merged by material and attribute set: six skinned meshes per villager became four, taking the scene from 188 skinned meshes to 120 and a built town from 183 draw calls to 117 | Done | `play/src/world.js` | pushed |
| 145 | Two checks assert the part count per character model | Done | `tools/test.mjs` | pushed |

| 146 | Camera shake: trauma decays every frame and the offset is applied to the camera only, so picking and collision stay in sync. Walls breaking add 0.34, the centre taking damage adds a trickle | Done | `play/src/world.js`, `play/src/sim.js` | pushed |
| 147 | Hit-stop: 60 ms on a wall breaking, taken out of the frame loop's time budget so nothing else changes speed | Done | `play/src/main.js` | pushed |
| 148 | Three checks cover shake displacement, decay to exactly zero, and hit-stop | Done | `tools/test.mjs` | pushed |

| 149 | Profiled the simulation: villagers were 96% of the step cost, and their animation mixers 96% of that. Mixers now advance every second step with the time owed, and a villager beyond 55 m holds its pose. Measured 8.0 ms to 4.6 ms per step over two runs | Done | `play/src/people.js` | pushed |

| 150 | Settings panel: motion (full or reduced) and volume, saved to browser storage. Reduced motion turns off the camera shake and hit-stop added earlier | Done | `play/index.html`, `play/src/main.js`, `play/src/world.js` | pushed |
| 151 | Three checks: reduced motion blocks trauma, settings persist, volume applies | Done | `tools/test.mjs` | pushed |

| 152 | Pause: a button and Space, freezing the clock, waves, economy and units. Choosing a speed unpauses | Done | `play/index.html`, `play/src/main.js`, `play/src/sim.js` | pushed |
| 153 | Two checks: pause freezes the simulation, unpausing resumes it | Done | `tools/test.mjs` | pushed |

| 154 | Voice lines duck the ambience bed for the length of the clip, through a dedicated node between the bed and the effects bus | Done | `play/src/world.js` | pushed |
| 155 | Two checks: the duck node exists, and a voice line triggers exactly one duck for the clip's duration | Done | `tools/test.mjs` | pushed |

| 156 | Fixed: the ground was near-black. The texture I generated was a full dark colour, multiplied against an already dark biome tint. Regenerated as a near-white detail map (86% brightness) so the biome colour sets the hue and the map only adds grain | Done | `play/assets/textures/ground.png` | pushed |
| 157 | A check asserts the ground map stays a light detail map above 50% brightness | Done | `tools/test.mjs` | pushed |

| 158 | Mill: a thirteenth zone, unlocked after two farms, that raises every farm's output by 15% a mill up to four. Uses the Quaternius windmill from the archery-progression kit | Done | `play/src/config.js`, `play/src/sim.js` | pushed |
| 159 | Mill has its own hotkey (m) and a sail icon rather than borrowing the house | Done | `play/src/config.js`, `play/src/icons.js` | pushed |
| 160 | Two checks: the mill places and builds, and it measurably raises farm output | Done | `tools/test.mjs` | pushed |

| 161 | Age 2 now rebuilds the town: 26 SecondAge models added and every zone carries a second model set. Reaching the second age swaps the centre, houses, farms, storage, market, barracks, archery range, walls and towers | Done | `play/src/config.js`, `play/src/sim.js` | pushed |
| 162 | Three checks: the advance reaches age 2, the centre swaps to a SecondAge model at runtime, and all nine second sets point at SecondAge models | Done | `tools/test.mjs` | pushed |

| 163 | Temple: a fourteenth zone, unlocked at 25 people, raising town happiness by 8 (more at higher tiers). FirstAge and SecondAge models from the same kit | Done | `play/src/config.js`, `play/src/sim.js` | pushed |
| 164 | Two checks: the temple places and builds, and it measurably lifts happiness | Done | `tools/test.mjs` | pushed |

| 165 | Re-verified after four economy changes (gold mine, mill, temple, age-2 rebuild): mission 5 still completes on day 4 and mission 13 on day 10, unchanged, so the additions neither broke the campaign nor trivialised it | Verified | — | pushed |

| 166 | Fixed: the lumber camp was rendering as a house. Its model list pointed at the house models, so every lumber camp in every screenshot was a cottage | Done | `play/src/config.js` | pushed |
| 167 | Housing now uses three shapes per age, picked by a hash of the cell, so a street is not one building repeated | Done | `play/src/config.js`, `play/src/sim.js` | pushed |
| 168 | Fixed: the housing age-2 set and variants had landed on the lumber entry, so houses never swapped at age 2 either | Done | `play/src/config.js` | pushed |

| 169 | Three checks over the zone catalogue: every model a zone names is loaded, the centre's is loaded, and no zone is built from the housing models. Proven by reintroducing the lumber-as-house bug and the missing-model case | Done | `tools/test.mjs` | pushed |

| 170 | Interactive QA pass with rendering on: mission 3 played from dusk into night, enemies spawned, no console errors, and the screenshot confirmed the log-pile lumber camp and three house shapes | Verified | — | pushed |
| 171 | Garrison re-checked after the QA run showed no soldiers: a built barracks raises four at night. The earlier zero was a barracks still under construction, not a fault | Verified | — | pushed |

| 172 | Real faces: the hood was a solid dome with no face. A head is now cut from the base character by bone weight — vertices the Head bone drives — and grafted onto every human, tinted to skin. A bounding-box cut had dragged the arms in; the skin weights do not | Done | `play/src/world.js` | pushed |
| 173 | Enemies are real creatures: Wolf for raiders, Fox for swarms, Husky for beasts, Bull for brutes. Only the flier keeps the floating shape | Done | `play/src/config.js` | pushed |
| 174 | Fixed: the hero was a sphere. It is a rigged ranger in the class colour, 65 bones | Done | `play/src/hero.js` | pushed |
| 175 | Exploration sites are real objects — a crate stack, a mountain, a barrel, a mine mouth — each on a coloured finder ring | Done | `play/src/hero.js` | pushed |
| 176 | Fixed: walls could not be rotated. The R key was consumed by the hero ability branch before the brush-rotate line was ever reached. R now rotates the armed brush and only casts when nothing is armed; a duplicate Space handler is gone | Done | `play/src/main.js` | pushed |
| 177 | Four checks: heads carry skin not clothing, enemies are not one blob, the hero is rigged, and the site props load | Done | `tools/test.mjs` | pushed |

| 178 | Audit of input collisions: the watchtower shared hotkey `0` with the gold mine so it was unreachable, WASD panned the camera as well as driving the hero, and camera rotation was on q/e which the ability handler swallowed. All three fixed: tower on `o`, arrows pan, `[` `]` rotate | Done | `play/src/config.js`, `play/src/world.js`, `play/src/main.js` | pushed |
| 179 | Camera: zoom range 12–260 m widened to 8–400 m, on-screen +/− buttons, arrow-key panning, and `[` `]` rotation | Done | `play/src/world.js`, `play/index.html` | pushed |
| 180 | Fluid motion: a villager within 42 m animates every simulation step again instead of every second one, which is what the earlier performance throttle cost | Done | `play/src/people.js` | pushed |
| 181 | Soldiers muster from their barracks and archery range, not out of the town centre. Barracks unlock at eight people instead of after the first night, so there can be soldiers on night one | Done | `play/src/sim.js`, `play/src/config.js` | pushed |
| 182 | Villagers go inside at night and come back out at dawn. Measured: 28 outside by day, 14 at night with 17 sheltered, 31 outside again at dawn | Done | `play/src/people.js` | pushed |
| 183 | Seven checks cover the above: sheltering, the dawn return, a barracks raising soldiers within 14 m of itself, zoom range, rotation, arrow panning, and WASD not panning | Done | `tools/test.mjs` | pushed |

| 184 | Every binding now lives in one table in `main.js` (`CONTROLS`, `ABILITY_KEYS`) instead of being scattered through the key handler, so a duplicate is visible rather than buried | Done | `play/src/main.js` | pushed |
| 185 | A check reads the table, the zone catalogue, the ability sets, the hero keys and the camera keys, and fails if any key is claimed twice. It caught the ability grouping immediately, which is the proof it is live | Done | `tools/test.mjs` | pushed |
| 186 | The new-map button wore the same ⟳ glyph as rotate-brush; it has its own now | Done | `play/index.html` | pushed |
| 187 | Fixed: the README listed WASD as camera panning and did not mention the tower, temple or mill hotkeys. The controls table is regenerated from the real bindings | Done | `README.md` | pushed |
| 188 | The release pipeline pointed `app_src` at `docs/play`, which holds the landing page, and asked the kit to deploy over a root that Pages already serves. It now builds `play` and does not deploy | Done | `.github/workflows/build-apps.yml` | pushed |

| 189 | Fixed: `Build + deploy` failed at startup on every push. The kit's screenshot job declares `actions: write`, and a reusable workflow cannot exceed its caller, so GitHub rejected the call before any job began. The caller now grants it | Done | `.github/workflows/build-apps.yml` | pushed |
| 190 | The pipeline builds and releases again: `app-latest` carries Veldra-linux, Veldra-portable.exe and Veldra.apk, from the same commit as the deployed game | Verified | — | pushed |

| 191 | Villagers have roles. One in four is a child — smaller, faster, and they only play near the centre. Adults walk to a built workplace and work a shift there, using the Interact clip, instead of drifting at random | Done | `play/src/people.js` | pushed |
| 192 | Jobs follow what the town has built: lumber camp, quarry, mine, farm, gold mine, warehouse, market, barracks and archery range. Wandering is the last branch, reached only when nothing is built | Done | `play/src/people.js` | pushed |
| 193 | Recruits walk to a barracks or archery range when the garrison is under strength, so soldiers are raised by people going to train | Done | `play/src/people.js`, `play/src/sim.js` | pushed |
| 194 | Six checks: children exist and are smaller, adults take jobs, nothing built means wandering, a workplace is taken, children never take a job | Done | `tools/test.mjs` | pushed |

| 195 | Asset audit across both repos: 783 models available, 86 in the game. Found 55 unused in the game's own kit, including tier models the config was silently missing | Done | — | pushed |
| 196 | Fixed: market and archery range used their level-1 model for all three tiers. The kit ships Level2 and Level3; the config never referenced them | Done | `play/src/config.js` | pushed |
| 197 | Fixed: storage tier 3 fell back to level 2 because the kit spells the file `Storage_FirstAge_Leve3`. The misspelling is now used deliberately | Done | `play/src/config.js` | pushed |
| 198 | Fixed: watchtower tier 3 fell back to level 2 | Done | `play/src/config.js` | pushed |
| 199 | Farms use the wheat models, so a working farm shows crops | Done | `play/src/config.js` | pushed |
| 200 | Scenery varies: two tree shapes plus a tree group, two rock shapes plus a rock group, and distant mountains. A forest was one tree copied forty times | Done | `play/src/world.js` | pushed |
| 201 | A check fails if a zone whose kit has a model per tier reuses one | Done | `tools/test.mjs` | pushed |

| 202 | Wonder: a fifteenth zone, unlocked in Age 2, costing 400 wood, 400 stone and 250 gold. It lifts happiness by 12 and every output by 10%, doubling to 20% with a second wonder | Done | `play/src/config.js`, `play/src/sim.js` | pushed |
| 203 | The unlock table gained an `age` rule, so a zone can be gated on the town's age rather than its population | Done | `play/src/sim.js` | pushed |
| 204 | Three checks: the wonder is locked until Age 2, it places and builds, and it raises every output (4.05 to 4.46 food/s) | Done | `tools/test.mjs` | pushed |

| 205 | Downloaded the KayKit Medieval Hexagon pack (CC0, 221 models, glTF) from its public repository and added it to the kit library with an ASSET.md and a catalog row | Done | `GAMEASSETS/kits/kaykit-medieval-hexagon` | pushed |
| 206 | Iron is the fifth resource: HUD chip, starting stock, storage cap and save round trip | Done | `play/src/index.html`, `play/src/sim.js` | pushed |
| 207 | Iron mine zone produces iron at 0.18/s from a rock site | Done | `play/src/config.js` | pushed |
| 208 | Forge zone: consumes 0.12 iron/s and returns 0.45 gold/s, and gives every soldier +20% damage per forge. Measured 4.8 iron to 18 gold over 40 s, and nothing at all when the iron runs out | Done | `play/src/config.js`, `play/src/sim.js` | pushed |
| 209 | Well zone: cheap early happiness, +4, unlocked at eight people | Done | `play/src/config.js`, `play/src/sim.js` | pushed |
| 210 | Five checks over the new zones: they place, they build, the mine produces iron, the forge converts, and it earns nothing dry | Done | `tools/test.mjs` | pushed |

| 211 | Twenty-three kits staged (1.4 GB unpacked). No FBX converter was installed, so FBX2glTF 0.9.7 was fetched from npm and used to convert what mattered | Done | — | pushed |
| 212 | The lumber camp was a pile of logs because no lumber building existed. The Quaternius Medieval Village pack has a Sawmill; it is converted and in use | Done | `play/assets/models/village_Sawmill.gltf` | pushed |
| 213 | The forge now uses the same pack's Blacksmith instead of the KayKit one, so it matches the town's art | Done | `play/src/config.js` | pushed |
| 214 | Four more house shapes from the same pack, so a street has seven possible buildings | Done | `play/src/config.js` | pushed |
| 215 | Ore props converted: iron, copper and gold ore, a debris pile, a shovel, a cave boulder | Done | `play/assets/models/ore_*` | pushed |
| 216 | Two monsters from the Bestiary, Imp and Puglin, and two skeletons from KayKit, join the horde | Done | `play/src/config.js` | pushed |
| 217 | The KayKit rig is a second skeleton with its own clip vocabulary. Its animations load under a `kk:` prefix and the animator falls back to them | Done | `play/src/world.js`, `play/src/anim.js` | pushed |
| 218 | Each hero class now has its own body: Warden a Ranger, Bastion a Knight, Ember a Mage | Done | `play/src/config.js`, `play/src/hero.js` | pushed |
| 219 | Fixed: iron showed as NaN. `initSim` carried its own copy of the starting stock, which predated iron. One definition now feeds both, and storage caps derive from the resource list | Done | `play/src/sim.js` | pushed |
| 220 | Two checks: every resource is a finite number, and every resource has a storage cap. The second found iron had no cap at all | Done | `tools/test.mjs` | pushed |

| 221 | Third age: no third-age set exists in any pack, so Age 3 is the age of stone. The Kenney Castle Kit (CC0, 76 models, glTF) supplies a keep, castle walls, gates and towers; the centre, walls, gates and watchtowers swap when the age completes | Done | `play/src/config.js`, `play/src/sim.js` | pushed |
| 222 | The age advance generalises: `agePlan()` picks the next age's cost and duration, and the button reads "Enter Age 3" once the second age is done | Done | `play/src/sim.js`, `play/src/main.js` | pushed |
| 223 | Fixed: two model names were duplicated in the load list, so the map held 136 entries for 138 names. A check now fails on any duplicate | Done | `play/src/world.js`, `tools/test.mjs` | pushed |
| 224 | Two checks: a third age with castle models exists, and advancing reaches it | Done | `tools/test.mjs` | pushed |

| 225 | Demo checked end to end: free play boots, 3 sites render, 136 models and 68 clips load, no console errors — only WebGL performance warnings from the software renderer | Verified | — | pushed |
| 226 | Fixed: the on-screen hint still said right-drag pans and never mentioned the arrow keys, `[` `]` or `R`. It now matches the binding table | Done | `play/index.html` | pushed |
| 227 | The castle kit ships in a bright faction blue that clashed with the town. The palette's blue family is remapped to warm grey, and age-3 pieces carry a stone tint | Done | `play/assets/models/Textures/colormap.png`, `play/src/sim.js` | pushed |

| 228 | The four remaining converted buildings are in use as tier-1 shapes: the Inn is the market, the Bell Tower is the temple, the village Mill is the mill, and the Stable joins the house variants | Done | `play/src/config.js` | pushed |

| 229 | Fixed: villagers and enemies rendered as black silhouettes. Every kit ships `metalness 1`, and a metal with no environment map to reflect is black. Materials are now metalness 0, roughness 0.9 at load | Done | `play/src/world.js` | pushed |
| 230 | Fixed: the hero lay on the ground. The KayKit rig keeps its Z-up to Y-up correction on a bone called `root`, and the animation mixer wrote a Z-up value back onto it. That bone is held upright after every update | Done | `play/src/anim.js` | pushed |
| 231 | Fixed: the hero was twice the height of a villager. `fitCharacter` measured the skeleton, and the KayKit skeleton stops at the neck, so the model came out at 4.1 m against a villager's 2.1 m. The taller of skeleton and bounding box is used now | Done | `play/src/world.js` | pushed |
| 232 | Three checks: a playing clip leaves the character upright, no model is left fully metallic, and the hero is the same size as a villager | Done | `tools/test.mjs` | pushed |

| 233 | Act transitions: the fifteen missions are grouped into four acts, each with a name and a line. A mission that opens an act shows its title card, and the campaign picker lists missions under their act | Done | `play/src/missions.js`, `play/src/main.js` | pushed |
| 234 | Two checks: every mission belongs to exactly one act, and every act has a name and a line | Done | `tools/test.mjs` | pushed |

| 235 | Fixed: every character was dark because of my own normal-map strip. Removing images without reindexing left each base colour pointing at image 0, a roughness map. The four outfits and both head sources were restored from the kit and re-stripped properly: material slots dropped first, then textures and images rebuilt with a correct remap | Done | `play/assets/models` | pushed |
| 236 | Fixed: the grafted head sampled the hair texture. Its material now points at the skin base colour | Done | `play/assets/models/Superhero_*` | pushed |
| 237 | The Bestiary monsters carried 1×1 placeholder textures from the FBX conversion. They use the kit's real base colour now | Done | `play/assets/models/mon_*` | pushed |
| 238 | A check fails if any base colour falls back to a normal or roughness image — the exact signature of the bug | Done | `tools/test.mjs` | pushed |

| 239 | Music: a recorded town theme (18.9 s, OGG, CC0) from the zuujis-cc0 OpenGameArt mirror plays under the procedural bed, through the same gain and filter, so mood and ducking apply to both | Done | `play/assets/audio/music/town.ogg`, `play/src/world.js` | pushed |
| 240 | Two checks: the town theme decodes, and it is actually playing under the bed | Done | `tools/test.mjs` | pushed |

| 241 | ffmpeg-static 7.0.2 (libvorbis) installed with npm, no system package needed, so audio can be encoded here | Done | `tools/tovorbis.py` | pushed |
| 242 | Every sound in the game re-encoded to OGG VBR at a quality per kind — sfx 2, voice 3, ambience 2, music 4. 76 files, 4.1 MB to 3.3 MB, all 35 buffers still decode | Done | `play/assets/audio` | pushed |
| 243 | The five uploaded sound packs converted to OGG VBR in the kit library: 491 files, 258.3 MB to 17.7 MB, with an OGG.md manifest in each kit | Done | `GAMEASSETS/kits/*/ogg` | pushed |
| 244 | The conversion is reproducible: `tools/tovorbis.py` for the game, `tools/packconv.py` for the packs, and `docs/AUDIO-CONVERSION.md` for the settings and the numbers | Done | `tools/`, `docs/AUDIO-CONVERSION.md` | pushed |

| 245 | Nine more packs converted: 891 files, 355 MB to 41.8 MB. Library now holds 1382 files across fourteen kits at 59.5 MB | Done | `GAMEASSETS/kits/*/ogg` | pushed |
| 246 | The converter learned two rules: skip `__MACOSX` resource forks, which were counting as failures, and leave an already-OGG source alone below 400 KB rather than re-encode a lossy file for almost no gain | Done | `tools/tovorbis.py` | pushed |

| 247 | Two medieval music packs installed and converted: 32 tracks, the RandomMind set plus the tavern and castle set. 2 MP3s encoded, the rest already OGG and left untouched | Done | `GAMEASSETS/kits/medieval-*` | pushed |
| 248 | Four tracks wired into the game: market day for the day, the old tower inn for night and dusk, battle for a night with the horde on the field, and a victory jingle when a mission ends. 3.6 MB total | Done | `play/assets/audio/music`, `play/src/world.js` | pushed |
| 249 | The mood-to-track mapping is a pure function, so it is checked without a live audio device. Headless Chrome throws AudioContext renderer errors when sources switch rapidly, which made the live test flaky rather than wrong | Done | `play/src/world.js`, `tools/test.mjs` | pushed |

| 250 | Fixed: villagers lay horizontal. My earlier root-bone fix forced it to identity for every rig, and the villager rig needs its own quarter-turn bind pose. The animator now restores each rig's own bind rotation | Done | `play/src/anim.js` | pushed |
| 251 | Villagers use flat cloth colours instead of the peasant atlas, which is mostly empty padding and sampled dark. Heads use a flat skin tone; the eye meshes keep their texture | Done | `play/src/people.js`, `play/src/world.js` | pushed |
| 252 | A check that every rig — peasant, ranger, knight, skeleton — has a vertical bone span above 0.9 with a clip playing, which is what "standing" means numerically | Done | `tools/test.mjs` | pushed |

| 253 | Facing verified rather than assumed: with no rotation, the peasant, knight and skeleton all look toward +Z, which is what `atan2(dx, dz)` already turns them by. No facing bug | Verified | — | pushed |
| 254 | Villagers keep their outfit textures. A standalone render showed the texture is correct; the flat-colour change was a fix for a problem the lighting had caused | Done | `play/src/people.js` | pushed |
| 255 | Fixed: every grafted head was a bald dome. The base character's hair mesh is named `Hair`, my detail filter missed it, so the hair was painted skin and covered the head. Hair keeps its own texture, eyes keep theirs, only skin is flat | Done | `play/src/world.js` | pushed |
| 256 | The base character's eye and brow meshes are skinned, not plain meshes, so the earlier static-mesh branch never fires. Three parts graft per head: hair, eyes, and the head skin | Done | `play/src/world.js` | pushed |

| 257 | Defeat music wired: the defeat theme plays when the town centre falls or the nights run out. Five tracks now load and decode | Done | `play/src/main.js`, `play/assets/audio/music` | pushed |

| 258 | The last four unused models are in use: walls grow a tower at tiers 2 and 3 (`WallTowers_FirstAge`, `WallTowers_SecondAge`) and the gate becomes a tower house at tiers 2 and 3. No model in the set is now unreferenced | Done | `play/src/config.js` | pushed |
| 259 | A check that every model named by a zone actually loads, so a typo in a model name fails the suite instead of showing an empty plot | Done | `tools/test.mjs` | pushed |

| 260 | Whole-set material audit: all 136 models, 616 meshes checked for metalness, a base colour falling back to a normal map, glow and unwanted transparency. None found | Verified | `tools/test.mjs` | pushed |
| 261 | The flat-colour models — Wolf, Fox, Bull, and the Quaternius village buildings — carry correct palettes per part. A crude "is any material black" check flagged their nose and hoof accents, which are meant to be near-black; the check was dropped as noise | Verified | — | pushed |

| 262 | Fixed: the README claimed eleven zone types. There are eighteen; the line now lists all of them in unlock order | Done | `README.md` | pushed |
| 263 | A check reads the README and fails if its zone count does not match `ZONES`, so the front page cannot drift again | Done | `tools/test.mjs` | pushed |

| 264 | Backlog re-audited against the code. Six items listed as open were already done — story layer, mill, iron and gold mines, temple, well, third age, tests, CI, interface icons. It now ranks fourteen open items by severity and effort, with an order of work | Done | `docs/BACKLOG.md` | pushed |

| 265 | Seeded villager wander: every choice a villager makes draws from a stream reseeded from `sim.seed`, so `?seed=` now reproduces the crowd as well as the map. Idle positions, walk speed, bob and job choice are all on that stream | Done | `play/src/people.js`, `play/src/sim.js` | pushed |
| 266 | The remaining gameplay randoms moved to the seeded stream: a cache's resource, wave edge offsets, and where a garrison musters. Audio pitch, animation phase and camera trauma stay unseeded, because none of them changes the outcome of a run | Done | `play/src/sim.js` | pushed |
| 267 | Ranged attacks are visible: archers and towers put a tracer in the air on a fixed cadence. One cylinder geometry is shared by every shot, so the effect adds no texture and no measurable weight | Done | `play/src/fx.js`, `play/src/sim.js` | pushed |
| 268 | Difficulty tiers: Easy, Normal and Hard as a budget and power multiplier over the horde, chosen at start from `?diff=`, kept in settings, carried in a save, and shown on the build stamp. A run in progress takes a change from the next night | Done | `play/src/config.js`, `play/src/sim.js`, `play/src/main.js`, `play/src/save.js`, `play/index.html` | pushed |
| 269 | Fixed: placement charged nothing. Every zone's catalogue price was displayed and refunded in half on demolish, but no code path deducted it, so the whole economy was optional. Placement now charges the price less the Masonry discount and refuses when the stock is short | Done | `play/src/sim.js` | pushed |
| 270 | Fixed: a second run in the same page inherited the first one's kills, age, research, cards, messages and pins. Missions 10 and 13, both kill objectives, completed on carried-over kills. `initSim` now resets every field a run owns | Done | `play/src/sim.js` | pushed |
| 271 | A restore replays a paid-for town without charging for it again, so a save cannot be refused its own buildings | Done | `play/src/sim.js`, `play/src/save.js` | pushed |
| 272 | `tools/headless-checks.mjs`: sixteen checks that need no browser — seed reproduction, horde scaling per tier, placement cost, refused placement, restore without a second charge, a clean second run, arrows in the air, and a save round trip that carries its difficulty. One second, one dependency, `npm run check` | Done | `tools/headless-checks.mjs`, `package.json` | pushed |
| 273 | `tools/missions.mjs`: a scripted player that plays every campaign mission against the real simulation in Node, with a trace, a refusal report, difficulty and free-build switches, and a non-zero exit when a mission is unwinnable | Done | `tools/missions.mjs`, `tools/three-loader.mjs`, `package.json` | pushed |
| 274 | All fifteen missions played on all three tiers: fifteen wins at each. Results and six findings in `docs/PLAYTEST.md`; the three balance findings are ranked in the backlog | Done | `docs/PLAYTEST.md` | pushed |
| 275 | A headless job in the test workflow runs the sixteen simulation checks and the campaign playthrough before the browser suite, so a mission that stops being winnable fails CI in ten seconds rather than after a browser boot | Done | `.github/workflows/test.yml` | pushed |

| 276 | Character appearance confirmed on screen: the villagers were bald. The cause is in the art, not the code — no model in the kit carries hair geometry. The base character ships eyes, brows and a bald skull, and the only hair materials in the set are the ones the brows use | Found | — | pushed |
| 277 | Hair, built from the skull: the head triangles above a hairline set from the eye box are taken from the grafted head, grown sideways five per cent and drawn in one of six tones per villager. It carries the head's own skin weights, so it follows the Head bone, and it adds no asset and no texture | Done | `play/src/world.js`, `play/src/people.js` | pushed |
| 278 | A check renders nothing but reads the real models: both peasants are built through the live graft path, and the result must carry a hair cap of more than 300 triangles that reaches the crown. Twenty headless checks in total | Done | `tools/headless-checks.mjs` | pushed |

| 279 | The browser suite caught three things the hair cap and paid placement moved: the villager and ranger part counts each rise by one for the cap, three production blocks placed after stepping had already spent their stock on upgrades, and one of those blocks was reading a stopped clock after the centre fell. All three were fixture faults, all three fixed; the suite is 111 of 111 again | Done | `tools/test.mjs` | pushed |
| 280 | The build stamp carries the version, `v0.8.1 · 2026-12-21`, so a page served from a browser cache is visible on screen rather than looking like an unfixed bug | Done | `play/src/main.js` | pushed |

| 281 | Character appearance confirmed on screen at `v0.8.1`: the villagers carry hair, and the earlier report of bald heads was a cached page from before the fix. The first item on the ranked list is closed | Verified | — | pushed |

| 282 | Population growth halved: 1 person per 12 s instead of 6. Both population objectives now finish one day inside their night limit instead of two days outside it | Done | `play/src/config.js` | pushed |
| 283 | The campaign escalates by act: a pressure multiplier of 0.95, 1.05, 1.2 and 1.25 on the night's budget, on top of the difficulty tier, so act four is a siege at any setting. The campaign growth curve rises from 1.34 to 1.5 | Done | `play/src/config.js`, `play/src/sim.js` | pushed |
| 284 | Fixed: the act pressure read `ACT_PRESSURE[act]` with the act object rather than its id, so it resolved to nothing and every act weighed the same. A check now compares the first act's night against the fourth's | Done | `play/src/sim.js` | pushed |
| 285 | Fixed: automatic upgrades spent the stock a player was saving for the next age, because the reserve was hardcoded to the second age. The reserve now follows `agePlan()`, so it holds at the third age too. The third age also comes down to 500 wood, 420 stone, 300 gold | Done | `play/src/sim.js`, `play/src/config.js` | pushed |
| 286 | Fixed: a `hold` objective read centre hit points after the dawn repair, so it measured survival rather than damage. The dawn reading is taken first and handed to `checkObjective`, and the repair is 6% instead of 12% | Done | `play/src/sim.js`, `play/src/missions.js` | pushed |
| 287 | The finale asks for the third age instead of the second, which it had already asked for in mission 5. Mission 15 now runs to its seventh night of eight and arrives with 2193 of 3000 | Done | `play/src/missions.js` | pushed |
| 288 | Replayed the campaign after the balance pass: fifteen of fifteen at Easy and Normal, thirteen of fifteen at Hard, with the centre taking damage in the last act at every tier | Verified | `docs/PLAYTEST.md` | pushed |

| 289 | Events: a dawn can ask a question instead of offering a research card. Three events — a refugee caravan (food for people), an envoy (a share of the stock for a smaller night), and a trader (stone for wood, or gold for iron). All three are data plus one `apply`, seeded from the run, and the clock waits for the answer | Done | `play/src/events.js`, `play/src/sim.js` | pushed |
| 290 | Events share the draft panel, so a dawn has one place to be answered. The panel's title and subtitle are set per mode; the event's options are drawn as cards and the click resolves the choice | Done | `play/src/main.js`, `play/index.html` | pushed |
| 291 | A tribute covers one night only: the multiplier is consumed when the wave spawns, and the dusk preview shows the same number the night will bring | Done | `play/src/sim.js` | pushed |
| 292 | The playthrough harness answers events the way a careful player would and reports how many a mission brought. The browser suite checks the panel, the choices, the cost and the resume, at 116 checks | Done | `tools/missions.mjs`, `tools/test.mjs` | pushed |

| 293 | Trees and rocks are finite. A lumber camp draws on the trees within 14 m, a quarry on the rocks; each node carries a fixed number of seconds of full output, the nearest goes first, and the shell is hidden from the world as it is taken. Output falls as the ring empties, counted twice a second rather than every tick | Done | `play/src/sim.js`, `play/src/world.js`, `play/src/config.js` | pushed |
| 294 | Gold and iron follow seams, so they do not deplete. Only the surface is finite, which keeps the two resources the ages depend on out of a system that would have starved them | Done | `play/src/config.js` | pushed |
| 295 | `hideNode` and `nodesNear` in the world, so a footprint cleared for a building and a node taken by a camp are the same operation | Done | `play/src/world.js`, `play/src/sim.js` | pushed |
| 296 | The playthrough harness lays out the node field the renderer would scatter, sites harvesting zones on the ground they work, and counts output at the zone's own yield. Without it the campaign was being played against an economy that does not exist | Done | `tools/missions.mjs` | pushed |
| 297 | The finale opens on a town that has already been built once: 600 wood, 500 stone, 400 gold, 400 food and 24 people, and it runs for nine nights on a temperate map instead of eight on the blighted one | Done | `play/src/missions.js` | pushed |
| 298 | Four depletion checks: a camp with trees produces, a camp without them produces nothing, trees are consumed, and a worked-out node leaves the world. Thirty-five headless checks in total | Done | `tools/headless-checks.mjs` | pushed |

| 299 | A market day: a fourth event, offered only once a market stands. Timber, grain or stone change hands for gold, or the stores are kept. The market now creates a decision rather than only a rate | Done | `play/src/events.js` | pushed |
| 300 | Fixed: an event that gives a resource clamped the stock down when it already sat above the storage cap, so selling timber could cost gold. A trade now never takes anything away | Done | `play/src/events.js` | pushed |
| 301 | Two checks: a market day never rolls without a market, and a trade moves the stock it says it does. Thirty-eight headless checks | Done | `tools/headless-checks.mjs` | pushed |

| 302 | Campaign comfort: an objective can carry a `hold`, the number of dawns the town must live through before the objective is read at all. Six missions carry one — Kindling, Timber and Nail, Ashfall, Eclipse, The Broken Oath and City of Walls — so a town that raises its walls in two days still has to hold them for the rest of the mission | Done | `play/src/missions.js` | pushed |
| 303 | The card says what the hold is: "Reach 30 people, held 3 nights". Without it the objective reads as met while the mission continues | Done | `play/src/missions.js` | pushed |
| 304 | Replayed: fifteen of fifteen at Easy and Normal, thirteen of fifteen at Hard, which loses Ashfall and The Broken Oath on the night before their hold is satisfied | Verified | `docs/PLAYTEST.md` | pushed |
| 305 | Two checks for the rule: an objective with a hold is not read before its dawn, and the card text carries it. Forty headless checks | Done | `tools/headless-checks.mjs` | pushed |

| 306 | A kill quota follows the tier that brings the night: 49 on Easy, 70 on Normal, 95 on Hard for the same mission, so clearing it takes the same number of nights on all three. The card and the playthrough table both show the tier's number | Done | `play/src/missions.js`, `play/src/main.js`, `tools/missions.mjs` | pushed |
| 307 | Two checks: the quota scales with the tier, and sixty kills clears it on Easy but not on Hard. Forty-two headless checks | Done | `tools/headless-checks.mjs` | pushed |

| 308 | Migration: a town below 30 happiness loses one person every 18 s to the road, not only to hunger. The first departure is announced once, and the flag clears when the mood recovers | Done | `play/src/sim.js`, `play/src/config.js` | pushed |
| 309 | A save that fails now says so. A full browser store raises a warning the first time and suggests exporting the run; before this, an autosave that failed looked like an autosave that worked | Done | `play/src/save.js` | pushed |
| 310 | Three checks: a happy town grows, an unhappy one loses people, and the departure is announced. Forty-five headless checks | Done | `tools/headless-checks.mjs` | pushed |

| 311 | Weather and seasons: a season is four days, spring to winter, and winter costs half again as much food. Rain is rolled at dawn from the run's own stream — three dawns in ten, one in eight in winter — and while it falls a tower and an archer see 80% of their range and the night is a tenth shorter | Done | `play/src/config.js`, `play/src/sim.js` | pushed |
| 312 | The HUD states both: the day reads "Day 7 · Autumn" and the phase reads "NIGHT · RAIN", so a shorter night and a shorter sight have a visible cause | Done | `play/src/main.js` | pushed |
| 313 | A save carries its season and its weather, so a run resumed in the rain is still raining | Done | `play/src/save.js` | pushed |
| 314 | Four checks: the year turns every four days, winter costs more food, rain shortens the sight, and a rainy night is shorter. Forty-nine headless checks | Done | `tools/headless-checks.mjs` | pushed |
| 315 | Replayed: fifteen of fifteen at Easy and Normal, twelve of fifteen at Hard, which loses Ashfall, The Broken Oath and The Gate on the last night of their hold | Verified | `docs/PLAYTEST.md` | pushed |

| 316 | Beast lairs: three nests on the map, drawn from the run's stream, each adding six of horde budget to every night until the hero stands on it. Clearing one pays experience and says so. The campaign opens them by act — one in the first, three from the third — so a first-night tutorial is not a siege | Done | `play/src/sim.js`, `play/src/config.js` | pushed |
| 317 | A lair costs no asset: the map marks it with the ring the effects module already draws, and the HUD counts nothing new. The lair's own weight is a ring on clear and an experience award | Done | `play/src/sim.js` | pushed |
| 318 | Four checks: every lair adds to the night, a lair is cleared by standing on it, the clearing is announced, and the difficulty tiers still separate with lairs counted | Done | `tools/headless-checks.mjs` | pushed |
| 319 | Replayed: fifteen of fifteen at Easy and Normal, twelve of fifteen at Hard. The playthrough harness now walks the hero out to a nest by day, which is what the lairs ask of a player | Verified | `docs/PLAYTEST.md` | pushed |

| 320 | Repo weight, first pass: the ten large character textures were 4096 and 2048 pixel PNGs and all opaque, so they were re-encoded as JPEG at quality 88 and the eight glTF files that point at them were rewritten to match. Textures fall from 22.7 MB to 3.6 MB | Done | `play/assets/models/` | pushed |
| 321 | Every glTF is written minified, which takes the JSON from 41.6 MB to 38.2 MB without touching a byte of geometry | Done | `play/assets/models/` | pushed |
| 322 | The repository stands at 78 MB against a 60 MB release gate, down from 93 MB. What is left is geometry: 99 glTF files carry their buffers as base64, which is a third larger than the binary it encodes, and Draco would cut the meshes themselves | Open | — | pushed |

| 323 | A boss on every fifth night: a knight that went over, 420 hit points and 22 damage, arriving outside the night's budget with its own line. It gives the late nights a centre of gravity and gives Siege Bolts something to be about | Done | `play/src/config.js`, `play/src/sim.js` | pushed |
| 324 | Fixed: Siege Bolts listed `cyclop`, `scolitex` and `boss` among the units it triples damage against, and only `brute` of those existed. The list is now the two units that are actually large | Done | `play/src/sim.js` | pushed |
| 325 | Fixed: Ember Sight promised the spawn edge at dusk and never showed one — the edge was rolled when the wave spawned. The edge is decided at dusk now, so the research tells the truth and the night keeps it | Done | `play/src/sim.js` | pushed |
| 326 | Five checks: no boss on an ordinary night, one on the fifth, one on the tenth, the edge decided at dusk, and Ember Sight naming it before the night. Fifty-seven headless checks | Done | `tools/headless-checks.mjs` | pushed |

| 327 | Fixed: Signal Fires promised a garrison that reinforces twice as fast and nothing read it. The muster now runs every 2.5 s with it instead of every 5 | Done | `play/src/sim.js` | pushed |
| 328 | A check that every research unlock is read by the simulation: each effect must appear as a modifier read, a `mods()` read, or a special case in `takeCard`. Twenty-three effects, all live, and the next dead one fails the suite instead of shipping | Done | `tools/headless-checks.mjs` | pushed |

| 329 | A zone that names what it needs now needs it: a lumber camp will not stand without a tree in reach, a quarry without rock. The catalogue has carried `needs: forest` and `needs: rock` since the first build and nothing read them, so a camp could stand on bare ground and produce nothing with no explanation. The ghost preview shows the refusal before the click | Done | `play/src/sim.js` | pushed |
| 330 | The refusal says why: "A Lumber Camp needs trees in reach", rather than the generic clear-ground line | Done | `play/src/sim.js` | pushed |
| 331 | Fixed in the playthrough harness: a population objective added a housing zone every decision, because it counted zones where the game builds houses. A town of fifty-six houses and two lumber camps came out of it | Done | `tools/missions.mjs` | pushed |
| 332 | Three checks: a camp is refused without its ground, allowed with it, and the rule is skipped in a world with no scenery. Sixty-one headless checks | Done | `tools/headless-checks.mjs` | pushed |

| 333 | The palette reads its categories: every zone has carried `cat` since the first build and the palette listed all eighteen in catalogue order. It is two sections now, Economy and Military, sorted rather than labelled — the catalogue order interleaves the two | Done | `play/src/main.js`, `play/index.html` | pushed |
| 334 | `rotatable` was the other unread field: R turned anything, including a farm, whose footprint then swapped under the ghost. Only a building that says it turns will turn, a new selection starts square, and the refusal says so | Done | `play/src/main.js` | pushed |
| 335 | Six checks: the palette is split in two, every entry knows its category, a farm does not turn and a wall does; and headless, every zone declares a category and only a long footprint may turn. 120 in the browser, 63 headless | Done | `tools/test.mjs`, `tools/headless-checks.mjs` | pushed |

| 336 | The texture pack unpacked and catalogued: eight 7z volumes joined and extracted, 1982 images in four categories, 827 MB. Ten sprites were taken into the repository at 270 KB total, each resized to 256 pixels or less, and the rest are catalogued with the reason each was left out | Done | `docs/TEXTURES.md`, `play/assets/textures/fx/` | pushed |
| 337 | The effect layer draws from the pack: ability rings are additive sprites, one per hero class; a hit is a star, a death a splat. Every sprite is optional and the geometry fallback is still there, so a missing texture costs a look rather than a run | Done | `play/src/fx.js`, `play/src/world.js`, `play/src/hero.js`, `play/src/sim.js` | pushed |
| 338 | Winter has a picture: one Points cloud of 420 flakes that follows the camera and falls while the season is winter, and hides when it is not | Done | `play/src/world.js`, `play/src/sim.js` | pushed |
| 339 | Three checks: the loader's sprite list is complete, every listed sprite is in the repository, and the set stays under half a megabyte. Sixty-six headless checks | Done | `tools/headless-checks.mjs` | pushed |
| 340 | Two browser checks: all ten sprites load, and the snow cloud is built with 420 flakes. 122 browser checks | Done | `tools/test.mjs` | pushed |

| 341 | One animation rate for every unit. Each caller carried its own divisor and clamp — villagers speed/1.7, enemies speed/3.4, the hero speed/5.4, and soldiers a fixed 0.95 whatever their speed — which is why feet slid. There is now one table of clip stride speeds and one function, so a unit's rate is its speed over its clip's stride | Done | `play/src/anim.js`, `play/src/config.js`, `play/src/hero.js`, `play/src/people.js`, `play/src/sim.js` | pushed |
| 342 | Fixed on the way: a soldier played its walk at a fixed 0.95 while moving 3.2 m/s over a clip authored for 2.4. It now plays at 1.33 | Done | `play/src/sim.js` | pushed |
| 343 | Four checks: every unit type lands inside the readable band, a faster unit animates faster, a soldier is no longer fixed, and an idle clip does not slide. Seventy headless checks | Done | `tools/headless-checks.mjs` | pushed |
| 344 | Backlog repaired: a malformed row, two closed items still listed as work, and an order of work that led with finished work. It now ranks what is actually open | Done | `docs/BACKLOG.md` | pushed |

| 345 | A zone is worked by the people standing at it. A villager who takes a job now carries the building it took, and a producing zone runs at full rate only while one of its workers is within reach. An unstaffed zone runs at half rather than stopping, so losing a worker to the road is felt without ending a run | Done | `play/src/people.js`, `play/src/sim.js` | pushed |
| 346 | The staffed rate is only applied where a crowd exists: a headless run has no villagers at all, which is not the same as an unstaffed town, so the multiplier is skipped when the crowd is empty | Done | `play/src/sim.js` | pushed |
| 347 | Three checks: a staffed zone produces in full, a worker who has walked away does not staff it, and an unstaffed zone still runs at half. Seventy-three headless checks | Done | `tools/headless-checks.mjs` | pushed |

| 348 | Three more dawn events, taking the table to seven: a fever in the lower street (feed the sick or close the street), a fighter on the road (gold for a hero level, or food and goodwill), and iron in the riverbed (160 iron for a day's work and a little mood) | Done | `play/src/events.js` | pushed |
| 349 | The finale opens on a larger town — 700 wood, 600 stone, 500 gold, 600 food, 26 people — because the new events cost a resource the last mission could not spare. Fifteen of fifteen at all three tiers again | Done | `play/src/missions.js` | pushed |
| 350 | Three checks: no duplicate event id, every event offers a choice and does something with it, and answering every event in the table leaves the run alive. Seventy-six headless checks | Done | `tools/headless-checks.mjs` | pushed |

| 351 | Ninety-nine models carried their buffer as a base64 data URI — four characters for every three bytes. `tools/glb.py` packs each into a GLB: the same JSON and the same bytes with no encoding. The models directory falls from 65 MB to 56 MB and the repository from 78 MB to 70 MB | Done | `tools/glb.py`, `play/assets/models/`, `play/src/world.js` | pushed |
| 352 | Every packed file was parsed back with three.js before the sources were removed, and the browser suite then loaded all 136 models from the new files | Verified | `tools/test.mjs` | pushed |
| 353 | A check holds the loader's GLB list to the directory: every name the game declares must have a file at the extension the loader will ask for, so a model cannot go missing silently. Seventy-eight headless checks | Done | `tools/headless-checks.mjs` | pushed |

| 354 | Fixed: a wall stood across its own plot. The kit authors `Wall_FirstAge` running along X — 1.35 m wide and 0.06 m deep — while the wall's plot is [1, 2], long in Z, so the green plot showed one way and the wall went down the other. The wall zone carries a base yaw of ninety degrees, applied to every wall model at every tier | Done | `play/src/config.js`, `play/src/sim.js` | pushed |
| 355 | A wall placed beside another wall snaps to it: it takes the neighbour's facing and starts exactly where the neighbour ends, so a run of segments has no gap. Measured: a segment at 43,43 snaps its neighbour to 43,45, both 1×2 | Done | `play/src/sim.js`, `play/src/main.js` | pushed |
| 356 | Rotation had one control and it collided: `R` turned the brush and also cast the hero's third ability. The abilities moved to `Q E C F`, and rotation now has three controls — `R` clockwise, `Shift+R` back, right-click — beside the existing button | Done | `play/src/config.js`, `play/src/main.js`, `play/index.html` | pushed |
| 357 | Every key in the game is audited: the control table, the four ability keys and the eighteen zone hotkeys are read and compared, and a duplicate fails the suite. Thirty keys, none twice | Done | `tools/headless-checks.mjs` | pushed |
| 358 | Five checks in all: no key bound twice, every hero class on the same four keys, the rotate key is not an ability, the wall carries its yaw with a plot long in Z, and a wall beside a wall takes its facing and starts where it ends. Plus a browser check that a placed wall is drawn at the yaw its plot implies | Done | `tools/headless-checks.mjs`, `tools/test.mjs` | pushed |

| 359 | The models disappeared on screen: the build stamp read `v0.8.0`, so that browser was running the previous loader, which asks for `Wolf.gltf` — and packing the models into GLB had deleted those files. Every model 404'd, the town centre fell back to its placeholder box, and the trees, buildings and villagers went with them | Fixed | `play/assets/models/` | pushed |
| 360 | Both extensions ship: the loader looks for its packed file first and the other second, so a client holding either build finds a model. The models directory carries the glTF and the GLB, and the repository is 93 MB again | Done | `play/src/world.js` | pushed |
| 361 | Build stamp moved to `v0.8.2`, so a screenshot says which build is on screen | Done | `play/src/main.js` | pushed |
| 362 | The model check now requires at least one file per model rather than a named extension, because both are legitimate | Done | `tools/headless-checks.mjs` | pushed |

| 363 | Fixed: the villagers stood in a T-pose. Telling the two rigs apart by a bone named `root` was wrong — the outfit rigs carry one too — so every villager was handed KayKit clips, which move nothing on their skeleton. The hand slots (`handslot.l`, `handslot.r`) exist only on the KayKit rig and are the discriminator now | Done | `play/src/anim.js` | pushed |
| 364 | Three checks on the discriminator, using the real bone lists of both rigs, and one that records why the root cannot be the test: both rigs carry one | Done | `tools/headless-checks.mjs` | pushed |

| 365 | Fixed: the hero spawned on the town centre's own cell, which is a solid building — the first thing a player saw was a helmet poking out of a wall. The spawn walks out to the nearest free cell, and the hero's own cell is never a spawn point | Done | `play/src/sim.js`, `play/src/main.js` | pushed |
| 366 | A unit no longer walks through a building: each axis is tried on its own, so a wall stops one direction and the other slides along it. A unit already standing inside something is never trapped — it walks out | Done | `play/src/hero.js` | pushed |
| 367 | Four checks: the centre of the town centre is blocked, the spawn lands on a free cell, a spot outside the map still returns a point, and a hero inside a building can walk out | Done | `tools/headless-checks.mjs` | pushed |

| 368 | Fixed: the mission-picker check crashed the suite. It opened a second WebGL page beside the first and the browser closed under the runner — "Protocol error: Connection closed". It now sends the suite's own page to the picker, inside the try, before the page is closed | Done | `tools/test.mjs` | pushed |
| 369 | Fixed: the wonder output check read whichever farm a villager happened to stand near, because a zone is worked by the villagers at it. The crowd is lifted out for the length of the measurement and put back | Done | `tools/test.mjs` | pushed |
| 370 | Fixed: the lift that grounds a walker pulled the flier down to the grass — its model is authored 1.38 m in the air. A flying unit keeps its own height | Done | `play/src/sim.js` | pushed |
| 371 | Every character model's real bounds were read with its node transforms applied: walkers sit on their origin to within 3 cm, the wraith dips 0.33 m, and the flier is the one model authored in the air | Verified | — | pushed |

| 372 | Audit finding, fixed: nothing was ever disposed. Every enemy killed, building demolished, corpse cleared and villager spawned left its cloned material on the GPU for the life of the page. A material a unit clones is now marked as its own and freed when the unit leaves the scene; shared geometry and the model's own materials are never touched | Done | `play/src/world.js`, `play/src/sim.js`, `play/src/hero.js`, `play/src/people.js`, `play/src/main.js` | pushed |
| 373 | Audit finding, fixed: no WebGL context-loss handler. A phone that drops the context after a long session sat on a dead canvas. The page now says what happened and reloads when the browser restores the context | Done | `play/src/world.js` | pushed |
| 374 | Audit finding, fixed: a key pressed while a select or button had focus went to the game as well. Both key handlers skip form controls now | Done | `play/src/main.js`, `play/src/hero.js` | pushed |
| 375 | Audited and clean: frame delta clamped to 0.1 s, save and load wrapped in try/catch with a quota message, no TODO or stray console output, no per-frame allocation in the camera or snow paths, one renderer per canvas | Verified | — | pushed |
| 376 | Three checks on the disposal: a cloned material is freed with its unit, a shared one is never freed with a unit, and the clone is marked as the unit's own. One hundred and five headless checks | Done | `tools/headless-checks.mjs` | pushed |

| 377 | The green plot now shows the wall where it will land, snap included: the ghost and the click read one function, `spotFor`, so the rectangle on the ground is the placement rather than a suggestion. Before this the plot followed the pointer and the wall jumped to the neighbour's line on the click | Done | `play/src/main.js` | pushed |
| 378 | Audited and clean: a restart reloads the page, so no listener is ever bound twice; `snapWall` reads the building list on pointer move, which is tens of entries | Verified | — | pushed |

| 379 | Audit finding, fixed: a wall placed beside a square gate picked a facing at random, because a gate has no long axis to copy. A wall beside a gate now keeps the facing the player chose | Done | `play/src/sim.js` | pushed |
| 380 | Audit check: a save comes back whole. Thirteen fields are written, scrambled, restored on a fresh run and compared — wood, stone, gold, population, happiness, age, wave, kills, day, season, weather, research and difficulty | Done | `tools/headless-checks.mjs` | pushed |
| 381 | Two checks on the gate snap: a gate can be placed for the check (it unlocks after four standing walls, not four plots), and a wall beside it keeps its facing | Done | `tools/headless-checks.mjs` | pushed |

| 382 | Audit finding, fixed: three sounds were played but never loaded, so they were silent — `hero/ability_cast`, `hero/hero_levelup` and `ui/age_advance`. The files were on disk the whole time; the load list simply never named them | Done | `play/src/world.js` | pushed |
| 383 | Audit check: every sound the game plays is a sound it loads — the load lists, the audio files on disk and the names in the code are compared | Done | `tools/headless-checks.mjs` | pushed |
| 384 | Audit finding, not changed: 38 audio files ship and are never loaded, 0.95 MB — spare voice lines, unused combat hits, hover and open clicks. They are a library, not a bug | Reported | — | pushed |

| 385 | Six shipped sounds that nothing played are wired to their moments: an archer's crossbow, a tower bolt, a soldier falling, the boss of a fifth night, a tree coming down (one chop a second however many lumber camps work) and the palette click. The load list gained the two that were not on it | Done | `play/src/sim.js`, `play/src/main.js`, `play/src/world.js` | pushed |

| 386 | Audit check: a long run stays finite. Five in-game days — 24,000 ticks of dawns, waves, drafts, weather and the economy — with the town kept standing so the run does not end early, and every resource, the population and every enemy position checked for a non-finite number each tick | Done | `tools/headless-checks.mjs` | pushed |
| 387 | Audited and clean: every DOM id the code asks for exists in the page, and the resource bar it fills is built from a template; no missing element | Verified | — | pushed |

| 388 | Docs drift fixed: the handoff claimed 14 of 15 at Hard, and an audio library of 1382 files at 59.5 MB. The campaign is 15 of 15 at all three tiers and the audio in the repository is 80 files, 7.2 MB | Done | `docs/HANDOFF.md`, `docs/PLAYTEST.md` | pushed |
| 389 | CI ran the campaign playthrough at Normal only. Easy and Hard are now run as well, so a balance change that breaks a tier fails the build | Done | `.github/workflows/test.yml` | pushed |

| 390 | Audit finding, fixed: the asset manifest covered 124 of the 400 binary files in the repository — every model, its texture and its buffer was missing, against the manifest's own rule that every binary asset needs an entry. The manifest now carries all 400 | Done | `ASSETS.json`, `tools/assets_manifest.py` | pushed |
| 391 | Audit finding, fixed: ten entries pointed at texture files that had been re-encoded as JPEG, and 23 entries called a CC0 kit texture the author's own. The renames were followed and the kit files are marked CC0-1.0 with the kit as their source | Done | `ASSETS.json` | pushed |
| 392 | The ten effect sprites from the texture pack are recorded with their licence as UNVERIFIED, because no licence file accompanied that archive | Done | `ASSETS.json` | pushed |
| 393 | `tools/assets_manifest.py` reads the files on disk and the entries already written, and either reports the difference or writes the missing entries. Three checks hold it: every binary has an entry, every entry points at a file, and the unverified licence stays marked | Done | `tools/assets_manifest.py`, `tools/headless-checks.mjs` | pushed |

| 394 | Audit finding, fixed: the version had drifted three ways — the build stamp read v0.8.15, `package.json` said 0.8.1 and `package-lock.json` said 0.7.0. All three read 0.8.15, and a check fails if the package and the stamp disagree | Done | `package.json`, `package-lock.json`, `tools/headless-checks.mjs` | pushed |
| 395 | The handoff named a literal build stamp that went stale with every commit; it now names where the stamp lives and says the package carries the same number | Done | `docs/HANDOFF.md` | pushed |

| 396 | `docs/AUDIT.md` was a month stale: repo size 29 MB, tests none, CI none, remaining work "add tests and CI", and no record of the second pass. It now carries the second-pass findings and today's numbers | Done | `docs/AUDIT.md` | pushed |

| 397 | Audit finding, fixed: a zone nobody works runs at half and nothing said so — the `staffed` flag was written and never read. The game now says it once, after twelve seconds without a worker, so a morning walk to work does not trigger it | Done | `play/src/sim.js` | pushed |
| 398 | Two checks: an unstaffed zone says so once, and a staffed zone says nothing | Done | `tools/headless-checks.mjs` | pushed |

| 399 | Audit finding, fixed: the size of the coming night was computed at dusk, put in a message that scrolls away, and stored in a field nothing read. The clock now carries it — "Day 5 · Summer · ~12 coming" — until the night lands | Done | `play/src/main.js`, `play/src/sim.js` | pushed |
| 400 | Three fields were written and never read: `sim.spawnEdges`, `b.modelName` and `b.staffed`. Removed, since the staffing message carries what `staffed` was for | Done | `play/src/sim.js` | pushed |

| 401 | Browser check for the night indicator: the sim is put at dusk with a budget, and the clock text must carry the count. The browser suite is now 124 checks | Done | `tools/test.mjs` | pushed |

| 402 | Docs drift found by reading the CI log: the browser suite is 128 checks, not 123, and the total is 245, not 240. The counts were behind by the four mission-picker checks, the wall-yaw check and the night indicator | Done | `README.md`, `docs/HANDOFF.md`, `docs/BACKLOG.md` | pushed |

| 403 | The last nine loaded sounds that nothing played are wired: both melee attack lines, the class's own damaged line on a hit, a block line while the shield holds, a crit line on a heavy hit, the Bastion's heavy swing, the warden's ice cast line, and the coin on a trade | Done | `play/src/hero.js`, `play/src/events.js`, `play/src/world.js` | pushed |
| 404 | Two damaged lines were on disk and not in the load list; they are loaded now | Done | `play/src/world.js` | pushed |

| 405 | Audit finding, fixed: a soldier in melee played its sword sound on **every tick** — with a dozen soldiers fighting that is two hundred buffer sources a second. It has its own 0.45 s cadence now, and the swing line is used as well as the hit | Done | `play/src/sim.js` | pushed |
| 406 | Six more shipped sounds wired: a tree coming down, a rock and an ore seam being worked out, a wall taking a hit (throttled to 0.8 s), and the palette opening and closing | Done | `play/src/sim.js`, `play/src/main.js`, `play/src/world.js` | pushed |

| 407 | Every audio file in the repository is now loaded and played — the last 22 were wired or added to a pool: the rest of the voice lines as random alternates, the shield block, an ability coming off cooldown, the growl of a beast and the screech of a flier, the palette hover, a farm's harvest, a trade on market day, a gate closing, an arrow finding its mark, and the hero's own footsteps (stone near a building, grass elsewhere) | Done | `play/src/hero.js`, `play/src/sim.js`, `play/src/events.js`, `play/src/main.js`, `play/src/world.js` | pushed |
| 408 | A check holds the other direction too: every `.ogg` on disk is in a load list. Eighty files | Done | `tools/headless-checks.mjs` | pushed |

| 409 | Docs drift: the README claimed 25 glTF models and 240 trees, 70 rocks and 18 gold nodes. The game declares 136 models and scatters 150 trees, 55 rocks and 14 gold | Done | `README.md` | pushed |

| 410 | Audit finding, fixed: demolishing a building left its zone in `sim.zones`, and a save replays the zones — so the next time that save was loaded the building was back, unbuilt and queued. Demolish now drops the zone with its last building | Done | `play/src/sim.js`, `play/src/main.js` | pushed |
| 411 | The demolish logic moved from the interface into the simulation as `demolishBuilding(b)`, so the refund, the freed cells, the disposal and the zone are one state change and can be checked without a browser | Done | `play/src/sim.js` | pushed |
| 412 | Three checks: a building can be demolished, its zone goes with the last building, and it does not come back from a save | Done | `tools/headless-checks.mjs` | pushed |

| 413 | `docs/AUDIT.md` still listed "32 audio files ship and are never played" under remaining work; every file is loaded and played now | Done | `docs/AUDIT.md` | pushed |

| 414 | Audit finding, fixed: a save lost its walls, gates and archery range on reload. The zones were replayed before the population, day and age were set, and an unlock rule reads those — so the zone was refused. The scalars come first now | Done | `play/src/save.js` | pushed |
| 415 | The buildings' saved state is applied zone by zone as the zones are replayed, and matched by type while walking forward, so a rule that counts standing buildings (a gate after four walls) is met by the time the next zone is asked for | Done | `play/src/save.js` | pushed |
| 416 | Two checks: a gated town comes back from a save with the same counts, and the walls and gate that stood are still standing | Done | `tools/headless-checks.mjs` | pushed |

| 417 | Audit finding, fixed: a save lost the town centre's age and the 800 hit points Gate Lore gives it — the tier is state, not a reading of `sim.age`, and the research bonus was applied once when the card was taken. Both are put back on the building at restore | Done | `play/src/save.js`, `play/src/sim.js` | pushed |
| 418 | `refreshCentreMesh()` exported, because the centre is not replayed by a zone and its mesh only followed its tier when something asked | Done | `play/src/sim.js` | pushed |
| 419 | Two checks: the centre keeps its age through a save, and it keeps its research hit points | Done | `tools/headless-checks.mjs` | pushed |

| 420 | Audit finding, fixed: a cleared beast lair came back on reload. The nests are drawn from the seed at setup, so a reload stood every cleared one back up and the night budget grew again. The alive flags are saved and restored | Done | `play/src/save.js` | pushed |
| 421 | One check: a cleared lair stays cleared through a save | Done | `tools/headless-checks.mjs` | pushed |

| 422 | Audit finding, fixed: an age advance was paid for up front and lost on reload — the resources were spent, `advancing` was not saved, and the age never came. The advance clock and the tribute that a bargain sets are saved and restored | Done | `play/src/save.js` | pushed |
| 423 | Two checks: an age advance in progress survives a save, and the age it was advancing to arrives | Done | `tools/headless-checks.mjs` | pushed |

| 424 | Audit finding, fixed: a dawn with every research card taken froze the run — the draft paused the clock, drew nothing, and the panel never opened. With nothing to choose the clock keeps running, and the town is told once | Done | `play/src/sim.js` | pushed |
| 425 | Two checks: an empty draft does not pause the run, and the clock still moves on | Done | `tools/headless-checks.mjs` | pushed |

| 426 | Audit check: random play does not break the run — six thousand steps of zones placed and demolished, cards taken, events answered and the difficulty switched, with every resource, the population and every building's hit points checked each step | Done | `tools/headless-checks.mjs` | pushed |

| 427 | Audit finding, fixed: a run resumed from a save had the mute, rotate, zoom and brush-rotate buttons unbound — the resume boot path called fewer binders than a new run. Both paths now bind the same set, and the test hook is the same on both | Done | `play/src/main.js` | pushed |
| 428 | The browser suite runs in the sandbox again (Chromium is installed), so the resume path could be checked for the first time: a save is injected for one navigation, resumed, and the zoom button must move the camera | Done | `tools/test.mjs` | pushed |

| 429 | The resume check also asserts no console error, and every interactive element in the page is confirmed to have a handler | Done | `tools/test.mjs` | pushed |

| 430 | Audit finding, fixed: the flow field was empty on every map — the breadth-first search started on the centre's own cell, which is blocked, so it could not leave it. Every enemy read -1 and walked straight at the centre; no pathing ever happened. The search now starts on the ring around the centre footprint | Done | `play/src/flow.js` | pushed |
| 431 | The flow field moved out of the simulation into `play/src/flow.js` as a pure read of the map, the first cut of the `sim.js` split | Done | `play/src/flow.js`, `play/src/sim.js` | pushed |
| 432 | Four checks on the field: zero at the centre, one step out at the ring, no distance on a blocked cell, and the field reaches the far side of the map. All three campaign tiers still win 15 of 15 | Done | `tools/headless-checks.mjs` | pushed |

| 433 | Audit finding, fixed: `CLOCK.nightSpeedCap` (2) was defined and never read, so the night ran at 3x like the day. The night is now held to the cap in the simulation step, and the speed button lit is the speed in force | Done | `play/src/sim.js`, `play/src/main.js` | pushed |
| 434 | Four checks: the day runs at the speed asked for, the night is held to the cap, and in the browser the lit button is 2 at night and 3 by day | Done | `tools/headless-checks.mjs`, `tools/test.mjs` | pushed |

| 435 | Dead code: `heroKeys()` and `heroAbilities()` were exported and called from nowhere — the interface reads `heroDef().abilities` directly. Removed | Done | `play/src/hero.js` | pushed |
| 436 | `CLOCK.speeds` was never read: the faster and slower actions capped at a literal 3 and 1. They read the list now | Done | `play/src/main.js` | pushed |

| 437 | Audit finding, fixed: the build-queue panel rebuilt its markup and re-bound its click listeners every frame — sixty rewrites a second while anything was building. The rows are rebuilt only when the row changes and the bars are moved in place; the click reads the queue at click time | Done | `play/src/main.js` | pushed |
| 438 | Four browser checks on the panel: a row per building, a click pins it, the row node survives the bar moving, and the bar follows the work | Done | `tools/test.mjs` | pushed |

| 439 | Docs drift: the line counts for `sim.js` were 1473 of 5529; they are 1552 of 5813 after the flow module came out and the checks grew | Done | `docs/AUDIT.md`, `docs/BACKLOG.md` | pushed |

| 440 | Audit finding, fixed: the message log and the research chips were rebuilt every frame — two more per-frame `innerHTML` writes after the queue panel. Both rebuild only when their list changes now | Done | `play/src/main.js` | pushed |
| 441 | Five browser checks: a message shows and keeps its node across frames, an empty log clears it, a research chip appears when the list grows and keeps its node | Done | `tools/test.mjs` | pushed |

| 442 | Audit finding, fixed: the music mood and the duck were set every frame — two gain automation events scheduled sixty times a second. Both are called only when the mood or the ducking changes | Done | `play/src/main.js` | pushed |

| 443 | Docs drift: the landing page and the README claimed 23 CC0 asset kits. The manifest names 14 model kits and 3 audio kits; the texture pack is a tenth source with no licence file and is not counted as CC0 | Done | `index.html`, `README.md` | pushed |
| 444 | The landing page footer pill still read v0.5.0; it reads the current build now | Done | `index.html` | pushed |

| 445 | The version check now also reads the landing page pill, so it cannot drift again | Done | `tools/headless-checks.mjs` | pushed |

| 446 | Audit finding, fixed: three cast lines were named twice in the voice load list — a second fetch for one buffer. The list is 31 lines now, and a check holds no list to naming a file twice | Done | `play/src/world.js`, `tools/headless-checks.mjs` | pushed |
| 447 | Docs drift: the README said 34 buffers loaded at runtime (16 effects, 3 ambience beds, 15 voice lines); it is 80 — 39 effects, 5 ambience beds, 31 voice lines and 5 music tracks | Done | `README.md` | pushed |

| 448 | Audit finding, fixed: the hero stood in a T-pose and slid. `rigKind` looked for a bone called `handslot.l`, and three.js strips the dots out of a glTF node name — the bone arrives as `handslotl`, the hero read as a Mixamo rig, the Mixamo clips bound nothing, and the mixer moved no bone. The name is compared with punctuation and case removed now | Done | `play/src/anim.js` | pushed |
| 449 | The same misread hit every KayKit-rigged model — the hero and the skeleton enemies. The old check passed `handslot.l` by hand, so it could never catch it | Done | `tools/headless-checks.mjs` | pushed |
| 450 | Two checks hold it: the hero GLB's own node names, sanitised as three does, read as a KayKit rig; and the hero's arm bone moves when the walk clip is played in the browser | Done | `tools/headless-checks.mjs`, `tools/test.mjs` | pushed |
| 451 | Replan: the hero's colour is first, the `sim.js` split second (flow.js was the first cut), Draco last | Done | `docs/BACKLOG.md` | pushed |

| 452 | Audit finding, fixed: a one-shot clip took the raw clip name, not the rig's own — a death played on a KayKit rig (the hero, the skeletons) bound nothing and the unit just stopped where it stood. `once` now resolves through the same table as `play` | Done | `play/src/anim.js` | pushed |
| 453 | One browser check: the hero death clip binds on its rig | Done | `tools/test.mjs` | pushed |

| 454 | The `sim.js` split, second cut: `prestige` and `outputMultiplier` moved to `play/src/economy.js` as pure functions of the building list, so the economy arithmetic can be checked without a simulation. `sim.js` is 1534 lines now | Done | `play/src/economy.js`, `play/src/sim.js` | pushed |
| 455 | Five checks on the arithmetic: no wonder is no lift, one wonder lifts, wonders stop after two, a mill lifts every farm, the lumber research lifts the lumber camp | Done | `tools/headless-checks.mjs` | pushed |
| 456 | The research-effect check reads both modules now that the output multipliers live in `economy.js` | Done | `tools/headless-checks.mjs` | pushed |

| 457 | Audit finding, fixed: the dusk promise left the beast nests out of its count while the wave included them — the clock said "~4 coming" and the night sent more. The budget is one function in `play/src/horde.js`, called by both | Done | `play/src/horde.js`, `play/src/sim.js` | pushed |
| 458 | Three checks: the dusk promise is the wave budget, a live nest counts in it, and a cleared nest lowers it (40 with three nests, 22 without) | Done | `tools/headless-checks.mjs` | pushed |

| 459 | Docs drift: the README said the town centre mends 12% at every dawn; the code adds 6%. It also said 26 enemies by the eighth night (the wave spawns 43) and zoom 12–260 m (the clamp is 8–400) | Done | `README.md` | pushed |
| 460 | The check's own name called the repair "a sixth of the centre"; it is six per cent | Done | `tools/headless-checks.mjs` | pushed |

| 461 | Docs drift: the README said the barracks unlocks after the first night (it is eight people) and that nine building types swap to SecondAge models (eleven zone types and the town centre do) | Done | `README.md` | pushed |
| 462 | Verified against the code and already right: tier output 1.0/1.6/2.5, lair budget 6, hero +12 HP and +2 damage a level, caches 250, ruins 60 XP, survivors +4, lairs 80 gold, Siege Bolts ×3, Age 2 in 60 s, six hold missions, eight objective types | Done | — | — |

| 463 | Docs drift: the README still said a hundred and twenty-eight browser checks, and the total said 293. It is 144 browser, 148 headless, 292 in all | Done | `README.md`, `docs/HANDOFF.md`, `docs/BACKLOG.md` | pushed |

| 464 | Audit finding, fixed: the campaign store was trusted as read — a value written by an older build, or half-written, gave a campaign with no `completed` array and the mission picker threw on `campaign.completed.includes`. The shape is checked now and a bad store falls back to a fresh campaign | Done | `play/src/missions.js` | pushed |
| 465 | Three checks: a malformed campaign store falls back, unparseable storage falls back, a good store is kept | Done | `tools/headless-checks.mjs` | pushed |

| 466 | Session save: `docs/HANDOFF.md` refreshed to 2 January 2027 — the three new modules in the file list, five new traps, the sandbox limits now that Chromium and the browser suite run here, and the next three items. Asset size corrected to 100 MB (93 models, 7.2 audio) in the handoff and the backlog; line counts to 1538 of 5877 in the backlog and the audit | Done | `docs/HANDOFF.md`, `docs/BACKLOG.md`, `docs/AUDIT.md` | pushed |

## Open

| Item | State | Blocking what |
|---|---|---|
| Cloud saves, server functions, telemetry | **Blocked by decision.** Browser storage plus file export only | Nothing |
| Port, TowerHouse, WallTowers | Fourteen models exist unused. Port needs water the maps do not have | Variety |
| Interface art licence | The Aethelgard art is PolyForm Noncommercial | Any paid release |

## Engine milestones

| Milestone | State |
|---|---|
| M0 Foundations | Done |
| M1 The machine | Done |
| M2 First night | Done |
| M3 System layer | Done |
| M4 Hero | Done |
| M5 World | Done |
| M6 Campaign | Done: fifteen missions, no story layer |
