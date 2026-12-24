# Graphics stage 5: preserve the painted woodland, remove unused work
Approved in the five-phase graphics plan on December 25. No new artwork, placement, density, collision, lighting, camera, water, sky, render target, or quality reduction. Keep exact ground blend weights and existing triplanar thresholds.

Ground texture sampling currently evaluates both grass and dirt even at a full-weight endpoint, and samples forest floor even at zero forest cover. Skip only zero-contribution reads; keep all blended samples. Preserve the original slope projections; calculate explicit gradients before divergent branches for stable mip selection. Distant canopy uses the same explicit-gradient approach without changing its weights. Prefer these shader changes to baking several maps into a lower-resolution texture or cutting plant counts, which would change the approved image.

Forest placement performs linear exclusion scans over existing trees and already selected candidates. A spacing-sized spatial grid limits checks to neighboring cells; preserve strict distance, candidate RNG, sort order, placement metadata and limits. No per-frame indexing.

Verify exact placement against the old algorithm, terrain masks/geometry and shader output across flat/sloped surfaces and texture-blend endpoints, then full test/build and browser checks. Sample counts are algorithmic; phone frame-rate improvements require device measurement.
