# Village and cave directional shadows

> User approved the actual 3D shadow preview but requested no new shadows on the broad field, including the wind extension; continue expanding the world after this task.

**Goal:** Add genuine light-space cast shadows to the existing lake village, earth village and clay dungeon using their actual static scenery.

**Architecture:** One cached directional shadow map per active local scene, using the existing directional light (no second light). Reuse its depth map in the existing painted-ground material: no duplicate ground rendering, no reflection/refraction pass, no geometry/texture/camera changes. Select static meshes by explicit scene role, including alpha-tested trees; moving characters retain their established contact shadows. Cave lighting stays dim and its existing torch-lit areas attenuate the directional shadow. Fixed camera-side light direction, bounded coverage and snapped refresh as the hero crosses a grid cell. CPU fallback and broad field remain untouched.

- [x] Test eligible areas, caster/receiver classification, camera-side direction, refresh and torch attenuation.
- [x] Implement `game/local-directional-shadow.mjs`, bind after the local scene completes scenery setup, update before rendering. Preserve depth caster for batched foreground fading without altering the visible geometry.
- [x] Verify actual WebGL village/dungeon scenes in portrait/landscape and existing broad-field source/preview, run targeted tests and full CI before Pages release.

Local checks: 40 targeted tests passed. Actual WebKit rendering verified lake, earth, and clay in the main entry, with real finite shadow matrices and idle update count unchanged. The wind field reports off. Extra cave-wall test used the final shared uniforms. Full CI and Pages remain pending.
