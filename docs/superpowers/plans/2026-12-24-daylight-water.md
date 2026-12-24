# Daylight Water Implementation Plan
> **For agentic workers:** implement this plan task-by-task with test-first verification.
**Goal:** Shared blue-sky and cloud reflections across outdoor water.
**Architecture:** A reusable sky reflection GLSL function samples the existing cached panorama. Bind the same texture and phase for all eligible materials at scene construction; a lightweight opaque sea shader complements existing transparent water.
**Tech Stack:** Three.js GLSL, Node test.
**Spec:** docs/superpowers/specs/2026-12-24-daylight-water-design.md
## Global Constraints
No new reflection render pass/target; do not change gameplay geometry, depth/alpha, camera, or indoor/cave lighting. Maintain CPU fallback.
## Review Focus
- Sky material and reflected cloud share exact texture and phase.
- Cave and waterfall do not acquire outdoor reflection.
- Cloned Sawane brook material binds identically.
- Sea remains opaque even where no modeled seabed exists.
- Sea and vista surfaces use the common material, not separate flat tint.
## Task 1: Shared reflection
- [x] Test texture identity, phase, eligibility, opacity and shader integration (tests/opening/daylight-water.test.mjs).
- [x] Run tests to reproduce missing shared reflection.
- [x] Implement shared binding and simple sea shader; integrate with outdoor water.
- [x] Check tests, inspect actual WebGL portrait and landscape, run full tests/build/archive.
- [ ] Publish to main and verify Pages.

Verification: 582 tests passed; build/archive passed; actual WebGL2 landscape world and portrait Sawane/pier review completed without shader errors. Physical iPhone performance not measured.
