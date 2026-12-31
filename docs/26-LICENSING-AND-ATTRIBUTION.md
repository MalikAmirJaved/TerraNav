# 26 — Licensing and Attribution

**Document ID:** DOC-26  
**Audience:** Architects, maps data, security, project owner  
**Last updated:** 2026-12-30  
**Verification date:** 2026-12-30

Related: [Technology](04-TECHNOLOGY-STACK.md) · [Offline maps](06-OFFLINE-MAP-DATA-ARCHITECTURE.md) · [Satellite](10-SATELLITE-TERRAIN-AND-3D-MAPS.md) · [Risks](24-KNOWN-RISKS-AND-LIMITATIONS.md)

---

## 1. Purpose

This document records license duties that affect architecture. It is not legal advice. Commercial imagery and redistribution contracts need qualified legal review before release.

## 2. OpenStreetMap

- Data license: ODbL
- Required: credit OpenStreetMap and its contributors, and make clear the data is under ODbL
- Derivative databases must remain under ODbL
- Typical map credit: `© OpenStreetMap contributors`
- Source: https://www.openstreetmap.org/copyright

OSM data is free to use. OSMF tile servers, vector tile services, and Nominatim are separate services with usage policies.

## 3. OSMF service policies

| Service | Production use for TerraNav |
|---|---|
| `tile.openstreetmap.org` | Not for offline download or bulk prefetch. https://operations.osmfoundation.org/policies/tiles/ |
| Public Nominatim | Not for app search, autocomplete, or bulk geocoding. https://operations.osmfoundation.org/policies/nominatim/ |
| Self-hosted or licensed OSM-derived services | Possible if the operator's terms allow the intended use |

## 4. OpenMapTiles

- Code: BSD 3-Clause
- Cartographic design: CC-BY 4.0
- Required credit when using the schema or design, together with OSM credit
- Example: `© OpenMapTiles © OpenStreetMap contributors`
- Source: https://github.com/openmaptiles/openmaptiles/blob/master/LICENSE.md

Generated tiles from OSM remain subject to ODbL.

## 5. MBTiles

The MBTiles specification text is CC-BY. Use of the specification in products is unrestricted. Tile contents keep their own licenses. https://github.com/mapbox/mbtiles-spec/

## 6. MapLibre

MapLibre software is open source. Using MapLibre does not grant rights to any particular tile, font, or imagery source. Production apps must supply their own style and tiles or a provider whose terms allow the use.

## 7. Google Maps and Google Earth

Google Maps Platform content, including tiles, imagery, geocodes, and directions, must not be scraped, bulk downloaded, or cached except as Google's terms expressly allow. Offline map packages from Google imagery are prohibited for this project.

- https://cloud.google.com/maps-platform/terms
- https://developers.google.com/maps/documentation/tile/policies

## 8. Satellite and terrain candidates

| Dataset | Current understanding | Status |
|---|---|---|
| Copernicus Sentinel | Open reuse with attribution such as `Contains modified Copernicus Sentinel data [Year]` | Candidate for medium-resolution exploration, not a street-imagery substitute |
| SRTM | USGS describes public domain | Terrain candidate |
| Copernicus DEM GLO-30 | Free with required attribution | Terrain candidate |
| Commercial high-resolution imagery | Depends on contract | Unresolved |
| MapTiler or similar hosted maps | Standard terms restrict redistribution | Not approved for offline package distribution |

## 9. UI library licenses

| Library | License | Cost |
|---|---|---|
| Tailwind CSS | MIT | Free |
| Uniwind free | MIT | Free, commercial use allowed |
| Uniwind Pro | Commercial | Optional paid product |
| HeroUI Native | Apache-2.0 | Free |
| HeroUI Pro | Commercial | Optional paid product |

## 10. Routing engine licenses

| Engine | License |
|---|---|
| Valhalla | MIT |
| OSRM | BSD-2-Clause |
| GraphHopper | Apache-2.0 |

Engine license does not replace OSM ODbL duties for the road graph.

## 11. In-app attribution rules

1. Show OSM attribution on OSM-derived maps.
2. Show OpenMapTiles attribution when that schema or design is used.
3. Show imagery and DEM attribution when those layers are active.
4. Keep a legal screen with full notices and license links.
5. Do not hide required attribution permanently behind unrelated UI.

## 12. Current download-source notes

- `country-state-city` is GPL-3.0. Using it in a distributed app needs a license review before release.
- Region downloads currently extract tiles from the public Protomaps daily planet archive. That basemap is an ODbL Produced Work and needs OpenStreetMap attribution. Protomaps documents that those URLs may change and that hotlinking is discouraged, so a TerraNav-owned copy remains the intended production host.

## 13. Open legal work

- Confirm the production tile generation and distribution model.
- Select imagery only after offline redistribution rights are written down.
- Review Play privacy and background-location declarations before store release.
- Re-check licenses at implementation time. Policies can change.
