# 04 — Technology Stack

**Document ID:** DOC-04  
**Audience:** Architects, developers, reviewers  
**Last updated:** 2026-12-31  
**Verification date:** 2026-12-30

Related: [Architecture](05-SYSTEM-ARCHITECTURE.md) · [Decision records](19-ARCHITECTURAL-DECISION-RECORDS.md) · [Licensing](26-LICENSING-AND-ATTRIBUTION.md) · [Risks](24-KNOWN-RISKS-AND-LIMITATIONS.md)

---

## 1. How to read this document

Technologies are classified as:

- **Confirmed direction:** stated by the project owner as the intended platform.
- **Recommended:** strong candidate, not yet accepted.
- **Requires validation:** must be proven on the chosen Expo and React Native versions before adoption.
- **Unresolved:** no preferred product decision yet.

No dependency is approved merely because it appears here. Compatibility validation is mandatory before a package is added to the application.

As of 2026-12-30, Expo SDK 58 is the current stable SDK line and uses React Native 0.88. Expo SDK 59 was published as a beta on 2026-12-16. Phase 1 must pin the then-current **stable** SDK after a fresh compatibility check. This document does not freeze an SDK version.

Official references:

- Expo SDK: https://docs.expo.dev/versions/latest/
- Expo development builds: https://docs.expo.dev/develop/development-builds/introduction/
- React Native: https://reactnative.dev/
- MapLibre React Native: https://maplibre.org/maplibre-react-native/docs/setup/getting-started/

## 2. Confirmed platform direction

### 2.1 React Native

- **Does:** Builds a native Android and iOS application from a shared UI codebase.
- **Why needed:** The product is a mobile maps client with native GPS, files, and sensors.
- **Alternatives:** Native Android only, Flutter, fully native iOS and Android.
- **Advantages:** Shared TypeScript codebase, large ecosystem, native module path.
- **Limitations:** Native map, routing, and file access still need native modules. Performance must be measured.
- **Licensing:** MIT.
- **Compatibility:** Must match the Expo SDK chosen in Phase 1.
- **Integration:** Application UI and orchestration layer.

### 2.2 Expo

- **Does:** Provides the React Native toolchain, config plugins, and managed native project generation.
- **Why needed:** Confirmed development framework.
- **Alternatives:** Bare React Native without Expo.
- **Advantages:** Faster setup, config plugins, EAS build path.
- **Limitations:** Expo Go cannot load custom native code. MapLibre React Native is not part of the Expo SDK and cannot run in Expo Go.
- **Licensing:** MIT for the Expo SDK.
- **Compatibility:** Development builds are required once native map libraries are added.
- **Integration:** `expo-dev-client`, config plugins, and native rebuilds after native dependency changes.

Official Expo guidance: a development build is the project's own version of Expo Go and can include any native library. See https://docs.expo.dev/develop/development-builds/introduction/.

### 2.3 TypeScript

- **Does:** Adds static types to application code.
- **Why needed:** Confirmed language. Map, location, and package contracts need shared types.
- **Alternatives:** JavaScript only.
- **Advantages:** Safer contracts between modules.
- **Limitations:** Types do not replace runtime validation of packages and GPS values.
- **Licensing:** Apache-2.0.
- **Compatibility:** Use the TypeScript version supported by the chosen Expo template.
- **Integration:** All application source. The Phase 1 spike uses TypeScript.

## 3. Recommended mapping technologies

### 3.1 MapLibre React Native — recommended, requires validation

- **Does:** Renders interactive maps with MapLibre Native on Android and iOS.
- **Why needed:** The product needs a map renderer that can display OpenStreetMap-derived vector tiles and local offline packages without depending on Google Maps Platform.
- **Why preferred over Google Maps:** Google Maps Platform terms prohibit bulk download, offline storage, and scraping of Google Maps content, including map tiles and imagery. An offline-first product cannot be built on that restriction. Sources: https://cloud.google.com/maps-platform/terms and https://developers.google.com/maps/documentation/tile/policies
- **Alternatives:** MapTiler mobile SDKs, Mapbox Maps SDK, native MapLibre without the React Native wrapper, Google Maps SDK for online-only use.
- **Advantages:** Open-source renderer, style-based vector maps, documented Expo config plugin, OfflineManager APIs, local MBTiles discussion and native MBTiles support in MapLibre Native.
- **Limitations:** Requires a development build. Current getting-started docs state React Native >= 0.80, Android API >= 23, and new architecture only from MapLibre React Native v11. Demo tiles are for development, not production. Large local MBTiles files have community reports of loading problems and must be validated on device.
- **Licensing:** MapLibre is open source. Map data and styles have separate licenses.
- **Compatibility:** Must be tested against the chosen Expo SDK, new architecture, and Android devices. Re-check the official Expo setup page before implementation: https://maplibre.org/maplibre-react-native/docs/setup/expo/
- **Integration:** Config plugin, native rebuild, local style JSON, local tile sources.

Verified on 2026-12-30 from official MapLibre React Native docs:

- The package cannot be used with Expo Go.
- After install, the config plugin must be added and the app rebuilt.
- Production apps must provide their own style and tiles, or a provider such as Stadia Maps or MapTiler.

Emulator spike on 2026-12-30: `@maplibre/maplibre-react-native` 11.5.2 rendered `mbtiles://` local vector tiles in an Expo SDK 58 Android development build. Physical-device validation is still required.

### 3.2 OpenStreetMap — recommended data source

- **Does:** Provides community geographic data for roads, places, buildings, and land use.
- **Why needed:** Legal, worldwide, extractable source for Pakistan and later countries.
- **Alternatives:** Commercial map datasets, government open data where licensed.
- **Advantages:** ODbL data, Geofabrik country extracts, broad tooling.
- **Limitations:** Completeness varies. OSMF public tile servers and Nominatim are not a production offline backend.
- **Licensing:** ODbL. Attribution required. Derivative databases must remain under ODbL. https://www.openstreetmap.org/copyright
- **Compatibility:** Raw `.osm.pbf` is not directly rendered by the mobile map. It must be converted.
- **Integration:** Data pipeline input, not a runtime API.

Geofabrik Pakistan extract, observed 2026-12-30: `pakistan-latest.osm.pbf` was listed at 152 MB. That figure is the raw extract size on that date, not a tile package size. https://download.geofabrik.de/asia/pakistan/

### 3.3 OpenMapTiles — recommended schema

- **Does:** Defines a vector tile schema and tooling path from OSM to map tiles.
- **Why needed:** Gives MapLibre a predictable set of layers such as transportation, water, building, and place.
- **Alternatives:** Shortbread, Protomaps basemap schema, custom schema.
- **Advantages:** Documented schema, Planetiler profile, common MapLibre styles.
- **Limitations:** Schema and cartographic design require attribution. Generated tiles still inherit OSM ODbL duties.
- **Licensing:** Code BSD 3-Clause; cartographic design CC-BY 4.0. Attribution example: `© OpenMapTiles © OpenStreetMap contributors`. https://github.com/openmaptiles/openmaptiles/blob/master/LICENSE.md
- **Compatibility:** The mobile style must match the generated schema.
- **Integration:** Offline tile generation, not a phone runtime dependency.

### 3.4 Vector tiles

- **Does:** Store geometry and attributes that the client draws with a style.
- **Why needed:** Smaller, restylable, rotatable maps compared with pre-rendered images.
- **Alternatives:** Raster tiles.
- **Advantages:** One dataset can support multiple styles. Labels can rotate. Zoom is smoother.
- **Limitations:** The device must render the style. Glyphs and sprites must be available offline.
- **Licensing:** Format is open; content license follows the source data.
- **Compatibility:** MapLibre Native renders vector tiles.
- **Integration:** Primary street-map format.

### 3.5 Raster tiles

- **Does:** Store pre-drawn map images or imagery.
- **Why needed:** Satellite imagery and some hillshade products are raster.
- **Alternatives:** Vector-only street maps.
- **Advantages:** Simple display of photographs or pre-rendered maps.
- **Limitations:** Larger storage, fixed style, weaker label rotation.
- **Licensing:** Depends on the image source.
- **Compatibility:** MapLibre can display raster sources.
- **Integration:** Satellite and optional raster overlays.

### 3.6 MBTiles — recommended primary package candidate

- **Does:** Stores a tileset in one SQLite file.
- **Why needed:** Offline maps need a single transferable, verifiable package instead of millions of loose files.
- **Alternatives:** PMTiles, MapLibre offline region database, folder of tiles.
- **Advantages:** Documented spec, SQLite container, supported by Planetiler output, readable by MapLibre Native through `mbtiles://`.
- **Limitations:** One file is one tileset. TMS row numbering differs from XYZ. Large files need device validation. Spec: https://github.com/mapbox/mbtiles-spec/
- **Licensing:** Spec use is unrestricted. Tile contents keep their own license.
- **Compatibility:** MapLibre Native can open local MBTiles. React Native loading path, file location, and large-file behaviour require a Phase 1 spike.
- **Integration:** Downloaded map, imagery, or terrain packages.

PMTiles is a serious alternative for local files. MapLibre Native documents `pmtiles://` for local and remote archives, and also documents that PMTiles sources do not support offline pack downloads or caching. Because TerraNav needs downloadable offline packages, MBTiles remains the primary candidate until a spike compares both. See [19-ARCHITECTURAL-DECISION-RECORDS.md](19-ARCHITECTURAL-DECISION-RECORDS.md) ADR-007.

### 3.7 Planetiler — recommended generation tool, requires validation

- **Does:** Generates vector tiles from OSM and related sources into MBTiles or PMTiles.
- **Why needed:** Pakistan OSM data must be converted before the phone can render it offline.
- **Alternatives:** Classic OpenMapTiles toolchain, Tilemaker, commercial tile generation.
- **Advantages:** OpenMapTiles profile, single-machine generation, documented output formats.
- **Limitations:** Planet-scale generation needs substantial RAM and disk. Country generation still needs a build machine. Since later Planetiler versions, output format is chosen by the output filename.
- **Licensing:** Check the current Planetiler license at implementation time.
- **Compatibility:** Pipeline tool, not a mobile dependency.
- **Integration:** Phase 1 data spike. https://github.com/onthegomap/planetiler

## 4. Recommended device and storage technologies

### 4.1 SQLite — recommended

- **Does:** Local relational storage.
- **Why needed:** Saved places, markers, tracks, settings, package registry, and possibly search indexes.
- **Alternatives:** Other embedded databases, key-value stores.
- **Advantages:** Mature, file-based, available through `expo-sqlite`, also the container format of MBTiles.
- **Limitations:** Not a substitute for a map renderer. Large tile blobs do not belong in the application settings database.
- **Licensing:** SQLite is public domain.
- **Compatibility:** `expo-sqlite` is an Expo SDK package. Confirm FTS5 availability in the chosen build if search uses FTS.
- **Integration:** Application data store. Map packages remain separate files.

Official docs: https://docs.expo.dev/versions/latest/sdk/sqlite/ and https://sqlite.org/fts5.html

### 4.2 Platform location APIs — recommended

- **Does:** Provide latitude, longitude, accuracy, altitude, speed, bearing, and timestamps.
- **Why needed:** GPS positioning is a core offline feature.
- **Project note:** The owner brief mentions native Android `LocationManager`. Android also provides the Fused Location Provider through Google Play services. The application must be able to obtain GNSS positions without internet. Whether the first implementation uses `expo-location`, `LocationManager`, or a custom native module is **unresolved** and requires validation.
- **Alternatives:** Direct GNSS NMEA access, third-party location libraries.
- **Advantages:** `expo-location` is documented, permission-aware, and works with Expo config plugins.
- **Limitations:** Background location has Android and iOS restrictions. `expo-location` background behaviour still needs a development build on iOS and careful Android foreground-service setup. Fused location may blend GNSS with network signals.
- **Licensing:** Platform APIs. Google Play services terms apply if the fused provider is used.
- **Compatibility:** Physical-device airplane-mode testing is mandatory. Emulators are not sufficient proof of GNSS.
- **Integration:** Location module. See [07-GPS-LOCATION-ARCHITECTURE.md](07-GPS-LOCATION-ARCHITECTURE.md).

Official docs:

- https://docs.expo.dev/versions/latest/sdk/location/
- https://developer.android.com/develop/sensors-and-location/location/permissions
- https://developer.android.com/develop/sensors-and-location/location/background

### 4.3 Device sensors and compass — recommended

- **Does:** Read magnetometer and related sensors for heading.
- **Candidate:** `expo-sensors` Magnetometer.
- **Limitations:** Compass accuracy depends on calibration and magnetic interference.
- **Compatibility:** Documented as available in Expo Go, but the map stack still requires a development build.
- **Source:** https://docs.expo.dev/versions/latest/sdk/magnetometer/

### 4.4 Download management — requires validation

- **Does:** Download large packages, report progress, resume, and store files.
- **Candidates:** Expo file and background task APIs, platform download managers, a custom native downloader.
- **Limitations:** Large country packages, process death, and background restrictions must be tested. No package is selected yet.
- **Integration:** Download module. Must verify checksums after transfer.

## 5. UI styling and components

### 5.1 Tailwind CSS v4 + Uniwind — owner-requested

- **Does:** Lets the app UI use Tailwind utility classes in React Native through `className`.
- **Why needed:** The project owner requested Tailwind CSS with Uniwind for TerraNav UI styling.
- **Alternatives:** React Native `StyleSheet`, NativeWind, Tamagui, Unistyles.
- **Advantages:** Tailwind v4 workflow, Metro plugin setup, free MIT Uniwind package, documented Expo support.
- **Limitations:** This is React Native styling, not browser CSS. Uniwind supports Tailwind 4 only. Dynamic class names built from string interpolation are not detected. Map cartography is not styled by Tailwind.
- **Licensing:** Tailwind CSS is MIT. Free Uniwind is MIT and may be used commercially. Uniwind Pro is optional and paid.
- **Compatibility:** Validate against the Expo SDK chosen for the project. Free Uniwind can run in Expo Go, but TerraNav map features still require a development build because of MapLibre. The spike uses Expo SDK 58, Tailwind CSS 4.3.5, and Uniwind 1.14.1, including Uniwind chrome on the Android development build.
- **Integration:** `global.css` imports `tailwindcss` and `uniwind`. Metro config wraps with `withUniwindConfig`. The CSS file is imported from the app component, not from the root register file.
- **Sources:** https://docs.uniwind.dev/quickstart · https://docs.uniwind.dev/pro-version · https://uniwind.dev/

### 5.2 HeroUI Native — free, proposed component library

- **Does:** Provides reusable React Native UI components such as buttons, inputs, dialogs, and sheets.
- **Why considered:** The owner asked for shadcn-like reusable components. HeroUI Native is the mobile library built on Tailwind v4 and Uniwind.
- **Cost:** Free and open source under Apache License 2.0. Official FAQ: https://heroui.com/docs/native/getting-started
- **Paid extra:** HeroUI Pro / Mobile Hero is optional and not required.
- **Alternatives:** React Native Reusables, custom components on Uniwind, Tamagui.
- **Limitations:** Not shadcn/ui itself. shadcn/ui is a web React library. HeroUI Native needs peer packages such as Reanimated, Gesture Handler, Safe Area, and SVG. Some overlays need extra native modules. Compatibility with the chosen Expo SDK must be rechecked at install time.
- **Decision state:** Free to use. Adoption as the project component library is proposed, and it is not installed in the Phase 1 spike.
- **Sources:** https://heroui.com/docs/native/getting-started · https://github.com/heroui-inc/heroui-native · https://docs.heroui.com/docs/native/getting-started/styling

MapLibre style JSON remains the map styling system. Tailwind, Uniwind, and HeroUI style the app chrome around the map.

## 6. Routing, search, imagery, and state

### 6.1 Offline routing — unresolved, Valhalla preferred for evaluation

See [08-OFFLINE-NAVIGATION-ARCHITECTURE.md](08-OFFLINE-NAVIGATION-ARCHITECTURE.md).

| Engine | License | Offline mobile reality |
|---|---|---|
| Valhalla | MIT | Official docs describe tiled data for memory-constrained and offline devices. A third-party `valhalla-mobile` library exists. React Native binding is not verified. |
| OSRM | BSD-2-Clause | Strong server engine. Mobile offline use requires custom C++ embedding. No official React Native offline SDK. |
| GraphHopper | Apache-2.0 | Official README states offline routing is no longer officially supported. |

Valhalla: https://valhalla.github.io/valhalla/  
OSRM: https://project-osrm.org/  
GraphHopper: https://github.com/graphhopper/graphhopper

### 6.2 Offline search — unresolved

Photon, Nominatim, and Pelias are server geocoders. They are useful as references and possibly as build-time tools. They are not assumed to run inside the phone. The mobile candidate is a compact regional index, likely SQLite FTS plus structured place records. Public Nominatim must not be the production search backend. https://operations.osmfoundation.org/policies/nominatim/

### 6.3 Satellite imagery — unresolved

Requires a provider whose license allows the intended display and, for offline use, download and storage. Google imagery is excluded. Copernicus Sentinel data is open but medium resolution and not a street-level substitute for Google Earth. See [10-SATELLITE-TERRAIN-AND-3D-MAPS.md](10-SATELLITE-TERRAIN-AND-3D-MAPS.md).

### 6.4 3D and terrain — unresolved datasets

Terrain can use a digital elevation model such as SRTM or Copernicus DEM, subject to current license review. 3D buildings need height or level attributes and a renderer mode that low-end devices can disable.

### 6.5 State management — unresolved

Candidates include local React state plus context, Zustand, or another small store. The choice should follow actual screen and offline-state complexity. No library is selected.

## 7. Compatibility rules

1. Do not assume Expo Go support.
2. After adding a native module, rebuild the development client.
3. Re-read official docs at the start of Phase 1. Do not rely only on this 2026-12-30 snapshot.
4. Validate on a physical Android device.
5. Record the exact Expo SDK, React Native, MapLibre, and Android versions used in the spike.
6. If a recommended library fails validation, write a new decision record. Do not silently substitute a different architecture.

## 8. Technologies that must not be used as shortcuts

- Google Maps SDK as the offline map foundation
- Google Earth or Google satellite tile download
- `tile.openstreetmap.org` prefetch or offline archives
- Public Nominatim autocomplete or bulk geocoding
- Unlicensed commercial imagery mirrors

## 9. Stack summary

| Component | Proposed technology | State |
|---|---|---|
| Mobile application | React Native | Confirmed direction |
| Framework | Expo development builds | Confirmed direction, native builds required |
| Language | TypeScript | Confirmed direction |
| UI styling | Tailwind CSS v4 + Uniwind | Owner-requested |
| UI components | HeroUI Native | Free; adoption proposed |
| Map rendering | MapLibre React Native | Emulator spike rendered local MBTiles; physical device still required |
| Geographic data | OpenStreetMap | Recommended |
| Vector schema | OpenMapTiles | Recommended |
| Offline packaging | PMTiles for downloaded regions | Emulator rendered a downloaded Lahore PMTiles file; MBTiles remains readable for older installs |
| Local database | SQLite / expo-sqlite | Recommended, validate |
| GPS | Platform location APIs / expo-location spike | Foreground spike only; ADR-014 unresolved |
| Routing | Valhalla | Preferred evaluation candidate, unresolved |
| Search | Local geocoding index | Unresolved implementation |
| Compass | Native sensors / expo-sensors | Recommended, validate |
| State management | To be evaluated | Unresolved |
| Downloads | Internet extract of the selected city, state, or country | Emulator Lahore download validated; Punjab and Pakistan sizes estimated; TerraNav-owned host still open |
| Region list | `country-state-city` | Emulator listed Pakistan states and Punjab cities |
| Satellite | Separately licensed provider | Unresolved |
| Terrain / 3D | Licensed DEM and building data | Unresolved |
