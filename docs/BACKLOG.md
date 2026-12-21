# Backlog

State of Veldra at the current head, 21 December 2026. Tables only.

Effort: **S** under a day · **M** one to three days · **L** one to two weeks · **XL** beyond two weeks.

## 1. Built

| Area | Delivered |
|---|---|
| World | Seeded maps, five biomes, three settlement sites, `?seed=` reproduction |
| Zones | Eighteen types, progressive unlocks, brush rotation, demolish, ghost preview, gates, three ages of models |
| Growth | Build queue, auto-housing, auto-upgrades to Tier 3, happiness, pins |
| Economy | Wood, stone, food, gold, iron, storage caps, research multipliers, anti-stall trickle |
| Clock | Dawn, day, dusk, night; three speeds; wave preview |
| Horde | 22 × 1.5^(n−1) budget, eight unit types, flow-field pathing |
| Defence | Soldiers and archers, towers, walls with towers, gates, centre repair at dawn |
| Hero | Three classes, twelve abilities, auto-attack, aggro, levels, death and revival |
| Exploration | Fourteen sites across four reward types, each with a real prop |
| Research | 24 unlocks, dawn draft, Charter guaranteed once the centre is ready |
| Ages | Three ages, timber to stone to castle, every mesh refreshed on advance |
| Campaign | Fifteen missions, four acts with title cards, eight objective types, Free play |
| Saves | Autosave, manual save, export to JSON, import back, exact restore |
| Characters | Real faces grafted by bone weight, 68 clips, rigs held at their own bind pose |
| Townsfolk | Up to 34 villagers, day wander, night shelter, obstacle avoidance, real jobs |
| Audio | Ogg Vorbis throughout, positional panning, ambience, hero voice, five music tracks by mood |
| Effects | Ability rings, death bursts |
| Interface | HUD, palette with icons, queue, hero bar, research panel, responsive, touch controls |
| Site | Landing page, README, Pages live |
| Engineering | 111 headless checks, three CI workflows, release builds for Windows, Android and Linux |

## 2. Non-goals

| Item | Decision |
|---|---|
| Cloud saves | Blocked. Browser storage plus file export |
| Server functions | Blocked. No backend |
| Telemetry | Blocked. Nothing is sent anywhere |

## 3. Open — ranked

Severity is what a player feels. Ease is how much of the work is already in place.

| # | Item | Detail | Severity | Effort |
|---|---|---|---|---|
| 1 | Character appearance | Heads, colours and scale are fixed in code and unconfirmed on screen | **High** | S |
| 2 | Mission playthroughs | Thirteen of fifteen missions have not been played since four economy changes, three new zones and a third age | **High** | M |
| 3 | Seeded villager wander | Wander uses `Math.random`, so `?seed=` reproduces the map and not the town | **Medium** | S |
| 4 | Ranged attack visual | Archers and soldiers read the same in a fight | **Medium** | S |
| 5 | Difficulty tiers | Three presets over wave growth, build speed and starting stock | **Medium** | S |
| 6 | Foot-slide at extremes | Playback rate clamped 0.6 to 1.8; fast and slow units still slide | **Low** | S |
| 7 | Storage quota handling | A full browser store fails silently | **Low** | S |
| 8 | Events | Refugee caravans, tribute demands, a rival town | **Medium** | M |
| 9 | Resource depletion | Trees and rocks are decoration; harvesting does not exhaust them | **Medium** | M |
| 10 | Market decision | The zone produces gold; there is no trade choice | **Medium** | M |
| 11 | Migration | People leave for a happier town, not only starve | **Low** | M |
| 12 | Weather and seasons | Rain cuts vision; winter raises the food cost | **Low** | M |
| 13 | Beast lairs | Clear by day or absorb an extra unit each night | **Low** | M |
| 14 | Repo weight | 93 MB of assets; the release gate is 60 MB and close | **Low** | M |

## 4. Order of work

| Step | Item | Why here |
|---|---|---|
| 1 | Character appearance confirmed | Nothing else matters if the town looks wrong |
| 2 | Seeded wander | Cheapest correctness fix in the list |
| 3 | Ranged visual, difficulty tiers | Both small, both felt immediately |
| 4 | Mission playthroughs | Needs a working browser; the largest single risk to the campaign |
| 5 | Events, depletion, market | The three systems that add decisions rather than content |
| 6 | Weather, migration, lairs | Depth once the above hold |
| 7 | Foot-slide, quota, repo weight | Housekeeping |

## 5. Constraints

| Constraint | Effect |
|---|---|
| The working sandbox runs software GL at about one frame a second | Booting the game and rendering a frame exceeds its memory and time limits; screen verification happens on the user's machine |
| The release gate fails above 60 MB | Every asset addition is weighed against it |
| Browser storage only | Saves are local, exported by hand |
