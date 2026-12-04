# Backlog

State of Veldra at the current head, 4 December 2026. Tables only.

Effort: **S** under a day · **M** one to three days · **L** one to two weeks · **XL** beyond two weeks.

## 1. Built

| Area | Delivered |
|---|---|
| World | Seeded maps, five biomes, three settlement sites, `?seed=` reproduction |
| Zones | 11 types, progressive unlocks, brush rotation, demolish, ghost preview, gates |
| Growth | Build queue, auto-housing, auto-upgrades to Tier 3, happiness, pins |
| Economy | Wood, stone, food, gold, storage caps, research multipliers, anti-stall trickle |
| Clock | Dawn, day, dusk, night; three speeds; wave preview |
| Horde | 22 × 1.5^(n−1) budget, eight unit types, flow-field pathing |
| Defence | Soldiers and archers, towers, walls, gates, centre repair at dawn |
| Hero | Three classes, twelve abilities, auto-attack, aggro, levels, death and revival |
| Exploration | Fourteen sites across four reward types |
| Research | 24 unlocks, dawn draft, Charter guaranteed once the centre is ready |
| Ages | Two ages, full path verified |
| Campaign | Fifteen missions, eight objective types, unlock chain, Free play |
| Saves | Autosave, manual save, export to JSON, import back, exact restore |
| Characters | 43 animation clips, playback rate matched to movement |
| Townsfolk | Up to 34 villagers, day wander, night shelter, obstacle avoidance |
| Audio | 34 buffers, positional panning, ambience, hero voice, procedural music |
| Effects | Ability rings, death bursts |
| Interface | HUD, palette, queue, hero bar, research panel, responsive, touch controls |
| Site | Landing page, README, Pages live |

## 2. Non-goals

| Item | Decision |
|---|---|
| Cloud saves | Blocked. Browser storage plus file export |
| Server functions | Blocked. No backend |
| Telemetry | Blocked. Nothing is sent anywhere |

## 3. Open — content

| # | Item | Detail | Effort |
|---|---|---|---|
| 1 | Story layer | Fifteen missions have one-line briefs, no narrative spine or act transitions | M |
| 2 | Mission playthroughs | Every objective checker is verified; no mission has been completed by playing | M |
| 3 | Mill and smelter | Refined planks and ingots, which the design uses to gate military tiers | M |
| 4 | Iron and gold mines | Two of the four mine types are absent | S |
| 5 | Temple and well | Two happiness zones from the design | S |
| 6 | Third age | Needs art beyond the two the asset kit provides | L |

## 4. Open — systems

| # | Item | Detail | Effort |
|---|---|---|---|
| 1 | Events | Refugee caravans, tribute demands, a rival town | M |
| 2 | Beast lairs | Clear by day or absorb an extra unit each night | M |
| 3 | Difficulty tiers | Three presets over wave growth, build speed and starting stock | S |
| 4 | Resource depletion | Trees and rocks are decoration; harvesting should exhaust them | M |
| 5 | Market interaction | The zone produces gold; there is no trade decision | M |
| 6 | Migration | Population should leave for a happier town, not only starve | M |
| 7 | Weather and seasons | Rain cuts vision; winter raises food cost | M |

## 5. Open — polish

| # | Item | Detail | Effort |
|---|---|---|---|
| 1 | Ground textures | Vertex colour only | S |
| 2 | Interface art | Icons and badges exist but are unused; panels are plain | M |
| 3 | Ranged attack visual | Archers look like soldiers apart from the model | S |
| 4 | Foot-slide at extremes | Playback rate is clamped 0.6–1.8 | S |
| 5 | Mix balance | Music, rain and effects share one bus with no ducking curve | S |

## 6. Open — engineering

| # | Item | Detail | Effort |
|---|---|---|---|
| 1 | Tests | None. Every check in this project was run by hand | M |
| 2 | CI | None | S |
| 3 | Villager wander seeding | Draft is seeded; wander is still cosmetic `Math.random` | S |
| 4 | Storage error handling | Four catches are silent by intent; a quota failure is invisible | S |
| 5 | Repo weight | 29 MB tree, `Wolf.gltf` alone 3.2 MB | S |

## 7. Priority

| Priority | Item |
|---|---|
| P0 | Play a mission start to finish and fix what breaks |
| P0 | Story layer for the fifteen missions |
| P1 | Mill, smelter, iron and gold mines |
| P1 | Events and difficulty tiers |
| P2 | Resource depletion, weather, ground textures |
| P2 | Tests and CI |
