# 室内画質共通化 Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** 既存6室の実寸を維持しながら、木材、畳、障子、家具、水の質感を屋外の画風へ近づける。
**Architecture:** game/interior-materials.mjs が固定数の再利用テクスチャ、実寸UV、静止物バッチを提供。既存 hosted interior scene が同じ床・壁・家具座標から描画する。宿の池は sawane-water-surface を使い、漁師家の外水面と海窓は撤廃し、照明用追加描画パスなし。
**Tech Stack:** Three.js JavaScript, Node test, WebKit.
**Spec:** docs/superpowers/specs/2026-12-27-interior-finish-design.md

## Global Constraints
- 画角・投影・床サイズ・歩行・当たり判定・室内NPC・会話・道具・セーブ・遷移・戦闘不変。
- 共通素材の再利用、静止物はバッチ。iPhone Safari優先。新規照明レンダーパス・反射RT・ぼかしを追加しない。

## Review Focus
- 素材乱数の再現性、メモリ上限、UVの実寸、バッチ後の実寸と光源/影。
- 窓光が物理通路・人物を遮蔽しない、屋外水の共通処理。
- 未加入者、室内退出、宿・商店・旧セーブに回帰なし。

### Task 1: 共通材質
- [x] tests/opening/interior-finish.test.mjs: surfaceTexture()が同一種類で使い回され、固定256px以下、材質ごとのばらつきがあり、tatamiLayoutで個々の畳を表現可能。
- [x] Redを確認。
- [x] game/interior-materials.mjs: 木材・床板・和紙・土壁・畳・布・陶器・石・金属のDataTexture、元の色を保持する材質と実寸UV、静止物バッチ。
- [x] tests green。

### Task 2: 実室の共通描画
- [x] 6基本planで実メッシュが元の配置と到達を維持。バッチが元の描画物を減らす。実体水は共通材質。入力・カメラ変更なし。
- [x] prototypes/current/dist/lake-interior-3d/scene.mjs: 共通材質の接続、畳の単位、建具と家具の面取り、窓光、現行造作内の用途別ディテール、共通水更新。
- [x] 旧テストと新テスト、ビルド・アーカイブ検証。実ブラウザ6室・縦横・会話/退出のスクショ比較。
- [ ] 検査エビデンスを添えてmain反映・公開確認（GitHub Pagesのみ公開待ち）。
