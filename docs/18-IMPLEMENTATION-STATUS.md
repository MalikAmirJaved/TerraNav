# 18 — Implementation Status

**Document ID:** DOC-18  
**Audience:** All agents, project owner  
**Last updated:** 2026-12-30  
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
| Hello World scaffold | COMPLETED | `App.tsx` renders on Expo web; `npx tsc --noEmit` passed on 2026-12-30 |
| Repository application code | IN PROGRESS | Hello World screen only; map and GPS code do not exist |
| Expo project | IN PROGRESS | Expo SDK 58 project files exist; no development build |
| Documentation foundation | IN PROGRESS | `docs/` knowledge base created 2026-12-30; owner acceptance pending |
| Phase 1 spike | NOT STARTED | No development build or measured package |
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
| FEAT-001 | Offline street map viewing | NOT STARTED | Mobile / Maps | Expo, MapLibre, local package | 2026-12-30 | None |
| FEAT-002 | GPS positioning | NOT STARTED | GPS | Location permission, device APIs | 2026-12-30 | None |
| FEAT-003 | Coordinate display | NOT STARTED | GPS / UI | FEAT-002 | 2026-12-30 | None |
| FEAT-004 | Live location tracking | NOT STARTED | GPS | FEAT-002 | 2026-12-30 | None |
| FEAT-005 | Map downloading | NOT STARTED | Maps data | Catalog, storage, network | 2026-12-30 | None |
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
| FEAT-016 | Download management | NOT STARTED | Maps data | FEAT-005 | 2026-12-30 | None |
| FEAT-017 | Journey recording | NOT STARTED | GPS / Database | FEAT-004 | 2026-12-30 | None |
| FEAT-018 | Reverse geocoding | NOT STARTED | Search | Search index | 2026-12-30 | None |
| FEAT-019 | Coordinate search | NOT STARTED | Search | Map camera | 2026-12-30 | None |
| FEAT-020 | Offline and GPS status | NOT STARTED | UI | Package and location state | 2026-12-30 | None |
| FEAT-021 | Map attribution | NOT STARTED | Maps / UI | License metadata | 2026-12-30 | None |
| FEAT-022 | Region catalog | NOT STARTED | Maps data | Package metadata | 2026-12-30 | None |
| FEAT-023 | Voice guidance | NOT STARTED | Navigation | FEAT-010 | 2026-12-30 | None |

## 5. Hello World evidence

Recorded on 2026-12-30:

- `npx uniwind generate-artifacts --css ./global.css --dts ./uniwind-types.d.ts` generated TypeScript declarations.
- `npx tsc --noEmit` passed.
- `npx expo start --web` served TerraNav at `http://localhost:8081`.
- The Expo web screen showed **Hello World** and **TerraNav is ready for the next build step.**
- Computed styles matched the Uniwind classes: heading 30px / weight 700, subtitle 16px.
- A physical Android or iOS device was not used.
- HeroUI Native is not installed.
- MapLibre, GPS, and offline packages were not part of this check.

## 6. Phase status

| Phase | Status |
|---|---|
| Phase 0 Documentation and architecture | IN PROGRESS |
| Phase 1 Offline map foundation | NOT STARTED |
| Phase 2 Downloadable maps | NOT STARTED |
| Phase 3 Location and search | NOT STARTED |
| Phase 4 Navigation | NOT STARTED |
| Phase 5 Advanced mapping | NOT STARTED |
| Phase 6 Optimization and release | NOT STARTED |

## 7. How to update this file

Update a row only when the change is real. Include date, new status, and evidence. If a feature is blocked, name the blocker. Do not copy hoped-for progress from a plan.
