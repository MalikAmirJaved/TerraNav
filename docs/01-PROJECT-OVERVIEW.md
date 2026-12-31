# 01 — Project Overview

**Document ID:** DOC-01  
**Audience:** Project owner, stakeholders, and new team members  
**Last updated:** 2026-12-30

Related: [START HERE](00-START-HERE.md) · [Requirements](02-PRODUCT-REQUIREMENTS.md) · [Roadmap](17-DEVELOPMENT-ROADMAP.md) · [Risks](24-KNOWN-RISKS-AND-LIMITATIONS.md)

---

## 1. Project vision

TerraNav will be a phone application that shows a useful map, the user's real position, and later routes, even when the phone cannot reach the internet.

The long-term product should feel familiar to people who already use Google Maps for streets and Google Earth for geographic exploration. The difference is ownership of the offline experience: maps, search data, and location history are stored on the device after the user downloads the regions they need.

## 2. Main objectives

1. Let a user download maps for a chosen country, region, or city.
2. Let the user view those maps with no internet connection.
3. Show the user's GPS position, including latitude and longitude, without internet.
4. Let the user search places, streets, and coordinates offline after the search data is installed.
5. Let the user save favourite places and custom markers.
6. Record GPS journeys and movement history on the device.
7. Calculate routes and provide turn-by-turn navigation offline.
8. Offer street, terrain, and satellite views where the data can be used legally offline.
9. Let the user manage, update, and delete downloaded geographic data.
10. Start with Pakistan and keep the system able to add other countries later.

## 3. Intended users

| User | Need |
|---|---|
| Everyday phone users in Pakistan | Reliable maps when mobile data is weak or unavailable |
| Drivers and riders | Position, later routing, and turn-by-turn guidance |
| Field workers | Coordinates, tracks, and saved sites without depending on coverage |
| Travellers and outdoor users | Downloaded regions before entering low-coverage areas |
| Privacy-conscious users | Location history that remains on the device |
| Future international users | The same offline model applied to other countries |

The first release audience is expected to be Android phone users. Broader device and platform support is a later decision.

## 4. Core use cases

1. Download a city, state, or whole country before travelling, then open the map in airplane mode.
2. Stand at a location and read precise latitude and longitude.
3. Follow a live position marker while walking or driving with the screen on.
4. Search for a neighbourhood, landmark, or street after the region is downloaded.
5. Save home, work, or a field site and return to it later.
6. Drop a custom marker on a point that is not in the public map data.
7. Record a journey and review the path afterwards.
8. Ask for a driving or walking route between two points using only on-device road data.
9. Switch between street, terrain, and satellite views when those layers are installed.
10. See how much storage downloaded maps use, update a region, or delete it.

## 5. Offline-first philosophy

Offline-first means the product is designed around the disconnected case.

Internet may be used to:

- Download or update a map package.
- Download search, routing, terrain, or licensed imagery packages.
- Check for application updates.
- Optionally refresh online map styles during development or when the user is connected.

Internet must **not** be required to:

- Open an already downloaded street map.
- Read GPS coordinates from the device.
- Show the user's position on a downloaded map.
- Search a downloaded regional index.
- Calculate a route from a downloaded road network.
- Open saved places, markers, and recorded tracks.

If a feature cannot meet its offline promise, the product must say so clearly. It must not silently fall back to an online service for a feature advertised as offline.

## 6. Online versus offline functionality

| Capability | Online | Offline after required data is on device |
|---|---|---|
| View downloaded street map | Yes | Yes |
| View map of a region never downloaded | Only if an allowed online tile source is configured | No |
| GPS position and coordinates | Yes | Yes, if the device can obtain a GNSS fix |
| Download or update a region | Yes | No |
| Offline place search | Yes | Yes, if the search package is installed |
| Public web geocoding | Possible only through a licensed service | No |
| Route calculation | Yes, if routing data is installed or an allowed online engine is used | Yes, if offline routing data is installed |
| Satellite imagery | Only if a licensed online or downloaded source exists | Only if a licensed offline imagery package exists |
| Saved places and markers | Yes | Yes |
| Journey history | Yes | Yes |
| Application update | Yes | No |

Online viewing of undownloaded areas is optional and not part of the core offline promise. Public OpenStreetMap tile servers and public Nominatim search must not be used as the production backend for this application. See [26-LICENSING-AND-ATTRIBUTION.md](26-LICENSING-AND-ATTRIBUTION.md).

## 7. Geographical coverage strategy

### 7.1 Initial coverage

Pakistan is the first dataset because it is the stated product focus. A country extract of OpenStreetMap for Pakistan is publicly available and can be converted into map tiles, a search index, and a routing graph.

### 7.2 Download units

Users should be able to download geography at more than one scale:

- Country
- Province or other administrative region
- City or custom bounding area

Country-scale packages will be large. The product must show measured size before download and must allow smaller regional downloads.

### 7.3 Expansion

The same pipeline should later accept another country extract:

1. Obtain a legal geographic extract.
2. Generate map, search, and routing packages.
3. Publish package metadata, version, and checksum.
4. Let the application download and register that region.

Worldwide coverage is a long-term capability, not an initial release claim.

### 7.4 Data completeness

OpenStreetMap coverage is community-maintained. Road, address, and place completeness varies by city and rural area. The product must not claim survey-grade completeness.

## 8. Project boundaries

### 8.1 In scope

- Mobile map viewing on downloaded data
- GPS positioning and coordinate display
- Region download and local data management
- Offline search, saved places, and markers
- Journey recording
- Offline routing and turn-by-turn navigation
- Terrain and satellite layers when legally available
- Local privacy-preserving storage
- Android-first delivery, with architecture that can later include iOS

### 8.2 Out of scope for the current stage

- Treating the emulator map spike as Phase 1 completion or as physical-device GNSS proof
- Operating a public worldwide tile service as a first milestone
- Live traffic, live transit, and ride-hailing
- Street View or panoramic photography
- Copying Google Maps or Google Earth imagery
- Social location sharing
- Advertising based on location history
- Survey-grade GNSS
- Guaranteed indoor positioning
- Turn-by-turn navigation before a routing engine and road graph exist

### 8.3 Explicit non-goals

- Replacing official topographic or cadastral surveys
- Promising exact download sizes before measurement
- Promising that every React Native package works in Expo Go
- Treating a connected demo map as proof of offline capability

## 9. What the application will and will not do

The application **will**:

- Use the phone's location hardware to estimate position.
- Render maps from data stored on the device.
- Keep user places, markers, and tracks locally by default.
- Show required map attribution.
- Warn when GPS accuracy is poor, a region is missing, or a download is incomplete.

The application **will not**:

- Depend on Google Maps Platform for core offline maps.
- Transmit GPS coordinates to an external server unless the user explicitly authorizes that action.
- Pretend that network-based location is the same thing as satellite GPS.
- Offer satellite imagery until a legal source and offline rights are confirmed.
- Hide missing map coverage behind an empty or decorative screen.

## 10. Long-term vision

After the Pakistan offline foundation is proven, TerraNav can grow into a multi-country offline mapping product with:

- Regional package catalogs
- Driving, walking, and possibly cycling navigation
- Terrain and elevation-aware exploration
- Licensed higher-resolution imagery
- Optional 3D buildings where data and device performance allow
- Carefully controlled online enhancements that never weaken the offline core

Each expansion still depends on licensing, package size, device performance, and measured quality.

## 11. Success at this stage

Phase 0 succeeds when a new contributor can read this knowledge base and understand:

- The product promise
- What is confirmed versus proposed
- What has not been built
- Which decisions still need approval
- Which legal and technical risks must be validated before implementation
