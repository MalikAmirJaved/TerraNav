# 03 — Feature Specifications

**Document ID:** DOC-03  
**Audience:** Product, design, development, testing  
**Last updated:** 2026-12-31

Related: [Requirements](02-PRODUCT-REQUIREMENTS.md) · [UI guidelines](13-UI-UX-DESIGN-GUIDELINES.md) · [Offline maps](06-OFFLINE-MAP-DATA-ARCHITECTURE.md) · [GPS](07-GPS-LOCATION-ARCHITECTURE.md) · [Navigation](08-OFFLINE-NAVIGATION-ARCHITECTURE.md) · [Search](09-SEARCH-AND-GEOCODING.md)

---

Each feature below is specified independently. Behaviour described here is intended product behaviour. Implementation status is tracked in [18-IMPLEMENTATION-STATUS.md](18-IMPLEMENTATION-STATUS.md). A Settings city-install spike exists: the app opens Settings when no street map is installed, and the user searches, selects a city, and installs street or marketplace tiles from packages included with the app. Most features below are still unimplemented.

## 1. Offline street map viewing

**Requirements:** FR-001, FR-012, FR-020, FR-021

### 1.1 Purpose
Show a usable street map from local data when the user has no internet connection.

### 1.2 User workflow
1. User opens the application.
2. If a region covering the current view is installed, the map renders.
3. User pans and zooms.
4. User recentres on GPS position if a fix exists.

### 1.3 Functional behaviour
- Default view is a street map.
- The camera can move freely inside available coverage.
- Attribution remains visible.
- The user's position marker appears when a location is available.

### 1.4 Online behaviour
If an allowed online style is configured, undownloaded areas may load from that source. This is optional and must not be required for installed regions.

### 1.5 Offline behaviour
Installed regions render from local packages. Undownloaded areas show an empty or “map not downloaded” state.

### 1.6 Dependencies
Map renderer, installed map package, map style, local file access.

### 1.7 Data requirements
Vector or raster tiles for the visible region, style document, glyphs and sprites if the style needs them.

### 1.8 Edge cases
- User is outside all installed regions.
- Only part of the viewport is covered.
- Package exists but failed verification.
- Style assets are missing.

### 1.9 Failure handling
Show a coverage message and a download action. Do not crash. Do not request prohibited public tile servers.

### 1.10 Acceptance criteria
See FR-001 and FR-021.

## 2. GPS positioning and coordinate display

**Requirements:** FR-002, FR-003, FR-020

### 2.1 Purpose
Show where the device is, including latitude and longitude, using device location hardware.

### 2.2 User workflow
1. User grants location permission when the feature needs it.
2. Application waits for a fix.
3. Coordinates and accuracy appear.
4. Map can follow the position.

### 2.3 Functional behaviour
- Display latitude, longitude, and accuracy when available.
- Show altitude, speed, and bearing when the platform provides them and the current screen needs them.
- Distinguish last known location from a fresh update.

### 2.4 Online behaviour
Assisted location may become available faster when the device can use network or Wi-Fi signals. The interface must not claim that this is a satellite-only fix.

### 2.5 Offline behaviour
GNSS can still produce a fix with no internet. Time to first fix may be longer. Network-assisted location may be unavailable.

### 2.6 Dependencies
Location permission, device location enabled, platform location APIs.

### 2.7 Data requirements
No map download is required to display coordinates. A map is required to show the position on cartography.

### 2.8 Edge cases
Permission denied, location toggled off, indoor weak signal, mock locations if the OS allows them, stale last-known location.

### 2.9 Failure handling
Explain the blocking condition and how to fix it. Keep the map usable without a position.

### 2.10 Acceptance criteria
See FR-002 and FR-003.

## 3. Live location tracking and journey recording

**Requirements:** FR-004, FR-017

### 3.1 Purpose
Follow movement on the map and optionally save a journey.

### 3.2 User workflow
1. User starts tracking or recording.
2. Path and current position update.
3. User stops and optionally names the track.
4. User later opens the track from history.

### 3.3 Functional behaviour
- Foreground tracking is the default.
- Recording stores timestamped points.
- The active recording state is visible.

### 3.4 Online behaviour
No network is required. Optional future sync is out of scope unless separately specified.

### 3.5 Offline behaviour
Tracking and recording continue from GNSS updates.

### 3.6 Dependencies
GPS positioning, local storage, battery policy.

### 3.7 Data requirements
Location samples, track metadata, user settings for interval.

### 3.8 Edge cases
Signal loss mid-journey, app backgrounded, permission revoked, very long tracks, device reboot.

### 3.9 Failure handling
Keep already recorded points. Mark gaps. Ask before discarding an unsaved track.

### 3.10 Acceptance criteria
See FR-004 and FR-017.

## 4. Map download and region management

**Requirements:** FR-005, FR-016, FR-022

### 4.1 Purpose
Let the user install, inspect, update, and remove geographic packages.

### 4.2 User workflow
1. User opens the download manager.
2. User selects Pakistan, a province, a city, or a listed area.
3. Application shows size and required storage.
4. User downloads, then uses the region offline.
5. User later updates or deletes the region.

### 4.3 Functional behaviour
Follow the lifecycle in [06-OFFLINE-MAP-DATA-ARCHITECTURE.md](06-OFFLINE-MAP-DATA-ARCHITECTURE.md): select, calculate, download, verify, store, register, render, update or delete.

### 4.4 Online behaviour
Catalog refresh, download, and update require connectivity.

### 4.5 Offline behaviour
Installed regions remain usable. New downloads cannot start without a source of packages. Sideload, if later supported, must still verify packages.

### 4.6 Dependencies
Network, storage space, package catalog, integrity checks.

### 4.7 Data requirements
Package files, metadata, checksums, region registry.

### 4.8 Edge cases
Insufficient storage, process death, Wi-Fi to mobile-data switch, partial file, newer catalog version, overlapping regions.

### 4.9 Failure handling
Keep the previous valid package. Show retry. Never mark a failed download as installed.

### 4.10 Acceptance criteria
See FR-005 and FR-016.

## 5. Offline search, coordinate search, and reverse geocoding

**Requirements:** FR-006, FR-018, FR-019

### 5.1 Purpose
Find places and describe coordinates without internet.

### 5.2 User workflow
1. User opens search.
2. User types a name, street, address, or coordinate pair.
3. Results appear from the local index.
4. User selects a result and the map moves there.
5. Alternatively, user inspects a map point and sees a local description.

### 5.3 Functional behaviour
- Search is scoped to installed regions unless a broader index is installed.
- Coordinate queries are parsed locally.
- Reverse geocoding returns the best local match or falls back to coordinates.

### 5.4 Online behaviour
An optional licensed online geocoder may be added later. It must be labelled and must not be required for offline search.

### 5.5 Offline behaviour
Queries run against the on-device index only.

### 5.6 Dependencies
Installed search package, local database or search index.

### 5.7 Data requirements
Place names, streets, addresses where present, categories, coordinates, administrative context.

### 5.8 Edge cases
Uninstalled region, incomplete OSM addressing in Pakistan, duplicate names, Urdu and English names, malformed coordinates.

### 5.9 Failure handling
Show no-results or missing-data states. Do not silently query a public geocoder.

### 5.10 Acceptance criteria
See FR-006, FR-018, and FR-019.

## 6. Saved places and custom markers

**Requirements:** FR-007, FR-008

### 6.1 Purpose
Keep personal locations that the public map may not contain.

### 6.2 User workflow
1. User saves the current place or drops a marker.
2. User names it.
3. User later opens it from the saved list or the map.

### 6.3 Functional behaviour
Saved places and markers store coordinates, name, and optional note. They are local user data.

### 6.4 Online behaviour
No network required.

### 6.5 Offline behaviour
Fully available.

### 6.6 Dependencies
Local database, map overlay rendering.

### 6.7 Data requirements
Identifier, name, coordinates, timestamps, optional category.

### 6.8 Edge cases
Duplicate names, marker outside downloaded coverage, deleted map region that the marker still references by coordinate.

### 6.9 Failure handling
User data remains even if a map package is deleted. The map may show the marker on an empty background if coverage is missing.

### 6.10 Acceptance criteria
See FR-007 and FR-008.

## 7. Compass

**Requirements:** FR-011

### 7.1 Purpose
Show which direction the device is facing.

### 7.2 User workflow
User enables compass or heading-up map mode.

### 7.3 Functional behaviour
Heading comes from device sensors. GPS bearing may supplement heading while moving, but the compass itself is a sensor feature.

### 7.4 Online behaviour
No network required.

### 7.5 Offline behaviour
Fully available if the sensor works.

### 7.6 Dependencies
Magnetometer and, where needed, accelerometer or fused orientation.

### 7.7 Data requirements
None beyond sensor calibration state.

### 7.8 Edge cases
Missing sensor, magnetic interference, uncalibrated compass, device held flat or upright.

### 7.9 Failure handling
Hide or disable heading-up mode and explain that the compass is unavailable.

### 7.10 Acceptance criteria
See FR-011.

## 8. Route calculation and turn-by-turn navigation

**Requirements:** FR-009, FR-010

### 8.1 Purpose
Calculate a path on the road network and guide the user along it.

### 8.2 User workflow
1. User chooses origin and destination.
2. User selects driving or walking if both are supported.
3. Application calculates a route offline.
4. User starts navigation.
5. Application announces manoeuvres and reroutes if needed.
6. User ends navigation.

### 8.3 Functional behaviour
Requires a routing engine and a road graph. Map tiles alone are not sufficient.

### 8.4 Online behaviour
Optional online routing is not part of the offline navigation requirement.

### 8.5 Offline behaviour
Route calculation, matching, and rerouting use installed routing data.

### 8.6 Dependencies
Routing package, GPS, map, optional voice output.

### 8.7 Data requirements
Road graph, turn restrictions, access rules, manoeuvre data.

### 8.8 Edge cases
Destination outside coverage, disconnected roads, GPS drift, user ignores reroute, walking across areas with poor path data.

### 8.9 Failure handling
Explain no-route and missing-data separately. Keep the last valid route visible until a replacement is ready.

### 8.10 Acceptance criteria
See FR-009 and FR-010.

## 9. Satellite, terrain, and 3D layers

**Requirements:** FR-012, FR-013, FR-014, FR-015

### 9.1 Purpose
Support geographic exploration beyond the street map.

### 9.2 User workflow
User opens the layer selector and enables a layer whose data is installed.

### 9.3 Functional behaviour
Layers are independent packages. Street data remains the fallback.

### 9.4 Online behaviour
A licensed online imagery or terrain source may be used only if its terms allow that use.

### 9.5 Offline behaviour
Only installed licensed packages can be shown.

### 9.6 Dependencies
Legal dataset, storage, renderer support, device performance.

### 9.7 Data requirements
Imagery tiles, elevation tiles, optional building attributes.

### 9.8 Edge cases
High-zoom imagery not licensed, large storage, low-end GPU, missing heights.

### 9.9 Failure handling
Disable the layer and keep the street map. Never substitute prohibited imagery.

### 9.10 Acceptance criteria
See FR-013, FR-014, and FR-015.

## 10. Status, permissions, and errors

**Requirements:** FR-020, NFR-001, NFR-006

### 10.1 Purpose
Make offline, GPS, and permission state understandable.

### 10.2 User workflow
User sees status chips or banners for offline mode, missing maps, GPS accuracy, and active recording.

### 10.3 Functional behaviour
Status is derived from local device and package state.

### 10.4 Online behaviour
Connectivity may be shown, but online status is not required for GPS.

### 10.5 Offline behaviour
Offline indicator is expected and normal.

### 10.6 Dependencies
Network state, package registry, location state.

### 10.7 Data requirements
None beyond local state.

### 10.8 Edge cases
Captive portal, location permission granted approximately only, battery saver limiting GPS.

### 10.9 Failure handling
Use plain language and a next action.

### 10.10 Acceptance criteria
See FR-020 and NFR-001.
