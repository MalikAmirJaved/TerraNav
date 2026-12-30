# 13 — UI/UX Design Guidelines

**Document ID:** DOC-13  
**Audience:** UI/UX, mobile developers, testers  
**Last updated:** 2026-12-30

Related: [Features](03-FEATURE-SPECIFICATIONS.md) · [Overview](01-PROJECT-OVERVIEW.md) · [Accessibility requirements](02-PRODUCT-REQUIREMENTS.md) · [GPS](07-GPS-LOCATION-ARCHITECTURE.md)

---

## 1. Design intent

The interface is a mapping tool. The map is the product surface. Controls exist to search, locate, download, inspect, and later navigate. Decoration that does not help those tasks should be omitted.

The interface should be clean, minimal, modern, responsive, accessible, touch-friendly, and optimized for Android phones. It must remain usable outdoors.

UI styling uses Tailwind CSS v4 through Uniwind, as recorded in ADR-016. Screens and shared controls should use Uniwind `className` utilities. React Native `StyleSheet` remains available when a native style override is required.

Reusable controls are proposed to come from free HeroUI Native. That library is not required for the first Hello World screen. Map colours and labels stay in the MapLibre style, not in Tailwind.

## 2. Primary layout

- Full-screen map as the default screen
- Search bar at the top, clear of the status bar
- Compact controls on the trailing edge: location, compass, zoom if needed, layers
- Bottom sheet for place details, search results, downloads, and saved places
- Persistent but unobtrusive attribution
- Status for offline coverage and GPS accuracy

Avoid stacked toolbars, redundant menus, and permanent panels that hide the map.

## 3. Core controls

| Control | Behaviour |
|---|---|
| Search bar | Opens search. Works offline against installed data. |
| Location button | Requests permission if needed, then centres on the user. |
| Compass | Shows heading and optionally enables heading-up mode. |
| Zoom controls | Optional if pinch zoom is reliable. Keep them if testing shows a need. |
| Layer selector | Shows only layers that can actually be displayed. |
| Download manager | Lists catalog and installed regions with size and status. |
| Offline status | Shows offline mode and missing coverage. |
| GPS accuracy | Shows searching, accuracy metres, or unavailable. |

## 4. Android phone layout notes

- Respect status bar, navigation bar, and display cutouts.
- Keep primary controls reachable with one thumb.
- Bottom sheets should have collapsed, half, and expanded states where a flow needs them.
- System back should close a sheet or search before leaving the map.
- Landscape is secondary. Portrait map use is the first layout target.
- Do not depend on hover or precision pointer input.

## 5. Feature surfaces

### 5.1 Download manager
Show region name, size, version, progress, and actions to download, update, or delete. Confirm delete. Warn on low storage.

### 5.2 Saved places and markers
List plus map pins. Creation should take few steps: choose point, name, save.

### 5.3 Navigation interface
When navigation exists, show next manoeuvre, distance, remaining trip summary, and a clear stop action. Do not cover the route with unrelated cards.

### 5.4 Coordinate display
Latitude and longitude must be readable and copyable. Use a consistent decimal format.

## 6. States

Every major surface needs:

- **Loading:** package open, GPS search, download progress
- **Empty:** no saved places, no search results, no downloaded region
- **Error:** permission denied, corrupt package, no route, no fix
- **Offline:** normal operating state, not an error by itself
- **Partial coverage:** map visible only where data exists

## 7. Visual and interaction standards

- Touch targets suitable for phone use, including while walking
- High contrast text over the map, with a scrim if needed
- One primary action per sheet
- Destructive actions confirmed
- No colour-only status
- Support large font sizes without hiding coordinates or manoeuvres
- Respect system reduced-motion settings for camera animations

## 8. Outdoor and low-end constraints

- Prefer readable labels over subtle grey text
- Keep animations short
- Do not require 3D effects for core tasks
- Assume one-handed use on a mid-size Android phone

## 9. Attribution and legal UI

Attribution must remain visible on the map. It must not be hidden behind a toggle as the only way to discover it. Additional license text can live on an about or legal screen.

## 10. Content tone

Use plain language: “Map not downloaded”, “Waiting for GPS”, “Location permission needed”. Do not use marketing claims such as “works everywhere” or “perfect accuracy”.

## 11. Open design decisions

- Exact visual identity and colour tokens
- Whether zoom buttons are always visible
- Urdu localization in the first UI release
- Dark map style availability offline
