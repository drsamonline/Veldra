# Backlog

State of Veldra at `a9644ec`, 3 December 2026. Tables only.

Effort: **S** under a day · **M** one to three days · **L** one to two weeks · **XL** beyond two weeks.

---

## 1. Done

| # | Area | Delivered | Where |
|---|---|---|---|
| 1 | Docs | Design plan, 16 pages: loop, 18 zones, growth engine, horde curve, research, hero, exploration, map generation, 15-mission campaign | `docs/Veldra_Design_Plan.pdf` |
| 2 | Docs | Asset manifest: every system mapped to a kit and a verified path | `docs/ASSET_MANIFEST.md` |
| 3 | Docs | Audio reference: rights, looping, event map, mix targets, Three.js wiring | `docs/AUDIO.md` |
| 4 | Docs | Step-by-step status record | `docs/STATUS.md` |
| 5 | Asset library | Three CC0 audio kits added to GAMEASSETS with `ASSET.md`, `manifest.json`, `LICENSE` | `GAMEASSETS/kits/` |
| 6 | Asset library | Catalogue rebuilt: 22 collections, 5,136 files, 1.2 GB, new `by-type/audio.md` | `GAMEASSETS` |
| 7 | Asset library | Licence audit of five supplied packs; two rejected and recorded | `GAMEASSETS/docs/exclusions.md` |
| 8 | Audio | 39 one-shot effects synthesised from code | `assets/audio/sfx/`, `tools/gen_sfx.py` |
| 9 | Audio | 5 rain and thunder ambience beds, 20–64 s | `assets/audio/ambience/` |
| 10 | Audio | 31 hero voice lines: 13 melee efforts, 18 cast lines across three voices | `assets/audio/voice/hero/` |
| 11 | Audio | 7 retro UI sounds, held as an alternative mix | `assets/audio/retro/` |
| 12 | Audio | Runtime playback of 14 effect buffers with per-call gain and rate | `src/world.js` |
| 13 | Engine | Top-down 3D camera: pan by drag, pan by keys, zoom by wheel, clamped to map | `src/world.js` |
| 14 | Engine | Terrain mesh with vertex colours and height noise | `src/world.js` |
| 15 | Engine | Day/night lighting: sun angle, colour, intensity, hemisphere fill, fog | `src/world.js` |
| 16 | Engine | 240 trees, 70 rocks, 18 gold nodes scattered on a seeded layout, normalised to real heights | `src/world.js` |
| 17 | Engine | 25 glTF models loaded: 15 buildings, resources, two units | `assets/models/` |
| 18 | Engine | Three.js r160 and GLTFLoader vendored; no build step, no package manager | `vendor/` |
| 19 | Town | 10 zone types placeable with footprint collision and a live ghost preview | `src/sim.js`, `src/main.js` |
| 20 | Town | Global build queue driven by builder-seconds, one task at a time | `src/sim.js` |
| 21 | Town | Construction frame model swapped for the finished model on completion | `src/sim.js` |
| 22 | Town | Production for wood, stone, food and gold, scaled by tier | `src/sim.js` |
| 23 | Town | Storage caps with warehouse tiers raising them | `src/sim.js` |
| 24 | Town | Population growth toward housing capacity, food consumption, starvation decline | `src/sim.js` |
| 25 | Town | Happiness from market, town centre, starvation, last night's losses | `src/sim.js` |
| 26 | Town | Automatic tier upgrades with four gates: cost, age, not-the-last-of-type, happiness | `src/sim.js` |
| 27 | Town | Town centre upgrade path, the gate for Age 2 | `src/sim.js` |
| 28 | Clock | Four phases — dawn, day, dusk, night — with 1×, 2×, 3× speeds | `src/sim.js` |
| 29 | Clock | Night capped at 2× by design | `src/config.js` |
| 30 | Horde | Budget curve of 40 × 1.45^(n−1), spent on a five-unit roster with unlock nights | `src/sim.js` |
| 31 | Horde | Spawn from one random map edge, each wave once per night | `src/sim.js` |
| 32 | Horde | BFS flow-field pathing toward the town centre, rebuilt when walls change | `src/sim.js` |
| 33 | Horde | Enemies attack walls in reach, soldiers in reach, and the town centre | `src/sim.js` |
| 34 | Defence | Soldiers and archers raised from barracks and archery range, capped by tier | `src/sim.js` |
| 35 | Defence | Garrison refills during the night while population allows | `src/sim.js` |
| 36 | Defence | Towers auto-fire within range, with siege damage against large units | `src/sim.js` |
| 37 | Defence | Walls carry hit points, block pathing, and are destroyed when breached | `src/sim.js` |
| 38 | Defence | Soldier deaths cost population, creating the loss spiral | `src/sim.js` |
| 39 | Defence | Town centre as the only loss condition, with a game-over screen | `src/sim.js` |
| 40 | Research | 24 unlocks, eight per branch, defined as data | `src/config.js` |
| 41 | Research | Three-card draft at each dawn, one card per branch, game paused until picked | `src/sim.js` |
| 42 | Research | Effects wired into production, storage, growth, happiness, upgrade cost, garrison stats, tower range and damage, wall hit points, wall retaliation, night length, draft size, centre hit points | `src/sim.js` |
| 43 | Research | Researched panel with branch-coloured chips | `src/main.js` |
| 44 | Ages | Age 2 unlocked by Charter plus a Tier 2 town centre plus 400 wood, 300 stone, 150 gold | `src/sim.js` |
| 45 | Ages | 60-second age advance with progress on the button | `src/sim.js`, `src/main.js` |
| 46 | Ages | Tier 3 gated by age, or by Terraced Fields for farms | `src/sim.js` |
| 47 | Interface | Resource bar, population, mood, builder count, phase, timer, day counter | `index.html` |
| 48 | Interface | Zone palette with costs, keyboard shortcuts, shift-click for runs | `src/main.js` |
| 49 | Interface | Build queue with progress bars and click-to-pin, three pins maximum | `src/main.js` |
| 50 | Interface | Message feed, game-over screen, build stamp | `src/main.js` |
| 51 | Tooling | Static server with correct MIME types for glTF and OGG | `serve.py` |
| 52 | Tooling | Deterministic step hook and render toggle for headless testing | `src/main.js` |

---

## 2. Left — planned milestones (all now built; kept for the record)

| # | Milestone | Contents | Effort |
|---|---|---|---|
| 1 | M4 Hero | Hero controller, three classes, twelve abilities, level and ability points | L |
| 2 | M4 Hero | Daytime exploration: fog beyond the town radius, stamina budget, six-entry discovery table | L |
| 3 | M4 Hero | Hero death, revival at dawn, happiness penalty | S |
| 4 | M5 World | Seeded map generation: heightmap, resource scatter, spawn edges | L |
| 5 | M5 World | Five biomes with per-biome modifiers | M |
| 6 | M5 World | Three candidate town-centre sites offered at start | M |
| 7 | M5 World | Resource guarantees so no seed is unwinnable | S |
| 8 | M6 Campaign | Fifteen missions across three acts | XL |
| 9 | M6 Campaign | Story spine, act transitions, mission objectives | L |
| 10 | M6 Campaign | Branch remembered between missions 11, 13 and 15 | M |
| 11 | M6 Campaign | Save between missions | M |

---

## 3. Left — built but incomplete

| # | Item | Current state | Needed | Effort |
|---|---|---|---|---|
| 1 | Signal Fires | Research exists, effect value read by nothing | Double garrison refill rate | S |
| 2 | Ember Sight | Research sets a flag, draws no marker | Show spawn edges at dusk | S |
| 3 | Ambience | Five beds converted, never played | Looping ambience bus in `world.js` | S |
| 4 | Hero voice | 31 lines converted, never played | Hook to hero actions once M4 exists | S |
| 5 | Retro set | Seven sounds converted, unused | Swap-in path for the whole UI bus | S |
| 6 | Market | Zone exists, produces gold, no trade interaction | Trade panel or caravan events | M |
| 7 | Archery range | Raises archers, no visual distinction from soldiers beyond colour | Ranged attack visual | S |
| 8 | Food variety | Design lists it as a happiness source | Track food types | S |
| 9 | Positional audio | All effects play flat | `PositionalAudio` with a concurrency cap of 16 | M |
| 10 | Walls | Buildable and destructible, never tested in a full siege | Scripted siege test | S |

---

## 4. Enhancements — gameplay

| # | Item | Detail | Priority | Effort |
|---|---|---|---|---|
| 1 | Hero | The whole action layer: one unit the player drives, three classes, four abilities each at three ranks | P0 | L |
| 2 | Exploration | Fog, stamina, six discovery types, beast lairs that worsen nightly | P0 | L |
| 3 | Events | Refugee caravans, tribute demands, a rival town, one decision each at most | P1 | M |
| 4 | Beast lairs | Clear by day or absorb an extra unit every night | P1 | M |
| 5 | Difficulty tiers | Three presets adjusting wave growth, build speed and starting stock | P1 | S |
| 6 | Endless mode | Current behaviour, formalised with a night counter and a score | P1 | S |
| 7 | Objectives | Optional per-night goals for a bonus card | P2 | M |
| 8 | Reputation | Track nights survived, feed into mission unlocks | P2 | S |
| 9 | Weather | Rain reduces vision and archer range; thunder masks the horde | P2 | M |
| 10 | Seasons | Winter raises food cost, summer raises wood yield | P2 | M |
| 11 | Night events | A hero-less night, a double wave, a supply drop | P2 | M |
| 12 | Zone overlap | Allow a second building inside a large zone once tiered | P2 | M |

## 5. Enhancements — simulation

| # | Item | Detail | Priority | Effort |
|---|---|---|---|---|
| 1 | Mill and smelter | Refined planks and ingots, which the design uses to gate military tiers | P0 | M |
| 2 | Iron and gold mines | Two of the four mine types are absent from the prototype | P1 | S |
| 3 | Temple and well | Two happiness zones from the design | P1 | S |
| 4 | Dock | Water maps, trade income | P2 | M |
| 5 | Build queue fairness | Currently FIFO with three pins; a per-type cap would read better | P2 | S |
| 6 | Repair | Damaged buildings never heal; walls only via Dawn Rite | P1 | S |
| 7 | Consumption detail | Population eats a flat rate; soldiers and builders should eat differently | P2 | S |
| 8 | Migration | Population should leave for a happier town, not only starve | P2 | M |
| 9 | Resource depletion | Trees and rocks are decoration; harvesting should exhaust them | P1 | M |
| 10 | Storage overflow | Excess production is silently lost at the cap | P1 | S |
| 11 | Tuning panel | Live sliders for every constant in `config.js` | P1 | M |
| 12 | Telemetry | Record income and wave outcomes per night to a JSON log | P2 | S |

## 6. Enhancements — combat

| # | Item | Detail | Priority | Effort |
|---|---|---|---|---|
| 1 | Enemy engagement | Enemies fight what they meet; no aggro radius or target memory yet | P0 | S |
| 2 | Ranged attacks | Archers damage at 16 m with no projectile or line of sight | P1 | M |
| 3 | Wall placement | Segments are individual zones; a drag-to-run tool is needed | P0 | M |
| 4 | Gate | No gate building; walls are a solid ring | P1 | S |
| 5 | Flier behaviour | Flier ignores walls by flag, but flies at a fixed height with no landing | P2 | S |
| 6 | Boss behaviour | Oculichrysalis is a stat block, not a fight | P2 | M |
| 7 | Damage numbers | No feedback on hits beyond sound | P1 | S |
| 8 | Hit feedback | No shake, flash or hit-stop; game-kit has a `feel` module to borrow from | P1 | M |
| 9 | Retreat | Soldiers fight to the death; no fallback to the centre | P2 | M |
| 10 | Garrison orders | Hold, sally, or man the walls | P2 | M |
| 11 | Enemy variety | Five roster entries share one model at different scales and colours | P1 | M |
| 12 | Night visibility | Horde units are hard to read against dark ground | P1 | S |

## 7. Enhancements — rendering

| # | Item | Detail | Priority | Effort |
|---|---|---|---|---|
| 1 | Instancing | 240 trees and 70 rocks are individual clones; `InstancedMesh` would collapse them to two draw calls | P0 | M |
| 2 | Enemy animation | Every horde model is a static mesh that slides; needs procedural bob or rigging | P0 | L |
| 3 | LOD | No distance culling or level of detail | P1 | M |
| 4 | Shadow budget | One 2048 map over the whole map; cascades or a tighter frustum would sharpen it | P2 | M |
| 5 | Ground detail | Flat vertex-coloured plane; no texture, path wear or grass | P2 | M |
| 6 | Building placement | Models snap to footprint width but ignore height variation in terrain | P2 | S |
| 7 | Selection outline | No way to tell which building is pinned in the world | P1 | S |
| 8 | Construction progress | Frame appears instantly; no staging or scaffolding animation | P2 | M |
| 9 | Particles | No dust, fire, arrows or blood | P1 | M |
| 10 | Sky | Flat colour; the space skybox kit is unused | P2 | S |
| 11 | Post-processing | No bloom, vignette or colour grading | P2 | M |

## 8. Enhancements — audio

| # | Item | Detail | Priority | Effort |
|---|---|---|---|---|
| 1 | Music | No score; the Flow soundtrack is not in the repository and has no loop points | P0 | M |
| 2 | Ambience playback | Five beds converted and unused | P0 | S |
| 3 | Positional audio | All effects play at the listener | P0 | M |
| 4 | Concurrency cap | Unbounded one-shots; sixteen sources with quietest-dropped | P1 | S |
| 5 | Hero voice | 31 lines unused | P1 | S |
| 6 | Volume controls | No master, music or effects sliders | P1 | S |
| 7 | Mute and focus loss | Audio continues when the tab is hidden | P2 | S |
| 8 | Wave stinger | A roar and a warning, but no build-up before dusk | P2 | S |
| 9 | Ducking | Music should drop 6 dB on wave spawn | P2 | S |
| 10 | Variation | `chop_wood` repeats identically; playback rate jitter is unimplemented | P1 | S |

## 9. Enhancements — interface

| # | Item | Detail | Priority | Effort |
|---|---|---|---|---|
| 1 | Tooltips | Zone buttons show cost but not output, footprint or requirement | P0 | S |
| 2 | Building inspector | Clicking a building shows tier, output, hit points and its upgrade gate | P0 | M |
| 3 | Minimap | No overview of a 144 m map | P1 | M |
| 4 | Pause menu | Space pauses but there is no menu, settings or restart without reload | P1 | S |
| 5 | Tutorial | No onboarding; the hint line is the whole of it | P0 | M |
| 6 | Research tooltip | Cards give no numbers on what they change | P1 | S |
| 7 | Queue detail | Shows five tasks; no waiting-for-resources message | P1 | S |
| 8 | Phase transition | No announcement between phases beyond a message | P2 | S |
| 9 | Damage indicators | No warning when the centre is under attack | P0 | S |
| 10 | Speed indicator | Buttons do not reflect the active speed | P1 | S |
| 11 | Keyboard rebinding | Fixed keys, no settings | P2 | M |
| 12 | Colour-blind safety | Branch colours are red, green and blue alone | P2 | S |

## 10. Enhancements — platform

| # | Item | Detail | Priority | Effort |
|---|---|---|---|---|
| 1 | Touch input | No drag, pinch or tap; unusable on a phone | P1 | L |
| 2 | Save and load | No persistence; a reload starts over | P1 | M |
| 3 | Seeded runs | Map seed is fixed at 20261203 | P1 | S |
| 4 | Fullscreen | No toggle | P2 | S |
| 5 | Offline install | No service worker; the repo is offline-first by intent | P2 | M |
| 6 | Responsive layout | Panels are fixed-width for desktop | P2 | M |
| 7 | Reduced motion | No setting for shake or transitions | P2 | S |
| 8 | Loading progress | A single LOADING word for 6 MB of models | P2 | S |

## 11. Enhancements — engineering

| # | Item | Detail | Priority | Effort |
|---|---|---|---|---|
| 1 | Tests | No test suite; all verification so far was ad-hoc scripts | P0 | M |
| 2 | CI | No workflow to run tests or a headless smoke test | P1 | S |
| 3 | Split `sim.js` | 700 lines mixing economy, combat, clock and research | P1 | M |
| 4 | Types | Plain JS with no JSDoc on the simulation objects | P2 | M |
| 5 | Assertions | No invariant checks; a negative population would pass silently | P1 | S |
| 6 | Balance harness | Script to run 100 seeded nights and report survival rates | P1 | M |
| 7 | Debug overlay | Frame time, draw calls, entity counts | P1 | S |
| 8 | Error surface | Model load failures `console.warn` and continue silently | P2 | S |
| 9 | Asset pipeline | Models were copied by hand; a script should pull from GAMEASSETS by name | P2 | S |
| 10 | Bundle size | 6.2 MB of models; most are unused variants | P2 | S |

## 12. Enhancements — content

| # | Item | Detail | Priority | Effort |
|---|---|---|---|---|
| 1 | Age 2 art | `SecondAge` models exist in the library and are unused | P1 | M |
| 2 | Wall tiers | Only `Wall_FirstAge` is wired; `Wall_SecondAge` unused | P1 | S |
| 3 | Alien models | Three aliens and the sci-fi Megakit are unused | P1 | M |
| 4 | Bestiary | Seven roster units share one model; the library has others | P1 | M |
| 5 | Nature variety | One tree and one rock model; five biomes are planned | P1 | M |
| 6 | Dungeon set | Gothic arches, traps and statues unused; mission 9 needs them | P2 | M |
| 7 | UI panels | No 9-slice frames or fonts; the interface is CSS only | P2 | M |
| 8 | Wonder | `Wonder_FirstAge` unused; design makes it a late objective | P2 | S |

---

## 13. Priority order

| Order | Item | Why first |
|---|---|---|
| 1 | Instancing and enemy animation | Frame rate and legibility decide whether the prototype reads as a game |
| 2 | Hero and exploration | The design's whole premise is one unit you drive; without it the game is a sandbox |
| 3 | Wall drag tool and gate | Building a wall one 2 m segment at a time is the worst interaction in the build |
| 4 | Tests, then CI | Every bug this week was found by a script that was then thrown away |
| 5 | Tooltips and building inspector | The player currently cannot see why anything happens |
| 6 | Ambience and positional audio | Five beds and a mixer already exist; the cost is one function |
| 7 | Mill and smelter | Refined goods are what make the economy have a middle |
| 8 | Map generation and biomes | Endless mode needs a new map each run to have replay value |
| 9 | Balance harness | Tune against evidence rather than feel |
| 10 | Campaign | Last, because it is the most expensive and the most dependent on the rest |
