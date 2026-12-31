# Forest miasma and cleansing comparison Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** 実ゲームの雫森が黒い靄の異変から本来の姿を取り戻す様子を、同じ場所・同じ視点で比較できる実動試作にする。
**Architecture:** `forest-atmosphere.mjs` の屋外共通効果は既存の `forest-contract` 保存フラグだけを参照する。実地形に接地した小数の深度テスト付き霞を1バッチで描画し、森の中だけ既存シーンの霧を補間。状態切替で霞と霧を消して元の昼景を完全復帰させる。`app.mjs` からステージの状態と時計を渡す。
**Tech Stack:** Three.js, ES modules, node:test, Playwright.
**Spec:** docs/superpowers/specs/2026-12-31-forest-thinning-design.md と12/31 10:04の黒い靄・浄化承認、22:01再開指示。

## Global constraints
- 既存海岸・地形・道・当たり判定・御神木・足洗い神社・貝殻・NPC・戦闘カメラは不変。A/Bの既存観察の差を維持。
- 広域では雫森だけに黒い靄。木工集落・森林ダンジョン・神域は局所探索視点を保持。セーブで元の状態を再現。
- 濃霧でプレイヤーや道・貝殻・交差点を隠さず、動き軽減・低負荷フォールバックを尊重。
- 本編への大幅美術変更は実比較をユーザーに提示して承認後。ボス造形・能力・台詞・木琴取得は別段階。

## Review Focus
海の向こうや旧島に靄が漏れない。既クリア状態で再開したとき暗瞬間が出ない。浄化途中の再入場は正常な景色。霧と光の差す空地が両立。影・水面の共有処理に干渉しない。

### Task 1: State and spatial contract
- [ ] `tests/opening/forest-atmosphere.test.mjs`: targetFlag=forest-contract, island boundary, local/other zone, fog restoration, low motion.
- [ ] Red→green: `forest-atmosphere.mjs` exports `forestMiasmaTarget(zone,position,handled)`, `forestMistSites(zone,height)`, `mountForestAtmosphere(scene,zone,height,{soft})` returns `setHandled(ids,immediate)` and `update(dt,t,hero,reduce)`.
- [ ] Use authored FOREST_LOCAL_POINTS, FOREST_DUNGEON/FOREST_SANCTUM, and actual island coastline; exclude path/bridge/sea. Preserve all physical map data.
### Task 2: Shader and integration
- [ ] Test bounded one mesh (<=60 quads), no shadow/depth write, clear when flag present, outside region restored exactly, low motion snaps.
- [ ] Hook scene after nature finish, saved state during loadRegion, update after stage update. Render only in relevant areas (world, windfield, woodwork-village, forest-dungeon, forest-sanctum). Use QA-only preview fixture, not a new progression bypass.
- [ ] Chromium actual screenshots at world island, dense forest, clearing, sacred tree, both orientations, same checkpoint before/after. User review before production integration. Maintain tests and source branch.

## 22:27 JST ユーザーレビュー反映
- 暗さは承認（神域の面の暗化係数 .88 と元のfog補間を維持）。靄自体の流れを分かりやすくすること。
- 低く横へ流れる霧と、御神木の根元からゆっくりうねって立ち上がる霧を一つのバッチで描画。地形に沿う位置を維持し、スクリーン全体への黒いフィルターは用いない。霧の座標と緋月の距離をフラグメント単位に評価し、手前にあってもキャラ付近を覆わない。動き軽減時は静止、浄化後は完全に非表示。
- 通常motionでは同じ地点/画角で時刻1.7秒以上の差がある3枚を撮影し、実際に変形・流動することと面の暗さ不変を検査。低減/浄化後/保存復元も確認する。
