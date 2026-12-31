# 18 — Implementation Status

**Document ID:** DOC-18  
**Audience:** All agents, project owner  
**Last updated:** 2026-12-31  
**Authority:** Current implementation truth, subject to repository inspection

Related: [START HERE](00-START-HERE.md) · [Roadmap](17-DEVELOPMENT-ROADMAP.md) · [Requirements](02-PRODUCT-REQUIREMENTS.md)

---

## 1. Status rules

Allowed statuses:

- `NOT STARTED`
- `PLANNED`
- `IN PROGRESS`
- `BLOCKED`
- `TESTING`
- `COMPLETED`

Rules:

1. Application features start as `NOT STARTED`.
2. Documentation work does not change application feature status.
3. `COMPLETED` requires evidence: files in the repository, a recorded test, or both.
4. If status and repository disagree, the repository wins and this file must be corrected.
5. Owners are roles, not claims that work has been assigned to a named person.

## 2. Project snapshot

| Item | Status | Evidence |
|---|---|---|
| Hello World scaffold | COMPLETED | Replaced by the map spike screen |
| Repository application code | IN PROGRESS | Map spike and local Settings download flow exist; search and routing do not |
| Expo project | IN PROGRESS | Android development build installed on emulator; no production build |
| Documentation foundation | IN PROGRESS | `docs/` knowledge base created 2026-12-30; owner acceptance pending |
| Phase 1 spike | TESTING | Emulator map render recorded; physical-device GNSS still required |
| Production release | NOT STARTED | No release artifacts |

## 3. Documentation status

| Document set | Status | Evidence |
|---|---|---|
| Core docs 00–26, glossary, README | COMPLETED as a documentation deliverable | Files exist in the repository |
| Owner approval of documentation | NOT STARTED | No approval recorded |
| Accepted ADRs | IN PROGRESS | ADR-016 is ACCEPTED; remaining ADRs are PROPOSED |

Documentation `COMPLETED` means the files were written. It does not mean the product is built.

## 4. Application feature status

| Feature ID | Name | Status | Owner | Dependencies | Latest update | Evidence |
|---|---|---|---|---|---|---|
| FEAT-001 | Offline street map viewing | TESTING | Mobile / Maps | Expo, MapLibre, local package | 2026-12-30 | Emulator rendered local MBTiles and panned after airplane mode |
| FEAT-002 | GPS positioning | TESTING | GPS | Location permission, device APIs | 2026-12-30 | Foreground permission works; emulator delivered last-known only |
| FEAT-003 | Coordinate display | TESTING | GPS / UI | FEAT-002 | 2026-12-30 | Spike screen showed lat/lon, accuracy, and last-known label |
| FEAT-004 | Live location tracking | TESTING | GPS | FEAT-002 | 2026-12-31 | Emulator: the watch kept updating when the GPS point moved; the map flew to the first live fix; My location recentered |
| FEAT-005 | Map downloading | TESTING | Maps data | Region list, storage, network | 2026-12-31 | Settings listed countries, states, and cities from `country-state-city`. Lahore was downloaded from the internet as a 9,214,077-byte PMTiles file and opened offline |
| FEAT-006 | Offline search | NOT STARTED | Maps data / Database | Search index | 2026-12-30 | None |
| FEAT-007 | Saved places | NOT STARTED | Database / UI | Local database | 2026-12-30 | None |
| FEAT-008 | Custom markers | NOT STARTED | Database / UI | Local database, map overlays | 2026-12-30 | None |
| FEAT-009 | Route calculation | NOT STARTED | GPS / Navigation | Routing engine and graph | 2026-12-30 | None |
| FEAT-010 | Turn-by-turn navigation | NOT STARTED | GPS / Navigation | FEAT-009, FEAT-002 | 2026-12-30 | None |
| FEAT-011 | Compass | NOT STARTED | GPS | Device sensors | 2026-12-30 | None |
| FEAT-012 | Map layers | NOT STARTED | Maps / UI | Installed layer packages | 2026-12-30 | None |
| FEAT-013 | Satellite imagery | NOT STARTED | Maps data | Licensed imagery | 2026-12-30 | None |
| FEAT-014 | Terrain | NOT STARTED | Maps data | DEM package | 2026-12-30 | None |
| FEAT-015 | 3D buildings | NOT STARTED | Maps / UI | Building data, device performance | 2026-12-30 | None |
| FEAT-016 | Download management | TESTING | Maps data | FEAT-005 | 2026-12-31 | Settings can choose City, State, or Whole country, show estimated size, and list installed maps |
| FEAT-017 | Journey recording | NOT STARTED | GPS / Database | FEAT-004 | 2026-12-30 | None |
| FEAT-018 | Reverse geocoding | NOT STARTED | Search | Search index | 2026-12-30 | None |
| FEAT-019 | Coordinate search | NOT STARTED | Search | Map camera | 2026-12-30 | None |
| FEAT-020 | Offline and GPS status | IN PROGRESS | UI | Package and location state | 2026-12-30 | Spike shows package and location messages; full status UI is incomplete |
| FEAT-021 | Map attribution | TESTING | Maps / UI | License metadata | 2026-12-31 | Downloaded region maps show `© Protomaps © OpenStreetMap contributors` |
| FEAT-022 | Region catalog | TESTING | Maps data | `country-state-city` | 2026-12-31 | Settings searched Pakistan, Punjab, and Lahore from the world country/state/city list |
| FEAT-023 | Voice guidance | NOT STARTED | Navigation | FEAT-010 | 2026-12-30 | None |

## 5. Phase 1 spike evidence

Recorded on 2026-12-30:

- `npx tsc --noEmit` passed.
- Planetiler 0.12.0 wrote `assets/packages/islamabad-streets.mbtiles` at 7,213,056 bytes, SHA-256 `1D6F46191B2CE4019C8D80D1D38F7E101631B2955BB1DC482889E9A27065F1EE`.
- `npx expo run:android` built a debug development client and installed it on emulator `Medium_Phone_API_37.0`.
- The emulator rendered local Islamabad streets, parks, water, and buildings from the bundled MBTiles file.
- After airplane mode was enabled, the already loaded map still panned and showed attribution.
- Show location requested foreground permission. The emulator then displayed `Lat 37.421998 · Lon -122.084000 · ±5 m · last known`.
- A fresh emulator GNSS update was not observed. A physical Android device was not used.
- Development-build JavaScript still loads from Metro, so a cold start in airplane mode was not proven.
- Glyphs and street labels are not part of this spike style.

## 5.1 Local download spike evidence

Recorded on 2026-12-31:

- `npx tsc --noEmit` passed.
- `npm run catalog:build` wrote Islamabad street tiles at 7,213,056 bytes, Noto Sans glyphs at 34,571,136 bytes across 256 files, and 83 marketplace features at 33,114 bytes.
- The Android development build was rebuilt after adding `expo-file-system`.
- Settings downloaded all three packages from `http://127.0.0.1:8090` after `adb reverse tcp:8090 tcp:8090`. Direct emulator access to `10.0.2.2:8090` timed out on this host.
- After download, the map showed place labels, street names, and marketplace markers such as Sunday Market and Faisal Market.
- Show location then displayed `Lat 33.684398 · Lon 73.047898 · ±100 m`.
- Download resume, a production catalog host, and a physical-device install were not tested.

## 5.2 No-default-map city download evidence

Recorded on 2026-12-31:

- `npx tsc --noEmit` passed.
- `npm run tiles:cities` wrote Islamabad 7,213,056 bytes, Lahore 6,250,496 bytes, and Karachi 10,620,928 bytes.
- Catalog v2 lists those streets, shared labels at 34,571,136 bytes, and marketplace extracts of 83, 81, and 317 features.
- The local catalog server on port 8090 was not running.
- After app data was cleared, TerraNav opened Settings instead of a default map.
- Settings showed the city search and Islamabad / Lahore / Karachi immediately, with street tiles, marketplace tiles, and sizes.
- Searching `Lahore` left only Lahore. Selecting it changed the shown sizes to street tiles 5.96 MB and marketplace tiles 31.7 KB.
- Download installed Lahore streets, labels, and marketplaces from packages included with the app.
- The map then showed Lahore streets, labels, marketplace markers, and live coordinates `Lat 33.684398 · Lon 73.047898 · ±100 m`.

## 5.3 World region download evidence

Recorded on 2026-12-31:

- `npx tsc --noEmit` passed.
- After app data was cleared, TerraNav opened Settings with City / State / Whole country, country search, and Pakistan already selectable from `country-state-city`.
- Punjab listed its cities. Searching `Lahore` left Lahore. The city estimate was 8.70 MB and 1,734 tiles at zoom 0–15.
- Download wrote `streets.pmtiles` at 9,214,077 bytes.
- The map showed Lahore streets and labels, attribution `© Protomaps © OpenStreetMap contributors`, and live coordinates `Lat 33.684398 · Lon 73.047898 · ±100 m`.
- Whole-country Pakistan estimated 23.85 MB at zoom 0–10. Punjab estimated 54.10 MB at zoom 0–12. Those two estimates were not fully downloaded in this run.
- A physical-device download and airplane-mode cold start were not tested.

## 5.4 Location and market display fixes

Recorded on 2026-12-31 with the downloaded Muzaffarabad map (`city-PK-JK-muzaffar-b-d`, 1,858 tiles, zoom 0–15):

- Cause of "Searching for a location fix…" on the emulator: the watch asked for `Accuracy.Balanced`, and the emulator's fused provider sent no new fix for that request. A second bug ended the watch after the first fix: the effect depended on `locationStatus` and removed the subscription when it changed to `ready`.
- Fix: the watch now asks for `Accuracy.High` (GNSS, which does not need Wi-Fi or cell data offline), shows the last known fix at once, and restarts only on a retry counter.
- With `adb emu geo fix 73.4677 34.3648` the screen showed `Lat 34.364800 · Lon 73.467698 · ±5 m` and the map flew to the user. Moving the point to 73.4611, 34.3584 updated the coordinates. A point in Islamabad showed the warning that the user is outside the downloaded map.
- Cause of missing markets: the Protomaps `pois` layer holds POIs only in zoom-15 tiles. OpenStreetMap has two `marketplace` POIs in this extract (Sulehriya Market, Saif Plaza Gojra; `min_zoom` 16). The map opened at zoom 12, and the style had no POI labels.
- Fix: city maps open at zoom 14, the map flies to the user at zoom 16, and the style shows and labels `marketplace`, `mall`, `supermarket`, `department_store`, `convenience`, and `general` from zoom 14. Both Muzaffarabad marketplaces were seen labeled on the emulator.
- The basemap style now colors land use by kind, draws a road hierarchy with casings, and extrudes buildings by `height` from zoom 15.
- A physical-device airplane-mode run of these changes was not done.

## 6. Hello World evidence

Recorded on 2026-12-30:

- `npx uniwind generate-artifacts --css ./global.css --dts ./uniwind-types.d.ts` generated TypeScript declarations.
- `npx tsc --noEmit` passed.
- `npx expo start --web` served TerraNav at `http://localhost:8081`.
- The Expo web screen showed **Hello World** and **TerraNav is ready for the next build step.**
- Computed styles matched the Uniwind classes: heading 30px / weight 700, subtitle 16px.
- A physical Android or iOS device was not used.
- HeroUI Native is not installed.
- MapLibre, GPS, and offline packages were not part of this check.

## 7. Phase status

| Phase | Status |
|---|---|
| Phase 0 Documentation and architecture | IN PROGRESS |
| Phase 1 Offline map foundation | IN PROGRESS |
| Phase 2 Downloadable maps | IN PROGRESS |
| Phase 3 Location and search | NOT STARTED |
| Phase 4 Navigation | NOT STARTED |
| Phase 5 Advanced mapping | NOT STARTED |
| Phase 6 Optimization and release | NOT STARTED |

## 8. How to update this file

Update a row only when the change is real. Include date, new status, and evidence. If a feature is blocked, name the blocker. Do not copy hoped-for progress from a plan.
