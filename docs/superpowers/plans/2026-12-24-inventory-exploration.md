# Inventory and exploration implementation plan
**Goal:** ふくろとキャラ所持品、探索報酬、装備の異なる選択肢を本編で使えるようにする。
**Architecture:** Pure inventory model, shared field/battle effect, old save migration; actual existing object/room coordinates; common reward resolver. One battle reducer and menu.
**Spec:** docs/superpowers/specs/2026-12-24-inventory-exploration.md
- [x] Red/green: canonical bag/held inventory, transfer and caps, field/battle effects and persistence.
- [x] Red/green: gear migration and loot once, real reachable furniture/field/cave locations.
- [x] Integrate inventory UI, rooms, tea shop, battle commands; rerun focused tests.
- [ ] Verify full suite/build/archive and browser; publish checked main.
