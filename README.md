# TerraNav

TerraNav is an offline-first maps and GPS navigation application planned for React Native and Expo. The product goal is street mapping similar to Google Maps, plus geographical exploration similar to Google Earth, with a strong requirement that core mapping, positioning, search, and later navigation continue to work without internet connectivity.

The initial geographic focus is Pakistan. The architecture is intended to support additional countries and regions later.

## Current stage

**Hello World Expo scaffold is in place.**

The repository contains the project knowledge base and a React Native Expo TypeScript app that currently shows a Hello World screen styled with Tailwind CSS v4 and Uniwind.

Maps, GPS, downloads, search, routing, and local databases have **not** been implemented. Expo Go is enough for this Hello World screen. MapLibre still requires a development build later.

Do not treat the Hello World scaffold as map or navigation completion.

## Run the Hello World app

```bash
npm install
npx uniwind generate-artifacts --css ./global.css --dts ./uniwind-types.d.ts
npx tsc --noEmit
npm run web
```

`npm start` opens the Expo developer menu. A physical Android or iOS device was not used for the Hello World check.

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

Continue from the Hello World scaffold into the Phase 1 technology validation spike: Expo development build, MapLibre rendering, local MBTiles loading, and offline GNSS coordinate display on a physical Android device.

See [docs/17-DEVELOPMENT-ROADMAP.md](docs/17-DEVELOPMENT-ROADMAP.md).
