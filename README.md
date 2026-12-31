# TerraNav

TerraNav is an offline-first maps and GPS navigation application planned for React Native and Expo. The product goal is street mapping similar to Google Maps, plus geographical exploration similar to Google Earth, with a strong requirement that core mapping, positioning, search, and later navigation continue to work without internet connectivity.

The initial geographic focus is Pakistan. The architecture is intended to support additional countries and regions later.

## Current stage

**Phase 1 map spike is in progress.**

The app is an Expo SDK 58 development build with MapLibre React Native. It does not include a default installed map. If no street map is installed, the app opens Settings. Settings uses `country-state-city` so the user can search and select any country, then a state or city, or the whole country. Download fetches that area from the internet, stores a local PMTiles map, and then the map opens offline with live latitude and longitude.

Search, routing, and a production package host owned by TerraNav are not implemented. A physical Android GNSS test is still required. Phase 1 is not complete.

## Run the map spike

Map label glyphs are packed locally and are not stored in Git. Generate the catalog so `assets/offline/map-labels.zip` exists:

```bash
npm install
npx uniwind generate-artifacts --css ./global.css --dts ./uniwind-types.d.ts
npm run catalog:build
npx tsc --noEmit
npm run android
```

`npm run android` needs the Android SDK and a running emulator or USB device. MapLibre cannot run in Expo Go. The first map download needs internet. After the selected area is stored, map viewing does not need a catalog server.

Expo web only shows a message that the native map requires a development build.

## Where to start

Every human contributor and every AI agent must start here:

**[docs/00-START-HERE.md](docs/00-START-HERE.md)**

That document explains project scope, current status, documentation authority, and the rules for changing architecture or implementation.

## Documentation map

| Area | Entry document |
|---|---|
| Project entry point | [docs/00-START-HERE.md](docs/00-START-HERE.md) |
| Product vision | [docs/01-PROJECT-OVERVIEW.md](docs/01-PROJECT-OVERVIEW.md) |
| Requirements | [docs/02-PRODUCT-REQUIREMENTS.md](docs/02-PRODUCT-REQUIREMENTS.md) |
| Technology | [docs/04-TECHNOLOGY-STACK.md](docs/04-TECHNOLOGY-STACK.md) |
| Architecture | [docs/05-SYSTEM-ARCHITECTURE.md](docs/05-SYSTEM-ARCHITECTURE.md) |
| Offline maps | [docs/06-OFFLINE-MAP-DATA-ARCHITECTURE.md](docs/06-OFFLINE-MAP-DATA-ARCHITECTURE.md) |
| Roadmap and status | [docs/17-DEVELOPMENT-ROADMAP.md](docs/17-DEVELOPMENT-ROADMAP.md), [docs/18-IMPLEMENTATION-STATUS.md](docs/18-IMPLEMENTATION-STATUS.md) |
| Agent rules | [docs/21-AGENT-OPERATING-RULES.md](docs/21-AGENT-OPERATING-RULES.md) |
| Agent roles | [docs/agents/README.md](docs/agents/README.md) |
| Licensing | [docs/26-LICENSING-AND-ATTRIBUTION.md](docs/26-LICENSING-AND-ATTRIBUTION.md) |

## Important constraints

- Core map viewing, GPS positioning, and later offline search and routing must work without internet after the required data is on the device.
- Google Maps and Google Earth imagery must not be downloaded, cached, or redistributed.
- OpenStreetMap data is open, but OpenStreetMap public tile servers must not be used for offline prefetch.
- MapLibre React Native requires an Expo development build. Expo Go is not sufficient.
- Licensing, native compatibility, and offline package sizes must be validated before production claims.

## Next step

Repeat the Phase 1 spike on a physical Android device: confirm a fresh GNSS fix in airplane mode, then record the result before marking Phase 1 complete.

See [docs/17-DEVELOPMENT-ROADMAP.md](docs/17-DEVELOPMENT-ROADMAP.md).
