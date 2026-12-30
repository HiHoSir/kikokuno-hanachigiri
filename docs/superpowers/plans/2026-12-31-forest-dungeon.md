# Forest Dungeon Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** 承認された複雑な森と実寸の神域、広域の三入口を実装し、間伐の物語の二つの発見を可能にする。
**Architecture:** 既承認図の座標を局所世界メートルへ変換し、歩行・橋・物理占有・描画が同じ配置を使用する。A/Bは同一forest-dungeon、Cはforest-sanctum、共通の接触線遷移／室外探索カメラ・保存。広域は既存地形・通過路を維持し入口を道から枝分かれさせる。
**Tech Stack:** ES modules, Three.js, node:test, Playwright.
**Spec:** docs/superpowers/specs/2026-12-31-forest-thinning-design.md (07:21 user approval)

## Global constraints
元の海岸線・渡航・村・草鞋の噂と一度限りの遭遇・貝殻・御神木の専用形状と九尾GLB保存。道以外も探索可。共通 localExplorationPose と contact-line。2Dの描画から物理判定を作らない。未承認ボスの姿・具体的報酬・火章拡張は対象外。iPhone実機の結果は未測定。
## Review Focus
- A/B間の双方向全分岐、2橋と斜面・物理占有、川で泳げない。
- Cの実寸と広域縮景の違い、既存尺度とカメラ。
- セーブ旧データの緑地/広域地点から復帰可能、追加sceneで保存往復。
- 足洗い神社・貝殻・船・木工集落の既存通行回帰。
- new forest scene shape, actual browser portrait/landscape, no excessive scene cost.
### Task 1: Walkable terrain data
Files: game/forest-dungeon-layout.mjs; tests/opening/forest-dungeon.test.mjs.
- [ ] Test A/B all paths and bridge entrance edges, water blocked except decks, off-road walkable, actual props and bank height.
- [ ] Implement FOREST_DUNGEON, FOREST_SANCTUM, FOREST_LOCAL_GATES; forestLocalHeight/forestLocalTerrain/forestLocalWalkable/walkForestLocal/forestLocalRoutes. Authored graph positions based on approved 1300x1570 image; local around 50x67m, scaled fixed coordinates. Two bridge decks with linear graded ends and rail physical margin; world entry points off the existing main paths.
- [ ] Test 3 transition arrival points by existing world walkable and contact-line, saved position validation. Commit.
### Task 2: Scenes and common integration
Files: game/forest-dungeon-scene.mjs, forest-landscape-scene.mjs, forest-region.mjs, wind-field-model.mjs, app.mjs, map-transitions.mjs, suspend.mjs, opening-encounters, related camera/zone tests.
- [ ] Add geometry/actual scene regression: independent terrain, stream water, two deck meshes, thin cedars/ground, bright gap, fallen wood, shrubs, old work site, actual sacred tree and shrine (no hollow). Scale field proxy down from full-scale model w/ actual footprint; preserve original tree source.
- [ ] Connect renderer, movement, local camera, save/load, compass, party, field entry/exit using common patterns. No silent fallback to Sawane.
- [ ] Verify scene walkability/rendering in both directions and prior regional QA. Commit.
### Task 3: Discovery events and QA
- [ ] Two observations with handled flags in any order, repeat safe, dialogue with both heroes; sacred approach interacts naturally with findings. No unapproved boss depiction or reward. Common furigana.
- [ ] Browser A/B/C, both bridges, vertical/horizontal view, saved old/new state, offroad, terrain density contrast; full npm test/build + Pages CI; publish only verified content.
