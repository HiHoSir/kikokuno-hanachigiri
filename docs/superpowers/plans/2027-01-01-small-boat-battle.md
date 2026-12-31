# Small Boat Battle Implementation Plan
> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.
**Goal:** a physically constrained naval fight shared with regular turn-based combat.
**Architecture:** pure boat-local battle staging and safe spawn search; independently authored animated enemy GLBs using existing model loader; integrate through common battle engine with no land traversal.
**Tech Stack:** Blender authoring, GLTF, Three.js, existing ES modules and tests.
**Spec:** docs/superpowers/specs/2027-01-01-sea-battle-design.md
1. Make geometry/placement trial using real 4.9m x1.95m boat and current hero/companion; foot-anchor/boat clearance tests first. Verify both orientations, close strike and paper cast without hull clipping. Reuse combat camera formatting, preserve exploration.
2. Model assets from approved concepts and orthographic review; render front/side/3quarter, inspect expression and continuous surfaces. Packed palette, <=8 rigid parts with named idle/attack animations (loader contract). Preserve editable blend + original and batch script. Verify bounds and animation transforms.
3. Wire separate fixed species defs, enemy IDs, model/display config, battle arts and money/heart/drop tables. Use coastal distance and habitat pools; no scaling by region. Target tests for all four.
4. Hook encounter while sailing, movement pause, battle anchors, camera, enemy water height/recoil and controlled attack advance. Keep original party switch, status, escape/win/defeat and actual resume. Verify existing land/lake encounters, full save and reboard, all three outcomes. Do not publish unreviewed graphics.
