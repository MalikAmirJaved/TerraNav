# 08 — Offline Navigation Architecture

**Document ID:** DOC-08  
**Audience:** GPS and navigation developers, architects  
**Last updated:** 2026-12-30  
**Status:** Proposed. No routing engine is selected or integrated.

Related: [GPS](07-GPS-LOCATION-ARCHITECTURE.md) · [Offline maps](06-OFFLINE-MAP-DATA-ARCHITECTURE.md) · [Technology](04-TECHNOLOGY-STACK.md) · [Decision records](19-ARCHITECTURAL-DECISION-RECORDS.md) · [Contracts](20-API-AND-DATA-CONTRACTS.md)

---

## 1. Purpose

Offline navigation calculates a route and guides the user without a live routing server. This requires a road network, a routing engine, GPS updates, and a guidance interface. Map tiles alone cannot compute a legal drivable or walkable path.

## 2. Why a road network and routing engine are required

A rendered map is a picture or a styled geometry set for display. Routing needs a graph:

- Nodes and edges for roads and paths
- Direction, access, and turn restrictions
- Costs such as distance, time, or road class
- Enough connectivity to search from origin to destination

The engine searches that graph, returns geometry and manoeuvres, and later matches live GPS points to the route.

## 3. Road network datasets

The proposed source is OpenStreetMap, converted into the chosen engine's graph format for each routing region.

Quality depends on OSM:

- Road classification
- One-way streets
- Turn restrictions
- Access tags
- Path and sidewalk coverage for walking

Pakistan routing quality will vary by area. Missing graph coverage must be reported as missing data, not as a successful straight line, unless the product later offers an explicit as-the-crow-flies fallback.

Routing packages are versioned and downloaded like other region data. A street map package does not imply that routing data is installed.

## 4. Engine comparison

| Capability | Valhalla | OSRM | GraphHopper |
|---|---|---|---|
| License | MIT | BSD-2-Clause | Apache-2.0 |
| OSM routing | Yes | Yes | Yes |
| Official positioning | Open source routing engine with tiled hierarchical data intended to support offline and memory-constrained use | High-performance server and C++ library | Server and Java library; mobile navigate API is online |
| Official offline mobile SDK | No first-party React Native SDK. Docs state iOS and Android platform support. Third-party `valhalla-mobile` exists. | No official mobile offline product. `libosrm` embedding is custom C++ work. | README states offline routing is no longer officially supported. |
| Turn-by-turn narratives | Yes, narrative generation is part of the project | Route steps available | Instructions available |
| Map matching | Yes | Nearest-style services exist; mobile matching would be custom | Snap-to-road exists in the engine |
| Walking and driving | Multi-modal costing | Profiles for car, bike, walk | Profiles supported |
| React Native readiness | Unverified | Unverified | Unverified |

Sources:

- https://valhalla.github.io/valhalla/
- https://project-osrm.org/
- https://github.com/graphhopper/graphhopper
- https://github.com/Rallista/valhalla-mobile

**Current recommendation:** evaluate Valhalla first because its documented data model is aimed at offline and regional extracts. This is not an accepted engine decision. See ADR-008.

## 5. Proposed navigation flow

```mermaid
flowchart TB
  Input[Origin destination mode]
  Coverage[Check installed routing package]
  Engine[Calculate route offline]
  Draw[Draw route on map]
  Guide[Start guidance]
  GPS[Receive GNSS updates]
  Match[Match position to route]
  Maneuver[Update next instruction]
  Off{Off route?}
  Reroute[Recalculate]
  Arrive[Arrival or user stop]

  Input --> Coverage --> Engine --> Draw --> Guide --> GPS --> Match --> Maneuver --> Off
  Off -->|no| GPS
  Off -->|yes| Reroute --> Draw
  Maneuver --> Arrive
```

## 6. Route calculation

Inputs: origin, destination, optional waypoints, travel mode, and costing preference.

Outputs: route geometry, distance, duration estimate, legs, and manoeuvres.

The duration is an estimate from the graph and profile. It is not live traffic.

If origin or destination is outside installed routing coverage, calculation must fail with a coverage error.

## 7. Alternatives, shortest, and fastest

The product may offer:

- Fastest route, using profile costs
- Shortest route, using distance
- Alternatives, if the engine returns them

Not every engine exposes alternatives equally on a future mobile binding. This capability requires engine validation.

Walking and driving are the first candidate modes. Cycling is optional later.

## 8. Turn-by-turn instructions

Each manoeuvre should include:

- Instruction text
- Manoeuvre type, such as turn left or arrive
- Distance to the manoeuvre
- Optional street name
- Location of the manoeuvre

Voice guidance converts the current instruction to speech when enabled. Voice is an output feature. It still depends on offline route data.

## 9. GPS route matching

Raw GNSS points jump. Matching snaps or associates the position with the route or nearby road. Valhalla documents map-matching style tracing. A mobile integration must prove that matching can run on device with the installed tiles.

If matching is unavailable, the UI can still show raw position, but guidance quality will be lower.

## 10. Rerouting and interruptions

Reroute when the matched position remains off route beyond a validated threshold.

Handle:

- User stops navigation
- GPS loss
- App backgrounding, subject to permission policy
- Incoming call or screen lock
- Destination changed
- Routing package deleted during navigation

On GPS loss, pause confident manoeuvre advance and show degraded guidance. On package loss, stop navigation safely.

## 11. Offline routing data lifecycle

Routing data follows the same region lifecycle as maps, but it is a separate package type. Updates must keep map version and routing version visible. Mixed versions are allowed only if the catalog declares them compatible.

Graph build is a pipeline task. Graph size for Pakistan has not been measured.

## 12. Capabilities that need extra work

| Capability | Extra data or implementation |
|---|---|
| Offline routing | Engine binary or native module, graph package, React Native bridge |
| Alternatives | Engine support plus UI |
| Walking routes | Pedestrian profile and path data |
| Voice guidance | Instruction text plus on-device speech |
| Map matching | Engine match API on device |
| Elevation-aware walking | DEM or engine elevation tiles |
| Lane guidance | Richer road data and UI, later |
| Live traffic | Out of scope; requires online traffic data |

## 13. Open decisions

- Final engine selection
- Whether routing runs fully on device in v1 navigation
- Graph packaging format
- Driving versus walking priority
- Background navigation permission model
- Voice language support, including Urdu and English
