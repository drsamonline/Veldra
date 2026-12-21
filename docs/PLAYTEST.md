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
| 1. One Night | survive | 1 | 2 | 22 | 3 | 1 | 3000/3000 | win |
| 2. Kindling | population 30 | 3 | 3 | 57 | 8 | 1 | 3000/3000 | win |
| 3. Timber and Nail | walls 10 | 4 | 4 | 93 | 16 | 1 | 3000/3000 | win |
| 4. Ashfall | population 45 | 5 | 3 | 56 | 8 | 1 | 3000/3000 | win |
| 5. The Long Watch | age 2 | 8 | 5 | 129 | 23 | 2 | 3000/3000 | win |
| 6. The Blight Line | hold 1500 | 7 | 6 | 126 | 21 | 1 | 3000/3000 | win |
| 7. Eclipse | stock 800 food | 5 | 5 | 132 | 20 | 2 | 3000/3000 | win |
| 8. Two Fronts | survive 5 | 7 | 6 | 169 | 32 | 2 | 3000/3000 | win |
| 9. The Deep Vein | hero level 5 | 8 | 5 | 128 | 18 | 2 | 3000/3000 | win |
| 10. Ash and Iron | kills 40 | 9 | 8 | 204 | 42 | 2 | 3000/3000 | win |
| 11. The Broken Oath | population 60 | 7 | 3 | 61 | 8 | 1 | 3000/3000 | win |
| 12. Siege of the Hearth | hold 2000 | 7 | 6 | 150 | 28 | 1 | 3000/3000 | win |
| 13. The Gate | kills 70 | 11 | 10 | 307 | 86 | 2 | 3000/3000 | win |
| 14. City of Walls | walls 14 | 8 | 6 | 169 | 22 | 1 | 3000/3000 | win |
| 15. Dawn | age 2 | 8 | 5 | 133 | 17 | 2 | 3000/3000 | win |

Fifteen of fifteen won. No town centre took damage in any mission.

## 3. Difficulty

| Tier | Missions won | Horde budget at night 3 | Total hit points at night 3 |
|---|---|---|---|
| Easy | 15 of 15 | 5 units | 165 |
| Normal | 15 of 15 | 7 units | 289 |
| Hard | 15 of 15 | 9 units | 448 |

The tiers change the curve and the cost of holding it, but not the outcome for this player.
Hard reaches the same fifteen wins with damage taken and days lost.

| Mission | Normal: day, centre | Hard: day, centre |
|---|---|---|
| 3. Timber and Nail | day 4, 3000/3000 | day 5, 3000/3000 |
| 11. The Broken Oath | day 3, 3000/3000 | day 3, 2902/3000 |
| 12. Siege of the Hearth | day 6, 3000/3000 | day 6, 2985/3000 |
| 13. The Gate | day 10, 3000/3000 | day 8, 3000/3000 |
| 14. City of Walls | day 6, 3000/3000 | day 5, 1169/3000 |

## 4. Findings

| # | Finding | Severity | State |
|---|---|---|---|
| 1 | Placement charged nothing. The catalogue price was shown in the palette and refunded in half on demolish, but no code path deducted it, so every zone was free | **High** | Fixed: charged at placement, discounted by Masonry, refused when short, and skipped when a save is replayed |
| 2 | A second run in the same page inherited the first one's kills, age, research, cards and messages. Missions 10 and 13, both kill objectives, completed on carried-over kills | **High** | Fixed: `initSim` resets every field a run owns |
| 3 | Population growth is 1 per 6 s while food and housing hold, so both population objectives are met two days before their night limit | Medium | Open: `docs/BACKLOG.md` |
| 4 | Mission 15, the campaign finale, is won on day 5 of 8 with the town untouched. The last act asks for Age 2, which the player already reached in mission 5 | Medium | Open |
| 5 | No mission put the town centre under threat on any tier. Defence is over-provisioned against the campaign curve | Medium | Open |
| 6 | A `hold` objective compares centre hit points at dawn, and the centre regenerates 12% of its maximum at every dawn, so a `hold` mission is a check on surviving rather than on damage | Low | Open |
| 7 | The villagers are bald. Reported from a rendered frame, not from this harness: no model in the kit carries hair geometry, so every grafted head was a bare skull with brows | **High** | Fixed: a hair cap is cut from the skull and carries its skin weights |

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
