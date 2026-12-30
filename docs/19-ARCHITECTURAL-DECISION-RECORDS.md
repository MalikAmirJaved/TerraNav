# 19 — Architectural Decision Records

**Document ID:** DOC-19  
**Audience:** Architects, project owner, reviewers  
**Last updated:** 2026-12-30

Related: [Technology](04-TECHNOLOGY-STACK.md) · [START HERE](00-START-HERE.md) · [Risks](24-KNOWN-RISKS-AND-LIMITATIONS.md)

---

## 1. ADR process

Each decision has:

- Decision ID
- Title
- Status: `PROPOSED`, `ACCEPTED`, `REJECTED`, or `SUPERSEDED`
- Context
- Options considered
- Decision
- Reasons
- Consequences
- Date

Rules:

1. Do not invent an accepted decision.
2. Owner direction can be recorded as context. Formal acceptance requires an explicit owner or architect approval recorded here.
3. Implementation spikes may gather evidence. They do not silently accept a decision.
4. A superseded ADR must point to its replacement.

**Current state:** ADR-016 is `ACCEPTED` because the project owner requested Tailwind CSS with Uniwind. All other ADRs remain `PROPOSED` unless later approved.

## 2. Index

| ID | Title | Status |
|---|---|---|
| ADR-001 | React Native and Expo | PROPOSED |
| ADR-002 | TypeScript | PROPOSED |
| ADR-003 | MapLibre instead of Google Maps as the map foundation | PROPOSED |
| ADR-004 | OpenStreetMap as the primary geographic source | PROPOSED |
| ADR-005 | Offline-first product architecture | PROPOSED |
| ADR-006 | SQLite for local structured storage | PROPOSED |
| ADR-007 | MBTiles as the primary offline tile package | PROPOSED |
| ADR-008 | Routing engine selection | PROPOSED |
| ADR-009 | Satellite imagery provider | PROPOSED |
| ADR-010 | Expo development builds required | PROPOSED |
| ADR-011 | Android-first delivery | PROPOSED |
| ADR-012 | On-device search index | PROPOSED |
| ADR-013 | State management library | PROPOSED |
| ADR-014 | Location API path | PROPOSED |
| ADR-015 | Package-file download instead of public tile prefetch | PROPOSED |
| ADR-016 | Tailwind CSS v4 with Uniwind for UI styling | ACCEPTED |
| ADR-017 | HeroUI Native as the reusable component library | PROPOSED |

## 3. Records

### ADR-001 — React Native and Expo

- **Status:** PROPOSED
- **Date:** 2026-12-30
- **Context:** The owner brief sets React Native and Expo as the application platform.
- **Options considered:** React Native with Expo; bare React Native; native Android first; Flutter.
- **Decision:** Proceed with React Native and Expo, using development builds when native modules are required. Awaiting formal acceptance.
- **Reasons:** Matches confirmed project direction; supports TypeScript; Expo config plugins and development builds are the documented path for native libraries.
- **Consequences:** Expo Go cannot be the runtime for the map stack. Native rebuilds become part of normal development.

### ADR-002 — TypeScript

- **Status:** PROPOSED
- **Date:** 2026-12-30
- **Context:** The owner brief sets TypeScript as the language.
- **Options considered:** TypeScript; JavaScript.
- **Decision:** Use TypeScript for application code. Awaiting formal acceptance.
- **Reasons:** Shared contracts for location, packages, search, and routes.
- **Consequences:** Runtime validation is still required for manifests and user input.

### ADR-003 — MapLibre instead of Google Maps as the map foundation

- **Status:** PROPOSED
- **Date:** 2026-12-30
- **Context:** The product must render maps offline from data the project can legally store.
- **Options considered:** MapLibre React Native; Google Maps SDK; Mapbox SDK; MapTiler SDK.
- **Decision:** Prefer MapLibre React Native for rendering, subject to compatibility validation. Awaiting formal acceptance.
- **Reasons:** Google Maps Platform terms prohibit offline tile download and caching. MapLibre can render local vector styles and is documented for Expo development builds.
- **Consequences:** The project must supply its own tiles and style. Production cannot rely on MapLibre demo tiles. Expo Go is unsupported.

### ADR-004 — OpenStreetMap as the primary geographic source

- **Status:** PROPOSED
- **Date:** 2026-12-30
- **Context:** Pakistan street data must be extractable, attributable, and convertible to offline packages.
- **Options considered:** OpenStreetMap; commercial street datasets; government data only.
- **Decision:** Use OpenStreetMap extracts as the primary street, search, and routing source, with ODbL duties. Awaiting formal acceptance.
- **Reasons:** Open license, Geofabrik Pakistan extract, worldwide expansion path.
- **Consequences:** Attribution is mandatory. Completeness varies. OSMF public tile and Nominatim services are not production backends.

### ADR-005 — Offline-first product architecture

- **Status:** PROPOSED
- **Date:** 2026-12-30
- **Context:** The product promise is maps and GPS without internet.
- **Options considered:** Offline-first; online-first with cache; hybrid with silent online fallback.
- **Decision:** Core features work from on-device data and GNSS. Online access is for download, update, and optional labelled services. Awaiting formal acceptance.
- **Reasons:** Matches the product mission and privacy goals.
- **Consequences:** Features must define offline behaviour. Hidden online fallbacks are not allowed for offline-required features.

### ADR-006 — SQLite for local structured storage

- **Status:** PROPOSED
- **Date:** 2026-12-30
- **Context:** The app needs durable local places, tracks, settings, and package registry.
- **Options considered:** SQLite; other embedded databases; files only.
- **Decision:** Use SQLite for structured application data. Keep tile payloads in package files. Awaiting formal acceptance.
- **Reasons:** Mature embedded database; Expo SQLite package exists; MBTiles already uses SQLite as a container.
- **Consequences:** Schema migrations and indexing become required once implementation starts. FTS5 support must be validated if used for search.

### ADR-007 — MBTiles as the primary offline tile package

- **Status:** PROPOSED
- **Date:** 2026-12-30
- **Context:** Offline maps need a verifiable package format that MapLibre can open locally.
- **Options considered:** MBTiles; PMTiles; MapLibre offline region database; loose tile directories.
- **Decision:** Use MBTiles as the primary candidate. Compare PMTiles and local-file loading in the Phase 1 spike before acceptance.
- **Reasons:** Documented spec; Planetiler can write MBTiles; MapLibre Native supports local MBTiles. PMTiles is viable for local files but does not support MapLibre offline pack downloads.
- **Consequences:** Large-file loading on device remains a validation item. One package equals one tileset unless a higher-level region groups several files.

### ADR-008 — Routing engine selection

- **Status:** PROPOSED
- **Date:** 2026-12-30
- **Context:** Offline navigation needs an on-device engine and road graph.
- **Options considered:** Valhalla; OSRM; GraphHopper; commercial navigation SDK.
- **Decision:** Evaluate Valhalla first. Do not accept an engine until a mobile integration spike succeeds.
- **Reasons:** Valhalla documents tiled data for offline and memory-constrained use. OSRM mobile embedding is custom C++ work. GraphHopper offline support is no longer official.
- **Consequences:** Phase 4 cannot start implementation on an unvalidated engine. A React Native bridge is likely required.

### ADR-009 — Satellite imagery provider

- **Status:** PROPOSED
- **Date:** 2026-12-30
- **Context:** Satellite view needs a legal source. Google imagery is excluded.
- **Options considered:** Commercial licensed imagery; Copernicus Sentinel; no satellite layer in early releases; other government open imagery.
- **Decision:** No provider selected. Early releases may ship without satellite imagery.
- **Reasons:** Offline redistribution rights and cost are unresolved. Sentinel is open but medium resolution.
- **Consequences:** FR-013 remains deferred until a license is accepted. Street maps must not depend on imagery.

### ADR-010 — Expo development builds required

- **Status:** PROPOSED
- **Date:** 2026-12-30
- **Context:** MapLibre React Native is not available in Expo Go.
- **Options considered:** Expo Go only; development builds; bare workflow without Expo.
- **Decision:** Use Expo development builds for map, and likely for other native modules. Awaiting formal acceptance.
- **Reasons:** Official MapLibre Expo docs require a rebuild and config plugin. Expo documents development builds as the path for custom native code.
- **Consequences:** Contributors need a development client. CI and testers cannot rely on Expo Go for map validation.

### ADR-011 — Android-first delivery

- **Status:** PROPOSED
- **Date:** 2026-12-30
- **Context:** UI guidance emphasizes Android phones. iOS remains a later platform possibility.
- **Options considered:** Android first; Android and iOS together; iOS first.
- **Decision:** Validate and deliver Android first unless the owner decides otherwise.
- **Reasons:** Matches the stated device focus and reduces first-spike scope.
- **Consequences:** iOS permission, background, and MapLibre plugin work are deferred, not cancelled.

### ADR-012 — On-device search index

- **Status:** PROPOSED
- **Date:** 2026-12-30
- **Context:** Offline search cannot depend on public Nominatim or a phone-hosted server geocoder.
- **Options considered:** SQLite FTS regional index; embedded Photon or similar; online-only search.
- **Decision:** Prefer a compact on-device regional index, likely SQLite FTS plus structured records, after a size and quality spike.
- **Reasons:** Mobile storage and offline requirements rule out server geocoder databases on device. Public Nominatim policy is incompatible with product search.
- **Consequences:** Pipeline work must build search packages. Address quality will follow source data.

### ADR-013 — State management library

- **Status:** PROPOSED
- **Date:** 2026-12-30
- **Context:** The owner brief leaves state management to be evaluated.
- **Options considered:** React state and context; Zustand; other stores.
- **Decision:** No library selected. Choose after Phase 1 screen and offline-state complexity is known.
- **Reasons:** Premature store selection adds dependency risk.
- **Consequences:** Phase 1 may use local state if that remains sufficient.

### ADR-014 — Location API path

- **Status:** PROPOSED
- **Date:** 2026-12-30
- **Context:** The brief mentions Android `LocationManager`. Expo also offers `expo-location`. Android fused location may use network signals.
- **Options considered:** `expo-location`; direct `LocationManager`; fused provider; custom native GNSS module.
- **Decision:** No API selected. Phase 1 must prove airplane-mode GNSS coordinates on a physical device with the chosen path.
- **Reasons:** Offline GPS is a product requirement. Convenience APIs must not hide a network dependency.
- **Consequences:** Implementation cannot start location work until the spike records source, permission flow, and airplane-mode results.

### ADR-015 — Package-file download instead of public tile prefetch

- **Status:** PROPOSED
- **Date:** 2026-12-30
- **Context:** Users need country, region, and city downloads. OSM public tiles prohibit offline prefetch.
- **Options considered:** Download generated packages; prefetch from a licensed tile host; prefetch from OSM public tiles.
- **Decision:** Generate versioned packages and download those files. Do not use OSM public tiles for offline features.
- **Reasons:** Legal compliance, verifiable installs, measurable sizes, country-scale practicality.
- **Consequences:** A data pipeline and package host become project infrastructure. Runtime tile scraping is out of scope.

### ADR-016 — Tailwind CSS v4 with Uniwind for UI styling

- **Status:** ACCEPTED
- **Date:** 2026-12-30
- **Context:** The project owner asked which styling system to use, then requested Tailwind CSS with Uniwind.
- **Options considered:** React Native StyleSheet; NativeWind; Tailwind CSS v4 with Uniwind; other UI kits.
- **Decision:** Use Tailwind CSS v4 with free Uniwind for application UI styling.
- **Reasons:** Owner request; Uniwind is documented for Expo and Tailwind 4; free Uniwind is MIT licensed.
- **Consequences:** The app uses `className` and a CSS entry file. Uniwind Pro is not required. MapLibre style JSON remains separate from UI styling. Compatibility with the chosen Expo SDK must still be validated during implementation.

### ADR-017 — HeroUI Native as the reusable component library

- **Status:** PROPOSED
- **Date:** 2026-12-30
- **Context:** The owner asked whether shadcn-like reusable components such as HeroUI Native can be used free of cost.
- **Options considered:** HeroUI Native; React Native Reusables; custom Uniwind components; HeroUI Pro.
- **Decision:** HeroUI Native is free under Apache 2.0 and is the proposed reusable component library. It is not installed in the first Hello World scaffold. HeroUI Pro is not required.
- **Reasons:** Official HeroUI Native docs state the library is free and open source, and it is built on Tailwind v4 via Uniwind.
- **Consequences:** If adopted, the app must install documented peer dependencies and revalidate Expo SDK compatibility. shadcn/ui itself remains a web library and is not the TerraNav UI kit.
