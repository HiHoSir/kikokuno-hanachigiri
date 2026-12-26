# Wind chapter implementation plan

> **For agentic workers:** Use superpowers:executing-plans or superpowers:subagent-driven-development; steps use checkbox syntax.

**Goal:** Introduce bridge-side villages, Shirotae's earlier recruitment, a continuous horizon bridge crossing, and the wind chapter.
**Architecture:** Existing western world, shared local map and room/interaction logic, existing GLBs and encounter engine; story state separate from geometry. Preserve old saves and all preceding regions.
**Tech Stack:** Three.js / JavaScript modules, Node tests, mobile Chromium and WebKit.
**Spec:** docs/superpowers/specs/2026-12-26-wind-chapter-design.md

## Global Constraints
AGENTS.md; approved artwork first. Keep main and previous asset versions. No changes to global or battle camera; no extra water reflection pass. Common entry lines, object-level fading, NPC conversation, equipped character inventory.

## Review Focus
- Existing saves on either side of bridge; no invalid position or silent new story flags.
- Both village accesses and each door reachable in both orientations; entrances visible and no character duplication.
- Shirotae arrives before any tengu battle; rank growth independent and party state persisted.
- Bridge side angle reversible in both directions and same control mapping; no battle camera changes.
- Gear UI and transactions must handle two characters, inadequate funds, full individual bags and compare/equip decisions.

## Stage 1: settlements
- [ ] Layout test: six near-village plots, five far-village plots (including workshop), distinct doors, walkable loop, exits and entry points.
- [ ] Implement near village first, using actual field approach at wind atlas approx (190.5,113) and the already-authored approach roads; use physical layout/local view, no forced intermediate map on continuous world road.
- [ ] Verify rendered door approaches in vertical and horizontal view, common NPC conversations, appropriate signage, no encounters. Integrate actual rooms with common room-entrances and shared shop functions; far village next.
- [ ] Verify save, resume, exit and return, then publish with screenshots.

## Stage 2: story state and party
- [ ] Tests for no clue / clue / return / recruit / permit transitions, repeatable conversations, earlier optional meetings, saved state and old saves.
- [ ] Wire rumor and Shirotae joining to existing tenyo-shirotae-story.mjs and tenyo-shirotae.mjs; independent heart thresholds and carried items; actual animation, party UI and shared combat.
- [ ] Confirm rank1 -> rank10 fast without modifying Hizuki, no duplicated NPC after recruitment, and gear can be prepared before battle.

## Stage 3: horizon bridge 
- [ ] Tests for no camera changes outside bridge and in battle, smooth two-way entry/exit, side-on axis, correct input, near rail occlusion, and gate locked until priestess flag.
- [ ] Implement approved bridge camera via walking-camera.mjs shared frame, using physical bridge footprint and choosing open ocean side; same scene and collision.
- [ ] Screenshots both orientations at bridge midpoint and ends, and enter/leave/movement tests.

## Stage 4: tengu and resolution
- [ ] Present tengu concept before model creation.
- [ ] Use common combat and project-approved Flower Bond process. First conversation and encounter at bridge midpoint; repeat safe/death recovery; wind ritual and instrument. Follow approved later story script.
- [ ] Verify end-to-end including pre- and post-join saves, return route, gate, boss, economy, scenery and device performance.
