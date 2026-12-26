# 商店・装備 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax.

**Goal:** 共通の商店フロー、個人所持品と装備の売買、および装備比較画面を安全に一人・複数人で使用できるようにする。
**Architecture:** 保存済み装備のbag（全所有数）と緋月のequippedは後方互換維持し、仲間装備をpartyEquippedに追加し、空き在庫は全所有数から全装備中個数を差し引く。純粋取引関数＋店舗UI＋装備UIを分離し、既存の室内bridge経由でアクセスする。
**Tech Stack:** ES modules, Node test, DOM, CSS
**Spec:** docs/superpowers/specs/2026-12-26-shops-equipment.md

## Global Constraints
- 正本game/、カメラ・モデル・装備商品名/価格/性能の変更なし、全漢字ルビ、既存セーブ互換。
- 個人の消耗品は8枠、共有ふくろ上限99個、装備着用部位は別枠。
- 一人の現行パーティで動作し、加入済み仲間のみ表示する。新規加入シナリオや能力値を勝手に作らない。

## Review Focus
- 旧セーブの装備着用/所持数を損失しない（Task1）。
- 同一商品二人分の在庫・売却が正しく、装備中を売れない（Task1）。
- 所持金不足・満杯・誤数量の取引が原子的に失敗（Task2）。
- 未加入者に持たせず、UIが再描画しても二重購入しない（Task2/3）。
- 装備プレビューは交換後の値、縦横の操作部と戻るを維持（Task3/4）。

### Task 1: 装備状態
Files: game/equipment.mjs, tests/shop-equipment.test.js
- [ ] 旧セーブをcopyして同じ装備、利用可能数0を確認するテスト。二個保有、一個着用で未着用1、白妙へ別個装備し他の着用を維持。装備不可・売却不可を確認。
- [ ] NodeテストでRED確認。
- [ ] equipmentActorSlots, equipmentAvailable, canEquipGear, equippedActor, gearPurchase, gearSale, previewGear、既存関数の actor optional を実装。
- [ ] GREEN確認。既存APIとの互換確認。

### Task 2: 道具売買
Files: game/inventory.mjs, game/shop-transactions.mjs, tests/shop-equipment.test.js
- [ ] 直接個人に2個購入、上限、負数、未加入、売却のテスト。価格変更禁止。売価半額を明示。
- [ ] RED確認。
- [ ] grantItemsTo, sellItem, tradeConsumable, shopOffer APIを実装。状態変化は確定処理のみ、数量/価格再検証。
- [ ] GREEN確認。

### Task 3: 共通ショップ
Files: game/shop-menu.mjs, game/shop-menu.css, game/app.mjs, game/lake-rooms.mjs, prototypes/current/dist/lake-interior-3d/live-room.mjs, .../index.html
- [ ] 買う・売る・やめる→品物→数量→宛先→確定→即装備、取消した状態で取引が呼ばれないテスト。
- [ ] RED確認。
- [ ] 店舗状態機械とDOM、bridge readTrade/commitTrade/equipTrade を接続。
- [ ] GREEN、構文・縦横レイアウトを確認。

### Task 4: 装備・道具画面
Files: game/equipment-menu.mjs, game/exploration-menu.css, game/index.html, game/app.mjs
- [ ] 現役人物のみ、部位選択、候補・能力差・明示確定、所持品移動先の検査。
- [ ] RED確認。
- [ ] 一覧＋銘柄候補＋比較部、個人の所持品＋ふくろUIを対応。
- [ ] GREEN、npm test/buildと差分引き渡し。完全なcheckoutがない場合は得られたテスト範囲を明示。
