# 共通青空 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** 既存のフィールド雲を再利用して全屋外の空を青く、雲を流す。
**Architecture:** 共有の小さなパノラマを一度だけ生成し、背景シェーダーで視線・時間に従い1回描画。CPU版も同じパノラマをサンプル。
**Tech Stack:** Three.js, Node.js tests, WebGL2.
**Spec:** docs/superpowers/specs/2026-12-24-daylight-sky-design.md

## Global Constraints
地形・カメラ・通行判定・山並み・照明変更なし。洞窟と室内は対象外。低負荷、既存の雲を再利用。
## Review Focus
- 屋外から洞窟に移動しても空メッシュがない；全ゾーンの直接構築を検査。
- 雲のループ境界で継ぎ目がない；繰り返し周期、静止設定を検査。
- 画面の左右・縦横比・カメラ移動；背景のみ、カリング無し、影なし、深度書き込み無しを検査。
- 屋外で視認できること；実ゲーム縦横スクリーンで検査。
- CPU fallbackで追加メッシュは作成しない；共通画像サンプリングを検査。

### Task 1: 共有空の描画
Files: game/daylight-sky.mjs, game/paint3d.mjs, game/scene.mjs, game/{overland,northeast-field,lakeside,earth,tenyo-sanctum,hanagasumino-return}-scene.mjs, tests/opening/daylight-sky.test.mjs.
- [ ] テスト: 全屋外で mountDaylightSky(scene,soft) を通り単独背景が存在。洞窟なし。daylightPanorama() が 1024×256 RGBAで共有。daylightPhase(t,reduce) が時間・周期・静止に対応。
- [ ] テストを実行し未実装で失敗を確認。
- [ ] 実装: 既存 cloudPixels を使い一回だけテクスチャ合成し、シェーダーとCPUで同一色・方向・時間をサンプル。既存の沢音の家の独立skyを削除。
- [ ] テスト・ビルド・アーカイブ検査、公開前の実画面縦横検証。
- [ ] キャッシュ版番号を更新し、承認済み本編に反映。
