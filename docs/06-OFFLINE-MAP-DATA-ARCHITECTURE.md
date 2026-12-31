# 06 — Offline Map Data Architecture

**Document ID:** DOC-06  
**Audience:** Architects, maps data engineers, mobile developers  
**Last updated:** 2026-12-31  
**Status:** Proposed production pipeline. Planetiler OpenMapTiles city packages for Islamabad, Lahore, and Karachi were generated and measured. A local catalog for those streets, shared label glyphs, and marketplace places was measured on 2026-12-31. The app does not install a default city map. Settings installs a selected city from packages included with the app.

Related: [Technology](04-TECHNOLOGY-STACK.md) · [Architecture](05-SYSTEM-ARCHITECTURE.md) · [Database](11-DATABASE-AND-LOCAL-STORAGE.md) · [Licensing](26-LICENSING-AND-ATTRIBUTION.md) · [Performance](15-PERFORMANCE-AND-OPTIMIZATION.md) · [Risks](24-KNOWN-RISKS-AND-LIMITATIONS.md)

---

## 1. Purpose

This document defines how geographic data becomes an offline map on the phone, how regions are packaged and updated, and how Pakistan is used as the first dataset.

## 2. Geographic data sources

| Source | Role | Runtime use |
|---|---|---|
| OpenStreetMap extract | Roads, places, buildings, land use, water | Converted before use |
| OpenMapTiles schema and related sources | Water polygons, lake centerlines, and schema mapping | Used at generation time |
| Optional licensed imagery | Satellite or aerial view | Separate package |
| Optional DEM | Terrain and elevation | Separate package |
| Optional building heights | 3D extrusion | Street tiles or extra package |

OpenStreetMap is a database, not a tile service. The public raster tiles at `tile.openstreetmap.org` must not be bulk-downloaded or used for offline city or country features. Official policy: https://operations.osmfoundation.org/policies/tiles/

## 3. From OpenStreetMap to an offline map

```mermaid
flowchart TB
  A[Download legal OSM extract]
  B[Generate vector tiles with OpenMapTiles-compatible schema]
  C[Write MBTiles or validated alternative]
  D[Generate style glyphs sprites]
  E[Create manifest checksum version]
  F[Publish package]
  G[Phone downloads and verifies]
  H[MapLibre renders local source]

  A --> B --> C --> E --> F --> G --> H
  D --> E
```

Recommended generation candidate: Planetiler with an OpenMapTiles profile, writing an `.mbtiles` file. This is a pipeline proposal, not a completed pipeline.

Raw OSM cannot be panned efficiently on a phone. Tiles exist so the renderer loads only the visible area and zoom.

## 4. Vector tiles and raster tiles

**Vector tiles** contain points, lines, and polygons plus attributes. The phone draws them with a style. Street maps should use vector tiles because the same data can be restyled, rotated, and queried for labels.

**Raster tiles** contain images. They are appropriate for satellite imagery and some pre-rendered terrain products. They are usually larger and have a fixed appearance.

A production street style also needs fonts/glyphs and sprites stored locally. A vector MBTiles file alone is not a complete offline style.

## 5. MBTiles

MBTiles is a SQLite tileset container. A compliant file exposes tiles by zoom, column, and row, plus metadata such as name, format, bounds, minzoom, and maxzoom. Vector MBTiles also describe layers.

Important details:

- Spec: https://github.com/mapbox/mbtiles-spec/
- MapLibre Native can read local files with the `mbtiles://` scheme.
- MBTiles uses TMS row numbering. Tools that read tiles directly must flip Y when converting from XYZ.
- One MBTiles file represents one tileset.

PMTiles remains an alternative for local archives. It must not be selected until the Phase 1 spike compares load reliability, update strategy, and MapLibre React Native behaviour. MapLibre Native documents that PMTiles sources do not support offline pack downloads or caching.

MapLibre `OfflineManager` can download a bounding box into an internal offline database when the tile host allows it. That path is useful for small areas. It is a poor primary strategy for country packages, and it must never target OSM public tile servers. Default tile-count limits in MapLibre offline APIs can also be too low for large regions.

**Primary proposed strategy:** generate region packages in the pipeline, download the package file, verify it, and open it locally.

## 6. Tile storage model

Proposed on-device layout, documentation only:

- `packages/{regionId}/{version}/streets.mbtiles`
- `packages/{regionId}/{version}/style/`
- `packages/{regionId}/{version}/search`
- `packages/{regionId}/{version}/routing`
- `packages/{regionId}/{version}/imagery` optional
- `packages/{regionId}/{version}/terrain` optional

The application database stores registry rows that point to these files. Tile blobs stay in package files, not in the user-data tables.

Overlapping regions need a coverage rule. Proposed rule: prefer the most detailed installed package for the viewport, then fall back to a coarser installed package. The exact selection algorithm requires validation.

## 7. Zoom levels

Web Mercator zoom levels control detail and size.

| Zoom range | Typical use | Packaging note |
|---|---|---|
| 0–5 | World or country overview | Small |
| 6–10 | Country and province travel | Moderate |
| 11–13 | City navigation | Large |
| 14–16 | Street detail | Very large if applied to a whole country |

Exact zoom limits are a product decision after measurement. A country package should not automatically include the same maximum zoom as a city package.

Missing higher zooms can be overzoomed from the maximum available zoom. Overzoom is a display fallback, not new surveyed detail.

## 8. Map regions

A region is a named coverage unit with:

- Stable `regionId`
- Display name
- Geometry or bounding box
- Package types included
- Version
- Size
- Checksums
- Minimum application version if needed

### 8.1 Country downloads
Pakistan as one catalog entry, likely with a conservative max zoom.

### 8.2 Regional downloads
Provinces or other administrative units, useful when a country package is too large.

### 8.3 City downloads
Higher zoom and denser search data for urban use.

Custom bounding-box download from a live tile server is not the initial design. It can be reconsidered only with a licensed tile host.

## 9. Download lifecycle

```text
Select Region
    ↓
Calculate Required Data
    ↓
Download Map Package
    ↓
Verify Package
    ↓
Store Locally
    ↓
Register Offline Region
    ↓
Render Without Internet
    ↓
Update or Delete
```

### 9.1 Select region
User chooses a catalog item. The app shows coverage, included layers, version, and size from metadata.

### 9.2 Calculate required data
The app checks free storage, already installed versions, and dependent assets such as style fonts. If routing or search is requested, those packages are included in the size calculation.

### 9.3 Download
Transfer occurs only while online. Progress is persisted so interruption can resume or safely restart.

### 9.4 Verify
The app checks byte size and checksum. A failed check deletes or quarantines the new file and keeps any previous valid version.

### 9.5 Store locally
Files are written to application storage, not to a world-readable public folder unless a later sideload design requires it.

### 9.6 Register
Only a verified package is marked `installed`. Partial files are never registered as ready.

### 9.7 Render without internet
The map opens the local source. No tile request is made for covered zooms and bounds.

### 9.8 Update or delete
Update downloads the new version beside the old one, verifies it, switches the registry, then deletes the old files. Delete removes unused files and updates storage totals.

## 10. Data validation

Before a package is usable:

1. Manifest schema is valid.
2. Region ID and version match the catalog request.
3. Checksums match.
4. MBTiles metadata can be read.
5. Required style assets exist.
6. Optional search and routing packages, if advertised, open successfully.

Validation failures are logged locally without uploading user location.

## 11. Version management and updates

- Each package has an immutable version.
- Catalog metadata lists current version, size, and checksum.
- The app may keep one previous version until the new version opens successfully.
- OSM data changes continuously. Update frequency is an operational decision, not a promise of daily phone updates.
- Style-only updates can be smaller than full tile rebuilds if versioning supports that split. This is proposed, not decided.

## 12. Storage estimates

Measured city packages, 2026-12-31: `assets/packages/islamabad-streets.mbtiles` is 7,213,056 bytes, `lahore-streets.mbtiles` is 6,250,496 bytes, and `karachi-streets.mbtiles` is 10,620,928 bytes. These are city-area packages, not a Pakistan country package. They are generated locally and gitignored; regenerate them with `npm run tiles:cities`.

Measured local catalog v2, 2026-12-31: Noto Sans Regular glyphs 34,571,136 bytes in 256 files; Islamabad marketplaces 33,114 bytes with 83 features; Lahore marketplaces 32,418 bytes with 81 features; Karachi marketplaces 126,762 bytes with 317 features. These catalog files are generated with `npm run catalog:build` and gitignored. The same command packs the installable files into `assets/offline/`. Settings installs a selected city from those packaged files. The files are not installed as a default map.

Known related fact, observed 2026-12-30: the Geofabrik Pakistan OSM PBF extract was listed at 152 MB. That is compressed source data, not MBTiles, search, routing, or imagery size. No country MBTiles size has been measured.

Rules:

- Do not publish download sizes in the product until a real package is built and measured.
- Show measured sizes in the catalog.
- Warn before download if free space is below package size plus a safety margin.
- Country imagery packages, if ever licensed, will be much larger than street vector packages.

## 13. Offline rendering

The renderer loads the local style, points sources at local package paths, and requests tiles by viewport. Glyphs and sprites must resolve locally. Attribution is taken from package metadata and license rules.

If the camera leaves coverage, the uncovered area stays empty and the UI offers download if a catalog entry exists.

## 14. Missing tile handling

| Case | Behaviour |
|---|---|
| Tile absent inside advertised bounds | Treat as data defect, show empty tile, record local diagnostic |
| Viewport outside installed bounds | Coverage empty state |
| Overzoom beyond maxzoom | Stretch or overzoom last available zoom |
| Package unreadable | Mark region error, do not crash |
| Style asset missing | Fail style load and show recoverable error |

## 15. Pakistan as the initial dataset

Pakistan is suitable as the first dataset because:

- The product focus is Pakistan.
- A Geofabrik OSM extract exists and is updated regularly.
- The extract is small enough to experiment with before worldwide scale.
- Success can be tested in real local cities and rural areas.

Pakistan is not a complete addressing dataset. Search and navigation quality will follow OSM completeness. The architecture must tolerate missing house numbers and incomplete rural paths.

First measurement tasks:

1. Generate a Pakistan overview package and a city package.
2. Record file sizes, generation time, and device open time.
3. Open both packages in airplane mode on a physical Android device.
4. Record any MapLibre React Native local-file limitations.

## 16. Future countries

Adding a country means adding catalog entries and packages with the same contract. The renderer, registry, and download manager stay the same. Country-specific search language, routing profiles, and legal imagery options are data and configuration concerns.

## 17. Open decisions

- MBTiles versus PMTiles after device validation
- Maximum zoom by region class
- Whether style assets are global or per package
- Package host and catalog format
- Whether MapLibre OfflineManager is used at all
- Update cadence and differential updates
