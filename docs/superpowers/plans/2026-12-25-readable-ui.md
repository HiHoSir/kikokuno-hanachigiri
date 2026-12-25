# Readable UI Implementation Plan
> **For agentic workers:** execute inline, test first.
**Goal:** 共通会話と戦闘領域、タッチ操作の改善。
**Architecture:** game/dialogue-ui.mjs の会話ページ状態と投影矩形選択を屋内外で共用。既存の戦闘カメラに描画領域を渡し、UIを別領域に分離。既存サービス・保存は保持。
**Tech Stack:** Three.js, CSS, JavaScript, Node test, Playwright
**Spec:** docs/superpowers/specs/2026-12-25-readable-ui.md

- [ ] 共通会話の開始・終了・投影領域選択テストを先に作成。屋内から時間消去を除き A で終了、移動停止。屋外も同じページ状態を利用。
- [ ] 戦闘の縦横領域、両者の可視性を検査。canvas と攻撃エフェクトを同じ領域に配置、既存探索の画角は維持。
- [ ] 室内の対象表示・メニューおよび商店のスクロールと戻る操作を調整。画面回転、ルビ有無、セーブ不変を検査。
- [ ] node test、build、CI（Chromium/WebKit）、公開を確認。
