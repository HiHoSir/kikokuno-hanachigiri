# Inn courtyard implementation plan
**Goal:** 承認図に合わせ宿の庭・池・客間と鯉を拡張。
**Architecture:** 既存inn-studyの配置台帳を更新し、3D本編のplans/sceneで共通座標にする。既存の実掘削水面と同じ輪郭内に3匹の低ポリゴン魚を泳がせる。
**Spec:** docs/superpowers/specs/2026-12-28-inn-courtyard-design.md
- [x] 赤テスト: 既存池実寸、客間奥行、入口/受付/客間/中庭の双方向経路、旧保存位置と出口、鯉の姿と遊泳範囲。
- [x] 既存配置・床・壁・入口表示・試作の投影範囲を同一台帳へ。通行影響を検査。
- [x] 既存の池メッシュ内で鯉を描画。水面より下、浅瀬を避けて回遊、尾の位相変化。
- [x] 縦横の実ゲーム比較、宿泊/復帰/旧保存/退出と地形の回帰、全テスト・build・archive。iPhone実機未測定。
