# 17 — Development Roadmap

**Document ID:** DOC-17  
**Audience:** Project owner, project manager, all agents  
**Last updated:** 2026-12-30

Related: [START HERE](00-START-HERE.md) · [Requirements](02-PRODUCT-REQUIREMENTS.md) · [Implementation status](18-IMPLEMENTATION-STATUS.md) · [Decision records](19-ARCHITECTURAL-DECISION-RECORDS.md) · [Risks](24-KNOWN-RISKS-AND-LIMITATIONS.md)

---

## 1. Rules

- Phases are sequential where noted. Later phases may research in parallel, but they must not skip validation.
- No phase is complete without evidence.
- Documentation completion is not implementation completion.
- Current phase: **Phase 1 in progress**. Emulator map spike exists. Physical-device GNSS and airplane-mode acceptance are still open. Phase 0 owner review is still open.

## 2. Phase 0 — Documentation and architecture

**Status:** IN PROGRESS for documentation foundation. Not accepted by the project owner yet.

### Objectives
Define the product, architecture, data sources, licenses, agent process, and open decisions.

### Tasks
- Project definition
- Technology validation planning
- Architecture documentation
- Data source evaluation
- Licensing research
- Development and agent standards

### Dependencies
Project owner brief and official technology documentation.

### Deliverables
This `docs/` knowledge base, root README, proposed ADRs, and an honest implementation status.

### Acceptance criteria
- Required documents exist and are internally consistent.
- Confirmed, recommended, and unresolved technologies are distinguished.
- Phase 0 documentation itself does not claim map or GPS implementation. A later Hello World scaffold is recorded separately in the implementation status.
- Owner review can approve or change proposed decisions.

### Risks
Stale compatibility assumptions; unresolved imagery and routing licenses; treating proposals as accepted decisions.

## 3. Phase 1 — Offline map foundation

**Status:** IN PROGRESS. An Android emulator development build rendered a local Islamabad package. Phase 1 is not complete without a physical-device GNSS check.

### Objectives
Prove that an Expo development build can render a local Pakistan map package and show offline GPS coordinates on Android.

### Tasks
- Expo project setup — done for the SDK 58 spike
- Development build setup — Android debug development build installed on emulator
- MapLibre integration — local style and `mbtiles://` source rendered on emulator
- Initial map dataset generation — Islamabad-area MBTiles generated; country package not generated
- Offline map rendering — emulator pan worked after airplane mode was enabled on an already loaded session
- GPS positioning — foreground permission path exists; emulator showed a labelled last-known coordinate only
- Latitude and longitude display — shown on the spike screen

### Dependencies
Phase 0 approval; physical Android device; legal OSM extract; tile generation environment.

### Deliverables
Development build, measured sample package, spike notes, updated ADRs, and test evidence.

### Acceptance criteria
- App runs as a development build, not Expo Go.
- Local map renders in airplane mode.
- Physical device shows coordinates without internet.
- Attribution is visible.
- Package size is measured and recorded.

### Risks
MapLibre native compatibility; large local file loading; GNSS device differences; style assets missing offline.

## 4. Phase 2 — Downloadable maps

**Status:** NOT STARTED

### Objectives
Let users install and manage region packages.

### Tasks
- Region selection
- Map downloads
- Local storage
- Download manager
- Offline region management

### Dependencies
Phase 1 local rendering path; package manifest; catalog source.

### Deliverables
Download manager, verified install flow, update and delete, storage display.

### Acceptance criteria
- A region can be downloaded, verified, used offline, updated, and deleted.
- Interrupted downloads do not register as installed.
- FR-005, FR-016, and FR-022 acceptance criteria pass.

### Risks
Large files, resume failures, storage exhaustion, catalog hosting.

## 5. Phase 3 — Location and search

**Status:** NOT STARTED

### Objectives
Make the offline map personally useful.

### Tasks
- Live tracking
- Saved places
- Custom markers
- Offline search
- Reverse geocoding
- Compass
- Journey recording

### Dependencies
Phase 1 GPS; Phase 2 installed regions; search index generation.

### Deliverables
Tracking, places, markers, local search, reverse lookup, track history.

### Acceptance criteria
- FR-004, FR-006, FR-007, FR-008, FR-011, FR-017, FR-018, and FR-019 pass on device.
- Search works in airplane mode with an installed index.

### Risks
Incomplete OSM names and addresses; index size; battery use during tracking.

## 6. Phase 4 — Navigation

**Status:** NOT STARTED

### Objectives
Calculate and follow routes offline.

### Tasks
- Routing engine selection and native integration
- Offline road network packaging
- Route calculation
- Navigation instructions
- Voice guidance
- Rerouting

### Dependencies
Phase 3 GPS quality; accepted routing ADR; measured graph package.

### Deliverables
Offline route and guidance for the selected modes, plus test evidence.

### Acceptance criteria
- FR-009 and FR-010 pass in airplane mode inside routing coverage.
- Missing routing data is handled explicitly.

### Risks
Native engine integration; graph size; walking data gaps; background permission policy.

## 7. Phase 5 — Advanced mapping

**Status:** NOT STARTED

### Objectives
Add legal satellite, terrain, elevation, and optional 3D layers.

### Tasks
- Satellite imagery licensing and packaging
- Terrain and elevation
- 3D buildings
- Advanced map layers

### Dependencies
Phase 2 package manager; accepted imagery and DEM decisions; device performance evidence.

### Deliverables
Optional layers with attribution and disable switches.

### Acceptance criteria
- FR-012 to FR-015 pass for the layers actually shipped.
- No prohibited imagery is present.

### Risks
Imagery license cost; storage; low-end GPU limits; incomplete building heights.

## 8. Phase 6 — Optimization and release

**Status:** NOT STARTED

### Objectives
Harden the product for production Android release.

### Tasks
- Performance
- Battery optimization
- Security review
- Full testing matrix
- Production release preparation

### Dependencies
The feature phases included in the intended release.

### Deliverables
Release candidate, test report, privacy and attribution review, rollback plan.

### Acceptance criteria
- Agreed release scope meets requirements.
- Airplane-mode and permission tests pass on the device matrix.
- Store and license obligations are ready.

### Risks
Late performance failures; Play background-location review; package hosting readiness.

## 9. Suggested release slices

| Slice | Phases | Product meaning |
|---|---|---|
| Foundation preview | 1 | Offline map and coordinates |
| Offline atlas | 1–3 | Download, search, places, tracks |
| Navigation release | 1–4 | Offline routing and guidance |
| Exploration release | 1–5 | Terrain and licensed imagery |
| Production | 6 | Hardened public release |

The owner may ship an earlier slice. Doing so does not mark later requirements complete.
