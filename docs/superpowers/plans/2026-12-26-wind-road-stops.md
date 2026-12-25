# Wind road stops Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans; steps use checkbox syntax.

**Goal:** Keep a continuous street with three optional places to discover, replenish, and learn.

**Architecture:** Shared atlas-coordinate stop footprints, path grading, obstacles, encounter exclusions. Scene decoration within current chunks and lazy reused NPC meshes. Integrate loot and tea choices with existing inventory/dialogue. No camera or map transitions.

**Tech Stack:** Three.js, browser JavaScript ES modules, Node test runner, Chromium/WebKit Playwright.

**Spec:** docs/superpowers/specs/2026-12-26-wind-road-stops-design.md

## Global constraints
- Existing main street/bridge/path heights away from stop footprints and old western field unchanged.
- Whole wide world continues one scene. No new shadow/reflection/render pass; use existing architecture and foliage/rock meshes.
- Current 3D NPC models and furi; no new faces; no new quest gating or checkpoint.
- No purchase without choosing an option; use bag and existing price for dumpling; tea 6両 recovers at most 30 HP/8 技, not above max.

## Review Focus
- Both direction paths remain open; ramps and platforms have actual floor; colliders match physical objects.
- Full bag, empty wallet, full HP/MP, cancel, repeatedly open chest, old save.
- Mobile choices don't advance dialogue accidentally.
- No encounter near resting NPC or on side ledges; no expensive global redraw.

### Task 1: Common stop model and route safety
- [ ] Write tests for WIND_STOPS, walkable approaches, land heights, solid footprint blocking, main route unchanged.
- [ ] Run RED. Add game/wind-road-stops.mjs, integrate wind-field-model.mjs and wind-field.mjs; test GREEN.
### Task 2: Scene and NPCs
- [ ] Tests for stop meshes by name, shared grounds and accessible chest, same scene, no extra lights; then use existing lakeCarpentry and rock library; lazy existing NPC models with no walk duplication. 
- [ ] Run tests and inspect concept/build.
### Task 3: Loot, tea, story and interface
- [ ] RED tests for repeat/full chest, paid rest, cancellation, shop inventory & max cap, ruby. 
- [ ] Integrate loot-locations.mjs, wind-field-text.mjs, app.mjs, index.html, QA starts; test.
### Task 4: Verification and release
- [ ] npm test / archive/build on full CI; Chromium and WebKit walk through stops, interact and verify changes; publish only with verified results. 
