# TerraNav

TerraNav is an offline-first maps and GPS navigation application planned for React Native and Expo. The product goal is street mapping similar to Google Maps, plus geographical exploration similar to Google Earth, with a strong requirement that core mapping, positioning, search, and later navigation continue to work without internet connectivity.

The initial geographic focus is Pakistan. The architecture is intended to support additional countries and regions later.

## Current stage

**Phase 1 map spike is in progress.**

The app is an Expo SDK 58 development build with MapLibre React Native. It does not include a default installed city map. If no city map is installed, the app opens Settings. Settings lets the user search and select a city, then install that city's street tiles, labels, and marketplace tiles from packages included with the app. After install, the map opens offline and shows live latitude and longitude.

Search, routing, and a production package host are not implemented. A physical Android GNSS test is still required. Phase 1 is not complete.

## Run the map spike

City MBTiles files and the download catalog are generated locally and are not stored in Git. Install the Planetiler Windows launcher under `tools/planetiler/`, then generate the city packages and catalog:

```bash
npm install
npx uniwind generate-artifacts --css ./global.css --dts ./uniwind-types.d.ts
npm run tiles:cities
npm run catalog:build
npx tsc --noEmit
npm run android
```

`npm run android` needs the Android SDK and a running emulator or USB device. MapLibre cannot run in Expo Go. `npm run catalog:build` also packs the city files into `assets/offline/` so Settings can install a selected city without a local catalog server.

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
