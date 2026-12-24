# Broad field horizon Implementation Plan

> **For agentic workers:** use superpowers:executing-plans and test-driven-development.

**Goal:** 俯瞰だけでなく青空と雲が見える広域探索。
**Architecture:** 既存 lookOverland のみを共通の地形相対追従カメラとして調整する。
**Tech Stack:** Three.js, Node.js, WebGL2.
**Spec:** docs/superpowers/specs/2026-12-24-overland-sky-camera-design.md

- [x] 先に上端視線が上向き10度超、緋月の足元が操作領域に重ならないテストを追加し、旧版で失敗を確認。
- [x] lookOverland の固定俯角を変更し、縦横の視野に合わせて画角を調整。入口と地形は変更しない。
- [x] 既存の入口の可視性テストには実際の広域カメラの fov を渡す。地形の視線・導線を変更せず32テスト合格。
- [ ] 縦・横の実画面を確認、全テスト・ビルド・アーカイブチェック、本編公開。
