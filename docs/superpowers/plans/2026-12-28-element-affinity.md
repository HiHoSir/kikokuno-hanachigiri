# Eight element affinity implementation plan
> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan. Steps use checkbox syntax.
**Goal:** Introduce an extensible elemental combat prototype and actual earth sword choice before Tengu.
**Architecture:** Common integer affinity table, explicit weapon/target element metadata, one reducer for single/formation battles.
**Tech Stack:** ES modules, Node test, Playwright WebKit and Chromium.
**Spec:** docs/superpowers/specs/2026-12-28-element-affinity-design.md
## Global constraints
No new earth spell, no changes to cameras, HP, growth, existing weapon prices or save schema. Player defense only explicit gear or defensive art. Keep normal damage and critical behavior when element absent.
## Review focus
Same element resistance, neutral legacy save, separate formation targets, party wind spell MP, earth gear shop and equip state, no innate ally defense.
- [ ] Add tests for table, all 64 pairs, light/corruption, neutral, and rounding.
- [ ] Add tests exercising actual battle reducer with soil blade vs wind cutter, same-element spell, guard/critical, formation targets and enemy damage.
- [ ] Add earth-only sword, gear stats/description/reading and update stock contract.
- [ ] Add shared table and explicit elemental metadata; apply at actual damage points, feedback and defense hooks.
- [ ] Cache bump graph, run full tests/archive/build and real browser checks; release only after CI and HTTP verification.
