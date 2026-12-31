# 24 — Known Risks and Limitations

**Document ID:** DOC-24  
**Audience:** Project owner, architects, project manager  
**Last updated:** 2026-12-31

Related: [Licensing](26-LICENSING-AND-ATTRIBUTION.md) · [Technology](04-TECHNOLOGY-STACK.md) · [Roadmap](17-DEVELOPMENT-ROADMAP.md) · [ADRs](19-ARCHITECTURAL-DECISION-RECORDS.md)

---

## 1. How to read this document

- **Confirmed limitation:** verified from official policy, platform rules, or current repository state.
- **Risk requiring investigation:** plausible and important, but not yet measured in this project.

## 2. Confirmed limitations

| ID | Limitation | Evidence |
|---|---|---|
| LIM-001 | Google Maps and Google Earth imagery cannot be downloaded or cached for this offline product | Google Maps Platform terms and tile policies |
| LIM-002 | OSM public raster tiles cannot be bulk-downloaded or used for offline city or country features | OSMF tile usage policy |
| LIM-003 | Public Nominatim cannot be the production search backend, and autocomplete against it is forbidden | Nominatim usage policy |
| LIM-004 | MapLibre React Native cannot be used with Expo Go | Official MapLibre React Native Expo docs |
| LIM-005 | OpenStreetMap completeness varies; the product cannot promise survey-grade roads or addresses | OSM data model and community coverage |
| LIM-006 | GNSS is unreliable indoors | Physical GNSS constraint |
| LIM-007 | Android background location is permission-restricted and Play-policy restricted | Android and Play documentation |
| LIM-008 | Phase 1 is incomplete: physical-device GNSS and a cold-start airplane-mode launch are unproven | Emulator spike on 2026-12-30 |
| LIM-009 | Battery and performance figures do not exist. Measured map files include the Islamabad spike MBTiles at 7,213,056 bytes and a downloaded Lahore PMTiles file at 9,214,077 bytes | Measurements on 2026-12-30 and 2026-12-31 |
| LIM-011 | Region downloads currently depend on the public Protomaps daily planet URL, which may change | Protomaps download docs, checked 2026-12-31 |
| LIM-012 | Market and shop markers only show what OpenStreetMap contributors tagged; Protomaps keeps POIs only in zoom-15 tiles, so they appear from zoom 14–15 | Muzaffarabad extract, 2026-12-31: 2 marketplaces |
| LIM-010 | GraphHopper offline routing is no longer officially supported | GraphHopper README |

## 3. Risks requiring investigation

| ID | Risk | Why it matters | Investigation |
|---|---|---|---|
| RISK-001 | Satellite imagery licensing and cost | Offline imagery may be legally or financially unavailable | Provider and counsel review before Phase 5 |
| RISK-002 | Large offline datasets | Country maps, search, routing, and imagery may exceed user storage | Measure Pakistan packages |
| RISK-003 | Android storage limits | Low-end phones may not hold country plus city packages | Device matrix and region sizing |
| RISK-004 | GPS accuracy | Urban canyons and cheap GNSS hardware reduce navigation quality | Outdoor field tests |
| RISK-005 | Background location restrictions | Locked-screen navigation or recording may be limited | Permission and Play review |
| RISK-006 | Battery consumption | GNSS plus map rendering can drain phones quickly | Timed device sessions |
| RISK-007 | Native Expo compatibility | MapLibre, SQLite, location, and future routing bridges may fail on the chosen SDK | Phase 1 development-build spike |
| RISK-008 | Map tile licensing | A hosted tile vendor may forbid offline redistribution | Read provider terms before any hosted download |
| RISK-009 | Offline search dataset size | A rich index may be large or incomplete for Pakistan | Build and measure a regional index |
| RISK-010 | Routing dataset size and integration | On-device graphs and native engines are unproven here | Valhalla or alternative spike |
| RISK-011 | Data update complexity | Users need safe updates without corrupt installs | Design and test update swap |
| RISK-012 | Device memory limitations | Large MBTiles or imagery may fail to open | Physical-device load tests |
| RISK-013 | MapLibre React Native local file loading | Community reports describe large MBTiles issues | Phase 1 spike with real package sizes |
| RISK-014 | Expo SDK churn | SDK 59 was beta on 2026-12-30; compatibility can change | Recheck stable SDK at Phase 1 start |
| RISK-015 | Fused location versus GNSS | A convenience API may depend on network signals | Airplane-mode source validation |
| RISK-016 | Multilingual search | Urdu, English, and transliteration can reduce findability | Search quality review on local queries |

## 4. Product limitations that should be stated honestly

- Offline use requires a prior download.
- GPS needs a usable sky view or other device location capability.
- Routes are only as good as the installed road graph.
- Satellite view may be absent from early releases.
- Terrain elevations are approximate.

## 5. Risk handling rule

A risk stays open until evidence closes it or an ADR accepts a mitigation. Agents must not close RISK items by assumption.
