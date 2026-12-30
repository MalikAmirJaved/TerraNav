# 25 — Deployment and Release Strategy

**Document ID:** DOC-25  
**Audience:** Project manager, mobile developers, testers  
**Last updated:** 2026-12-30  
**Status:** Future planning only. No deployment has been performed.

Related: [Roadmap](17-DEVELOPMENT-ROADMAP.md) · [Testing](16-TESTING-AND-QUALITY-ASSURANCE.md) · [Licensing](26-LICENSING-AND-ATTRIBUTION.md) · [Privacy](14-SECURITY-AND-PRIVACY.md)

---

## 1. Purpose

This document describes how TerraNav may later be built, versioned, and released. It does not authorize a release.

## 2. Development builds

Day-to-day map development uses an Expo development build with `expo-dev-client`. Expo Go is not a map test environment.

Local Android development builds can be produced with the native toolchain. Cloud builds through EAS are an optional later path and require an Expo account. Exact commands will be taken from current Expo docs at implementation time.

## 3. Android artifacts

| Artifact | Use |
|---|---|
| Development APK | Engineering and QA |
| Preview APK | Stakeholder testing |
| Android App Bundle | Play Store production |

iOS artifacts are out of the first delivery path unless ADR-011 changes.

## 4. Versioning

Proposed:

- Application version: semantic version plus Android `versionCode`
- Package version: immutable dataset version per region and package type
- Catalog version: metadata revision

Application updates and map data updates are separate. A user may update maps without updating the app, if compatibility allows.

## 5. Release channels

Proposed channels:

- Development
- Internal preview
- Production

Each channel must use the same offline and licensing rules. Preview builds must not include prohibited imagery or public OSM tile scraping.

## 6. Data package distribution

Packages are data products. Distribution needs:

- HTTPS host
- Catalog metadata
- Checksums
- Versioned URLs or immutable object names
- Attribution metadata
- Rollback to a previous package version

The host technology is undecided. Public OSM tile servers are not a distribution plan.

## 7. Dataset versioning

A Pakistan street package, search package, and routing graph may version independently if the catalog declares compatibility. The app must show installed versions in the download manager.

## 8. Application updates

Application updates follow the chosen store or sideload path. Native module changes require a new binary. Documentation must record the minimum app version for a package if formats change.

Over-the-air JavaScript updates, if later used, cannot replace native MapLibre or routing binaries.

## 9. Rollback strategy

- Keep the previous application release available until the new release is confirmed.
- Keep the previous map package until the new package opens successfully.
- If a catalog entry is bad, withdraw it and leave installed user packages usable.
- Never roll forward by deleting user places or tracks.

## 10. Production testing

Before production:

- Device matrix from [16-TESTING-AND-QUALITY-ASSURANCE.md](16-TESTING-AND-QUALITY-ASSURANCE.md)
- Airplane-mode map and GPS tests
- Permission and privacy review
- Attribution review
- Download, update, and delete tests
- Store listing accuracy, including offline claims

## 11. Current restriction

No APK, app bundle, catalog host, or store listing is to be created during Phase 0 documentation work.
