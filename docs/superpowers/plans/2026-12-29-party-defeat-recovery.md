# Party Defeat Recovery Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** 緋月のKOで敗北、仲間の残存能力維持、半回復の宿救済。
**Architecture:** 戦闘リデューサーで終了を判定し、敗北と賄いの能力補正を共通の純粋関数で実行。親がセーブと宿の橋渡し、室内は会話・サービス表示だけを担う。
**Tech Stack:** JavaScript ES modules, Node test, Playwright.
**Spec:** docs/superpowers/specs/2026-12-29-party-defeat-recovery-design.md

## Global Constraints
- 25%切り捨て、体力1、技維持。昇段全快優先。賄いは最大値の半分（切上げ）。
- セーブ互換、操作・画角・描画・音・物語フラグを維持。
- 既存の1/2人戦闘で実際に検証、3/4人は純粋関数で拡張検査。
## Review Focus
- 2体編成の1体目で緋月がKO: 後続敵は行動しない。
- 仲間生存HP1と全滅HP1の区別を救助者フラグで保持。
- 昇段同時KO、逃走KO、敗北KOの優先順位。
- 旧HP0セーブと新規HP0セーブの扱い。
- 未登録宿、金額11/12、賄い繰り返し、仲間HP0。
### Task 1: shared battle result
- [x] tests/opening/party-defeat-rules.test.mjs: leader KO next result lose, stop 2nd enemy; ally KO continues; victory/flee HP1, promotion max, loss no revive.
- [x] Run red; modify game/runtime/combat-lab/state.mjs and game/shirotae-growth.mjs.
- [x] Run green.
### Task 2: rescue and checkpoint
- [x] tests: settleDefeat only HP1, generic settleRescueParty(party) returns patches and rescueBy; inn identity, valid save/load rescueBy, legacy leader recover HP1; tests/opening/inn-checkpoint.test.mjs and wind-party-save.test.mjs updated to new specified behavior.
- [x] Implement game/inn-checkpoint.mjs, game/suspend.mjs, game/app.mjs, game/lake-rooms.mjs, game/runtime/lake-interior-3d/main.mjs. Successful inn presentation calls onVisitInn(zone,room); rescueBy is optional enum companion/traveller in old saves.
- [x] Existing inn exit and fallback geometry tests; parent result and rescue UI.
### Task 3: free meal
- [x] Test generic innReliefPatches(money,party,equipment) on 1–4 members, funds threshold, 0HP, upper half, repeated call. UI switches button in roomService when funds insufficient and eligible.
- [x] Implement game/party-exploration-menu.mjs, parent readShop/rest, room service in live-room.mjs. No overnight fade for meal.
- [ ] Verify saved recovery and payment/normal rest behavior; furigana.
### Task 4: release and regressions
- [ ] Run test, verify archive, build, actual browser checks, verify changed files and cache query propagation; push only after prior publication state checked. Report on actual iPhone separately.

## 2026-12-29 08:59 検査
- 個別失敗を再現後、13件＋関連戦闘18件合格。新仕様へ変更した旧テスト2件は戦闘不能者への回復不可・対象選択の本来の検証を維持。全体1180/1180、ルビ11/11、archive244、build成功。
- 実際の公開用ビルドに対してChromium134.0.6998.35・WebKit26.5、縦画面393×852で検証。緋月HP1/技7で倒れ、白妙HP12/技7を保って11→9両、湖畔宿で救助者は仲間。再読込でも罰金は一度のみ。賄い: 9両維持、緋月30/60HP・11/21技、白妙18/36HP・12/24技、同じボタンの再実行不可、宿を訪問しただけで復帰先を記録保存。スロット上書き確認は通常の画面で行った。実iPhone Safari未測定。
- CIのparty-browserに実敗北・賄いの再発検査を追加。新しい公開確認はCIの完了とHTTP一致後。
