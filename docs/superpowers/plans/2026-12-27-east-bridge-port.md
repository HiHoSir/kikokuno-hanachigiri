# East bridge port Implementation Plan

**Goal:** 橋守の村・東側を独立村マップとして拡張する。空鏡島の海岸・山地は維持する。
**Architecture:** 既存の風地域の地形座標を共用し、フィールドは入口と簡略模型、村内は共通の家・住民・室内・水面・探索カメラに切り替える。
**Spec:** 2026-12-27の承認済み構造図（入口→広場、民家、宿、船大工、帆船の港）および村規模拡大の指示。
**Constraints:** battle camera and walking-camera unchanged; map transitions contact lines; common NPC and room systems; iPhone Safari performance; real sailing next phase.
- [ ] Test independent route and local layout, door clearance, pier reachability, old saved field location migration.
- [ ] Implement eastern layout, grading, footprint/proxy/entrance, scene reusing actual existing assets.
- [ ] Extend common movement, rooms, audio, marker, save/record and inn routing, no encounter inside.
- [ ] Test in WebKit both orientations, all unit tests, build, then publish.
