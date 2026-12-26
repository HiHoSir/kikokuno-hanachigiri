# Bridge village implementation plan
> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans.
**Goal:** Adopt a separate scene with entry/exit contact gates.
**Architecture:** Existing atlas positions in local scene, shared line crossings, explicit save migration, separate field proxy.
**Tech Stack:** JavaScript ES modules, Three.js.
**Spec:** docs/superpowers/specs/2026-12-26-bridge-village-separation.md
- [ ] Write failing route, barrier, room and save tests, then implement map model and migration.
- [ ] Preserve existing terrain and scene assets; separate village renderer and field proxy, reuse local camera.
- [ ] Connect actual app and QA debug entrance; add WebKit route tests and check full suite.
