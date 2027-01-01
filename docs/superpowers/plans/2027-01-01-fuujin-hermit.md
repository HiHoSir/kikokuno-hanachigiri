# 風刃と仙人の庵 Implementation Plan

> 2027-01-01 10:24 改訂：下記の小島案と屋外会話案は不採用。赤丸の実ゲームスクショで承認された既存の西側海岸（庵中心 atlas 157.7,139.6）・共通室内・風刃習得に差し替えた。最新の庵仕様は `2027-01-01-hermit-interior-and-shared-model-draft.md`、実装手順は `2027-01-01-fuujin-indoor-teaching.md`。戦闘仕様の部分は引き続き有効。

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax.

**Goal:** 船上探索で風刃を習得し、通常攻撃の届かない敵との戦略を変える。
**Architecture:** 射程判定（現在の敵と海戦状況）と習得フラグを戦闘状態に渡し、通常攻撃の変更を戦闘処理・表示で共有。既存の統合水域に独立した庵の小島、自然接岸・衝突・NPC会話を追加。
**Tech Stack:** JS ES modules, Three.js, Node tests, Playwright.
**Spec:** docs/superpowers/specs/2027-01-01-fuujin-hermit-design.md

## Global Constraints
- 技消費なしの自動発動。未習得の通常攻撃は届かない。術・式神は変更なし。
- 実物の船・陸路・既存保存・公開済みの地域を保全。
- QAは縦横、実WebGLと正規の航行・接岸・習得・保存再開。iPhone実機未確認なら明記。
## Review Focus
- 未習得時の会心・九十九追撃・複数敵ターゲットでダメージが漏れない。
- 遠距離にも白妙の式神と緋月の攻撃術が届く。
- 習得後も従来の陸戦の動作・属性・技消費は変わらない。
- 庵は陸から歩けず、船の自然接岸で到達・戻れる。島の海面と岩・建物の接地を検査。
- 会話フラグは一度のみ、旧セーブは未習得、セーブ再開で習得継続。

### Task 1: 戦闘射程と習得判定
- [ ] Add tests of actual dispatch: before learned sea attack deals 0, action log explains; after learned same normal damage, unchanged MP; explicit high airborne, ordinary land, white paper and offensive spell cases; extra-attack prevented if unreachable.
- [ ] Implement shared `fuujinAttackMode({sea,enemy,learned})` (`unreachable`, `wind-blade`, `melee`), unique handled ID `fuujin-learned`; use at action start and impact, pass flag from app setup, support per-foe metadata for formations. Keep input command as attack.
- [ ] Run target tests and commit.
### Task 2: 遠距離配置と飛斬撃
- [ ] Tests: 4 sea enemy footprints farther than blade reach without grounding, both UI orientations fit actual bounds; wind-blade has stationary short attack and projectile from blade to foe, no false impact on unreachable or dodge.
- [ ] Reuse sea camera / actual katana motion and combat effect pipeline; increase sea enemy distance; distinct arc projectile and hit feedback; preserve exact berth.
- [ ] Browser QA screenshots before/after from actual combat state; commit.
### Task 3: 北の庵と仙人
- [ ] Measure island site and safe navigation route using actual atlas terrain. Tests for separated land, reachable ship and dry ground, marker, collision, no repeated learning.
- [ ] Extend existing inner-islet terrain and render compact hermit cottage and NPC; add marker / action handling, sailor conversation and hermit teaching. Save under handled=fuujin-learned, update furigana. Validate actual road visibility and navigation through both directions, save/resume.
- [ ] Show user visual for review, commit.
### Task 4: End-to-end and release
- [ ] Ensure naturally encountered sea foes cannot be hit before learning, then correctly struck after; white/hero arts work; defeat/escape exact berth or inn; QA-only isolation; all four models/fallbacks; full suite and browser checks. Bump release version and dependency tags.
- [ ] Remote branch exact tree and PR#25, new CI, check coastal main release independently, merge only verified all success, main deploy hash check and notify.
