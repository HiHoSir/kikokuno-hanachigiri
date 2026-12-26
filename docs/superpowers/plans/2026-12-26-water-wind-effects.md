# Shared Water Edge and Wind Effects Implementation Plan

> For agentic workers: implement in testable steps and verify through the real game entry point.

**Goal:** Apply the approved four-panel concept to existing water and terrain, maintaining current maps and iPhone-friendly rendering.

**Architecture:** A common water-edge implementation samples the actual wet boundary and reuses the Sawane water material family. Outdoor wind effects use the existing coastal wind direction and actual dry path/vegetation samples; no placement or camera changes.

**Spec:** [approved concept](../../art/water-wind-effects-approved.webp) (2026-12-26 10:30 JST).

- [ ] Verify the existing water meshes and actual bank/bed geometry on each area. Implement shared narrow/irregular/lapping waterline with room-specific physical strength, lake and stream restrained; keep Sawane-style transparency, no new reflection/refract pass or render target.
- [ ] Add coastal whitecaps and occasional small mist-free spray only at exposed strong-wind banks/rocks; use existing wind direction and current water levels, remove duplicate wind foam.
- [ ] Add a bounded shared wind air-effect batch: low dust only along dry earth road surfaces, sparse tumbling leaves near vegetation, strong-wind regions only, stable world anchors, reduced motion and culling.
- [ ] Integrate using existing scene update entry points; no new independent viewport/camera, collision, records, progression or animation loop.
- [ ] Validate tests for bank wet side, calm vs wind, river/lake/coast profiles, underwater visibility, wind direction, particle limits, no dust in water/cultivated areas, existing traversal and visual smoke.
- [ ] Compare actual WebKit/Chromium screenshots to approved concept. Report iPhone hardware as unverified unless measured. Publish only after the full current test pipeline passes.
