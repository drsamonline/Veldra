<div align="center">

<img src="assets/readme/card.svg" alt="Veldra — a town that builds itself, one hero who has to hold it" width="100%" />

# Veldra

<!-- visual:start -->
<p align="center">
  <img src="assets/readme/card.svg" alt="Veldra: A town that builds itself. One hero who has to hold it." width="100%">
</p>
<!-- visual:end -->

**A town that builds itself. One hero who has to hold it.**

A browser town-builder wrapped around a horde-survival defence. Place zones by day and the settlement grows on its own. At night the horde comes out of the dark, and you are the only unit you control.

[![▶ Play in browser](https://img.shields.io/badge/%E2%96%B6_PLAY-veldra-d89a4e?style=for-the-badge)](https://drsamonline.github.io/Veldra/play/)
[![Landing page](https://img.shields.io/badge/landing_page-veldra-7fa85c?style=for-the-badge)](https://drsamonline.github.io/Veldra/)
[![All projects](https://img.shields.io/badge/All%20projects-drsamonline.github.io-7fa85c?style=for-the-badge)](https://drsamonline.github.io/)

[![License: PolyForm Noncommercial 1.0.0](https://img.shields.io/badge/License-PolyForm_Noncommercial_1.0.0-d89a4e.svg)](LICENSE)
[![three.js](https://img.shields.io/badge/three.js-r160-000000?style=flat-square&logo=three.js&logoColor=white)](https://threejs.org)
[![No build step](https://img.shields.io/badge/build_step-none-7fa85c?style=flat-square)](#run-it)
[![Models](https://img.shields.io/badge/glTF_models-25-7fa85c?style=flat-square)](play/assets/models)
[![Audio](https://img.shields.io/badge/audio-82_CC0_files-7fa85c?style=flat-square)](play/assets/audio)
[![Research](https://img.shields.io/badge/research-24_unlocks-d89a4e?style=flat-square)](#research)
[![Backlog](https://img.shields.io/badge/backlog-~100_items-d89a4e?style=flat-square)](docs/BACKLOG.md)
[![Status](https://img.shields.io/badge/status-playable_prototype-7fa85c?style=flat-square)](#status)

**Play:** <https://drsamonline.github.io/Veldra/play/> &nbsp;·&nbsp; **Site:** <https://drsamonline.github.io/Veldra/>

</div>

---

## What it is

You are not the town. You are the one person in it who can fight.

| | |
| --- | --- |
| **Zones** | **Eighteen zone types, unlocked as the town grows** — lumber camp, farm and housing first; quarry after a lumber camp, warehouse at twelve people, barracks after the first night, walls at ten people, gate after four walls, archery range and tower on day three, market after a warehouse, then mill, iron mine, forge, well, temple, gold mine and wonder as the town and its ages allow — lumber camp, quarry, mill, iron mine, forge, well, wonder, temple, gold mine, farm, housing, warehouse, market, barracks, archery range, wall, gate, watchtower
| **Growth** | **Automatic tiers** — a building steps up when the stockpile clears the cost, the age allows it, it is not the last of its type, and the town is not miserable · output ×1.0 / ×1.6 / ×2.5 by tier · **construction frame swapped for the finished model** on completion |
| **Economy** | **Eighteen zones** including a gold mine from twenty people · Wood, stone, food, gold · **finite trees and rocks** · storage caps raised by warehouses · villagers staff the zones they work at · population grows toward housing capacity, eats continuously, and declines when it starves or loses heart · **happiness** from market, town centre, starvation and last night's losses, feeding both growth and the upgrade gate |
| **Clock** | Dawn 20 s · day 180 s · dusk 15 s · night 90 s · 1× / 2× / 3× with **night capped at 2×** so combat stays readable · lighting, fog and sun angle follow the phase |
| **Research** | **24 unlocks, eight per branch** — Economy, Military, Mysteries · **three cards at every dawn**, one from each branch, the game paused until you pick · effects wired into production, storage, growth, happiness, upgrade cost, garrison stats, tower range and damage, wall hit points, wall retaliation, night length, draft size and centre hit points |
| **Ages** | Reaching Age 2 rebuilds the town in stone — nine building types swap to their SecondAge models · Charter plus a Tier 2 town centre opens **Age 2** — a 60-second build that steps the whole town up · **Tier 3 gated by age**, or by Terraced Fields for farms |
| **Animation** | **43 clips** from the Universal Animation Library retargeted onto every rigged character — villagers jog and idle, soldiers advance, enemies sprint, the dead play `Death01` before they fall |
| **Townsfolk** | **Up to 34 villagers** on the streets, drawn from the population · wander the town by day, walk to the nearest house at dusk and shelter there through the night · each carries its own gait |
| **Units** | Every unit **hops and sways** while moving rather than sliding — a bob driven by its own speed, plus a roll that reads as a gait |
| **Horde** | Budget of **22 × 1.5^(n−1)** — 3 raiders on the first night, 26 by the eighth · the town centre mends 12% at every dawn spent across five unit types with per-night unlocks · one wave per night from a random map edge · **BFS flow-field pathing** to the town centre, rebuilt when walls change |
| **Defence** | Soldiers and archers raised from barracks and ranges, capped by tier, **refilling during the night** · towers fire on their own · walls block pathing, carry hit points and break · **enemies fight soldiers in reach** rather than walking past · each dead soldier costs one population |
| **Sprites** | Ten effect sprites from a texture pack — rings, hit stars, splats, snowflakes — drawn additively, and every one optional with a geometry fallback |
| **Effects** | Every ability cast throws a ring on the ground, coloured by kind — green heals, blue wards, amber damage · defeated units burst before they topple |
| **Hero** | **One unit you drive.** Three classes — Warden (ranged control), Bastion (holds a breach), Ember (area denial) — each with **four abilities** on `Q E C F` · auto-attacks the nearest enemy in reach · levels from kills, +12 HP and +2 damage a level · **pulled aggro**: enemies within 13 m break off the town and come for you · revived at dawn |
| **Campaign** | **Fifteen missions**, each with a briefing and an epilogue, and one objective — survive, reach a population, raise walls, hold the centre, stockpile food, kill a quota, level the hero, reach an age · six of them ask the town to **hold** its objective for a number of nights · clearing one unlocks the next, progress kept in the browser · a pressure step per act, so act four is a siege at any setting · **Free play** for endless survival |
| **Boss** | **Every fifth night** a knight that went over leads the horde — 420 hit points, outside the night's budget · Siege Bolts triples tower damage against it and against a brute |
| **Lairs** | **Three beast nests** out on the map, opened one per act, each adding six of horde budget to every night until the hero walks over it · clearing one pays experience |
| **Weather** | **Four-day seasons**, spring to winter · winter costs half again as much food · **rain** on three dawns in ten, one in eight in winter, and while it falls towers and archers see four fifths of their range and the night is a tenth shorter |
| **Events** | Seven dawns that are not a research card — a **refugee caravan** that trades food for people, an **envoy** that trades a share of the stock for a smaller night, a **trader** who swaps stone or gold, a **market day** once a market stands, a **fever**, a **fighter on the road** and **iron in the riverbed** · seeded, and the clock waits for the answer |
| **Saves** | **One slot in browser storage, and a file.** Export any run to JSON and import it anywhere · no account, no server, no telemetry · Autosaves at every dawn, plus a 💾 button for a manual save · reload and the run resumes exactly — seed, settlement, every building and its tier, research, population, hero · **New run** discards it |
| **Input** | Mouse and keyboard, or **touch**: one finger pans, two fingers pinch and twist to rotate the camera, tap places; on-screen ↺ ↻ rotate the camera and ⟳ turns the zone · on a phone the panels start collapsed behind a `☰` toggle · zoom runs 12 m to 260 m |
| **Map** | **Every run is a new map.** A seed picks the biome — Temperate, Boreal, Arid oasis, Blighted or Meadow — and the biome sets tree density, ground colour, sky and every yield · three settlement sites offered, each with its own surroundings · `?seed=1234` reproduces a map exactly |
| **Exploration** | **Fourteen sites** scattered outside the town — caches, ruins, survivors, lairs — collected by walking within 6 m · caches give 250 of a resource, ruins give experience, survivors add 4 population, lairs pay 80 gold |
| **Interface** | Resource bar, population, mood, builders, phase and timer · zone palette with costs and hotkeys · build queue with progress bars and **click-to-pin, three pins** · branch-coloured research chips · dawn draft · message feed · game over |
| **Music** | A slow drone bed built from four oscillators, no file needed — brighter by day, darker and quieter at night, driven by the phase |
| **Audio** | **39 effects generated from code** in `tools/gen_sfx.py`, plus 5 rain beds and 31 hero voice lines · **80 buffers loaded at runtime** — 39 effects, 5 ambience beds, 31 voice lines and 5 music tracks · positional: distance attenuation and stereo panning from the camera · looping rain bed per run, skipped in the desert · hero speaks on attack, hit, death and every cast |
| **Assets** | **136 models** from the GAMEASSETS library · 150 trees, 55 rocks and 14 gold nodes scattered on a seeded layout, normalised to real heights |

---

## Screens

| Day | Dawn |
| --- | --- |
| ![Daylight town](assets/readme/shot-day.png) | ![Dawn research draft](assets/readme/shot-dawn.png) |
| Twelve buildings, fifty people, twelve builders on the queue | Three cards, one branch each, the game waiting on the choice |

| Night, with the hero | Night, the town sheltering |
| --- | --- |
| ![The hero holding the centre at night](assets/readme/shot-hero.png) | ![Villagers at their houses after dark](assets/readme/shot-night.png) |
| A Warden at the town centre after dark | Villagers shelter at the houses, walls and a gate closed, 43 clips playing |

---

## Run it

No build step and no package manager. Three.js r160 and the glTF loader are vendored under `play/vendor/`.

| Command | What it does |
| --- | --- |
| `python3 serve.py` | Serves the repository at <http://localhost:8080> |
| <http://localhost:8080/play/> | The game |
| <http://localhost:8080/> | The landing page |
| `python3 tools/gen_sfx.py` | Regenerates all 39 effects into `play/assets/audio/sfx/` |

ES modules and glTF both need HTTP, so opening `play/index.html` from the filesystem will not work.

### Tests

Two hundred and ninety-three checks cover what has broken before. A hundred and twenty-eight
drive the game in a browser: clip and audio loading, zone placement, unlock gating, walls
finishing, the save round trip including the kill count, every mission objective type,
villagers staying out of buildings, the event panel, the palette's two sections, the hero walking to a tap, and a wall drawn at the yaw its plot implies. One hundred and forty-eight
step the simulation directly in Node: seed reproduction, horde scaling per difficulty tier, the
price of a zone, a restore that is not charged twice, arrows in the air, a save that
carries its difficulty, and a hair cap on both grafted heads. They run on every push.

| Command | Runs |
|---|---|
| `npm ci` then `npm test` | The browser suite |
| `npm run check` | The hundred and forty-eight simulation checks, about two seconds |
| `npm run missions` | A scripted player through all fifteen missions |

`CHROMIUM_PATH` points the browser suite at a browser binary; CI installs one through
Puppeteer. `docs/PLAYTEST.md` holds the campaign results.

## Biomes

Five seeds, five moods. The ground map is near-white so each biome's own colour sets the hue.

| Boreal | Arid oasis | Blighted |
| --- | --- | --- |
| ![Boreal](assets/readme/biome-boreal.png) | ![Arid](assets/readme/biome-arid.png) | ![Blighted](assets/readme/biome-blighted.png) |
| Dense timber, thin harvest | Sand, stone, little shade | Dead ground, low yields |

## Controls

Every key is claimed once. A check fails if two actions ask for the same one, and a second check fails if a hero ability and a control share a key — which is how `R` came to mean both rotate and Mark.

| Action | Input | Action | Input |
| --- | --- | --- | --- |
| Select zone | Click the palette, or its hotkey | Place zone | Click the ground |
| Zone hotkeys | `1` Lumber · `2` Quarry · `3` Farm · `4` Housing · `5` Warehouse · `6` Market · `7` Barracks · `8` Archery · `9` Wall · `0` Gold mine · `M` Mill · `I` Iron mine · `V` Forge · `U` Well · `K` Wonder · `T` Temple · `G` Gate · `O` Tower | Rotate the brush | `R` clockwise, `Shift+R` the other way, or right-click, while a zone that turns is armed |
| Move the hero | `W A S D`, or tap the ground | Hero abilities | `Q` `E` `C` `F` |
| Cancel the armed zone | `Esc` | Pause | `Space` |
| Demolish | `X`, then click a building | Speed | `,` or `-` slower, `.` or `=` faster |
| Turn the view | `[` `]`, or drag | Zoom | The wheel |

A wall snaps to the wall beside it: it takes that wall's facing and starts where it ends, so a run of segments has no gap. A wall carries a base yaw of ninety degrees, because the kit authors it running along X while its plot is long in Z — without it the green plot stood one way and the wall went down the other.
| Pan the camera | Arrow keys, or drag | Turn the view | `[` `]`, or ↺ ↻ |
| Zoom | Wheel, pinch, or ＋ − | Pause | `Space` |
| Speed | `,` `.`, or the 1× 2× 3× buttons | Demolish | `X`, then click a building |
| Pick research | Click a card at dawn | Enter Age 2 | Button when eligible |

---

## Status

| Done | Left |
| --- | --- |
| Zone placement, build queue, construction models | Fifteen-mission campaign |
| Economy, storage, population, happiness | Mill and smelter, iron and gold mines |
| Automatic tier upgrades, two ages, tier gating | Fifteen-mission campaign |
| Day/night clock, horde waves, flow-field pathing | Mill and smelter, iron and gold mines, temple and well |
| Soldiers, archers, towers, walls, breaches | Instancing for the trees; enemy animation |
| 24 research unlocks with a dawn draft | Instancing for the 150 trees; enemy animation |
| Hero, three classes, twelve abilities, fourteen exploration sites | Save and load; touch input |
| Seeded maps, five biomes, settlement choice | Fifteen-mission campaign |
| Save and resume, autosaved at dawn | Cloud or exported saves |

Full breakdown of every delivered item and roughly a hundred enhancements with priority and effort: **[docs/BACKLOG.md](docs/BACKLOG.md)**.
Design plan: **[docs/Veldra_Design_Plan.pdf](docs/Veldra_Design_Plan.pdf)**.
Step-by-step record: **[docs/STATUS.md](docs/STATUS.md)**.

---

## Architecture

```
index.html                 landing page
play/
  index.html               the game
  src/config.js            every tuning number, cross-referenced to the design plan
  src/world.js             terrain, camera, resource scatter, day/night lighting, audio
  src/sim.js               build queue, production, population, upgrades, pathing, combat
  src/main.js              frame loop and interface
  assets/models/           136 models, glTF and GLB
  assets/audio/            39 effects, 5 ambience beds, 31 voice lines, 7 retro sounds
  vendor/                  three.js r160 + GLTFLoader
tools/gen_sfx.py           regenerates the effect set from noise and oscillators
docs/                      design plan, asset manifest, audio reference, backlog, status
```

Gameplay runs on a fixed 1/60 s accumulator; the simulation is deterministic and can be stepped by hand for testing.

---

## Research

| Branch | Unlocks |
| --- | --- |
| Economy | Crop Rotation · Deep Veins · Carpentry · Granary · Trade Road · Terraced Fields · Masonry · Charter |
| Military | Timber Palisade · Bolt Loops · Steel Crossbow · Garrison Drill · Siege Bolts · Muster · Signal Fires · Ash Ward |
| Mysteries | Ember Sight · Warden's Oath · The Long Watch · Relic Hunt · Gate Lore · Dawn Rite · Star Chart · Deep Hearth |

---

## Assets and audio

Models come from [GAMEASSETS](https://github.com/drsamonline/GAMEASSETS) and [GAMEASSETS2](https://github.com/drsamonline/GAMEASSETS2) — 14 model kits and 3 audio kits, all CC0, no attribution required.

Every sound effect is generated from noise, oscillators and filters by `tools/gen_sfx.py`, so there is no licence to track. The ambience, hero voice and retro UI sets come from three CC0 packs recorded as kits in GAMEASSETS. See **[docs/AUDIO.md](docs/AUDIO.md)** for the event map, mix targets and the licence audit.

---

## Sponsor

| | |
| --- | --- |
| GitHub Sponsors | [github.com/sponsors/drsamonline](https://github.com/sponsors/drsamonline) |
| Ko-fi | [ko-fi.com/matneo](https://ko-fi.com/matneo) |
| PayPal | [paypal.me/drsohilmomin](https://paypal.me/drsohilmomin?locale.x=en_GB&country.x=IN) |
| My books | [Amazon author store](https://www.amazon.com/stores/author/B08ZT331LY/allbooks?ccs_id=aed72b9f-71d9-41dc-adee-e9368a317acc) |
| More apps | [drsamonline.github.io](https://drsamonline.github.io/) |
| Email | [sohilmomin2000@gmail.com](mailto:sohilmomin2000@gmail.com) |

Nothing is gated behind it: no accounts, no tracking, no network requests.

## Licence

[PolyForm Noncommercial 1.0.0](LICENSE). Noncommercial use only, because the interface art the design calls for is licensed the same way.