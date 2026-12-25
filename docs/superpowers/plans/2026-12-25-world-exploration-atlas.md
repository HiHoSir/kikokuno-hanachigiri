# World exploration atlas implementation
> Implement with the existing prototype, no canonical game map replacement.
**Goal:** Approved geographic silhouettes and expedition route in playable 3D.
**Architecture:** Extract/simplify original author-approved artwork's land boundary at coherent scale; sample the same coastline, hills, rivers, lakes, progression and roads for both rendering and collision; stream chunk resources.
**Spec:** docs/superpowers/specs/2026-12-25-world-exploration-atlas-design.md
- [x] RED: model checks approved broad geographic layout, lake crossing, west→wind bridge, no pre-stage bypass, ship/air gate, wrapped sea, landmark reachability.
- [x] GREEN: coastal topology, relocated routes and docks, shared terrain incl natural ridges/water, playable area; verify all route legs.
- [x] Reuse 3D scene and standard field pose; adapt lake, river, storm and map overlay to the new earth model. Keep shared assets/camera.
- [x] Verify current model tests (8), JS syntax and sampled actual terrain.
- [ ] Verify full CI/browser/build, document remaining visual quality polish, preserve previous commit rollback, publish and verify.
