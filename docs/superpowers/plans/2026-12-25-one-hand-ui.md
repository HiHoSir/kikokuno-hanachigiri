# One-hand and landscape UI Implementation Plan
> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** Approved thumb-reachable UI and auto orientation switching, preserving story and camera algorithms.
**Architecture:** Share CSS/control placement for field and hosted room. Keep state machines, change presentation only. Use existing modal and inventory APIs; viewport partition remains disjoint.
**Tech Stack:** JS modules, CSS, native dialogs, Node tests, Playwright.
**Spec:** docs/superpowers/specs/2026-12-25-one-hand-ui-design.md

## Global Constraints
No camera pose or gameplay rules changes; preserve A, furigana, save data, line transitions and shared render paths. iPhone portrait and landscape, touch targets >=44px.

## Review focus
Rotation mid-dialogue or menu; pointer released on rotation; no room menu while dialogue/service; bag transfer/empty and existing count rules; landscape battle root and submenu fit without overlap.

### Task 1: shared lower dock and dialogue
- [x] Test field/room markup, orientation CSS, dialogue input.
- [x] Verify failures on current revision.
- [x] Implement shared touch-ui.css, lower menu and A with contextual label, room bridge, rotation cancellation and tap-vs-scroll dialogue advance.
- [ ] Verify field/room on both orientations in browser smoke.
### Task 2: menu and inventory
- [x] Test root layout, explicit selection, bag/carried tab, stable bottom controls, empty items.
- [x] Red; implement CSS and existing state handler, inventory selector state and revalidation against real inventory. Preserve Hanamusubi command order via 2 columns.
- [ ] Verify existing inventory/menu tests and browser transfers/rotation.
### Task 3: battle layout
- [x] Verify test fails expecting bottom dock in both orientations.
- [x] Implement bottom partition and responsive command grid without editing battle camera modules.
- [ ] Verify disjoint canvas, all commands fit or scroll, browser touch + rotation.
### Task 4: release
- [ ] Run full Node tests, archive check, build, browser CI on Chromium and WebKit, then Pages verification. Remote main update with exact parent lease; fallback prior commit.
