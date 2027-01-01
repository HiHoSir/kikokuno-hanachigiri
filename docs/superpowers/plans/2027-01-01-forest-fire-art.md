# 白妙の火の術 Implementation Plan
> **For agentic workers:** use TDD and verify before completion.
**Goal:** 火属性弱点を突く強力な単体術を導入し、従来ボスの強さを維持する。
**Architecture:** 既存WHITE_ARTSと属性補正に統合する。共通UI/敵対象選択/技消費を利用し、着弾時だけ色を変える。
**Tech Stack:** JavaScript ES modules, Node test, Chromium/WebKit.
**Spec:** docs/superpowers/specs/2027-01-01-forest-fire-art.md

- [ ] TDD: 17/18段、技11/12、緋月の利用不可、木弱点/火耐性/結界、複数敵に対する単体対象、会得表示、術名読み。
- [ ] ReducerにWHITE_ARTS.whiteFireを追加し、攻撃術は定義別の属性/威力/技消費を処理。
- [ ] コマンド・術名・演出色、術一覧と昇段メッセージを共通処理に接続。
- [ ] 関連テストとブラウザ実戦を検証。依存モジュールのクエリ更新。
