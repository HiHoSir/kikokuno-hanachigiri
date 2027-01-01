# 風刃・庵の室内習得 Implementation Plan

**Goal:** 風刃は実際の庵の中で仙人の会話を最後まで進めた場合だけ習得する。

**Architecture:** 既存室内ホストのインスタンス単位のコールバックを利用する。仙人NPCの会話はページ配列と完了コールバックを共通会話UIへ渡す。位置確定までは屋外からの導線を変更しない。

**Tech Stack:** ES modules, existing room host and renderer, Node tests/browser QA.

**Spec:** 2027-01-01-hermit-interior-and-shared-model-draft.md (2027-01-01 10:20 revised interior approved; exact location pending).

## Global Constraints
- 同じ室内カメラ、接触ライン、影、セーブの共通処理。
- 屋外からは風刃を授けない。技消費無し・海/高浮遊敵に通常攻撃で発動する既存戦闘処理は維持。
- ユーザー指定の地形スクショ・実モデル承認前には公開しない。

## Review Focus
- 旧フレームからの遅延クリック、別の部屋、未提示の部屋、重複習得を拒否。
- 最後の会話ページの終了前にフラグが立たない。
- 未習得/習得済みセーブと室内退出の位置保持。
- 屋外会話による旧習得経路を除去。

### Task 1: scoped teaching session
- [ ] Test safe room/ready state and idempotent commit.
- [ ] Verify RED.
- [ ] Implement helper in game/fuujin.mjs.
- [ ] Verify GREEN.

### Task 2: indoor conversation
- [ ] Test exact room binding in game/lake-rooms.mjs, roomSession.
- [ ] Bind conversation end callback to scoped host, including live readiness.
- [ ] Preserve native dialogue and other NPCs.
- [ ] Verify all tests.

### Task 3: connect approved map and real NPC
- [ ] Pending screenshot: replace rejected site, connect entrance and physical model.
- [ ] Remove outdoor reward path, test exact arrival and return.
- [ ] Verify actual dialogue + combat + saved state using full game browser.
- [ ] Commit and publish only after user-approved model/site and full QA.
