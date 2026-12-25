# Enemy facing implementation plan
> For agentic workers: use executing-plans, follow test-first.
**Goal:** Stop the frog from visually turning with the battle camera.
**Architecture:** A world-space facing fixed at encounter start, a pure view selector with angular hysteresis, and optional directional textures on the existing enemy Sprite.
**Tech stack:** Three.js, JavaScript modules, transparent WebP, Node test, existing browser smoke.
**Spec:** docs/superpowers/specs/2026-12-25-enemy-facing-design.md
## Constraints
- No camera, player pose, battle timings, collision, boss or world changes. Keep original front, height and contact shadow; only one visible sprite. 
- No directional images for enemies without approved assets. Same anchor, no changing root position due to view selection.
## Tasks
- [ ] Add real actor tests for front/back/left/right, arbitrary headings, hysteresis, exact-degenerate camera/target, recoil/squash/grounding, unchanged legacy/boss path; run red.
- [ ] Create optional texture bank for frog, view selector, direction switch after final camera update; run tests green.
- [ ] Normalize three transparent views to existing frog content-height and ground anchor. Verify art rectangle/collision/size and texture preload.
- [ ] Verify actual encounter in portrait and landscape with debug entry; run npm test, build, git diff --check, publish with CI gated.
