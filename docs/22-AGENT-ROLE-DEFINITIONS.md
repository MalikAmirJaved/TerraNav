# 22 — Agent Role Definitions

**Document ID:** DOC-22  
**Audience:** Project manager and all agents  
**Last updated:** 2026-12-30

Related: [Agent index](agents/README.md) · [Operating rules](21-AGENT-OPERATING-RULES.md) · [Handoff](23-AGENT-HANDOFF-PROTOCOL.md)

---

## 1. Purpose

This document summarizes agent roles. The detailed role files in `docs/agents/` are authoritative for day-to-day work.

Every role must follow [21-AGENT-OPERATING-RULES.md](21-AGENT-OPERATING-RULES.md).

## 2. Role summary

| Role | Mission | Detailed file |
|---|---|---|
| Project Manager | Coordination, roadmap, dependencies, assignments, progress | [agents/project-manager-agent.md](agents/project-manager-agent.md) |
| Architect | System architecture, technology decisions, module boundaries, technical risk | [agents/architect-agent.md](agents/architect-agent.md) |
| Mobile Developer | React Native, Expo, TypeScript, integration, native compatibility | [agents/mobile-developer-agent.md](agents/mobile-developer-agent.md) |
| Maps Data | OSM, vector tiles, MBTiles, datasets, downloads, offline storage | [agents/maps-data-agent.md](agents/maps-data-agent.md) |
| GPS and Navigation | Positioning, tracking, coordinates, routing, navigation, compass, background location | [agents/gps-navigation-agent.md](agents/gps-navigation-agent.md) |
| Database | SQLite, local storage, models, migrations, indexing, integrity | [agents/database-agent.md](agents/database-agent.md) |
| UI/UX | Interface, navigation experience, map controls, consistency, accessibility | [agents/ui-ux-agent.md](agents/ui-ux-agent.md) |
| Testing | Strategies, automated tests, offline and GPS scenarios, regression | [agents/testing-agent.md](agents/testing-agent.md) |
| Security Review | Privacy, permissions, data security, location protection, dependency security | [agents/security-review-agent.md](agents/security-review-agent.md) |
| Code Review | Quality, architecture compliance, performance, type safety, regression risk | [agents/code-review-agent.md](agents/code-review-agent.md) |

## 3. Shared required reading

Every role reads:

1. [00-START-HERE.md](00-START-HERE.md)
2. [18-IMPLEMENTATION-STATUS.md](18-IMPLEMENTATION-STATUS.md)
3. [21-AGENT-OPERATING-RULES.md](21-AGENT-OPERATING-RULES.md)
4. [23-AGENT-HANDOFF-PROTOCOL.md](23-AGENT-HANDOFF-PROTOCOL.md)
5. Its own role file
6. The architecture documents named in that role file

## 4. Boundary rule

If a task crosses roles, the project manager splits it or names a lead. Agents do not silently take another role's ownership. Review roles may comment on any area but do not rewrite implementation unless assigned.

## 5. Required role-file sections

Each role file defines mission, responsibilities, scope, restrictions, required reading, inputs, expected outputs, collaboration rules, and completion criteria.
