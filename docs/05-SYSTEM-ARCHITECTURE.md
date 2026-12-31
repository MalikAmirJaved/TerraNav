# 05 — System Architecture

**Document ID:** DOC-05  
**Audience:** Architects, developers, reviewers  
**Last updated:** 2026-12-31  
**Status:** Proposed architecture. A Phase 1 map and location spike exists, plus a Settings region-download spike. The app does not install a default map. Search, routing, and a TerraNav-owned production package host do not.

Related: [Technology](04-TECHNOLOGY-STACK.md) · [Offline maps](06-OFFLINE-MAP-DATA-ARCHITECTURE.md) · [GPS](07-GPS-LOCATION-ARCHITECTURE.md) · [Navigation](08-OFFLINE-NAVIGATION-ARCHITECTURE.md) · [Database](11-DATABASE-AND-LOCAL-STORAGE.md) · [Application structure](12-APPLICATION-STRUCTURE.md) · [Contracts](20-API-AND-DATA-CONTRACTS.md)

---

## 1. Architectural style

TerraNav is proposed as an **offline-first modular mobile client** with an optional **data production pipeline**.

- The phone application owns presentation, GPS, local storage, and offline use.
- The data pipeline converts legal geographic sources into versioned packages.
- A package catalog may later be served from object storage or a simple download host.
- No always-on application backend is required for core offline features.

Proposed architecture is not existing implementation. Inspect the repository before assuming any module exists.

## 2. Context diagram

```mermaid
flowchart LR
  User[User]
  App[TerraNav mobile app]
  GNSS[GNSS satellites]
  Sensors[Device sensors]
  Pipeline[Map data pipeline]
  Catalog[Package catalog and file host]
  OSM[OpenStreetMap extracts]
  Imagery[Licensed imagery or DEM provider]

  User --> App
  GNSS --> App
  Sensors --> App
  OSM --> Pipeline
  Imagery --> Pipeline
  Pipeline --> Catalog
  Catalog -->|download when online| App
```

GNSS positioning does not require the catalog or the pipeline at runtime.

## 3. Application layers

```mermaid
flowchart TB
  UI[UI layer]
  Features[Feature modules]
  Domain[Domain services]
  Map[Map rendering]
  GPS[GPS and sensors]
  Search[Search]
  Route[Routing]
  Download[Download management]
  Data[Offline data and files]
  DB[Local database]
  Native[Native platform APIs]

  UI --> Features
  Features --> Domain
  Domain --> Map
  Domain --> GPS
  Domain --> Search
  Domain --> Route
  Domain --> Download
  Map --> Data
  Search --> DB
  Route --> Data
  Download --> Data
  Download --> DB
  GPS --> Native
  Map --> Native
  Data --> Native
  DB --> Native
```

### 3.1 UI layer

Screens, map chrome, bottom sheets, dialogs, and accessibility labels. The UI does not open tile files or call native GPS APIs directly.

### 3.2 Feature modules

User-facing capabilities such as map browsing, downloads, saved places, search, recording, and navigation. A feature may call more than one domain service.

### 3.3 Map rendering layer

Owns the MapLibre map, styles, camera, overlays, and layer switching. It consumes local tile sources and does not decide download policy.

### 3.4 GPS and location layer

Owns permissions, fixes, tracking sessions, and location quality. It publishes a normalized location object defined in [20-API-AND-DATA-CONTRACTS.md](20-API-AND-DATA-CONTRACTS.md).

### 3.5 Offline data layer

Owns package files, styles, glyphs, sprites, routing graphs, search packages, and verification. It answers “is this region installed and valid?”

### 3.6 Local database layer

Owns structured application data: regions, places, markers, tracks, settings, and search indexes if SQLite is used for search.

### 3.7 Search layer

Owns query parsing, local index lookup, coordinate parsing, and reverse geocoding.

### 3.8 Routing layer

Owns route requests, engine calls, route geometry, manoeuvres, matching, and reroute decisions. It is inactive until Phase 4.

### 3.9 Download management layer

Owns catalog fetch, queueing, progress, resume, checksum verification, and registration.

### 3.10 Native platform integration

Location, sensors, files, background tasks, speech, and any custom routing or download modules.

### 3.11 External data providers

OSM extracts, optional licensed tile or imagery providers, and the project's own package host. Public OSMF tile and Nominatim services are not production providers.

## 4. Runtime communication

```mermaid
sequenceDiagram
  participant UI
  participant MapFeature
  participant RegionStore
  participant MapRenderer
  participant Location

  UI->>MapFeature: Open map
  MapFeature->>RegionStore: Get installed coverage
  RegionStore-->>MapFeature: Valid local packages
  MapFeature->>MapRenderer: Load local style and sources
  MapFeature->>Location: Start foreground updates
  Location-->>MapFeature: Position and accuracy
  MapFeature-->>UI: Map, marker, coordinates
```

Rules:

1. UI talks to features, not to files or native modules.
2. Features talk to domain services through typed contracts.
3. Map rendering never downloads a region by itself.
4. GPS never writes map tiles.
5. Routing reads GPS and the road graph. It does not own the map camera except through the navigation feature.
6. Download management writes packages, then notifies the region registry.

## 5. Module responsibilities and boundaries

| Module | Owns | Must not own |
|---|---|---|
| Map | Rendering, camera, overlays, attribution control | Download policy, routing algorithms |
| Location | Permissions, fixes, tracking state | Place search, tile IO |
| Regions | Installed coverage, versions, activation | GPS |
| Downloads | Transfer, resume, verify | Map styling |
| Search | Local queries and reverse lookup | Online fallback policy hidden from the user |
| Routing | Graph load, route, match, reroute | Tile packaging |
| Places | Saved places and markers | Public geocoding |
| Tracks | Journey samples and history | Navigation instructions |
| Settings | Units, layer, tracking preferences | Package files |
| Pipeline | Package generation and metadata | Mobile UI |

## 6. Offline data plane versus online control plane

```mermaid
flowchart LR
  subgraph Online when needed
    Catalog[Catalog]
    Host[Package host]
  end

  subgraph On device always for core use
    Packages[Installed packages]
    Registry[Region registry]
    AppDB[App database]
    GNSS[GNSS]
  end

  Catalog --> Host
  Host -->|download| Packages
  Packages --> Registry
  Registry --> AppDB
  GNSS --> AppDB
```

The control plane may be online. The data plane for viewing, positioning, search, and routing must be local after installation.

## 7. Data production architecture

```mermaid
flowchart TB
  Extract[Country or region OSM extract]
  Tiles[Vector tile generation]
  SearchBuild[Search index build]
  RouteBuild[Routing graph build]
  Optional[Optional imagery DEM buildings]
  Meta[Manifest checksum version]
  Publish[Publish packages]

  Extract --> Tiles
  Extract --> SearchBuild
  Extract --> RouteBuild
  Optional --> Meta
  Tiles --> Meta
  SearchBuild --> Meta
  RouteBuild --> Meta
  Meta --> Publish
```

The pipeline is a future infrastructure concern. It is not a mobile screen. Pakistan is the first extract. Later countries reuse the same package contract.

## 8. Failure boundaries

| Failure | Containing module | User-visible result |
|---|---|---|
| No installed map | Regions / Map | Coverage empty state |
| Corrupt package | Downloads / Regions | Package rejected, previous valid package kept |
| GPS permission denied | Location | Map without position, explanation |
| No GNSS fix | Location | Searching or unavailable coordinates |
| Search index missing | Search | Search unavailable for that region |
| Routing graph missing | Routing | Route action disabled or explained |
| Low storage | Downloads | Download blocked before start |

## 9. Security and privacy placement

Location samples, tracks, and saved places stay in application-private storage. Network transfer is limited to package download and explicitly authorized future features. See [14-SECURITY-AND-PRIVACY.md](14-SECURITY-AND-PRIVACY.md).

## 10. Evolution rules

1. New countries add packages, not a new renderer.
2. Satellite and terrain add sources and layers, not a second map engine, unless validation proves otherwise.
3. Routing is a native-capable module behind a TypeScript contract.
4. A backend, if added later, distributes packages and catalog metadata. It does not become a requirement for opening a downloaded map.
5. Any change to these boundaries requires an architectural decision record.
