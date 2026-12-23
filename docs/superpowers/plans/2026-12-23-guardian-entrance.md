# Guardian entrance and instruments Implementation Plan
> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.
**Goal:** Make the approved scene and narrative sequence playable; award elemental instruments after restoration.
**Architecture:** Use chapter flags, existing map stages and common battle, a short non-interactive emergence and cutaway, derived immutable quest inventory.
**Tech Stack:** ES modules, Three.js, node:test.
**Spec:** docs/superpowers/specs/2026-12-23-guardian-entrance-design.md
## Global Constraints
Shared walking camera; all kanji ruby; existing models unchanged; old saves compatible; no new asset source outside approved design.
## Tasks
- [ ] Test automatic trigger, migration, key item inventory and staged appearance; run red.
- [ ] Implement chapter logic and save flag; soil emergence with existing model and small shared geometry; test red→green.
- [ ] Integrate main loop and fade cutaway; existing battle/repair; reward only after completion; menu and ruby.
- [ ] Run full test/build/archive and real game preview in browser; check before conversation, entrance, win, cutaway, item persistence.
## Review focus
No flag, arrival from both routes, saved position beyond line, defeat/retry, old unresolved/resolved saves, no item duplication, cutaway can't move/save, portrait framing.
