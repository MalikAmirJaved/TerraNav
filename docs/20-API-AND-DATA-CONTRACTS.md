# 20 — API and Data Contracts

**Document ID:** DOC-20  
**Audience:** Developers, reviewers, testers  
**Last updated:** 2026-12-31  
**Status:** Proposed internal contracts. No operational external API exists. A local development catalog is served from generated files and is not a production API.

Related: [Architecture](05-SYSTEM-ARCHITECTURE.md) · [Database](11-DATABASE-AND-LOCAL-STORAGE.md) · [GPS](07-GPS-LOCATION-ARCHITECTURE.md) · [Search](09-SEARCH-AND-GEOCODING.md) · [Navigation](08-OFFLINE-NAVIGATION-ARCHITECTURE.md)

---

## 1. Purpose

These contracts describe internal interfaces between TerraNav modules. The Phase 1 spike implements a partial `LocationSample` type. Other contracts remain unimplemented. They are not public HTTP APIs.

Do not invent operational external endpoints. A future package catalog may expose metadata, but its URL, authentication, and schema are undecided.

## 2. Common rules

- Coordinates use WGS84 decimal degrees.
- Latitude range is -90 to 90. Longitude range is -180 to 180.
- Timestamps are ISO-8601 or Unix milliseconds; one format must be chosen at implementation and used consistently.
- Errors are explicit objects with `code` and `message`.
- Offline modules must not return a network error for a purely local failure.

Proposed error codes:

| Code | Meaning |
|---|---|
| `PERMISSION_DENIED` | Required permission missing |
| `LOCATION_DISABLED` | OS location off |
| `LOCATION_UNAVAILABLE` | No usable fix |
| `REGION_NOT_INSTALLED` | Required package missing |
| `PACKAGE_INVALID` | Verification failed |
| `STORAGE_INSUFFICIENT` | Not enough free space |
| `QUERY_INVALID` | Bad search or coordinate input |
| `NO_RESULT` | Valid query, empty result |
| `ROUTE_NOT_FOUND` | Graph installed, no path |
| `ROUTING_UNAVAILABLE` | Engine or graph missing |
| `UNSUPPORTED` | Feature or mode not available |

## 3. GPS location

**Input:** permission state, desired accuracy mode, update interval.

**Output:**

```text
LocationSample
- latitude: number
- longitude: number
- altitudeMeters?: number
- accuracyMeters?: number
- altitudeAccuracyMeters?: number
- speedMetersPerSecond?: number
- bearingDegrees?: number
- timestamp: string
- sourceQuality: GNSS | FUSED | LAST_KNOWN | UNKNOWN
```

**Validation:** finite numbers, coordinate ranges, non-negative accuracy when present.

**Errors:** `PERMISSION_DENIED`, `LOCATION_DISABLED`, `LOCATION_UNAVAILABLE`.

## 4. Map region

```text
MapRegion
- regionId: string
- name: string
- countryCode: string
- bounds: { west, south, east, north }
- packageTypes: STREET | SEARCH | ROUTING | IMAGERY | TERRAIN []
- version: string
- bytes?: number
- status: AVAILABLE | DOWNLOADING | INSTALLED | UPDATE_AVAILABLE | ERROR
```

**Input:** catalog ID or user selection.  
**Output:** region metadata and coverage.  
**Validation:** stable ID, valid bounds, known status.  
**Errors:** `REGION_NOT_INSTALLED`, `PACKAGE_INVALID`.

## 5. Download package

```text
MapPackageManifest
- packageId: string
- regionId: string
- type: STREET | STYLE | SEARCH | ROUTING | IMAGERY | TERRAIN
- version: string
- fileName: string
- bytes: number
- checksumSha256: string
- minZoom?: number
- maxZoom?: number
- attribution: string[]
```

**Input:** catalog manifest and downloaded file.  
**Output:** verified local package record.  
**Validation:** checksum, size, type, version, readable payload.  
**Errors:** `PACKAGE_INVALID`, `STORAGE_INSUFFICIENT`.

No production download URL is standardized yet. The current spike ships catalog v2 metadata in the app, with `cities[]` plus packages whose `type` values are `STREET`, `LABELS`, and `MARKETPLACES`. Settings lists those cities and measured sizes, then installs the selected packages from files included with the app.

## 6. Saved place

```text
SavedPlace
- placeId: string
- name: string
- latitude: number
- longitude: number
- note?: string
- createdAt: string
- updatedAt: string
```

**Input:** name and coordinates.  
**Output:** stored place.  
**Validation:** non-empty name, valid coordinates.  
**Errors:** `QUERY_INVALID`.

## 7. Marker

```text
CustomMarker
- markerId: string
- title: string
- latitude: number
- longitude: number
- note?: string
- createdAt: string
- updatedAt: string
```

Same validation pattern as saved places.

## 8. Route

```text
RouteRequest
- origin: { latitude, longitude }
- destination: { latitude, longitude }
- mode: DRIVE | WALK
- preference?: FASTEST | SHORTEST

RouteResult
- routeId: string
- distanceMeters: number
- durationSeconds: number
- geometry: coordinate[]
- maneuvers: NavigationInstruction[]
```

**Validation:** points inside routing coverage when that check is available; supported mode.  
**Errors:** `ROUTING_UNAVAILABLE`, `ROUTE_NOT_FOUND`, `REGION_NOT_INSTALLED`, `QUERY_INVALID`.

## 9. Search result

```text
SearchQuery
- text?: string
- latitude?: number
- longitude?: number
- regionId?: string
- limit?: number

SearchResult
- resultId: string
- title: string
- subtitle?: string
- category?: string
- latitude: number
- longitude: number
- regionId?: string
- matchType: PLACE | STREET | ADDRESS | COORDINATE | REVERSE
```

**Validation:** either text or a coordinate pair; limit bounded.  
**Errors:** `QUERY_INVALID`, `REGION_NOT_INSTALLED`, `NO_RESULT`.

## 10. Navigation instruction

```text
NavigationInstruction
- index: number
- type: DEPART | TURN | CONTINUE | ARRIVE | ROUNDABOUT | OTHER
- text: string
- streetName?: string
- distanceMeters: number
- latitude: number
- longitude: number
```

**Input:** current matched position and active route.  
**Output:** current and next instruction.  
**Errors:** `LOCATION_UNAVAILABLE`, `ROUTING_UNAVAILABLE`.

## 11. Compatibility

When implementation starts, TypeScript types should follow these contracts unless an ADR changes them. Runtime validators remain required for manifests and user input.
