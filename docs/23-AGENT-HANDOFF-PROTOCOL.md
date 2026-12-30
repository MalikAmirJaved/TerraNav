# 23 — Agent Handoff Protocol

**Document ID:** DOC-23  
**Audience:** All agents and the project manager  
**Last updated:** 2026-12-30

Related: [Operating rules](21-AGENT-OPERATING-RULES.md) · [Roles](22-AGENT-ROLE-DEFINITIONS.md) · [Status](18-IMPLEMENTATION-STATUS.md)

---

## 1. Purpose

Agents must be able to continue each other's work without previous chat history. Every completed or paused task ends with a handoff in the format below.

## 2. Required handoff format

```text
Task ID:
Assigned agent:
Task objective:
Relevant files:
Existing context:
Work completed:
Files modified:
Tests performed:
Remaining work:
Known risks:
Next recommended action:
```

Field rules:

- **Task ID:** stable ID from the project manager, or a documented temporary ID.
- **Assigned agent:** role name.
- **Relevant files:** documentation and, later, source files actually used.
- **Existing context:** current phase, related FRs, ADR IDs, and blockers.
- **Work completed:** facts only.
- **Files modified:** exact paths.
- **Tests performed:** actual commands or procedures, or `None`.
- **Remaining work:** concrete next items.
- **Known risks:** licensing, compatibility, data, or privacy risks discovered.
- **Next recommended action:** one clear next step and suggested role.

## 3. Independent work without conflict

1. The project manager assigns non-overlapping file ownership for parallel work.
2. Shared files such as `18-IMPLEMENTATION-STATUS.md`, `19-ARCHITECTURAL-DECISION-RECORDS.md`, and `00-START-HERE.md` have a single writer at a time.
3. Agents do not edit another role's in-progress files unless the handoff transfers ownership.
4. If two tasks need the same module, the second task waits or works from a written contract.
5. Documentation conflicts are reported, not overwritten silently.

## 4. Documentation ownership

| Document class | Owner |
|---|---|
| START HERE, status, roadmap | Project Manager |
| Architecture, ADRs, technology | Architect |
| Map data architecture | Maps Data Agent, reviewed by Architect |
| GPS and navigation architecture | GPS and Navigation Agent, reviewed by Architect |
| Database model | Database Agent |
| UI guidelines | UI/UX Agent |
| Test strategy | Testing Agent |
| Privacy and security | Security Review Agent |
| Agent rules and handoff | Project Manager, with Architect review |

The owner updates the document. Other agents propose changes in the handoff.

## 5. Coordination requirements

- Start work only after reading the latest handoff and status.
- After every code change, check `docs/` and update any affected document in the same task, or assign that update.
- Status changes require evidence listed in the handoff.
- Review agents return findings with severity and file references.
- A blocked task stays `BLOCKED` with the blocker named.

## 6. Example

```text
Task ID: P0-DOC-001
Assigned agent: Architect
Task objective: Establish documentation foundation
Relevant files: docs/00-START-HERE.md, docs/05-SYSTEM-ARCHITECTURE.md
Existing context: Phase 0, no application code
Work completed: Proposed architecture documented
Files modified: docs/05-SYSTEM-ARCHITECTURE.md
Tests performed: None. Documentation review only.
Remaining work: Owner review of proposed ADRs
Known risks: MapLibre local MBTiles loading unverified
Next recommended action: Project owner reviews Phase 0 docs and approves or changes proposed decisions
```
