# 14 — Security and Privacy

**Document ID:** DOC-14  
**Audience:** Security reviewers, developers, testers  
**Last updated:** 2026-12-30

Related: [GPS](07-GPS-LOCATION-ARCHITECTURE.md) · [Database](11-DATABASE-AND-LOCAL-STORAGE.md) · [Licensing](26-LICENSING-AND-ATTRIBUTION.md) · [Requirements](02-PRODUCT-REQUIREMENTS.md)

---

## 1. Privacy principle

TerraNav is a location application. Location history, saved places, and tracks can reveal home, work, worship, health, and daily routine. The default rule is:

**The application does not transmit GPS coordinates to external servers unless a feature explicitly requires it and the user authorizes that action.**

Core map viewing, GPS display, search, saved places, tracks, and offline routing have no such requirement.

## 2. Location privacy

- Collect location only for a feature the user is using.
- Show why permission is needed at the moment of request.
- Keep precise history on the device by default.
- Provide delete actions for tracks, history, places, and markers.
- Do not use location for advertising.
- Do not include precise coordinates in analytics, crash breadcrumbs, or download logs.

## 3. Permission management

- Request the minimum permission for the current feature.
- Foreground location is the default.
- Background location requires a later explicit product decision, a clear disclosure, and platform-compliant request flow.
- If permission is denied, explain the impact and keep unrelated features available.
- Recheck permission when returning from system settings.

## 4. Background tracking

Background tracking and locked-screen navigation are sensitive. They need:

- A core-feature justification
- Visible ongoing indication, such as a foreground-service notification on Android
- A user control to stop
- Play policy review before store release

Until that design is accepted, documentation assumes foreground use.

## 5. Local data protection

- Store databases and packages in application-private storage.
- Do not export tracks to public folders unless the user chooses share or export.
- Protect debug builds from shipping with verbose location logging.
- Evaluate OS backup rules so sensitive history is not copied unintentionally. This is an open implementation decision.

Encryption beyond platform file protection is unresolved. If added, key management must be documented.

## 6. Data retention

Retention periods are not yet approved. Until they are:

- Saved places and markers remain until the user deletes them.
- Tracks remain until the user deletes them.
- Raw location history, if implemented, needs an explicit retention setting and a conservative default.

## 7. Download integrity

- Download only from the project catalog or another approved host.
- Verify checksums before install.
- Reject mismatched sizes or manifests.
- Use HTTPS for catalog and package transfer.
- Do not execute downloaded content. Packages are data, not code.

A checksum detects corruption and casual tampering. Signed manifests are a recommended later hardening step.

## 8. Third-party map data

Third-party data can create privacy and legal risk:

- Online tile or geocoding requests can reveal the viewed area.
- Public OSMF services are not appropriate production backends and also receive request metadata.
- Licensed providers must be reviewed for logging and retention.

Offline packages reduce runtime disclosure of viewport and search queries.

## 9. Secrets

Core offline use should not need API keys. If a future licensed online provider requires a key:

- Do not commit secrets.
- Do not put secrets in documentation examples as real values.
- Restrict keys by platform where the provider allows it.

## 10. Logging and diagnostics

Local diagnostics may record package IDs, error codes, and permission state. They must not record a continuous precise track unless the user enabled journey recording. If crash reporting is added later, it needs a privacy review before any location field is included.

## 11. Security review triggers

A security review is required before:

- Adding any network call that can include location or search text
- Enabling background location
- Adding export, share, or sync
- Adding a new third-party SDK
- Store release
