# Wind shrine Implementation Plan
> **For agentic workers:** Execute the approved tasks in order; verify real entrypoint before publishing.
**Goal:** 既存地形に接地する風の社と、広場から直接歩ける参道の整備。
**Architecture:** east-port-layout の一元的配置・段差と wind-field-model の描画地形・歩行面を共有。社は専用の石・木造メッシュを低コストに集約し、風鈴のみ共有時計で揺らす。
**Tech Stack:** Three.js, ES modules, node:test, Playwright WebKit.
**Spec:** docs/superpowers/specs/2026-12-27-wind-shrine-design.md

- [x] 九棟の戸口視線検査を保持し、広場から社前への中心・左右の歩行、段差、土台をテスト。
- [x] layout に社の寸法、進入軸、境内・石段、物理占有を定義。領域内のみ地形を整地、既存海岸線とフィールドは維持。
- [x] 専用社殿と石垣・石畳・鳥居・石灯籠・風鈴を構築。共通カメラと既存マテリアルを使用。風鈴は共通風時計。
- [ ] 既存の風の社の調べる位置を正面へ移す。広場から実操作で往復、社と9棟の見通しを検査。縦横WebKitでスクショ、全テストとbuild、mainへ反映。
