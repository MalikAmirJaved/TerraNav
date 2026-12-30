# 16 — Testing and Quality Assurance

**Document ID:** DOC-16  
**Audience:** Testers, developers, reviewers  
**Last updated:** 2026-12-30

Related: [Requirements](02-PRODUCT-REQUIREMENTS.md) · [Features](03-FEATURE-SPECIFICATIONS.md) · [GPS](07-GPS-LOCATION-ARCHITECTURE.md) · [Implementation status](18-IMPLEMENTATION-STATUS.md) · [Agent rules](21-AGENT-OPERATING-RULES.md)

---

## 1. Purpose

This document defines how TerraNav will be tested. No tests have been executed yet because no application exists.

A test is successful only if it was actually run and the result was recorded.

## 2. Test levels

### 2.1 Unit testing
Pure logic: coordinate parsing, bounds checks, manifest validation, checksum comparison, status reducers, and route-instruction formatting.

### 2.2 Integration testing
Module pairs: package registry with file verification, search with a fixture index, location adapter with mocked platform results, map source selection from installed regions.

### 2.3 Device and system testing
Physical Android devices, permissions, GNSS, storage, background limits, and airplane mode.

## 3. Feature test strategies

| Area | Required evidence |
|---|---|
| Map rendering | Installed package opens, pan and zoom work, attribution visible |
| Offline functionality | Same map session in airplane mode with no tile network calls for covered areas |
| GPS | Permission flows, outdoor fix, coordinate display, airplane-mode fix on a physical device |
| Downloads | Progress, interruption, checksum failure, low storage, update, delete |
| Search | Local query, empty result, missing index, coordinate query, reverse lookup |
| Storage | Restart persistence, delete cleanup, migration later |
| Navigation | Offline route, no-route, off-route reroute, stop navigation |
| Battery | Tracking and navigation sessions observed for drain and heat on device |
| Permissions | Deny, approximate if applicable, revoke while running, background if in scope |

## 4. Real-world scenarios

1. Install a city package on Wi-Fi, enable airplane mode, reopen the app, browse the map.
2. In airplane mode, grant location, wait for GNSS, read latitude and longitude.
3. Walk a short outdoor path while recording, then inspect the track offline.
4. Start a download, kill the app, reopen, and confirm the region is not falsely marked installed.
5. Fill storage and attempt another download.
6. Search a local place with mobile data and Wi-Fi disabled.
7. Deny location permission and confirm the downloaded map still opens.
8. Leave coverage of the installed region and confirm the missing-map state.
9. If navigation exists, follow a short route, leave the route, and observe reroute using only local data.
10. Reboot the phone and confirm installed regions and saved places remain.

## 5. Airplane mode rules

Airplane mode is necessary but not always sufficient. Some devices still allow Wi-Fi or GNSS independently. Testers must record:

- Airplane mode on or off
- Wi-Fi on or off
- Mobile data on or off
- Location on or off
- Whether a GNSS fix was obtained

A passing offline map test shows that covered tiles rendered without network. A passing GPS test shows a physical-device fix with internet unavailable.

## 6. Android device matrix

Minimum planned matrix, to be filled with real devices later:

- One current mid-range Android phone
- One lower-memory Android phone
- One newer Android version in the supported range

Emulators can support UI and permission scripting. They cannot prove GNSS quality or real storage performance.

## 7. Download interruption testing

Download tests must include:

- Pause or network loss during transfer
- App kill during transfer
- Corrupt file with a valid-looking name
- Checksum mismatch
- Update while the old package is open
- Delete during an inactive state
- Insufficient free space before and during download

A failed or interrupted download must leave any previously installed package usable.

## 8. Battery and GPS field testing

Battery and GPS tests are observational until baselines exist. Record device, duration, mode, screen state, and whether tracking or navigation was active. Do not convert one short session into a product battery claim.

## 9. Regression

When a feature is completed, its acceptance criteria become regression checks. Map, GPS, and package verification are always regression-critical after Phase 1.

## 10. Bug severity

| Severity | Example |
|---|---|
| Critical | Offline map requires internet; location uploaded unexpectedly; corrupt package installed |
| High | Airplane-mode GPS unusable; download corrupts previous region |
| Medium | Search ranking poor; compass drift |
| Low | Copy or spacing issues |

## 11. Status honesty

Testing agents must report commands or procedures actually run, devices used, and failures. They must not mark FR acceptance complete from a code reading alone.
