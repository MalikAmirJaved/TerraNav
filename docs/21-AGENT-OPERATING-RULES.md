# 21 — Agent Operating Rules

**Document ID:** DOC-21  
**Audience:** Every AI agent  
**Last updated:** 2026-12-30  
**Authority:** Mandatory collaboration and execution rules

Related: [START HERE](00-START-HERE.md) · [Roles](22-AGENT-ROLE-DEFINITIONS.md) · [Handoff](23-AGENT-HANDOFF-PROTOCOL.md) · [Status](18-IMPLEMENTATION-STATUS.md) · [ADRs](19-ARCHITECTURAL-DECISION-RECORDS.md)

---

## 1. Mandatory rules

1. Read [00-START-HERE.md](00-START-HERE.md) before working.
2. Read relevant architecture documents before changing implementation.
3. Never assume undocumented functionality exists.
4. Never invent project completion status.
5. Never silently change architectural decisions.
6. Never introduce new dependencies without justification.
7. Never ignore Expo and React Native compatibility.
8. Never introduce internet dependencies into features required to work offline.
9. Never use Google Maps or Google Earth imagery in violation of licensing.
10. Never duplicate existing functionality.
11. Never modify unrelated modules.
12. Follow established naming conventions.
13. Keep TypeScript types consistent.
14. Handle errors explicitly.
15. Consider low-end Android devices.
16. Protect user location information.
17. After every code change, check `docs/` and update any document the change makes inaccurate.
18. Update implementation status only with evidence.
19. Never claim testing was successful without actually running tests.
20. Never commit or push changes unless explicitly instructed.

## 2. Additional project rules

21. Do not start application implementation unless the task and the project owner explicitly allow it.
22. Do not use OSM public tile servers or public Nominatim for production offline features.
23. Do not mark an ADR `ACCEPTED` without recorded approval.
24. Do not treat Expo Go as a valid runtime for MapLibre or other unsupported native modules.
25. Do not publish unmeasured download sizes, battery figures, or performance numbers as facts.
26. Inspect the repository before describing what exists.
27. If documents conflict, follow the authority order in [00-START-HERE.md](00-START-HERE.md) and record the conflict.

## 3. Before implementation

Every agent must:

1. Understand the task.
2. Identify relevant documentation.
3. Inspect existing implementation.
4. Identify dependencies.
5. Identify potential conflicts.
6. Explain its implementation plan.

If implementation has not been approved, stop after the plan and report that coding is blocked.

## 4. After implementation

Every agent must:

1. Summarize changed files.
2. Explain implementation decisions.
3. Report tests actually performed.
4. Report remaining issues.
5. Check `docs/` after the code change and update every affected document.
6. Identify follow-up dependencies.
7. Write a handoff using [23-AGENT-HANDOFF-PROTOCOL.md](23-AGENT-HANDOFF-PROTOCOL.md).

## 5. Documentation-only tasks

If the task is documentation:

- Create or edit Markdown only.
- Do not initialize Expo, install packages, or add source code.
- Do not change implementation status of application features.
- Preserve useful existing documentation instead of replacing it blindly.

## 6. Dependency rule

A new package needs:

- Purpose
- Why existing modules are insufficient
- Expo and React Native compatibility evidence
- License
- Offline impact
- Native rebuild impact

Record the choice in an ADR if it changes architecture.

## 7. Completion

An agent task is complete only when the requested work, documentation updates, evidence, and handoff are done. Partial hidden work is not completion.
