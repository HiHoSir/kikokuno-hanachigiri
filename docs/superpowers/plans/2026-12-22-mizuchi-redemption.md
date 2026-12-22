# 蛟と花結び Implementation Plan
**Goal:** 蛟とのボス戦・和解から水鏡往来へ接続する。
**Architecture:** 現行の戦闘、地形、セーブ、鏡演出を再使用。単独の蛟クエスト状態を表示・物理・保存に共有する。島は既存地理を再利用する専用モジュール。
**Tech Stack:** ES modules, Three.js, node:test.
**Spec:** docs/superpowers/specs/2026-12-22-mizuchi-redemption-design.md

- [ ] クエストとボス戦のテストを先に追加。逃走・勝利報酬・敗北・保存互換を確認し、既存戦闘に蛟を追加する。
- [ ] 採用イラストを見ながら制作した3Dモデルを登場場面と戦闘の共通資産にする。両場面で画角を検査する。
- [ ] 花結び演出は戦闘後に進行。湖水位・水車・舟・NPC台詞を同一状態から更新する。河岸/桟橋の歩行を検査する。
- [ ] 花霞野フィールドの移植モジュールを接続、水鏡で双方向の遷移、記録と中断、元の地理を検査する。
- [ ] npm test, verify-archive, build, portrait browser smoke; 公開後にファイルと動作を確認。
