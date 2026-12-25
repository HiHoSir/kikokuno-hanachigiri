# Roadside camera implementation plan

**Goal:** walk continuously into the same shared village viewpoint near optional roadside sites.

**Architecture:** Pure spatial blending of the two approved rigs using physical site bounds; no custom rig. App reads the same projection-bearing for exploration controls, sprites and sound. Battle base remains exact. 
**Tech Stack:** JavaScript, Three.js, existing Node/Playwright checks.
**Spec:** docs/superpowers/specs/2026-12-26-roadside-camera-design.md

- [ ] RED: region center and approach exactly shared local lens; field away/bridge unchanged, battle unchanged; finite/continuous position, heading, FOV both device ratios; cape terrain ray check.
- [ ] GREEN: shared function game/wind-road-camera.mjs; use it in app for only existing wide-region normal exploration, keep gamespace and pose unchanged outside.
- [ ] Verify Node tests plus actual browser walking both ways, camera endpoint/route-fade/scene loads/position, actual dialogue and visibility. Add debug probe(s); public full CI before claim.
