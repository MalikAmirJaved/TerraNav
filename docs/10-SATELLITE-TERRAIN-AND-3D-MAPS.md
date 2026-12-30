# 10 — Satellite, Terrain, and 3D Maps

**Document ID:** DOC-10  
**Audience:** Architects, maps data engineers, mobile developers  
**Last updated:** 2026-12-30  
**Status:** Proposed advanced mapping. No imagery or terrain package exists.

Related: [Offline maps](06-OFFLINE-MAP-DATA-ARCHITECTURE.md) · [Licensing](26-LICENSING-AND-ATTRIBUTION.md) · [Performance](15-PERFORMANCE-AND-OPTIMIZATION.md) · [Risks](24-KNOWN-RISKS-AND-LIMITATIONS.md) · [Decision records](19-ARCHITECTURAL-DECISION-RECORDS.md)

---

## 1. Purpose

Advanced mapping adds geographic exploration beyond the street basemap. These layers are optional, separately packaged, and legally constrained.

Street maps can ship from OpenStreetMap-derived vector tiles. Satellite imagery cannot.

## 2. OpenStreetMap street data is not satellite imagery

| Dataset | What it is | Offline street use |
|---|---|---|
| OpenStreetMap | Vector geographic database | Yes, after conversion and attribution |
| Satellite or aerial imagery | Photographs of the earth | Only with a license that allows the intended use |
| Digital elevation model | Height grid | Only with a compatible license |
| 3D buildings | Building footprints plus height or levels | When data and device performance allow |

A street style that “looks photographic” is still not licensed imagery. TerraNav must keep these sources separate in catalog metadata, storage, and attribution.

## 3. Satellite imagery requirements

A usable imagery source must answer:

1. May the application display the imagery?
2. May the application download and store it for offline use?
3. May the project redistribute packages to end users?
4. What attribution is required?
5. What maximum zoom and resolution are included?
6. What are the fees and coverage limits for Pakistan?

If any answer is unknown, the imagery source is not approved.

## 4. Google imagery prohibition

Google Maps Platform terms prohibit scraping, bulk download, and unauthorized caching of Google Maps content, including tiles and imagery. Map Tiles API policies also prohibit offline uses. Google Earth imagery must not be downloaded, packaged, or redistributed.

Sources:

- https://cloud.google.com/maps-platform/terms
- https://developers.google.com/maps/documentation/tile/policies

No agent may add a “temporary” Google imagery workaround.

## 5. Imagery provider candidates

No provider is selected. ADR-009 remains unresolved.

| Candidate class | Offline possibility | Notes |
|---|---|---|
| Commercial imagery license | Possible only if the contract allows app distribution and offline storage | Requires legal and cost review |
| Copernicus Sentinel | Open reuse with attribution | Sentinel-2 optical data is about 10 m resolution. Useful for regional exploration, not street-level Google Earth replacement |
| Other government open imagery | Depends on the specific license | Must be reviewed per dataset |
| Unofficial tile mirrors | Not acceptable | License and stability risk |

Copernicus Sentinel legal notice: https://cds.climate.copernicus.eu/licences/ec-sentinel

MapTiler and similar vendors may offer imagery products, but their standard terms restrict redistribution. A consumer offline app would need a license that explicitly allows the intended packaging. Do not assume a free API key permits offline country downloads.

## 6. Offline imagery storage

Imagery is raster and storage-heavy. It should be a separate optional package so users can install street maps without imagery.

Proposed rules:

- Catalog shows measured imagery size before download.
- City imagery and country imagery are different products.
- Maximum zoom is limited by license and storage, not by the street-map zoom.
- Deleting imagery does not delete street maps.

Exact sizes are unknown until a licensed sample is packaged and measured.

## 7. Image zoom and resolution

Higher zoom needs higher source resolution and more tiles. A 10 m open satellite mosaic cannot honestly present the same street detail as commercial high-resolution imagery.

The UI should not label a coarse mosaic as high-resolution satellite view.

## 8. Terrain and elevation

Terrain uses a digital elevation model (DEM). Candidate open sources:

- **SRTM:** USGS describes SRTM as public domain. About 30 m for 1 arc-second global products. https://www.usgs.gov/centers/eros/science/usgs-eros-archive-digital-elevation-shuttle-radar-topography-mission-srtm
- **Copernicus DEM GLO-30:** free global 30 m dataset with required attribution. https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM

Terrain can appear as hillshade, contours, or 3D terrain mesh. Elevation readouts are approximate and must be labelled as DEM-derived.

DEM tiles can be packaged for offline use after license confirmation and a rendering spike. Terrain package size for Pakistan has not been measured.

## 9. 3D buildings and 3D terrain

3D buildings need footprint geometry and height or building-level attributes. OSM coverage of heights is incomplete, including in many Pakistani cities.

3D terrain needs a DEM and a renderer mode that MapLibre can support on the target devices. Both features must be optional. Low-end Android devices need a 2D fallback.

## 10. Rendering performance

Risks:

- Raster imagery memory use
- Overdraw of imagery plus labels
- 3D terrain GPU cost
- Large MBTiles random access on slow storage

Mitigations to validate:

- Separate packages
- Conservative default max zoom
- Disable 3D on low-memory devices
- Keep street vector maps as the default

## 11. Phase placement

Advanced mapping is Phase 5. It must not block the offline street map, GPS, search, or navigation foundations.

## 12. Open decisions

- Whether any satellite layer is required for first public release
- Imagery provider and license
- Sentinel as an interim exploration layer
- DEM source
- 3D default on or off
- Maximum imagery zoom for city packages
