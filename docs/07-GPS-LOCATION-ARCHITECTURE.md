# 07 — GPS Location Architecture

**Document ID:** DOC-07  
**Audience:** GPS and navigation developers, mobile developers, testers  
**Last updated:** 2026-12-30  
**Status:** Proposed architecture. A foreground `expo-location` spike exists. ADR-014 is still unresolved.

Related: [Requirements](02-PRODUCT-REQUIREMENTS.md) · [Navigation](08-OFFLINE-NAVIGATION-ARCHITECTURE.md) · [Privacy](14-SECURITY-AND-PRIVACY.md) · [Testing](16-TESTING-AND-QUALITY-ASSURANCE.md) · [Contracts](20-API-AND-DATA-CONTRACTS.md)

---

## 1. Purpose

This document explains how TerraNav obtains and uses device position. GPS positioning is independent of map downloads and independent of internet connectivity, within the limits of the device, sky view, and operating system.

## 2. GPS and GNSS

**GPS** is the United States satellite navigation system. Phones commonly use **GNSS**, which can include GPS and other constellations such as GLONASS, Galileo, and BeiDou, depending on the device.

The phone estimates position from satellite signals. That estimate does not require a map tile server or a geocoding server.

The project brief uses “GPS” as the user-facing term. Internally, documentation uses GNSS when the distinction matters.

## 3. GPS positioning versus internet-based location

| Method | Needs internet? | Typical inputs | Notes |
|---|---|---|---|
| GNSS | No | Satellite signals | Works in airplane mode on many devices if location remains enabled. Time to first fix can be long. |
| Wi-Fi positioning | Often yes, or a cached database | Nearby access points | Can work indoors. Not a satellite fix. |
| Cellular positioning | Network dependent | Cell towers | Coarse. Not available as a precise offline method. |
| Fused location | May use any of the above | GNSS, Wi-Fi, cell, sensors | Convenient, but the source may be mixed. |
| Last known location | No new signals | Cached OS value | May be stale. Must be labelled if shown. |

Internet can improve time-to-fix through assisted data on some devices. Lack of internet does not by itself disable GNSS. The application must still handle devices, OS settings, or airplane-mode combinations where location is limited.

The product must not describe a network-derived point as a precise GPS fix.

## 4. Location fields

The location module should expose, when the platform provides them:

| Field | Meaning |
|---|---|
| Latitude | North-south position in decimal degrees |
| Longitude | East-west position in decimal degrees |
| Altitude | Height, usually above a platform-defined reference, not survey-grade |
| Accuracy | Estimated horizontal uncertainty in metres |
| Altitude accuracy | Estimated vertical uncertainty when available |
| Speed | Ground speed when available |
| Bearing | Direction of travel when available |
| Timestamp | Time of the fix |
| Source quality | Fresh GNSS, fused, last known, or unknown |

Coordinates are display data and map-camera data. They are not uploaded by default.

## 5. Permissions

Location is a runtime permission.

Android:

- Foreground use needs coarse or fine location while the app is in use.
- Android 10+ background use needs `ACCESS_BACKGROUND_LOCATION` in addition to foreground location.
- Android 11+ requires background location to be requested separately. The user often must choose “Allow all the time” in settings.
- Google Play restricts background location to core functionality with a declaration.

Official sources:

- https://developer.android.com/develop/sensors-and-location/location/permissions
- https://developer.android.com/develop/sensors-and-location/location/background
- https://support.google.com/googleplay/android-developer/answer/9799150

Proposed permission policy:

1. Request foreground location when the user asks to show position, track, or navigate.
2. Do not request background location at first launch.
3. Request background location only if a later feature, such as locked-screen navigation or background recording, truly needs it.
4. If permission is denied, keep maps usable.

`expo-location` documents foreground and background permission APIs and Android foreground-service configuration. The Phase 1 spike uses `expo-location` for a foreground fix. That spike does not accept ADR-014. See ADR-014.

## 6. Foreground tracking and background location

**Foreground tracking** runs while the user is actively using the map, recording, or navigating with the screen available. This is the default.

**Background location** continues when the app is not visible. It is restricted by the OS, more expensive in battery, and more sensitive for privacy.

Expo location docs state that background location stops if the user terminates the app, and Android vendor behaviour after removing an app from recents varies.

Phase 1 and Phase 3 should prove foreground tracking first. Background navigation or recording is a later decision.

## 7. Fix acquisition and updates

```mermaid
stateDiagram-v2
  [*] --> PermissionUnknown
  PermissionUnknown --> Denied: user denies
  PermissionUnknown --> LocationDisabled: permission granted but OS location off
  PermissionUnknown --> Searching: permission granted and location on
  Searching --> FixAcquired: valid update
  Searching --> Unavailable: timeout or provider error
  FixAcquired --> Degraded: poor accuracy or signal loss
  Degraded --> FixAcquired: signal recovers
  FixAcquired --> Searching: updates restart
  Denied --> [*]
```

Proposed behaviour:

- Show “searching” until a usable update arrives.
- Use last known location only as a temporary labelled hint.
- Publish updates at a rate suited to the mode.
- Stop updates when no location feature needs them.

## 8. Update intervals and battery

| Mode | Proposed update character |
|---|---|
| Map browse | Moderate interval, stop when idle if the user is not following position |
| Follow me | More frequent updates |
| Journey recording | Frequent enough to draw a useful path |
| Navigation | Frequent updates while guidance is active |

Exact intervals must be measured. High-rate GNSS is expensive. Battery saver and background limits on Android 8+ can reduce update frequency.

## 9. Location loss and poor signal

The application should handle:

- Sudden accuracy drop
- Tunnel, urban canyon, or dense tree cover
- Indoor use
- User disabling location mid-session
- Mock or spoofed locations if detectable, without claiming security-grade detection

When signal is lost, keep the last good point visually distinct, show degraded accuracy, and do not invent movement.

## 10. Indoor limitations

GNSS is unreliable indoors. The product will not promise indoor blue-dot accuracy. Search, saved places, and manual map inspection remain available.

## 11. Compass versus GPS bearing

- Compass heading comes from device sensors and works while standing still.
- GPS bearing is direction of travel and is meaningful mainly while moving.
- Navigation camera modes must define which source they use.

## 12. Testing requirements

GPS acceptance requires a physical device. Tests must include:

- Permission grant and deny
- Location services off
- Airplane mode with location on
- Outdoor fix
- Indoor degraded fix
- App background and return, if background support is in scope

See [16-TESTING-AND-QUALITY-ASSURANCE.md](16-TESTING-AND-QUALITY-ASSURANCE.md).

## 13. Open decisions

- `expo-location` versus Android `LocationManager` versus fused provider
- Minimum accuracy accepted for recording and navigation
- Whether altitude is shown in the first GPS screen
- Background location scope
- Handling of approximate-only location permission
