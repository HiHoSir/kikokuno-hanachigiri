# 花嵐 Implementation Plan
> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or subagent-driven-development.
**Goal:** 花嵐を敵全体術に変更し、承認済み花びら演出を既存描画に追加。
**Architecture:** 既存戦闘reducerの術効果処理と既存2D効果canvasを拡張する。
**Tech Stack:** Three.js、Canvas2D、ESM、Node test、Playwright WebKit/Chromium
**Spec:** docs/superpowers/specs/2026-12-29-flower-storm-design.md

## Global Constraints
5段・技8・無属性、2+floor(術力×0.5)。花刃他の術・カメラ・保存・既存操作変更なし。敵ごとに結界を計算。iPhone Safari優先。描画上限固定、既存canvasのみ、UIより背面。

## Task 1: 全体術
- [ ] tests/opening/enemy-formation-state.test.mjsに敵2体/1体/結界/同名/片方改心/MP/再ターゲット/勝利の赤テストを追加。
- [ ] node --test tests/opening/enemy-formation-state.test.mjs で期待する失敗確認。
- [ ] game/combat-arts.mjs に target:'all' と威力式を追加。game/runtime/combat-lab/state.mjs の単体選択と術命中処理を分離。各生存スロットのHPを同時更新し active projection を同期、技1回。game/app.mjs 花嵐の選択表示に「全体」を追加。
- [ ] 同テストを実行し成功を確認。

## Task 2: 全画面演出
- [ ] tests/opening/flower-storm-fx.test.mjsで描画寿命・粒子上限・縦横配置・低動作・対象毎の被弾をテスト。
- [ ] 赤確認後、game/flower-storm-fx.mjsに frame function と paint API、生成RGBA素材を追加。既存 game/field-leap-brush.mjs のcanvasに描画し game/app.mjs で既存術のimpact時刻・実際に命中した全対象の位置を渡す。別canvasや3Dパスなし。両敵のflash。状態終了後は既存clear/hideに従う。
- [ ] 対象2体の実ブラウザー縦横、術発動/終了、死亡スロット除外・再戦・技一度、単体回帰の確認。スクリーンショットを目視。
- [ ] 全npm test・archive・build・公開版確認。キャッシュ依存を伝播、承認画像と台帳を記録。main更新はexpected_sha比較、CI公開確認。
