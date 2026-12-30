# 02 — Product Requirements

**Document ID:** DOC-02  
**Audience:** Product owner, architects, developers, testers  
**Last updated:** 2026-12-30  
**Authority:** Defines intended product behaviour

Related: [Overview](01-PROJECT-OVERVIEW.md) · [Feature specifications](03-FEATURE-SPECIFICATIONS.md) · [Implementation status](18-IMPLEMENTATION-STATUS.md) · [Testing](16-TESTING-AND-QUALITY-ASSURANCE.md)

---

## 1. Purpose

This document lists functional and non-functional requirements. Each major requirement has an ID and acceptance criteria.

Requirement IDs are stable. Feature specifications in [03-FEATURE-SPECIFICATIONS.md](03-FEATURE-SPECIFICATIONS.md) describe workflows. Implementation status is tracked separately in [18-IMPLEMENTATION-STATUS.md](18-IMPLEMENTATION-STATUS.md).

Priority values:

- **P0:** Required for the first usable offline map foundation
- **P1:** Required for a complete offline personal mapping product
- **P2:** Required for navigation or advanced mapping
- **P3:** Valuable later

## 2. Functional requirements

### FR-001 Offline maps — P0

The application shall display a street map from data stored on the device without internet connectivity.

**Acceptance criteria**

- After a test region is installed, the map opens in airplane mode.
- Pan and zoom work without network requests for tiles of that region.
- Missing coverage is shown as missing coverage, not as a false successful map.
- Required attribution is visible.

### FR-002 GPS positioning — P0

The application shall obtain the device location from platform location services, including GNSS when available, without requiring internet connectivity.

**Acceptance criteria**

- With location permission granted and location enabled, the application can display a current position in airplane mode on a physical device that can obtain a GNSS fix.
- The application distinguishes “permission denied”, “location disabled”, “searching for fix”, and “fix acquired”.
- The application does not treat a cached or network-derived position as a fresh GNSS fix without labelling it.

### FR-003 Coordinate display — P0

The application shall display the current latitude and longitude.

**Acceptance criteria**

- Coordinates are shown in decimal degrees with enough precision for field use.
- The display updates when a new location is received.
- Accuracy is shown when the platform provides it.
- If no fix exists, the interface shows that coordinates are unavailable.

### FR-004 Location tracking — P1

The application shall track the user's position over time while a tracking session is active.

**Acceptance criteria**

- Foreground tracking updates the map and can record a path.
- Tracking stops when the user stops the session or revokes permission.
- Background tracking, if offered, requires the platform background-location permission and a visible disclosure.
- Tracking continues to function without internet when GNSS is available.

### FR-005 Map downloading — P1

The application shall download geographic map packages for selected areas.

**Acceptance criteria**

- The user can choose a country, region, city, or defined area from the supported catalog.
- Estimated or measured package size is shown before download when metadata provides it.
- Download progress is visible.
- A completed download is verified before it is registered as usable.
- Interrupted downloads can resume or restart without corrupting an existing valid package.

### FR-006 Offline search — P1

The application shall search places in installed regional data without internet connectivity.

**Acceptance criteria**

- A text query against an installed search index returns matching places, streets, or addresses when those records exist.
- Search does not call a public online geocoder as a hidden fallback for the offline search feature.
- Empty results are shown clearly.
- Selecting a result moves the map to that location.

### FR-007 Bookmarks and saved places — P1

The application shall save favourite places on the device.

**Acceptance criteria**

- The user can save the current location or a selected map point with a name.
- Saved places remain available after app restart and in airplane mode.
- The user can rename, open, and delete a saved place.

### FR-008 Custom markers — P1

The application shall let the user create custom markers.

**Acceptance criteria**

- The user can place a marker at a chosen coordinate.
- A marker can store a title and optional note.
- Markers are visible on the map and manageable from a list.
- Markers persist locally.

### FR-009 Routes — P2

The application shall calculate a route between an origin and a destination using on-device road data when offline routing is installed.

**Acceptance criteria**

- A route can be calculated in airplane mode for two points inside installed routing coverage.
- The route geometry can be drawn on the map.
- The application reports when routing data is missing or no route is found.
- Online routing, if ever offered, is labelled as online and is not required for the offline route feature.

### FR-010 Turn-by-turn navigation — P2

The application shall guide the user along a calculated route.

**Acceptance criteria**

- The interface shows the next manoeuvre, remaining distance, and route progress.
- The application detects substantial deviation and can request a new offline route.
- Navigation can be stopped by the user.
- Voice guidance is available when the device can play speech and the user has enabled it.

### FR-011 Compass — P1

The application shall show device heading when a compass sensor is available.

**Acceptance criteria**

- Heading is displayed when the sensor is available and permitted.
- The map can optionally rotate with heading.
- If the sensor is unavailable or uncalibrated, the interface says so.

### FR-012 Map layers — P1

The application shall let the user switch available map layers.

**Acceptance criteria**

- Street map is the default layer when street data is installed.
- Additional layers appear only when their data is installed or an allowed online source is active.
- The active layer is visible to the user.

### FR-013 Satellite imagery — P3

The application shall display satellite imagery only from a legally usable source.

**Acceptance criteria**

- No Google Maps or Google Earth imagery is downloaded or stored.
- Offline satellite view works only for areas with an installed licensed imagery package.
- Attribution required by the imagery license is shown.
- If imagery is unavailable, the street map remains usable.

### FR-014 Terrain — P3

The application shall display terrain or elevation information when a legal elevation dataset is installed.

**Acceptance criteria**

- Hillshade or terrain view can be enabled for covered areas.
- Elevation values, when shown, identify that they come from a digital elevation model and are approximate.
- Missing terrain data does not break the street map.

### FR-015 3D buildings — P3

The application shall display 3D buildings only where building data and device performance allow it.

**Acceptance criteria**

- 3D buildings are optional and can be turned off.
- The feature is disabled or simplified on devices that cannot render it acceptably.
- Absence of building heights does not block 2D map use.

### FR-016 Download management — P1

The application shall let the user inspect, update, and delete downloaded geographic data.

**Acceptance criteria**

- Installed regions are listed with version, size, and status.
- The user can delete a region and recover storage.
- An available update can be installed without leaving the previous package half-replaced.
- The application warns before deleting data that is currently in use, if that state exists.

### FR-017 Journey recording — P1

The application shall record GPS journeys on the device.

**Acceptance criteria**

- A recording stores timestamped positions.
- The user can stop, save, name, view, and delete a track.
- Recording does not require internet.
- The user can see that recording is active.

### FR-018 Reverse geocoding — P1

The application shall convert a coordinate into a nearby place or address description when local search data can support it.

**Acceptance criteria**

- Long-press or current-location details can show a local description offline.
- If no nearby record exists, coordinates remain available.
- Reverse geocoding does not require a public online geocoder for the offline feature.

### FR-019 Coordinate search — P1

The application shall accept a latitude and longitude query and move the map to that point.

**Acceptance criteria**

- Valid coordinates within supported bounds are accepted.
- Invalid input is rejected with a clear error.
- The map can drop a temporary pin at the parsed coordinate.

### FR-020 Offline and GPS status — P0

The application shall show whether maps and location are currently usable.

**Acceptance criteria**

- The interface indicates offline mode and missing region coverage.
- GPS accuracy or fix state is visible during positioning.
- Status does not depend on a remote health check.

### FR-021 Map attribution — P0

The application shall display licenses and attribution required by installed datasets.

**Acceptance criteria**

- OpenStreetMap attribution is visible on OSM-derived maps.
- OpenMapTiles attribution is visible when that schema or design is used.
- Additional imagery or terrain attribution appears when those layers are active.

### FR-022 Region catalog — P1

The application shall present downloadable regions for the supported geography.

**Acceptance criteria**

- Pakistan is the initial catalog root.
- Catalog entries include name, coverage, and package version.
- The catalog can later add other countries without redesigning the download model.

## 3. Non-functional requirements

### NFR-001 Reliability — P0

The application shall fail in a controlled way when data, permission, or location is missing.

**Acceptance criteria**

- A corrupt or incomplete package is not registered as ready.
- Permission denial leaves the rest of the app usable where possible.
- Errors are shown to the user and recorded for diagnosis without including unnecessary precise location in remote logs.

### NFR-002 Offline availability — P0

Core offline features shall work without internet after setup data is present.

**Acceptance criteria**

- Airplane-mode tests pass for installed map viewing and GPS coordinate display.
- Offline features do not hang while waiting for a network timeout.

### NFR-003 Battery efficiency — P1

Location and map use shall avoid unnecessary battery drain.

**Acceptance criteria**

- Tracking intervals change by mode: browsing, recording, navigation.
- Sensors and location updates stop when the related feature is inactive.
- Background location is not requested unless a user-facing feature needs it.

### NFR-004 Performance — P1

Map interaction shall remain usable on the supported Android baseline.

**Acceptance criteria**

- Pan and zoom remain responsive on a representative mid-range and a low-end test device.
- Search against an installed regional index returns results without freezing the interface.
- Performance targets are set after baseline measurement, not invented in advance.

### NFR-005 Storage efficiency — P1

Downloaded data shall be measurable, bounded, and removable.

**Acceptance criteria**

- The download manager shows storage used by each region.
- The application warns when free space is insufficient before download.
- Deleting a region removes its packages and related indexes that are not shared.

### NFR-006 Privacy — P0

Location data shall remain on the device by default.

**Acceptance criteria**

- No GPS coordinate is sent to an external server unless a specific user-authorized feature requires it.
- Location permission is requested in context.
- The privacy notice explains local storage of tracks and places.

### NFR-007 Security — P1

Downloaded packages and local data shall be protected against casual tampering and corruption.

**Acceptance criteria**

- Packages are verified with checksums before use.
- Local databases use application-private storage.
- Secrets, if any future service keys exist, are not stored in documentation or source control.

### NFR-008 Scalability — P2

The data model shall support additional regions and countries.

**Acceptance criteria**

- Regions are identified by stable IDs and versions.
- Adding a country does not require changing the map renderer.
- Package metadata can describe multiple data types for one region.

### NFR-009 Maintainability — P1

The system shall keep map, GPS, search, routing, and storage concerns separable.

**Acceptance criteria**

- Module boundaries in [05-SYSTEM-ARCHITECTURE.md](05-SYSTEM-ARCHITECTURE.md) are respected.
- New dependencies require a recorded justification.
- Documentation is updated when architecture changes.

### NFR-010 Accessibility — P1

Primary map controls shall be usable with accessibility services and outdoor conditions.

**Acceptance criteria**

- Important controls have accessible labels.
- Touch targets are large enough for phone use.
- Status is not communicated by colour alone.
- Coordinate and navigation text remains readable in bright light.

### NFR-011 Low-end Android support — P1

The application shall be designed for constrained Android phones, not only flagship devices.

**Acceptance criteria**

- Default zoom ranges and caches are conservative until measured.
- Optional 3D and high-resolution imagery can be disabled.
- Out-of-memory during tile load is handled without corrupting installed data.

### NFR-012 Licensing compliance — P0

The product shall use only data and services whose licenses allow the intended online or offline use.

**Acceptance criteria**

- Production map downloads do not use OSM public tile servers.
- Imagery downloads occur only under an explicit offline license.
- Attribution requirements are implemented before a public release.

## 4. Requirement traceability

| Requirement | Feature spec | Roadmap phase |
|---|---|---|
| FR-001, FR-002, FR-003, FR-020, FR-021 | Offline map, GPS, status | Phase 1 |
| FR-005, FR-016, FR-022 | Downloads | Phase 2 |
| FR-004, FR-006, FR-007, FR-008, FR-011, FR-017, FR-018, FR-019 | Location, search, places | Phase 3 |
| FR-009, FR-010 | Navigation | Phase 4 |
| FR-012, FR-013, FR-014, FR-015 | Advanced mapping | Phase 5 |
| NFR-001 to NFR-012 | Cross-cutting | Phases 1–6 |

## 5. Open product decisions

- Minimum Android version and whether iOS is in the first public release
- Whether online browsing of undownloaded areas is offered at all
- Default maximum zoom for country versus city packages
- Whether journey recording may run in the background
- Which navigation modes are in the first navigation release: driving, walking, or both
- Whether satellite imagery is required for first public release or deferred

These decisions must be resolved before the related phase is accepted as complete.
