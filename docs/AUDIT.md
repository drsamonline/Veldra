# Audit

Review of `drsamonline/Veldra`, 4 December 2026. Scale: release candidate.
Method: read the source, ran the checks below, cited file and line for every finding.

## Verdict

**Ship as a prototype, block as a release.** Two defects found in this pass are now fixed;
the rest are hygiene.

## Findings, ordered

| # | Severity | Finding | Evidence | Effect |
|---|---|---|---|---|
| 1 | High | The hero cannot be moved on a touchscreen | `hero.js` binds `keydown` only; no pointer or touch path exists in the file | On a phone the hero is stranded at spawn. Half the action layer is unreachable on the platform the UI was adapted for |
| 2 | ~~High~~ **Fixed** | Kill progress was not saved | `save.js` now writes and restores `sim.kills` | Missions 10 and 13 keep their count across a reload |
| 3 | Medium | Circular import between the simulation and the townsfolk | `sim.js` imports from `people.js`; `people.js` imports `sim` from `sim.js` | Works today because both sides only touch the binding inside functions. Any top-level use throws at load |
| 4 | Medium | Ranger models are loaded at boot and never used | `world.js` lists them in `MODEL_NAMES`; no unit, zone or code path references them | 3.7 MB of download and parse time on every first load, for nothing |
| 5 | Medium | Nine empty `catch` blocks | `missions.js` 2, `save.js` 4, `world.js` 3 | Failures are silent. A storage or audio error is indistinguishable from success |
| 6 | Low | The seed does not control everything | 23 `Math.random` calls in `sim.js`, `people.js`, `hero.js` — research draft among them | Terrain and scatter reproduce; the research offer and villager layout do not |
| 7 | Low | Dead code | `resetPeople`, `resetHero`, `clearFx` | Never called |
| 8 | Low | Unused assets | `play/assets/audio/retro/` — 7 files, no reference in any source | Repo weight |
| 9 | Low | Effect bursts allocate geometry per death | `fx.js` builds a `SphereGeometry` per burst | Churn during large waves |

## Non-goals

| Item | Decision |
|---|---|
| Cloud saves | **Blocked.** Saves live in browser storage and export to a file. No account, no server |
| Server functions of any kind | **Blocked.** The game makes no network request except for its own assets |
| Telemetry | **Blocked.** Nothing is sent anywhere |

Verified: one `fetch` in the whole source, for `assets/audio/*.ogg`. No `XMLHttpRequest`,
`WebSocket` or `sendBeacon` anywhere.

## Save contract

| Property | Value |
|---|---|
| Storage | `localStorage`, key `veldra.save.v1` |
| Slots | One |
| Autosave | Every dawn |
| Manual save | Top bar |
| Export | `veldra-seed<seed>-day<n>.json` |
| Import | Validated for version, seed, site, zones and buildings before it is accepted |
| Fields | Seed, biome, mission, site, clock, resources, population, happiness, research, age, wave number, kills, zones with rotation, buildings with tier and hit points, hero class, position, level, experience and health |
| Restore fidelity | Verified field by field across a reload: seed, day, kills, zones and population all matched |

## Repo hygiene

| Check | Result |
|---|---|
| Working tree | Clean |
| Licence | PolyForm Noncommercial 1.0.0, present |
| `.gitignore` | Covers `node_modules`, `dist`, `build`, `.DS_Store`, `*.log` |
| Repo size | 29 MB working tree, 19 MB history |
| Largest file | `UAL1_Standard.glb` 7.6 MB — required for animation |
| Second largest | `Wolf.gltf` 3.2 MB — one enemy type |
| Tests | None |
| CI | None |
| Secrets | None found |
| Third-party code | Three.js r160 vendored, MIT |

## Documentation

| Document | State |
|---|---|
| `README.md` | Current: badges, screenshots, feature table, controls, sponsor |
| `docs/STATUS.md` | Current |
| `docs/BACKLOG.md` | **Stale** — sections 2 and 3 still list M4–M6 as unbuilt |
| `docs/AUDIO.md` | Current |
| `docs/ASSET_MANIFEST.md` | Current for the asset library, not for the game's own copies |
| `docs/Veldra_Design_Plan.pdf` | v1.1, current |

## What holds up

| Area | Evidence |
|---|---|
| Save round trip | Every field compared before and after a reload |
| Export and import | Exported file re-imported into a clean profile: seed, day, kills, zones and population all matched |
| Balance curve | Measured over ten nights; food holds to night six at 85 people |
| Objective logic | All eight objective types verified against real state |
| Age 2 path | Centre tier 2, Charter, resources, `canAdvanceAge`, `age: 2` |
| Villager collision | 0 of 34 inside a blocked cell |
| Audio | 34 buffers decode, 0 failures |
| Console | No errors on any tested path |

## Unblock conditions

| Priority | Condition |
|---|---|
| 1 | Touch movement for the hero, or a statement that the game is desktop-only |
| 2 | Drop the two Ranger models from `MODEL_NAMES` |
| 3 | Refresh `docs/BACKLOG.md` |
| 4 | Log the swallowed errors, or narrow the catches |
