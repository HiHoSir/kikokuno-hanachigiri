# 共通オブジェクト影 Implementation Plan
> **For agentic workers:** Use superpowers:executing-plans. Steps use checkbox syntax.
**Goal:** 新しい村を含む野外シーンの影を共通化し、広域フィールドの後読み込み景物にも適用。
**Architecture:** 既存の local-directional-shadow.mjs を静的景物／地面の役割による共通処理に拡張。各チャンク作成／破棄時に共通登録、同一地面マテリアルへのシェーダー重複を防ぐ。影は一枚のみ。
**Tech Stack:** Three.js、Node test、Chromium/WebKit
**Spec:** docs/superpowers/specs/2026-12-31-static-scene-shadows-design.md
## Constraints
旧キャラ影を既定で復活させない、地形や当たり判定に変更なし、水面や透明描画に影を重ねない。モバイル向け影マップ上限1024。
## Steps
- [ ] 既存許可リストのテストを新要件へ変更、新規村とワールド、共有マテリアル、チャンク追加／削除、動的物体除外に回帰テストを書く。失敗を確認。
- [ ] local-directional-shadow.mjs に共通プロフィール・役割判定・登録解除・共有シェーダー処理を実装。
- [ ] world-expedition-scene.mjs の地面とチャンクの登録・破棄を共通化、既存の共通景物作成がタグを提供することを確認。
- [ ] 全テスト、実ゲームの既存と新規村・広域フィールドの描画比較、広域移動と影の安定性・負荷確認。物理iPhoneを未確認と記載。
- [ ] 差分をレビュー、公開用ビルド、検査の成功を確認後に本編反映。 
