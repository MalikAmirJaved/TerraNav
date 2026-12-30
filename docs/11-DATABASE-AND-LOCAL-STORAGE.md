# 11 — Database and Local Storage

**Document ID:** DOC-11  
**Audience:** Database developers, mobile developers  
**Last updated:** 2026-12-30  
**Status:** Proposed logical model. No database has been created.

Related: [Architecture](05-SYSTEM-ARCHITECTURE.md) · [Offline maps](06-OFFLINE-MAP-DATA-ARCHITECTURE.md) · [Contracts](20-API-AND-DATA-CONTRACTS.md) · [Privacy](14-SECURITY-AND-PRIVACY.md) · [Performance](15-PERFORMANCE-AND-OPTIMIZATION.md)

---

## 1. Purpose

This document proposes how TerraNav stores structured local data. These are logical models, not implemented schemas. Tile packages remain files. The application database stores registry, user data, and possibly search indexes.

SQLite is the recommended engine. `expo-sqlite` is the recommended Expo access library, pending validation.

## 2. Storage split

| Store | Contents | Why separate |
|---|---|---|
| Application SQLite database | Regions, places, markers, tracks metadata, settings, history | Queryable user and registry data |
| Package files | MBTiles, styles, routing graphs, imagery, DEM | Large binary datasets |
| Optional search database | FTS index and place records | May be per region and replaceable |
| Secure or private app storage | Any future secrets | Not needed for core offline maps |

Do not import an entire street MBTiles file into the user-data database.

## 3. Proposed entities

### 3.1 DownloadedRegion

**Purpose:** Record a geographic region the user installed or started installing.

**Important fields:** `regionId`, name, coverage geometry or bounds, status, installedVersion, totalBytes, updatedAt.

**Relationships:** Has many `MapPackage` rows. May reference search and routing packages.

**Indexing:** Primary key on `regionId`. Index on status.

**Storage:** Small metadata only.

**Lifecycle:** Created when a download starts or completes, updated on version change, deleted when the user removes the region and no packages remain.

### 3.2 MapPackage

**Purpose:** Track one versioned file set for streets, style, search, routing, imagery, or terrain.

**Important fields:** `packageId`, `regionId`, type, version, localPath, bytes, checksum, status, installedAt.

**Relationships:** Belongs to `DownloadedRegion`.

**Indexing:** Unique combination of region, type, and version. Index on status.

**Storage:** Metadata in SQLite; payload on disk.

**Lifecycle:** Downloading → verifying → installed → superseded → deleted. Failed packages never become installed.

### 3.3 SavedPlace

**Purpose:** User favourites such as home or a field site.

**Important fields:** `placeId`, name, latitude, longitude, note, createdAt, updatedAt.

**Relationships:** Independent of map packages. Coordinates remain valid if a region is deleted.

**Indexing:** Primary key. Optional name index.

**Storage:** Small.

**Lifecycle:** User created, edited, deleted. Not removed by map updates.

### 3.4 CustomMarker

**Purpose:** User-dropped points that may not exist in public data.

**Important fields:** `markerId`, title, latitude, longitude, colour or icon key, note, timestamps.

**Relationships:** Independent overlay data.

**Indexing:** Primary key. Spatial query can start as bounding-box filter; a spatial extension is optional later.

**Storage:** Small.

**Lifecycle:** Same as saved places, unless product design merges the two concepts.

### 3.5 LocationHistory

**Purpose:** Optional breadcrumb history if the product stores recent positions beyond named tracks.

**Important fields:** timestamp, latitude, longitude, accuracy, sourceQuality.

**Relationships:** May belong to a session.

**Indexing:** Timestamp index.

**Storage:** Can grow quickly. Retention must be limited.

**Lifecycle:** Written only if the user enables history. Deletable. Default retention is an open privacy decision.

Location history is sensitive. It must stay on device. See [14-SECURITY-AND-PRIVACY.md](14-SECURITY-AND-PRIVACY.md).

### 3.6 RecordedTrack

**Purpose:** A named journey.

**Important fields:** `trackId`, name, startedAt, endedAt, distanceEstimate, pointCount, status.

**Relationships:** Has many track points, either in a child table or an attached file if tracks become large.

**Indexing:** Primary key. Index on startedAt.

**Storage:** Metadata is small. Point storage grows with duration and sample rate.

**Lifecycle:** Recording → saved → viewed → deleted.

### 3.7 NavigationHistory

**Purpose:** Optional record of completed or cancelled navigations.

**Important fields:** origin, destination, mode, startedAt, endedAt, result.

**Relationships:** May reference a saved place. Does not need to store every GPS sample.

**Indexing:** Timestamp.

**Storage:** Small if limited to trip summaries.

**Lifecycle:** Written after navigation if history is enabled. User deletable.

### 3.8 UserSettings

**Purpose:** Local preferences.

**Important fields:** units, default layer, follow mode, voice enabled, tracking interval preference, history enabled.

**Relationships:** Singleton or key-value rows.

**Indexing:** Key lookup.

**Storage:** Negligible.

**Lifecycle:** Created on first launch, updated by the user, preserved across package updates.

### 3.9 OfflineSearchIndex

**Purpose:** Regional place and street lookup.

**Important fields:** placeId, names, category, latitude, longitude, regionId, version, plus FTS content.

**Relationships:** Belongs to a search `MapPackage`.

**Indexing:** FTS index on names; coordinate index for reverse and nearby queries.

**Storage:** Can be large. Size is unknown until a Pakistan index is built.

**Lifecycle:** Installed with a region, replaced on update, deleted with the region unless shared.

## 4. Relationships

```mermaid
erDiagram
  DownloadedRegion ||--o{ MapPackage : contains
  RecordedTrack ||--o{ TrackPoint : contains
  SavedPlace ||--o{ NavigationHistory : optional
  MapPackage ||--o| OfflineSearchIndex : may_provide
  UserSettings ||--|| UserSettings : singleton
```

## 5. Indexing requirements

- Region and package status lookups must be cheap at startup.
- Track points need ordered retrieval by track and time.
- Search needs text ranking and reverse lookup by proximity.
- Avoid loading all track points or all places into memory at launch.

## 6. Integrity and migrations

Proposed rules:

- Use transactions for register, update, and delete of packages.
- Foreign keys enabled if the chosen SQLite build supports the intended use.
- Schema version table from the first implementation.
- Migrations are additive and tested. No migration exists yet.
- A failed package verification must not update the installed version pointer.

## 7. Data lifecycle summary

| Data | Created by | Removed by |
|---|---|---|
| Packages | Download manager | User delete or successful update cleanup |
| Saved places and markers | User | User |
| Tracks | User recording | User, or retention policy if later defined |
| Location history | Optional tracking | User or retention policy |
| Settings | App | Reset or uninstall |
| Search index | Package install | Region delete or update |

Uninstalling the application removes private app storage according to OS behaviour. The product should still offer in-app delete for sensitive history.

## 8. Open decisions

- One database versus one search database per region
- Track points in SQLite versus GPX-like files
- Default retention for location history
- Whether SavedPlace and CustomMarker are one entity or two
- Encryption at rest beyond OS file protection
