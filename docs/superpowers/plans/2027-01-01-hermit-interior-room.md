# Hermit interior room implementation plan

**Goal:** Implement the user-approved tea-room-like hermitage in the existing actual interior renderer without choosing an outdoor location or installing the NPC model/skill event.

**Architecture:** Use the shared home-study compiler, interior scene building, common wall clearance, materials, and walking camera. One source plan owns floor, wall, contact-line and fixture footprints. Keep the tokonoma model and hanging scroll art independent, and retain a safe approach to the future hermit.

**Spec:** 2027-01-01 user-approved revision (Library image libfile_43172bff5fb08191969667c4c933e8b6) and parent integration spec. No outside placement is approved here.

## Contract
- Template ID hermit, scale .018m per plan unit, origin [149,145].
- Main tatami rectangle [24,66,250,200], ten individual full-size tatami with staggered seams and both orientations; wooden support and stone entry. Raised wooden tokonoma [94,24,110,42], side shoji and back shoji; scroll original ink wash on independent wall plane.
- No extra furniture except a low cushion and tea tray; back alcove/fixture footprints not traversable.
- Spawn [149,284]; south doorway [112,186] and threshold [112,266,74,38]. Hermit proposed feet [149,114], interaction approach [149,151].
- Shared renderer/camera and existing route/exit helpers only. No training grant, NPC loader, or outdoor scene changes.

## Tasks
1. Test registry, physical plan coverage, footprint collisions, clear path/spawn/door contact, shared scene geometry and lighting. Verify RED before implementing template.
2. Build plan and fixture geometry: fixed niche, full individual tatami surfaces, real shoji, hanging scroll, cushion and tray. Use existing materials, render batching, wall clearance, no camera override. Verify GREEN.
3. Preserve approved visual and original ink-scroll art; run complete existing test suite and build. Browser-test actual hosted room at phone landscape and portrait via a test harness; move doorway to approach (and back), check camera, collision, screenshots, absence of page errors. Keep provisional NPC absent; parent integration separately.

## Art provenance
- Approved room concept (not runtime background): docs/art/hermit-interior-approved.webp, original Library libfile_43172bff5fb08191969667c4c933e8b6 (SHA-256 8095d1cf1e9c79722c70902f5c4f31ce868531fe7413b6c7beb78277a0fe9a71).
- Independent original ink-wash landscape without lettering/frame: game/assets/hermit-sumi-scroll.webp, 320×480 sRGB, original Library libfile_a4dbc0d24b108191bffe554316c6155f (SHA-256 b21bef20225ade60fff1b25efb01381f7cd874e20699c6a5602330162a3b1821). Only this artwork is used in the runtime, mounted on actual geometry. Generated for this project from a written description, not an existing game image.
- Shared, deterministic indoor wood/tatami/fabric/paper/clay materials from interior-materials.mjs; no new textures except the independent painting.
