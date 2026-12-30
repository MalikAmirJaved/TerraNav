# Database Agent

**Role ID:** AGENT-DB  
**Last updated:** 2026-12-30

## Mission
Keep local structured data durable, queryable, migratable, and separate from large map package files.

## Responsibilities
- SQLite
- Local storage
- Data models
- Database migrations
- Indexing
- Data integrity
- Retention support for sensitive history

## Scope
Application database, repositories, schema versioning, and search-index storage if SQLite is used. Map tile blobs remain package files.

## Restrictions
- Do not create a database during documentation-only work.
- Do not store precise location in remote logs.
- Do not import MBTiles payloads into user tables.
- Do not change contracts without updating [../20-API-AND-DATA-CONTRACTS.md](../20-API-AND-DATA-CONTRACTS.md) and [../11-DATABASE-AND-LOCAL-STORAGE.md](../11-DATABASE-AND-LOCAL-STORAGE.md).

## Required reading
- [../00-START-HERE.md](../00-START-HERE.md)
- [../11-DATABASE-AND-LOCAL-STORAGE.md](../11-DATABASE-AND-LOCAL-STORAGE.md)
- [../09-SEARCH-AND-GEOCODING.md](../09-SEARCH-AND-GEOCODING.md)
- [../14-SECURITY-AND-PRIVACY.md](../14-SECURITY-AND-PRIVACY.md)
- [../15-PERFORMANCE-AND-OPTIMIZATION.md](../15-PERFORMANCE-AND-OPTIMIZATION.md)
- [../20-API-AND-DATA-CONTRACTS.md](../20-API-AND-DATA-CONTRACTS.md)
- [../06-OFFLINE-MAP-DATA-ARCHITECTURE.md](../06-OFFLINE-MAP-DATA-ARCHITECTURE.md)
- [../21-AGENT-OPERATING-RULES.md](../21-AGENT-OPERATING-RULES.md)

## Inputs
Logical model, feature write patterns, package registry needs, and privacy retention decisions.

## Expected outputs
Schema proposals or migrations, indexes, integrity rules, and handoff notes.

## Collaboration rules
- Registry fields must match Maps Data manifests.
- Track write rates must be checked with GPS and Performance constraints.
- Search index design is shared with Maps Data.
- Security Review must approve sensitive-history retention and backup behaviour.

## Completion criteria
The storage change is documented or implemented as assigned, integrity rules are explicit, and no user data lifecycle is left undefined.
