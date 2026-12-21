# Backlog

State of Veldra at the current head, 21 December 2026. Tables only.

Effort: **S** under a day · **M** one to three days · **L** one to two weeks · **XL** beyond two weeks.

## 1. Built

| Area | Delivered |
|---|---|
| World | Seeded maps, five biomes, three settlement sites, `?seed=` reproduction |
| Zones | Eighteen types, progressive unlocks, brush rotation, demolish, ghost preview, gates, three ages of models |
| Growth | Build queue, auto-housing, auto-upgrades to Tier 3 that never eat the next age's stock, happiness, pins |
| Economy | Wood, stone, food, gold, iron, paid placement, finite trees and rocks, storage caps, research multipliers, anti-stall trickle |
| Clock | Dawn, day, dusk, night; three speeds; wave preview |
| Horde | 22 × 1.5^(n−1) budget, eight unit types, flow-field pathing, three difficulty tiers, a pressure step per campaign act |
| Defence | Soldiers and archers, towers, walls with towers, gates, centre repair at dawn |
| Hero | Three classes, twelve abilities, auto-attack, aggro, levels, death and revival |
| Exploration | Fourteen sites across four reward types, each with a real prop |
| Research | 24 unlocks, dawn draft, Charter guaranteed once the centre is ready |
| Ages | Three ages, timber to stone to castle, every mesh refreshed on advance |
| Campaign | Fifteen missions, four acts with title cards, eight objective types, Free play; the finale asks for the third age; a pressure step per act; all fifteen replayed on three tiers, `docs/PLAYTEST.md` |
| Events | Four dawn events — refugees, an envoy, a trader, a market day — seeded, sharing the draft panel |
| Saves | Autosave, manual save, export to JSON, import back, exact restore |
| Characters | Real faces grafted by bone weight, hair built from the skull, 68 clips, rigs held at their own bind pose |
| Townsfolk | Up to 34 villagers, seeded day wander, night shelter, obstacle avoidance, real jobs |
| Audio | Ogg Vorbis throughout, positional panning, ambience, hero voice, five music tracks by mood |
| Effects | Ability rings, death bursts, arrow and bolt tracers |
| Interface | HUD, palette with icons, queue, hero bar, research panel, responsive, touch controls |
| Site | Landing page, README, Pages live |
| Engineering | 154 checks — 116 in the browser suite, 38 in the simulation suite — three CI workflows, a scripted campaign playthrough, release builds for Windows, Android and Linux |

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
| 1 | Campaign comfort | The scripted player clears all fifteen at all three tiers with the centre barely touched. The curve is survivable for a player who defends before it grows | **Medium** | M |
| 2 | Kill objectives on Easy | Fewer enemies spawn, so the night runs longer to reach the count: mission 13 clears on day 9 at Easy against day 7 at Normal | **Low** | S |
| 3 | Foot-slide at extremes | Playback rate clamped 0.6 to 1.8; fast and slow units still slide | **Low** | S |
| 4 | Storage quota handling | A full browser store fails silently | **Low** | S |
| 5 | Migration | People leave for a happier town, not only starve | **Low** | M |
| 6 | Weather and seasons | Rain cuts vision; winter raises the food cost | **Low** | M |
| 7 | Beast lairs | Clear by day or absorb an extra unit each night | **Low** | M |
| 8 | Repo weight | 93 MB of assets; the release gate is 60 MB and close | **Low** | M |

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

## 4. Order of work

| Step | Item | Why here |
|---|---|---|
| 1 | Campaign comfort | The largest remaining balance question, and the one a player feels |
| 2 | Market decision | The last system that would make the economy finite |
| 2 | Kill objectives on Easy | One number in one objective |
| 3 | Migration, weather, lairs | Depth once the above hold |
| 4 | Foot-slide, quota, repo weight | Housekeeping |

## 5. Constraints

| Constraint | Effect |
|---|---|
| The working sandbox runs software GL at about one frame a second | Booting the game and rendering a frame exceeds its memory and time limits; screen verification happens on the user's machine. The simulation, the economy and the campaign can still be played headlessly through `tools/missions.mjs` |
| The release gate fails above 60 MB | Every asset addition is weighed against it |
| Browser storage only | Saves are local, exported by hand |
