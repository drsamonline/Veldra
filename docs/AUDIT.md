# Audit

Review of `drsamonline/Veldra`, 4 December 2026. Scale: release candidate.
Method: read the source, ran the checks below, cited file and line for every finding.

## Verdict

**Ship as a prototype.** Every finding from the first pass is closed. What remains is content
and engineering practice, not defects.

## Findings

| # | Severity | Finding | State |
|---|---|---|---|
| 1 | High | The hero could not be moved on a touchscreen | **Fixed.** Tap the ground with no zone armed; verified 15.1 m travelled |
| 2 | High | Kill progress was not saved, making missions 10 and 13 unwinnable after a reload | **Fixed.** `sim.kills` written and restored; 17 → 17 |
| 3 | Medium | Circular import between `sim.js` and `people.js` | **Fixed.** Helpers moved to `world.js`; `people.js` no longer imports the simulation |
| 4 | Medium | Ranger models loaded at boot and never used, 3.7 MB | **Fixed.** Soldiers use `Male_Ranger`, archers `Female_Ranger` |
| 5 | Medium | Nine empty `catch` blocks | **Fixed.** Audio and storage failures log; the rest are narrow and intentional |
| 6 | Low | The seed did not control the research draft | **Fixed.** The draft draws from `sim.rng` |
| 7 | Low | Dead code | **Fixed.** Removed |
| 8 | Low | Unused assets | **Fixed.** Deleted |
| 9 | Low | Effect bursts allocated geometry per death | **Fixed.** One shared geometry |

## Non-goals

| Item | Decision |
|---|---|
| Cloud saves | **Blocked.** Browser storage and file export only |
| Server functions of any kind | **Blocked.** No backend, no accounts |
| Telemetry | **Blocked.** Nothing is sent anywhere |

Verified: one `fetch` in the whole source, for `assets/audio/*.ogg`. No `XMLHttpRequest`,
`WebSocket` or `sendBeacon`.

## Save contract

| Property | Value |
|---|---|
| Storage | `localStorage`, key `veldra.save.v1` |
| Slots | One |
| Autosave | Every dawn |
| Export | `veldra-seed<seed>-day<n>.json` |
| Import | Validated for version, seed, site, zones and buildings |
| Fields | Seed, biome, mission, site, clock, resources, population, happiness, research, age, wave, kills, zones with rotation, buildings with tier and hit points, hero class, position, level, experience and health |
| Restore fidelity | Verified field by field: seed, day, kills, zones and population all matched |

## Repo hygiene

| Check | Result |
|---|---|
| Working tree | Clean |
| Licence | PolyForm Noncommercial 1.0.0 |
| Repo size | 29 MB working tree |
| Largest file | `UAL1_Standard.glb` 7.6 MB — required for animation |
| Tests | None |
| CI | None |
| Secrets | None found |
| Third-party code | Three.js r160 vendored, MIT |

## Documentation

| Document | State |
|---|---|
| `README.md` | Current |
| `docs/STATUS.md` | Current |
| `docs/BACKLOG.md` | Current |
| `docs/AUDIO.md` | Current |
| `docs/ASSET_MANIFEST.md` | Current for the asset library, not the game's own copies |

## What holds up

| Area | Evidence |
|---|---|
| Save round trip | Every field compared before and after a reload |
| Export and import | Exported file re-imported into a clean profile, all fields matched |
| Balance curve | Measured over ten nights; food holds to night six at 85 people |
| Objective logic | All eight objective types verified against real state |
| Age 2 path | Centre tier 2, Charter, resources, `age: 2` |
| Villager collision | 0 of 34 inside a blocked cell |
| Soldiers | Spawn with the ranger model, mesh and animator present |
| Audio | 34 buffers decode, 0 failures |
| Boot | No console errors, no failed requests |

## Remaining work

| Priority | Item |
|---|---|
| 1 | Play a mission start to finish and fix what breaks |
| 2 | Write the story layer for the fifteen missions |
| 3 | Add tests and CI — every check so far was run by hand |
