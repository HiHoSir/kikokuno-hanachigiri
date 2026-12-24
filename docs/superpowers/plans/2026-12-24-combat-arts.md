# Combat arts implementation plan

> **For agentic workers:** Use superpowers:executing-plans. Check off test-first tasks.

**Goal:** 共通術力と技の適用、敵の特性を反映した攻撃・防御・回復、デバッグ強化。
**Architecture:** Pure shared arts definitions and decisions, the existing combat-lab reducer remains the single battle state, UI/animation consume resolved action rather than creating a new combat engine.
**Tech Stack:** ES modules, Node test, existing Three.js runtime.
**Spec:** docs/superpowers/specs/2026-12-24-combat-arts-design.md

## Tasks
- [x] Red/green: battle arts tests for rank unlock/cost, damage/heal, finite resources, non-attacks and guard; battle reducer with unchanged legacy prototype.
- [x] Red/green: menu/debug/call/impact and visual integration tests, use existing motion, no false impact or recoil.
- [ ] Test all opening and prototype tests; full npm test/build/archive verification; verify debug and main entry, publish with connector lease.
