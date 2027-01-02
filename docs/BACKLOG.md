# Backlog

State of Veldra at the current head, 21 December 2026. Tables only.

Effort: **S** under a day · **M** one to three days · **L** one to two weeks · **XL** beyond two weeks.

## 1. Built

| Area | Delivered |
|---|---|
| World | Seeded maps, five biomes, three settlement sites, `?seed=` reproduction |
| Zones | Eighteen types, progressive unlocks, a zone needs its ground before it will stand, brush rotation on three controls, walls that snap to a run, demolish, ghost preview, gates, three ages of models |
| Growth | Build queue, auto-housing, auto-upgrades to Tier 3 that never eat the next age's stock, happiness, pins |
| Economy | Wood, stone, food, gold, iron, paid placement, finite trees and rocks, storage caps, research multipliers, anti-stall trickle |
| Clock | Dawn, day, dusk, night; three speeds; wave preview; four-day seasons and rain |
| Horde | 22 × 1.5^(n−1) budget, nine unit types, a boss on every fifth night, flow-field pathing, three difficulty tiers, a pressure step per campaign act |
| Defence | Soldiers and archers, towers, walls with towers, gates, centre repair at dawn |
| Hero | Three classes, twelve abilities, auto-attack, aggro, levels, death and revival |
| Exploration | Fourteen sites across four reward types, each with a real prop |
| Research | 24 unlocks, dawn draft, Charter guaranteed once the centre is ready, every effect live |
| Ages | Three ages, timber to stone to castle, every mesh refreshed on advance |
| Campaign | Fifteen missions, four acts with title cards, eight objective types, Free play; the finale asks for the third age; a pressure step per act; all fifteen replayed on three tiers, `docs/PLAYTEST.md` |
| Events | Seven dawn events — refugees, an envoy, a trader, a market day, a fever, a fighter, iron in the riverbed — seeded, sharing the draft panel |
| Saves | Autosave, manual save, export to JSON, import back, exact restore |
| Characters | Real faces grafted by bone weight, hair built from the skull, 68 clips, rigs held at their own bind pose |
| Townsfolk | Up to 34 villagers, seeded day wander, night shelter, obstacle avoidance, real jobs that staff the zones they work at |
| Audio | Ogg Vorbis throughout, positional panning, ambience, hero voice, five music tracks by mood |
| Effects | Ability rings, hit stars, death splats, arrow and bolt tracers, snow — sprites from the texture pack, each optional |
| Interface | HUD, palette grouped by category with icons, queue, hero bar, research panel, responsive, touch controls |
| Site | Landing page, README, Pages live |
| Engineering | 295 checks — 144 in the browser suite, 151 in the simulation suite — three CI workflows, a scripted campaign playthrough, release builds for Windows, Android and Linux |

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

The list is empty. Every item that was open has been closed or reported; what is left is
listed under Order of work.

### Closed in this pass

| Item | Outcome |
|---|---|
| Character appearance | Confirmed bald on screen, root cause found in the art (no hair geometry in the kit), fixed with a cap cut from the skull, confirmed on screen at `v0.8.1` |
| Seeded villager wander | Done: one stream from `sim.seed` for every villager choice |
| Ranged attack visual | Done: archers and towers fire a tracer |
| Difficulty tiers | Done: Easy, Normal and Hard over horde budget and power |
| Mission playthroughs | Done: fifteen missions, three tiers, `docs/PLAYTEST.md` |
| Free placement | Found and fixed: the economy was optional |
| Run state leaking between runs | Found and fixed: kills, age and research carried over |
| Population growth pace | Fixed: 1 per 12 s |
| Campaign tension | Fixed: act pressure, a smaller dawn repair, and a finale that asks for the third age |
| Hold objectives | Fixed: read at first light, before the repair |
| Events | Done: refugees, an envoy and a trader, sharing the draft panel |
| Resource depletion | Done: trees and rocks are finite, gold and iron are seams |
| Market decision | Done: a market day trades timber, grain or stone for gold |
| Campaign comfort | Done: six objectives carry a hold, so a build objective no longer ends a mission early |
| Kill objectives on Easy | Done: the quota follows the tier that brings the night |
| Migration | Done: an unhappy town loses people to the road |
| Storage quota | Done: a failed save says so |
| Weather and seasons | Done: four-day seasons, winter food, rain over sight and night length |
| Foot-slide | Done: one clip-rate table, every unit's rate is its speed over its clip's stride |
| Villager work | Done: a zone runs at full rate only while one of its workers stands at it |
| Events beyond four | Done: seven events, each with a choice that costs something |
| Repo weight | 100 MB of assets. The GLB packing is in place but both files ship, because deleting the glTF broke every client holding the previous build. The glTF copy can go once clients have cycled — not before |
| Beast lairs | Done: three nests, one per act, each adding to the night until the hero clears it |

## 4. Order of work

| Step | Item | Why here |
|---|---|---|
| 1 | The hero's colour | The report was a pink hero; the three classes render in their own texture here, so it needs the class and the moment it happens |
| 2 | Split `sim.js` | 1538 of 5877 lines; the flow field, the economy arithmetic and the night's budget have come out, the rest of the simulation's helpers are next |
| 3 | Draco, if the weight ever matters again | The last lever: the meshes themselves, at the cost of a decoder in the vendor tree |

## 5. Constraints

| Constraint | Effect |
|---|---|
| The working sandbox runs software GL at about one frame a second | Booting the game and rendering a frame exceeds its memory and time limits; screen verification happens on the user's machine. The simulation, the economy and the campaign can still be played headlessly through `tools/missions.mjs` |
| The release gate was 60 MB | Relaxed by decision; additions are still weighed against it |
| Browser storage only | Saves are local, exported by hand |
