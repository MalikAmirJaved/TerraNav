# 00 — START HERE

**Document ID:** DOC-00  
**Audience:** Project owner, architects, developers, reviewers, testers, and every AI agent  
**Status:** Living document  
**Last updated:** 2026-12-31  
**Authority:** Mandatory first reading for every project task

Related: [README](../README.md) · [Project overview](01-PROJECT-OVERVIEW.md) · [Requirements](02-PRODUCT-REQUIREMENTS.md) · [Implementation status](18-IMPLEMENTATION-STATUS.md) · [Agent rules](21-AGENT-OPERATING-RULES.md) · [Decision records](19-ARCHITECTURAL-DECISION-RECORDS.md)

---

## 1. What this project is

TerraNav is a planned mobile application for **offline maps and GPS navigation**.

The product combines:

- Street maps for everyday navigation and place finding.
- Geographic exploration, including terrain and satellite layers when those datasets are legally available.
- Device GPS positioning that continues to work when the phone has no internet connection.

The first geographic target is **Pakistan**. The data and download design must allow later expansion to other countries.

The planned client stack is **React Native**, **Expo**, and **TypeScript**. UI styling uses **Tailwind CSS v4** with **Uniwind**. Reusable components are proposed to use free **HeroUI Native**. Map rendering is proposed to use **MapLibre React Native**. Geographic source data is proposed to come from **OpenStreetMap**, packaged for offline use.

## 2. What problem it solves

People in Pakistan and later in other regions need maps that continue to work when:

- Mobile data is unavailable, expensive, or unreliable.
- The user is travelling, hiking, driving, or working in areas with weak coverage.
- Privacy requires location to stay on the device.
- A journey must be recorded, searched, and later navigated without depending on a live map service.

Commercial online map products are useful when connected. They are a poor foundation for a product whose core promise is offline use, local storage, and control over geographic data.

## 3. Current project stage

| Item | Current state |
|---|---|
| Project phase | Phase 1 map spike in progress; Phase 2 local download spike started |
| Repository contents | Documentation plus an Expo SDK 58 development-build map spike |
| Application source code | MapLibre local MBTiles screen, location service, Settings download screen, Uniwind chrome |
| Expo project | Development build with MapLibre, `expo-location`, and `expo-file-system` |
| Map data packages | No default city map is installed. Islamabad, Lahore, and Karachi packages are generated locally, packed into the app, and installed from Settings |
| Database | Not created |
| Tests | TypeScript check plus Android emulator map and location checks; no automated suite |
| Release artifacts | Debug development APK only |

The emulator spike is **not** Phase 1 completion. Physical-device GNSS in airplane mode is still required. City maps are installed from packages included with the app. A production internet package host is not implemented.

See [18-IMPLEMENTATION-STATUS.md](18-IMPLEMENTATION-STATUS.md).

## 4. Technology direction

These statements describe direction. They are **not** all formally accepted decisions.

| Topic | Direction | Decision state |
|---|---|---|
| Mobile application | React Native | Confirmed project direction |
| Development framework | Expo, with development builds | Confirmed project direction |
| Language | TypeScript | Confirmed project direction |
| UI styling | Tailwind CSS v4 + Uniwind | Accepted by project owner |
| UI components | HeroUI Native | Free; adoption proposed |
| First platform emphasis | Android phones | Proposed |
| Map renderer | MapLibre React Native | Proposed, requires compatibility validation |
| Street data | OpenStreetMap | Proposed |
| Vector schema | OpenMapTiles | Proposed |
| Offline tile package | MBTiles as the primary candidate | Proposed, alternatives must be validated |
| Local structured data | SQLite | Proposed |
| Positioning | Platform location APIs / GNSS | Proposed |
| Offline routing | Valhalla preferred for evaluation | Unresolved |
| Offline search | Local geocoding index | Unresolved implementation |
| Satellite imagery | Separately licensed provider | Unresolved |
| State management | To be evaluated | Unresolved |

Details and sources: [04-TECHNOLOGY-STACK.md](04-TECHNOLOGY-STACK.md) and [19-ARCHITECTURAL-DECISION-RECORDS.md](19-ARCHITECTURAL-DECISION-RECORDS.md).

## 5. Core architectural principles

1. **Offline-first.** Features required to work offline must not depend on a live network call at runtime.
2. **On-device location.** GPS coordinates stay on the device unless the user explicitly authorizes a specific transmission.
3. **Legal data only.** Open data, purchased data, or data with an explicit offline redistribution license may be used. Google Maps and Google Earth imagery may not be downloaded or redistributed.
4. **OSM data is not the same as OSM tile servers.** The project may use OpenStreetMap data. It may not scrape `tile.openstreetmap.org` or Nominatim public endpoints for production offline features.
5. **Native capability requires validation.** A package that works in Expo Go is not assumed to support maps, background location, or offline files. MapLibre React Native cannot be used with Expo Go.
6. **Measure before promising.** Download sizes, memory use, and battery impact must come from real measurements.
7. **Pakistan first, worldwide later.** Region packaging, search indexes, and routing graphs must be designed as replaceable geographic units.
8. **Documentation matches reality.** Proposed architecture is not existing implementation. Status changes require evidence.
9. **Modular boundaries.** Map rendering, GPS, downloads, search, routing, and storage must remain separable.
10. **Low-end Android is a first-class constraint.** Memory, storage, and battery limits shape tile zoom, cache policy, and background work.

## 6. Documentation map

### 6.1 Global context

| Document | Purpose |
|---|---|
| [00-START-HERE.md](00-START-HERE.md) | Entry point and authority rules |
| [01-PROJECT-OVERVIEW.md](01-PROJECT-OVERVIEW.md) | Stakeholder explanation of the product |
| [02-PRODUCT-REQUIREMENTS.md](02-PRODUCT-REQUIREMENTS.md) | Functional and non-functional requirements |
| [03-FEATURE-SPECIFICATIONS.md](03-FEATURE-SPECIFICATIONS.md) | Feature-level behaviour |
| [17-DEVELOPMENT-ROADMAP.md](17-DEVELOPMENT-ROADMAP.md) | Phased delivery plan |
| [18-IMPLEMENTATION-STATUS.md](18-IMPLEMENTATION-STATUS.md) | Evidence-based status |
| [21-AGENT-OPERATING-RULES.md](21-AGENT-OPERATING-RULES.md) | Mandatory agent execution rules |

### 6.2 Architecture and technology

| Document | Purpose |
|---|---|
| [04-TECHNOLOGY-STACK.md](04-TECHNOLOGY-STACK.md) | Technologies, alternatives, licenses, validation |
| [05-SYSTEM-ARCHITECTURE.md](05-SYSTEM-ARCHITECTURE.md) | Layers, modules, communication |
| [06-OFFLINE-MAP-DATA-ARCHITECTURE.md](06-OFFLINE-MAP-DATA-ARCHITECTURE.md) | Tiles, packages, download lifecycle |
| [07-GPS-LOCATION-ARCHITECTURE.md](07-GPS-LOCATION-ARCHITECTURE.md) | GNSS, permissions, tracking |
| [08-OFFLINE-NAVIGATION-ARCHITECTURE.md](08-OFFLINE-NAVIGATION-ARCHITECTURE.md) | Routing and turn-by-turn |
| [09-SEARCH-AND-GEOCODING.md](09-SEARCH-AND-GEOCODING.md) | Offline search and reverse geocoding |
| [10-SATELLITE-TERRAIN-AND-3D-MAPS.md](10-SATELLITE-TERRAIN-AND-3D-MAPS.md) | Imagery, elevation, 3D |
| [11-DATABASE-AND-LOCAL-STORAGE.md](11-DATABASE-AND-LOCAL-STORAGE.md) | Proposed local data model |
| [12-APPLICATION-STRUCTURE.md](12-APPLICATION-STRUCTURE.md) | Planned Expo project layout |
| [20-API-AND-DATA-CONTRACTS.md](20-API-AND-DATA-CONTRACTS.md) | Internal contracts |

### 6.3 Quality, risk, and delivery

| Document | Purpose |
|---|---|
| [13-UI-UX-DESIGN-GUIDELINES.md](13-UI-UX-DESIGN-GUIDELINES.md) | Interface standards |
| [14-SECURITY-AND-PRIVACY.md](14-SECURITY-AND-PRIVACY.md) | Location privacy and integrity |
| [15-PERFORMANCE-AND-OPTIMIZATION.md](15-PERFORMANCE-AND-OPTIMIZATION.md) | Device and data performance |
| [16-TESTING-AND-QUALITY-ASSURANCE.md](16-TESTING-AND-QUALITY-ASSURANCE.md) | Test strategy |
| [19-ARCHITECTURAL-DECISION-RECORDS.md](19-ARCHITECTURAL-DECISION-RECORDS.md) | Decision log |
| [22-AGENT-ROLE-DEFINITIONS.md](22-AGENT-ROLE-DEFINITIONS.md) | Role summary |
| [23-AGENT-HANDOFF-PROTOCOL.md](23-AGENT-HANDOFF-PROTOCOL.md) | Handoff format |
| [24-KNOWN-RISKS-AND-LIMITATIONS.md](24-KNOWN-RISKS-AND-LIMITATIONS.md) | Risks and open investigations |
| [25-DEPLOYMENT-AND-RELEASE-STRATEGY.md](25-DEPLOYMENT-AND-RELEASE-STRATEGY.md) | Future release planning |
| [26-LICENSING-AND-ATTRIBUTION.md](26-LICENSING-AND-ATTRIBUTION.md) | Data licenses and map attribution |
| [GLOSSARY.md](GLOSSARY.md) | Shared terminology |

### 6.4 Specialized agent context

Role files live in [`agents/`](agents/README.md). Each agent reads:

1. This file.
2. [21-AGENT-OPERATING-RULES.md](21-AGENT-OPERATING-RULES.md).
3. [23-AGENT-HANDOFF-PROTOCOL.md](23-AGENT-HANDOFF-PROTOCOL.md).
4. The architecture documents relevant to the task.
5. Its own role definition.

## 7. Where agents should start

Before any project-related task:

1. Read this document completely.
2. Read [18-IMPLEMENTATION-STATUS.md](18-IMPLEMENTATION-STATUS.md).
3. Read [21-AGENT-OPERATING-RULES.md](21-AGENT-OPERATING-RULES.md).
4. Identify the assigned role in [22-AGENT-ROLE-DEFINITIONS.md](22-AGENT-ROLE-DEFINITIONS.md) and the matching file under `docs/agents/`.
5. Read the architecture documents named in that role file.
6. Inspect the repository to confirm what actually exists.
7. Only then plan work.

If the task is documentation-only, do not create application code. The project owner approved starting implementation, first with Hello World and then with the Phase 1 map spike. Downloads, search, and routing still need their proposed decisions validated before those features are claimed.

## 8. Authoritative documents

When documents conflict, use this order:

1. **Accepted architectural decisions** in [19-ARCHITECTURAL-DECISION-RECORDS.md](19-ARCHITECTURAL-DECISION-RECORDS.md) take precedence for architecture.
2. **Product requirements** in [02-PRODUCT-REQUIREMENTS.md](02-PRODUCT-REQUIREMENTS.md) define intended product behaviour.
3. **Agent operating rules** in [21-AGENT-OPERATING-RULES.md](21-AGENT-OPERATING-RULES.md) define collaboration and execution rules.
4. **The implementation itself** must be inspected to establish what currently exists.
5. Conflicts must be documented and resolved. They must not be silently ignored.

Additional rules:

- `PROPOSED` decisions are recommendations, not authority to implement.
- Feature specifications refine requirements. They do not override them.
- Implementation status is authoritative only when supported by evidence.
- A conversation summary is not a substitute for these documents.

## 9. Rules for changing documentation

1. After every code change, check `docs/` and update the documents that the change actually affects. Do not leave stale architecture, status, or setup instructions in related files.
2. Do not mark a feature `COMPLETED` without evidence in the repository or a recorded test run.
3. Do not invent accepted decisions. New architecture choices start as `PROPOSED`.
4. Keep requirement IDs, feature IDs, status labels, and module names consistent.
5. Record unresolved questions instead of filling gaps with guesses.
6. Keep official source links when a technical claim depends on external documentation.
7. Do not copy large blocks of the same explanation into many files. Link to the owning document.
8. After a documentation change, check internal links from the edited files.
9. The project manager or documentation owner coordinates cross-document updates. See [23-AGENT-HANDOFF-PROTOCOL.md](23-AGENT-HANDOFF-PROTOCOL.md).

## 10. Current implementation status

As of 2026-12-31:

- Phase 0 documentation files have been written and still need full owner review.
- Tailwind CSS v4 and Uniwind are wired through `global.css` and `metro.config.js`.
- HeroUI Native is not installed.
- An Android development build with MapLibre React Native 11.5.2 rendered a local Islamabad MBTiles package on an API 37 emulator.
- The spike package measured 7,213,056 bytes.
- The app ships without a default installed city map. With no city map installed, it opens Settings.
- Settings shows a city search, Islamabad / Lahore / Karachi, street tiles, marketplace tiles, and measured sizes. The city list does not wait on a local catalog server.
- After Lahore was installed from the packaged files, the emulator map showed Lahore streets, labels, marketplace markers, and live coordinates `Lat 33.684398 · Lon 73.047898 · ±100 m`.
- Emulator location showed `Lat 33.684398 · Lon 73.047898 · ±100 m`. A fresh physical-device GNSS fix was not recorded.
- No routing, search, or satellite provider has been accepted.
- ADR-016 is `ACCEPTED`. Other ADRs remain `PROPOSED`.

The next recommended activity is to repeat the spike on a **physical Android device** in airplane mode and record a fresh GNSS coordinate. See [17-DEVELOPMENT-ROADMAP.md](17-DEVELOPMENT-ROADMAP.md).

## 11. Research date and verification note

Technical claims in this knowledge base were checked against official or primary sources on **2026-12-30**. Compatibility can change. Before choosing a dependency, re-check the current Expo SDK, React Native, and MapLibre React Native documentation. Claims that could not be verified are marked as requiring validation.
