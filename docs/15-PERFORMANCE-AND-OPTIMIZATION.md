# 15 — Performance and Optimization

**Document ID:** DOC-15  
**Audience:** Developers, testers, architects  
**Last updated:** 2026-12-30

Related: [Offline maps](06-OFFLINE-MAP-DATA-ARCHITECTURE.md) · [GPS](07-GPS-LOCATION-ARCHITECTURE.md) · [Database](11-DATABASE-AND-LOCAL-STORAGE.md) · [Testing](16-TESTING-AND-QUALITY-ASSURANCE.md) · [Risks](24-KNOWN-RISKS-AND-LIMITATIONS.md)

---

## 1. Purpose

TerraNav must handle large geographic datasets on ordinary Android phones. Performance claims require measurement. This document sets constraints and measurement points, not invented benchmarks.

## 2. Large geographical datasets

- Treat country packages as large until measured.
- Prefer regional and city downloads when a full country package is unnecessary.
- Open only the packages needed for the current viewport and active features.
- Do not load search and routing graphs until those features are used, unless startup measurement shows a better strategy.

## 3. Memory management

- The map renderer owns tile memory caches.
- Avoid copying large package files into JavaScript strings or in-memory buffers.
- Community reports around large local MBTiles loading in MapLibre React Native must be treated as a validation risk, not as a solved path.
- Release location and sensor subscriptions when screens unmount.
- Watch for out-of-memory on low-RAM devices during city zoom or imagery display.

## 4. Tile caching

- Rely on the native renderer cache first.
- Keep ambient cache bounded.
- Do not prefetch huge areas at runtime from a network source as a substitute for packages.
- Clear caches when the user needs storage, without deleting installed packages.

## 5. SQLite optimization

- Index status, track, and search queries.
- Page large lists.
- Write track points in batches if high-rate recording causes jank.
- Keep package registry queries small at startup.
- Vacuum or compact only when measurement shows benefit and the user is not navigating.

## 6. Map rendering

- Use vector street maps as the default.
- Keep style layers necessary, not decorative.
- Disable 3D and imagery by default on constrained devices if needed.
- Measure pan, zoom, and style-load time on physical devices.

## 7. GPS update intervals

Use the mode table in [07-GPS-LOCATION-ARCHITECTURE.md](07-GPS-LOCATION-ARCHITECTURE.md). Do not run navigation-rate updates while the user is only browsing a downloaded city.

## 8. Battery consumption

Battery cost comes mainly from screen, GNSS, map rendering, and background work. Optimization order:

1. Stop unused location and sensors.
2. Avoid unnecessary re-renders of coordinate text and overlays.
3. Keep downloads off the navigation path.
4. Defer package updates to user action or unmetered networks if that setting is later added.

## 9. Background processing

Background downloads and background location have OS limits. Design for interruption. Persist download progress. Do not assume a background job can finish a country package.

## 10. Download resumption

- Store partial files separately from installed packages.
- Resume when the protocol and host support it.
- If resume is unsafe, restart the file and keep the previous installed version.

## 11. Storage management

- Show per-region size.
- Block download when free space is insufficient.
- Delete superseded versions after the new version opens.
- Let the user remove imagery or routing independently if those packages are separate.

## 12. Low-end Android support

Phase 1 must include at least one lower-memory physical device, not only an emulator or flagship phone. Record:

- Device model and RAM
- Android version
- Package opened
- Time to first map frame
- Peak memory if measurable
- Any crash or blank tile behaviour

## 13. Measurement rule

Do not publish performance numbers in product copy or status documents until tests have been run and the device and package are identified.
