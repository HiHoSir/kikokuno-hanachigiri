# Forest Thinning Contrast Implementation Plan — SUPERSEDED

**2026-12-31 07:03 JST**: この計画は旧広域内方式のため実行停止。最新設計の局所構造確認後、新計画に置き換える。

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 雫森の既存地形に、過密人工林と明るい林床を見比べる探索を付ける。
**Architecture:** 既存forest-region の atlas 座標で局所帯を共有定義し、wind-field-model / wind-field-scene の配置・物理判定・描画へ適用。観察の進行は共通 world marker と handled に登録する。
**Tech Stack:** ES modules, Three.js, node:test, Chromium/WebKit smoke.
**Spec:** docs/superpowers/specs/2026-12-31-forest-thinning-design.md

## Global Constraints
- 共通 camera, 既存地形/村/沢/橋/貝殻/草鞋/御神木/九尾の保持。
- 林床のみの演出で新規カメラや透明壁を作らない。
- 景観原画が承認されるまで実装しない。
- ボス造形と具体的戦闘・契り演出は本計画の後の別工程。

## Review Focus
- 古い保存から2地点に到達、どちらから先に調べても進行可。
- 地形の境界に密度や色の不自然な段差を作らない。
- 既存の水路と橋・希少敵・貝殻経路の不変。
- 低品質設定にも同じ実体占有と樹木配置。
- 縦横の画角で、歩きながら景観の差が分かる。

### Task 1: Local authored forest stands
**Files:** game/forest-region.mjs, game/wind-field-model.mjs, game/wind-field-scene.mjs, tests/opening/forest-thinning.test.mjs.
- [ ] Test points (276,71),(281,45) reachable; plantation/gap weights differ in authored off-path neighboring ground while outside weights zero. Assert old shore/road/stream/bridge are identical.
- [ ] Implement forestStandAt(x,z) -> {plantation,gap} with smooth falloff. Overcrowded cedar cluster from same deterministic per-cell placement consumed by renderer and collision; sparse plant cover local to plantation. Existing scene water and rocks retained; gap opens canopy while adding young plants. Fallen trunk uses a physical segment footprint shared by renderer and walking; no crossing route or shore.
- [ ] Verify the original forest-region and all existing shell roundtrip tests; local test ensures all authored observation and exit routes walk both ways, ordinary/offroad passage remains.
- [ ] Render actual game portrait/landscape at both locations, compare to reference, inspect silhouette/ground. Store evidence/commit.

### Task 2: Story observations
**Files:** game/forest-story.mjs, game/wind-field.mjs, game/app.mjs, tests/opening/forest-thinning.test.mjs, tools/furigana-readings.json, game/furigana-data.mjs.
- [ ] Test initial/first/second/repeated observations, reverse order, old saves, party dialogue, no duplicate flags. Both observations available after island unlock; dialogue is short and mark repeats without blocking movement.
- [ ] Implement two unique handled IDs for forest planting/gap. Reuse falls marker and add observation at existing old-road site, common world inspector. Sacred dialog reacts to flags; no unapproved boss implementation.
- [ ] Apply common dialogue/reading generator; run furigana tests.
- [ ] Smoke real game with both orderings, save/resume, return to village. No chapter completion flag yet.

### Task 3: Publication
- [ ] Refresh changed import cache versions consistently. npm test, npm run build, verify archive. Actual Chromium and CI across Chromium/WebKit; iPhone physical not measured.
- [ ] PR with evidence and original approved image, inspect final changes and CI, merge only when verified and actual Pages deployed. Preserve previous published version and all models. Report actual result (not estimated).
