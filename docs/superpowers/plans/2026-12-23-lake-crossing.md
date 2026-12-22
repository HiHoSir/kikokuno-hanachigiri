# Lake crossing implementation plan

**Goal:** Let Hizuki board the existing boat only after Mizuchi restores the lake, sail to a walkable opposite-bank landing, investigate the two travelers' trace, and return or continue to the existing east road.

**Architecture:** The lake remains one 3D scene; reuse its hull, pier, terrain, water and camera/character infrastructure. A short scripted voyage moves the real hull and hero, with walking disabled until landing. Existing old saves default to no crossing/clue; White remains unjoined.

## Tasks
- [x] Test restored-only dock access, both directions of travel, boat path through water, east-bank walking and save round trip. Implement shared geometry/route and voyage sampler.
- [x] Reuse pier/hull geometry; carve a gentle path into the existing eastern shore and add a weathered two-petal stone. Use common foliage, terrain and water; clear the landing approach.
- [x] Hook voyage and destination onto existing action, camera, menus and checkpoint controls. Return on same boat; east road exit enters the existing field and return path uses the same landing. Add story clue and White's next progress dialogue.
- [ ] Regenerate furigana, run complete suite/archive/build, visual QA portrait/landscape and publish through GitHub.
