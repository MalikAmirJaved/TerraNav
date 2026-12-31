# 12 — Application Structure

**Document ID:** DOC-12  
**Audience:** Mobile developers, reviewers  
**Last updated:** 2026-12-31  
**Status:** Phase 1 spike folders exist, plus Settings, downloads, and a local package registry. The full feature tree below is still planned.

Related: [Architecture](05-SYSTEM-ARCHITECTURE.md) · [Technology](04-TECHNOLOGY-STACK.md) · [Contracts](20-API-AND-DATA-CONTRACTS.md) · [Agent rules](21-AGENT-OPERATING-RULES.md)

---

## 1. Purpose

This document defines the planned React Native Expo project structure. The current spike uses `src/features/map-browse`, `src/features/settings`, `src/data`, `src/services/map`, `src/services/location`, `src/services/packages`, and `src/services/downloads`. City MBTiles files are generated locally under `assets/packages/` with `npm run tiles:cities` and packed into `assets/offline/` by `npm run catalog:build`. Those package files are gitignored. The app does not install a default city map. If no city street package is installed, startup opens Settings. Search, routing, and database folders have not been created.

## 2. Design principles

1. Feature-based modules for user capabilities.
2. Shared domain services for map, location, packages, search, and routing.
3. UI components stay free of file and native API details.
4. Native modules sit behind TypeScript adapters.
5. Types live next to the contracts they describe, with a small shared types area for cross-feature models.
6. Tests live close to the code they cover once implementation starts.

## 3. Proposed tree

```text
/
├── app/ or src/
│   ├── app-shell/
│   ├── features/
│   │   ├── map-browse/
│   │   ├── downloads/
│   │   ├── search/
│   │   ├── places/
│   │   ├── tracking/
│   │   ├── navigation/
│   │   └── settings/
│   ├── components/
│   ├── hooks/
│   ├── services/
│   │   ├── map/
│   │   ├── location/
│   │   ├── packages/
│   │   ├── downloads/
│   │   ├── search/
│   │   ├── routing/
│   │   └── storage/
│   ├── native/
│   ├── database/
│   ├── types/
│   ├── utils/
│   └── theme/
├── assets/
│   └── styles/
├── global.css
├── metro.config.js
├── docs/
└── README.md
```

The exact Expo Router versus bare screen structure is unresolved. Phase 1 may choose the current recommended Expo app layout after SDK validation. The feature and service boundaries above still apply.

## 4. Feature-based architecture

Each feature owns its screens, feature state, and user workflows.

| Feature | Uses |
|---|---|
| Map browse | Map service, location service, region registry |
| Downloads | Download service, package verifier, storage |
| Search | Search service, map camera |
| Places | Database, map overlays |
| Tracking | Location service, track storage |
| Navigation | Routing service, location, map, voice |
| Settings | Settings storage, permissions entry points |

Features may share components. They must not reach into another feature's private files.

## 5. Components

Shared components include buttons, sheets, status chips, empty states, error banners, and map chrome such as the location button and layer button. Map-specific drawing stays in the map service or map feature, not in generic buttons.

## 6. Hooks

Hooks expose feature-safe subscriptions such as current location, installed regions, and download progress. A hook must not hide network calls inside an offline-only feature.

## 7. Services

Services implement domain operations:

- `map`: style load, local sources, overlays, attribution
- `location`: permissions, fixes, tracking sessions
- `packages`: registry, coverage queries, file paths
- `downloads`: queue, resume, verify
- `search`: local query and reverse lookup
- `routing`: route, match, reroute
- `storage`: database access and settings

Services return typed results and explicit errors from [20-API-AND-DATA-CONTRACTS.md](20-API-AND-DATA-CONTRACTS.md).

## 8. Utilities

Utilities are pure helpers: coordinate formatting, bounds checks, checksum helpers, and unit conversion. They do not own I/O.

## 9. Native modules

Native code is expected for MapLibre and possibly for routing, background download, or GNSS access. Each native capability needs a TypeScript adapter and a documented Expo config plugin or development-build requirement.

Expo Go is not a supported runtime for the map stack.

## 10. Database access

Only the storage or database layer opens SQLite. Features call repositories or services. Map packages are opened by path through the map or package layer, not by ad hoc SQL from screens.

## 11. Map, GPS, and navigation modules

These three modules stay separate:

- Map renders.
- GPS locates.
- Navigation routes and guides.

A navigation screen composes all three. It does not merge them into one untestable file.

## 12. Type definitions

Shared types include coordinates, location samples, regions, packages, places, markers, tracks, search results, routes, and manoeuvres. Runtime validators check untrusted package manifests and user coordinate input.

## 13. Naming conventions

Proposed until implementation standards are accepted:

- Feature folders: `kebab-case`
- Components: `PascalCase`
- Hooks: `useSomething`
- Services: `somethingService` or `SomethingService` consistently
- Types: `PascalCase`
- Requirement and feature IDs remain `FR-001` and `FEAT-001`

## 14. Styling files

- `global.css` is the Tailwind and Uniwind entry file.
- `metro.config.js` must wrap the Expo config with Uniwind.
- Shared UI primitives live under `components/`.
- Map style JSON stays with map assets and is not mixed into the Tailwind theme.

## 15. Implementation status of this layout

The current spike is smaller than this full tree. `index.ts` still registers `App.tsx`. Remaining feature folders are added as those features are built. Do not invent missing modules.
