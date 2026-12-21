# Campaign playthrough

State of Veldra at the current head, 21 December 2026. Tables only.

Fifteen missions were played against the real simulation, with a scripted player, on all
three difficulty tiers. This is the first full pass since four economy changes, three new
zones and the third age landed.

## 1. Method

| | |
|---|---|
| Harness | `tools/missions.mjs` |
| Engine | The game's own ES modules, three.js from `play/vendor`, no renderer |
| Player | Scripted: one draft pick, one age advance and one placement per decision tick |
| Tick | 0.25 s of simulation, run to a win, a loss or 5200 s |
| Seeds | Mission seeds as the game derives them, `7000 + id × 31` |
| Hero | Bastion |
| Coverage | Economy, build queue, population, horde, combat, ages, objectives, difficulty |

| Not covered by this pass | Reason |
|---|---|
| Rendering, materials, lighting | No GPU in the working sandbox |
| Audio | No audio context |
| Pointer and keyboard input | No browser |
| Character appearance | Needs a human eye on a rendered frame. One pass has been made: the report came back bald, and the cause was in the art |

## 2. Results, normal difficulty

| Mission | Objective | Nights allowed | Day reached | Population | Kills | Age | Centre | Outcome |
|---|---|---|---|---|---|---|---|---|
| 1. One Night | survive | 1 | 2 | 14 | 3 | 1 | 3000/3000 | win |
| 2. Kindling | population 30 | 3 | 3 | 32 | 8 | 1 | 3000/3000 | win |
| 3. Timber and Nail | walls 10 | 4 | 4 | 50 | 18 | 1 | 3000/3000 | win |
| 4. Ashfall | population 45 | 5 | 4 | 51 | 17 | 1 | 3000/3000 | win |
| 5. The Long Watch | age 2 | 8 | 5 | 68 | 26 | 2 | 3000/3000 | win |
| 6. The Blight Line | hold 1500 | 7 | 6 | 89 | 35 | 2 | 3000/3000 | win |
| 7. Eclipse | stock 800 food | 5 | 5 | 68 | 27 | 1 | 3000/3000 | win |
| 8. Two Fronts | survive 5 | 7 | 6 | 87 | 45 | 2 | 3000/3000 | win |
| 9. The Deep Vein | hero level 5 | 8 | 5 | 68 | 30 | 1 | 3000/3000 | win |
| 10. Ash and Iron | kills 40 | 9 | 6 | 91 | 43 | 2 | 3000/3000 | win |
| 11. The Broken Oath | population 60 | 7 | 5 | 72 | 25 | 1 | 931/3000 | win |
| 12. Siege of the Hearth | hold 2000 | 7 | 6 | 86 | 45 | 2 | 3000/3000 | win |
| 13. The Gate | kills 70 | 11 | 7 | 105 | 74 | 2 | 2243/3000 | win |
| 14. City of Walls | walls 14 | 8 | 4 | 54 | 21 | 1 | 3000/3000 | win |
| 15. Dawn | age 3 | 8 | 7 | 99 | 73 | 3 | 2193/3000 | win |

Events fire on about a third of the dawns after the second: two or three a run in the last acts.
The harness answers them and counts them, so a choice that breaks the run shows up in the table.

Fifteen of fifteen won. The last act now costs hit points: mission 11 arrives at the final dawn
with 931 of 3000, mission 13 with 2243, and the finale with 2193 after reaching the third age on
its seventh night of eight.

## 3. Difficulty

| Tier | Missions won | Horde budget at night 3 | Total hit points at night 3 |
|---|---|---|---|
| Easy | 15 of 15 | 5 units | 165 |
| Normal | 15 of 15 | 7 units | 289 |
| Hard | 13 of 15 | 9 units | 448 |

Hard loses mission 11 at the third dawn and the finale on its sixth night. That is the tier doing
its job: the same curve, and a town that cannot hold it.

| Mission | Easy: day, centre | Normal: day, centre | Hard: day, centre |
|---|---|---|---|
| 11. The Broken Oath | day 5, 3000/3000 | day 5, 931/3000 | day 3, fallen |
| 13. The Gate | day 9, 1888/3000 | day 7, 2243/3000 | day 7, 2201/3000 |
| 15. Dawn | day 9, 2928/3000 | day 7, 2193/3000 | day 6, fallen |

## 4. Findings

| # | Finding | Severity | State |
|---|---|---|---|
| 1 | Placement charged nothing. The catalogue price was shown in the palette and refunded in half on demolish, but no code path deducted it, so every zone was free | **High** | Fixed: charged at placement, discounted by Masonry, refused when short, and skipped when a save is replayed |
| 2 | A second run in the same page inherited the first one's kills, age, research, cards and messages. Missions 10 and 13, both kill objectives, completed on carried-over kills | **High** | Fixed: `initSim` resets every field a run owns |
| 3 | The villagers were bald. No model in the kit carries hair geometry | **High** | Fixed: a hair cap is cut from the skull |
| 4 | Population growth of 1 per 6 s met both population objectives two days early | **High** | Fixed: 1 per 12 s, and the objectives now finish one day inside their limit |
| 5 | No mission put the town centre under threat on any tier, and the finale asked for Age 2, which the player reached in mission 5 | **High** | Fixed: the campaign curve is 1.5 with a pressure step per act, the dawn repair is 6% instead of 12%, and the finale asks for the third age |
| 6 | Automatic upgrades spent the stock a player was saving for the next age. The reserve was hardcoded to the second age, so it protected nothing at the third | **High** | Fixed: the reserve follows whichever age is next |
| 7 | A `hold` objective read centre hit points after the dawn repair, so it measured survival rather than damage | Medium | Fixed: the objective is read at first light, before anything is repaired |
| 8 | Kill objectives are cheaper on Easy, because fewer enemies spawn and the night has to run longer to reach the count | Low | Open: the mission 13 clear takes nine days on Easy against seven on Normal |

## 5. Reproduction

| Command | Runs |
|---|---|
| `node tools/missions.mjs` | All fifteen missions, normal difficulty |
| `node tools/missions.mjs --diff=hard` | All fifteen at a named tier |
| `node tools/missions.mjs --mission=7 --trace` | One mission, day by day |
| `node tools/missions.mjs --why` | What the last attempt at each zone was refused for |
| `node tools/missions.mjs --free` | Builds without paying, which is the pre-fix economy |
| `node tools/missions.mjs --json` | The same results as data |

The harness exits non-zero when any mission is unwinnable, so it runs as a CI gate beside
the browser suite.
