# 縁渡り Implementation Plan
> Native execution; follow superpowers:executing-plans and TDD.
**Goal:** 仙人習得・術欄・安全転移・SEを本編へ。
**Architecture:** pure progress and travel state, existing route fade, shared NPC and audio.
**Spec:** docs/superpowers/specs/2027-01-01-enishi-warp-design.md
- [ ] Test and implement enishi-progress (unlock and save IDs, visited markers, old save inference).
- [ ] Test enishi-travel (safe inn exterior destination, no current village, no early use, 5 TP, safe boat).
- [ ] Integrate purple common hermit at woodwork, visibility/collision/interaction after contract, distinct dialogue.
- [ ] Connect field magic list + route transaction (single cost, controls locked), distinct departure and arrival SE.
- [ ] Verify save/load, old saves, boat transfer both directions, menu cancellation, visible NPC and walkable arrivals, portrait and landscape browser, regression CI.
Review focus: no early unlock, no fake destination, no duplicate cost, no stranded boat, original save compatibility, reduced motion and muted sounds.
