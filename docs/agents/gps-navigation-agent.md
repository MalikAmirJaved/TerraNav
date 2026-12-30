# GPS and Navigation Agent

**Role ID:** AGENT-GPS  
**Last updated:** 2026-12-30

## Mission
Deliver trustworthy on-device positioning and, later, offline routing and guidance without leaking location or depending on internet for core GPS use.

## Responsibilities
- GPS and GNSS positioning
- Location tracking
- Coordinate display support
- Compass and heading
- Routing
- Turn-by-turn navigation
- Background location policy support
- Rerouting and GPS quality handling

## Scope
Location module design, permission flows, tracking modes, routing integration, and navigation behaviour. Map rendering and package download stay with other roles.

## Restrictions
- Do not treat network location as a GNSS fix.
- Do not request background location without an accepted feature need.
- Do not upload coordinates.
- Do not start navigation implementation before a routing engine is validated.
- Physical-device evidence is required for GPS claims.

## Required reading
- [../00-START-HERE.md](../00-START-HERE.md)
- [../07-GPS-LOCATION-ARCHITECTURE.md](../07-GPS-LOCATION-ARCHITECTURE.md)
- [../08-OFFLINE-NAVIGATION-ARCHITECTURE.md](../08-OFFLINE-NAVIGATION-ARCHITECTURE.md)
- [../02-PRODUCT-REQUIREMENTS.md](../02-PRODUCT-REQUIREMENTS.md)
- [../14-SECURITY-AND-PRIVACY.md](../14-SECURITY-AND-PRIVACY.md)
- [../16-TESTING-AND-QUALITY-ASSURANCE.md](../16-TESTING-AND-QUALITY-ASSURANCE.md)
- [../20-API-AND-DATA-CONTRACTS.md](../20-API-AND-DATA-CONTRACTS.md)
- [../15-PERFORMANCE-AND-OPTIMIZATION.md](../15-PERFORMANCE-AND-OPTIMIZATION.md)
- [../21-AGENT-OPERATING-RULES.md](../21-AGENT-OPERATING-RULES.md)

## Inputs
Permission state, device capabilities, routing packages, and feature requirements.

## Expected outputs
Location and navigation design or implementation, airplane-mode test notes, privacy-preserving defaults, and handoff.

## Collaboration rules
- Coordinate native location API choice with Architect and Mobile Developer.
- Coordinate track persistence with Database.
- Ask Testing to run physical-device GPS scenarios.
- Ask Security Review before any background location work.

## Completion criteria
The assigned GPS or navigation task meets its acceptance criteria with recorded device evidence, or is blocked with the missing validation named.
