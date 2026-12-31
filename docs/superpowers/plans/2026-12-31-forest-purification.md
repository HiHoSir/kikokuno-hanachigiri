# Forest Purification Implementation Plan
> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.
**Goal:** Same real forest before and after purification, first as private QA.
**Architecture:** One regional atmosphere controller, preserve geometry and collision, blend fog/lights and moving bounded smoke; QA state independent of story and not shipped before approval.
**Tech Stack:** Existing Three.js, Node test, Playwright.
**Spec:** docs/superpowers/specs/2026-12-31-forest-purification-design.md
## Global Constraints
- Existing terrain, gates, camera, sacred cedar, vegetation and saved state unchanged. No new global rendering pass.
- Keep route and characters readable. Dark/clear mutually reversible; preserve exact original clear light, sky, fog.
- Preview only, no fake story completion or public change before visual approval.
## Tasks
- [ ] Test scene atmosphere switching: original fog/lights restored; fog darkens and moves; no changes to ground or walkability. Run red.
- [ ] Implement mountForestAtmosphere(scene,height) with setCorruption(0..1), update(t,hero); wire forest stage and QA-only entry. Run tests.
- [ ] Real landscape/portrait at identical camera and positions, both forest zones, inspect contrast; correct if obscured. Preserve original assets. Report images for review.
- [ ] After visual and story approval connect persistent contract completion, ritual, ambience, foreshadowing; separate tests, full regression/build/archive/CI, physical iPhone not claimed.
