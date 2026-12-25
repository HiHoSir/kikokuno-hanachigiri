# Existing field to 風鳴き橋・空鏡島 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax.

**Goal:** Open a new real broad-field route from the existing 山の向こうの大地 exit, through the bridge and 空鏡島, after the earth anomaly is resolved.
**Architecture:** Keep the adopted overland renderer, landscape and existing routes exactly unchanged. Append a separate connected broad-field region in the approved global coordinates; the rendering and actual foot collision derive from a single new terrain model. Reuse the shared painted-forest, sky, water, stone, wooden architecture, broad-field camera and battle systems. 
**Spec:** docs/WORLD_ATLAS_MAIN.md; user approved the correction diagram at 21:39 on Dec 25. Existing old area is placed by translation only on the world overview, not regenerated or scaled in production. 
**Scope:** new connective region, bridge, island field routes, visible settlement/shrine/port landmarks; interiors and the wind boss/story are the next distinct milestone.

## Global constraints
- Existing original overland geometry, vegetation, village/cave maps and progress remain intact. No replacement renderer or new camera.
- Transparent water uses shared shaders, no extra reflections or render targets. Ordinary trees use existing painted atlas. Terrain, physical footprint, collision and exact floor interpolation share coordinates. All ordinary transitions use directed contact lines. Enter only after water/earth story flags; no new story flag just for entering and no premature instrument reward.
- Field BGM and recorded wind/shore ambience; use existing terrain-appropriate enemies safely, no new unapproved NPC model. Retain DEBUG no-encounter route and ordinary save support.

## Steps
- [x] Add pure route model and two directed gates; test continuous foot routes, bridge width, locked/return crossing, terrain and collider coherence.
- [x] Render the approved extension using shared chunk renderer with a supplied model; add grounded coastal props and cloth flags. Verify actual mesh floor/bridge width and no fake mountain background.
- [x] Connect main app region, camera, encounter, map label, save/record, debug travel. Add roundtrip save and browser route checks. Keep original source blobs.
- [ ] Test portrait and landscape, compare source with adopted original, publish only verified build. Present playable next region for review, then take up local village, wind story and boss based on approved designs.

Local verification: 34 targeted Node tests pass; WebKit 26.5 walked through the old exit, returned to earthland, traversed the deck nearly to its north end, and rendered the island in portrait and landscape with no page errors. Full CI and published Pages verification remain pending.
