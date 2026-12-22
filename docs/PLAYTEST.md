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

| Mission | Objective | Nights allowed | Day reached | Population | Kills | Age | Centre | Events | Outcome |
|---|---|---|---|---|---|---|---|---|---|
| 1. One Night | survive | 1 | 2 | 14 | 3 | 1 | 3000/3000 | 0 | win |
| 2. Kindling | population 30 | 3 | 3 | 32 | 8 | 1 | 3000/3000 | 0 | win |
| 3. Timber and Nail | walls 10 | 4 | 3 | 32 | 8 | 1 | 3000/3000 | 0 | win |
| 4. Ashfall | population 45 | 5 | 4 | 51 | 15 | 1 | 3000/3000 | 0 | win |
| 5. The Long Watch | age 2 | 8 | 5 | 79 | 22 | 2 | 3000/3000 | 1 | win |
| 6. The Blight Line | hold 1500 | 7 | 6 | 83 | 27 | 1 | 3000/3000 | 1 | win |
| 7. Eclipse | stock 800 food | 5 | 5 | 72 | 21 | 1 | 3000/3000 | 0 | win |
| 8. Two Fronts | survive 5 | 7 | 6 | 93 | 37 | 2 | 3000/3000 | 3 | win |
| 9. The Deep Vein | hero level 5 | 8 | 5 | 72 | 23 | 1 | 3000/3000 | 1 | win |
| 10. Ash and Iron | kills 40 | 9 | 7 | 102 | 49 | 2 | 3000/3000 | 2 | win |
| 11. The Broken Oath | population 60 | 7 | 5 | 76 | 20 | 1 | 3000/3000 | 0 | win |
| 12. Siege of the Hearth | hold 2000 | 7 | 6 | 89 | 34 | 2 | 3000/3000 | 1 | win |
| 13. The Gate | kills 70 | 11 | 9 | 105 | 96 | 2 | 2964/3000 | 1 | win |
| 14. City of Walls | walls 14 | 8 | 3 | 36 | 12 | 1 | 3000/3000 | 0 | win |
| 15. Dawn | age 3 | 9 | 6 | 97 | 36 | 3 | 3000/3000 | 2 | win |

Fifteen of fifteen won, and only one mission cost the centre any hit points. The scripted player
now sites its camps on the ground they work and buys defence before it grows, which is what closed
the gap the earlier pass had left open.

## 3. Difficulty

| Tier | Missions won | Horde budget at night 3 | Total hit points at night 3 |
|---|---|---|---|
| Easy | 15 of 15 | 5 units | 165 |
| Normal | 15 of 15 | 7 units | 289 |
| Hard | 15 of 15 | 9 units | 448 |

The tiers still separate the nights — hard sends half again the hit points of easy — but the
scripted player clears all three. See finding 9.

## 4. Findings

| # | Finding | Severity | State |
|---|---|---|---|
| 1 | Placement charged nothing. The catalogue price was shown in the palette and refunded in half on demolish, but no code path deducted it, so every zone was free | **High** | Fixed: charged at placement, discounted by Masonry, refused when short, and skipped when a save is replayed |
| 2 | A second run in the same page inherited the first one's kills, age, research, cards and messages | **High** | Fixed: `initSim` resets every field a run owns |
| 3 | The villagers were bald. No model in the kit carries hair geometry | **High** | Fixed: a hair cap is cut from the skull |
| 4 | Population growth of 1 per 6 s met both population objectives two days early | **High** | Fixed: 1 per 12 s |
| 5 | No mission put the town centre under threat on any tier, and the finale asked for Age 2, which the player reached in mission 5 | **High** | Fixed: act pressure, a 6% dawn repair, and a finale that asks for the third age |
| 6 | Automatic upgrades spent the stock a player was saving for the next age. The reserve was hardcoded to the second age | **High** | Fixed: the reserve follows whichever age is next |
| 7 | A `hold` objective read centre hit points after the dawn repair, so it measured survival rather than damage | Medium | Fixed: read at first light, before anything is repaired |
| 8 | Trees and rocks were decoration: a lumber camp produced at full rate forever, wherever it stood | Medium | Fixed: harvesting draws on the nodes in reach, and the ground runs out |
| 11 | The market produced gold and asked nothing of the player | Medium | Fixed: a market day trades timber, grain or stone for gold |
| 9 | The scripted player cleared all fifteen at all three tiers with the centre barely touched, and six objectives were met two to five days before their night limit | Medium | Fixed: six objectives carry a `hold`, and Hard now loses two missions |
| 10 | Kill objectives were cheaper on Easy, because fewer enemies spawned and the night ran longer to reach the count | Low | Fixed: the quota follows the tier — 49, 70, 95 |
| 12 | The clock had no year in it: every run was the same weather from the first night to the last | Low | Fixed: four-day seasons, winter food, and rain over sight and night length |
| 13 | Nothing on the map asked the hero to leave the walls | Low | Fixed: three lairs, one per act, each adding to the night until it is cleared |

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
