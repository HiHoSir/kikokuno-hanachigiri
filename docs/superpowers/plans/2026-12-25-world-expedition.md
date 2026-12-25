# World Expedition Implementation Plan
> **For agentic workers:** Use superpowers:executing-plans.
**Goal:** Playable 3D world-ring prototype, and no-random-encounter exploration debug.
**Architecture:** Authored island coastline data, shared height and travel rules, chunked 3D terrain and common field camera.
**Tech Stack:** Three.js, JavaScript, Node tests, Playwright.
**Spec:** docs/superpowers/specs/2026-12-25-world-expedition-design.md
- [x] RED: world terrain, foot / ferry / boat / air progression, wrap and final-island gate tests.
- [x] GREEN: world-expedition-model.mjs and data, shared placement and chunk terrain.
- [x] Independent preview scene and UI, standard world camera/input, actual Hizuki, debug stage controls. 
- [x] RED/GREEN: exploration debug config and encounter suppression, link from debug menu.
- [x] Chromium browser walk / ferry / sea / air / final gate and portrait-landscape check. Node route and wrap tests, build.
- [ ] Verify full CI, WebKit and Pages separately.
