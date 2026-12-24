# Natural mountain ridges Implementation Plan
> Use executing-plans; single implementation in this session. No new dependencies or external services.
**Goal:** Replace isolated conical horizons with a layered, shared natural mountain range and blend the approved tree style.
**Architecture:** One bounded deterministic ridge profile per range; triangulated continuous fore and back slopes with irregular shoulders, texture from existing canopyFinishMaterial. Map configurations preserve geographic boundaries, especially coastline and cave entrance.
**Tech Stack:** JS ES modules, Three.js, Node tests, GitHub Pages.
**Spec:** docs/superpowers/specs/2026-12-24-natural-ridges-design.md
## Global constraints
No playable terrain, collisions, existing trees, camera, UI, water or narrative changes. Use existing canopy material; do not build per-frame or add forest models.
## Steps
- [ ] Add failing tests verifying finite, deterministic continuous ridge mesh, no coincident radial summit, smooth varied crest, all five named outdoor zones use shared mesh at bounded geometry cost, lake entrances and field terrain untouched.
- [ ] Implement shared ridge data in game/natural-ridges.mjs: range-line profile composed of Gaussian peak shoulders plus low-amplitude deterministic waviness; depth profile with rolling asymmetric spurs; geometry 2-3 layers with colors and altitude/slope variation, using canopyFinishMaterial.
- [ ] Replace horizon-building code only in earth-scene, overland-scene, northeast-field-scene, lakeside-scene, scene. Ensure old random sequence in valley remains unchanged. Audit Tenyo / Hanagasumino existing geography and avoid inventing mountains.
- [ ] Run targeted test, full suite, build, archive verification, actual browser scene renders in portrait and landscape; verify mountain visual at earth, lake and field. Distinguish software rendering from phone.
- [ ] Commit through GitHub integration preserving rollback from existing main, verify public source and report.
