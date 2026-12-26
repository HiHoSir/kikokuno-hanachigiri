# Shirotae equipment implementation plan

> **For agentic workers:** Use superpowers:executing-plans. Follow tests first.

**Goal:** Make actual actor-specific gear and tint only Shirotae's normal attack.
**Architecture:** Extend the common equipment data and shop's region filter. Migrate old saves without consuming gear, and pass an optional tint into the existing brush renderer.
**Tech Stack:** Node test, ES modules, Three.js existing renderer.
**Spec:** docs/superpowers/specs/2026-12-26-shirotae-equipment-design.md

## Plan
- [x] Add failing purchase/actor/default-slot/old-save/FX palette tests, preserve regressions for common gear and inventory.
- [x] Implement equipment definitions, actor/region constraints, old-save migration, equipment UI labels and existing brush tint.
- [x] Register furigana and refresh module version links; run full regression and build, then browser verification of the shop and joined party.
- [ ] Publish via GitHub connector with expected main SHA, verify CI/Pages. No battle-camera change.

Local evidence: 888 tests passed, build passed. WebKit mobile portrait actual shop purchase and personal gear screen, wide combat canvas isolated original pink (494 pixels) and pinwheel green (475 pixels); no page errors. The existing shop ruby runtime dictionary handles the new terms; general regeneration has pre-existing unrelated unresolved readings, so the generated table is unchanged. Battle camera and enemy-size blobs unchanged.
