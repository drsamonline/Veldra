# Backlog

State of Veldra at the current head, 21 December 2026. Tables only.

Effort: **S** under a day · **M** one to three days · **L** one to two weeks · **XL** beyond two weeks.

## 1. Built

| Area | Delivered |
|---|---|
| World | Seeded maps, five biomes, three settlement sites, `?seed=` reproduction |
| Zones | Eighteen types, progressive unlocks, brush rotation, demolish, ghost preview, gates, three ages of models |
| Growth | Build queue, auto-housing, auto-upgrades to Tier 3, happiness, pins |
| Economy | Wood, stone, food, gold, iron, paid placement, storage caps, research multipliers, anti-stall trickle |
| Clock | Dawn, day, dusk, night; three speeds; wave preview |
| Horde | 22 × 1.5^(n−1) budget, eight unit types, flow-field pathing, three difficulty tiers |
| Defence | Soldiers and archers, towers, walls with towers, gates, centre repair at dawn |
| Hero | Three classes, twelve abilities, auto-attack, aggro, levels, death and revival |
| Exploration | Fourteen sites across four reward types, each with a real prop |
| Research | 24 unlocks, dawn draft, Charter guaranteed once the centre is ready |
| Ages | Three ages, timber to stone to castle, every mesh refreshed on advance |
| Campaign | Fifteen missions, four acts with title cards, eight objective types, Free play; all fifteen replayed on three tiers, `docs/PLAYTEST.md` |
| Saves | Autosave, manual save, export to JSON, import back, exact restore |
| Characters | Real faces grafted by bone weight, hair built from the skull, 68 clips, rigs held at their own bind pose |
| Townsfolk | Up to 34 villagers, seeded day wander, night shelter, obstacle avoidance, real jobs |
| Audio | Ogg Vorbis throughout, positional panning, ambience, hero voice, five music tracks by mood |
| Effects | Ability rings, death bursts, arrow and bolt tracers |
| Interface | HUD, palette with icons, queue, hero bar, research panel, responsive, touch controls |
| Site | Landing page, README, Pages live |
| Engineering | 131 checks — 111 in the browser suite, 20 in the simulation suite — three CI workflows, a scripted campaign playthrough, release builds for Windows, Android and Linux |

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
| 1 | Character appearance | Confirmed on screen as bald. The kit has no hair geometry, so a cap is now built from the skull and the browser suite confirms it is on every villager; one look at a rendered frame settles whether it reads as hair. A page served from cache hides the fix, so the build stamp reads `v0.8.1` | **High** | S |
| 2 | Population growth pace | 1 person per 6 s while food and housing hold, so both population objectives are met two days before their night limit | **High** | S |
| 3 | Campaign tension | No mission put the town centre under threat on any tier; the finale is won on day 5 of 8. The campaign curve is gentler than the endless one | **High** | M |
| 4 | Hold objectives | A `hold` objective reads centre hit points at dawn, and the centre regenerates 12% of its maximum at dawn, so the check is about surviving rather than about damage | **Medium** | S |
| 5 | Events | Refugee caravans, tribute demands, a rival town | **Medium** | M |
| 6 | Resource depletion | Trees and rocks are decoration; harvesting does not exhaust them | **Medium** | M |
| 7 | Market decision | The zone produces gold; there is no trade choice | **Medium** | M |
| 8 | Foot-slide at extremes | Playback rate clamped 0.6 to 1.8; fast and slow units still slide | **Low** | S |
| 9 | Storage quota handling | A full browser store fails silently | **Low** | S |
| 10 | Migration | People leave for a happier town, not only starve | **Low** | M |
| 11 | Weather and seasons | Rain cuts vision; winter raises the food cost | **Low** | M |
| 12 | Beast lairs | Clear by day or absorb an extra unit each night | **Low** | M |
| 13 | Repo weight | 93 MB of assets; the release gate is 60 MB and close | **Low** | M |

### Closed in this pass

| Item | Outcome |
|---|---|
| Seeded villager wander | Done: one stream from `sim.seed` for every villager choice |
| Ranged attack visual | Done: archers and towers fire a tracer |
| Difficulty tiers | Done: Easy, Normal and Hard over horde budget and power |
| Mission playthroughs | Done: fifteen missions, three tiers, `docs/PLAYTEST.md` |
| Free placement | Found and fixed: the economy was optional |
| Bald characters | Root cause found: the kit carries no hair. A hair cap is now built from the skull |
| Run state leaking between runs | Found and fixed: kills, age and research carried over |

## 4. Order of work

| Step | Item | Why here |
|---|---|---|
| 1 | Character appearance confirmed again | The hair cap is in; one look at a rendered frame settles whether it reads as hair or as a helmet |
| 2 | Population growth pace, campaign tension | Both found by the playthrough; both change how the campaign reads |
| 3 | Hold objectives | One number in one check |
| 4 | Events, depletion, market | The three systems that add decisions rather than content |
| 5 | Weather, migration, lairs | Depth once the above hold |
| 6 | Foot-slide, quota, repo weight | Housekeeping |

## 5. Constraints

| Constraint | Effect |
|---|---|
| The working sandbox runs software GL at about one frame a second | Booting the game and rendering a frame exceeds its memory and time limits; screen verification happens on the user's machine. The simulation, the economy and the campaign can still be played headlessly through `tools/missions.mjs` |
| The release gate fails above 60 MB | Every asset addition is weighed against it |
| Browser storage only | Saves are local, exported by hand |
