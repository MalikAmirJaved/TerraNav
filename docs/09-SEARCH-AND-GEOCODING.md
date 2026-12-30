# 09 — Search and Geocoding

**Document ID:** DOC-09  
**Audience:** Mobile developers, maps data engineers  
**Last updated:** 2026-12-30  
**Status:** Proposed. No search index exists.

Related: [Features](03-FEATURE-SPECIFICATIONS.md) · [Database](11-DATABASE-AND-LOCAL-STORAGE.md) · [Offline maps](06-OFFLINE-MAP-DATA-ARCHITECTURE.md) · [Licensing](26-LICENSING-AND-ATTRIBUTION.md) · [Contracts](20-API-AND-DATA-CONTRACTS.md)

---

## 1. Purpose

Search lets the user find a place, street, address, or coordinate and move the map there. Offline search uses data already installed on the device.

## 2. Geographic data versus address lookup

Map tiles are optimized for drawing. They are not a complete search engine.

A visible street name on a tile does not guarantee that the application can query that name, rank duplicates, or reverse-geocode a point. Search needs a dedicated index built from OSM or another legal place dataset.

Conversely, a search record does not replace map tiles. Selecting “Lahore” still requires map coverage to show surrounding streets.

## 3. Search types

### 3.1 Offline place search
Find named places such as cities, neighbourhoods, stations, parks, and points of interest that exist in the installed index.

### 3.2 Street search
Find named roads. Results should include locality context when available, because street names repeat.

### 3.3 Address search
Find addresses only where address data exists. Pakistan OSM addressing is incomplete. The UI must not imply postal-grade address coverage.

### 3.4 Coordinate search
Parse latitude and longitude locally. No index is required. Invalid ranges are rejected.

Proposed accepted forms, to be confirmed before implementation:

- `33.6844, 73.0479`
- `33.6844 73.0479`
- `lat 33.6844 lon 73.0479`

The parser must reject swapped or out-of-range values rather than guessing silently. Hemisphere letters can be added later if product design wants them.

### 3.5 Reverse geocoding
Given a coordinate, return a nearby place, street, or area label. If nothing suitable is near, return coordinates only.

### 3.6 Nearby places and categories
After a later milestone, search or browse categories such as fuel, hospital, or station within installed data. Category quality depends on OSM tags.

## 4. Search without internet

Offline search flow:

1. Confirm that a search package is installed for the relevant region.
2. Parse the query.
3. If the query is a coordinate, skip text search.
4. Otherwise query the local index.
5. Rank results by text match, type, and optional proximity to the map centre or GPS position.
6. Return local results only.

The offline search feature must not call `nominatim.openstreetmap.org`. The public Nominatim policy forbids autocomplete, limits request rate, and is not a production backend for this application. https://operations.osmfoundation.org/policies/nominatim/

An optional licensed online geocoder may be designed later as a separate, labelled mode.

## 5. Indexing

Search indexing is a pipeline task. The phone receives a finished regional index. It does not import a full OSM planet file.

Proposed build outline:

1. Read the same legal OSM extract used for tiles, or a search-specific extract.
2. Select named places, streets, addresses where present, and useful POIs.
3. Normalize names for lookup while preserving display names.
4. Write structured records plus a text index.
5. Record region ID, version, checksum, and attribution.
6. Package the index beside the matching map region.

Proposed index contents:

- Stable place ID
- Names, including local and English names when present
- Type and category
- Coordinates
- Optional street, city, and administrative labels
- Region ID and data version

Proposed technology candidate: SQLite FTS5 for text plus structured tables for filters and reverse lookup. FTS5 is documented by SQLite at https://sqlite.org/fts5.html. Availability inside the chosen `expo-sqlite` build must be validated.

Server geocoders such as Photon, Nominatim, or Pelias may help generate or compare indexes during pipeline work. They are not assumed to run on the phone. Photon planet databases are documented as server-scale, on the order of tens of gigabytes, which is not a mobile package.

## 6. Performance

Search must remain responsive on a low-end Android phone.

Proposed rules:

- Query only installed regions unless the user selects a specific region.
- Debounce text input.
- Limit result count.
- Keep heavy index work off the UI thread if measurement shows jank.
- Record query latency during Phase 3 testing.

No latency target is declared until a real Pakistan index is measured.

## 7. Regional search datasets

Each downloadable region should be able to carry its own search package. A city package may include denser POI and street records than a country overview package.

If the user searches for a place in a region that is not installed, the app should say that the region data is missing. It should not pretend the place does not exist in the world.

## 8. Language and naming

Pakistan search should plan for:

- English names
- Urdu or other local names when present in OSM
- Transliteration differences
- Duplicate names across cities

Exact language support is an open product decision.

## 9. Failure handling

| Condition | Result |
|---|---|
| No search package | Search unavailable, download prompt |
| No match | Empty state |
| Corrupt index | Region search error, map still usable |
| Ambiguous duplicates | Show context, do not auto-pick silently |
| Coordinate out of range | Validation error |

## 10. Open decisions

- SQLite FTS versus another on-device index
- Whether pipeline uses Nominatim, Photon, or a custom OSM extract
- Multilingual ranking
- Nearby category search in the first search release
- Whether online licensed search is ever offered
