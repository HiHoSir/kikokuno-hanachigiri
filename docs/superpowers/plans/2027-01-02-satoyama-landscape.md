# Satoyama landscape Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement task-by-task.

**Goal:** Approved four-region environmental storytelling and art polish in the existing game.
**Architecture:** Regional scene modules, existing terrain sampler and shared rendering/collision services. Separate local sources and tests, one production release after integration.
**Tech Stack:** Existing JS ES modules / Three.js / Node tests / browser game.
**Spec:** docs/superpowers/specs/2027-01-02-satoyama-landscape-design.md

## Global constraints
Keep camera, world geography, scene and save events, player access intact. No blanket additions or artificial blocks. Preserve reference sources and original assets. Version changed import chains. Targeted tests and browser evidence; required CI and published file proof before release claim.

## Review focus
- Existing water gate states and paths stay intact.
- Static plant layout does not recalculate each frame; no path-only movement.
- Functional and decorative boats are distinct; shoreline/boat access and doors are unchanged.
- Forest story haze and sacred tree remain; village terrain and props have believable transitions and anchored shadows.
- Same-version public files match verified branch; compare vertical and horizontal where relevant.

## Regional tasks
- [x] Wind: test regional placement and cache; implement `wind-old-road-landscape.mjs` and integrate `wind-field-scene.mjs`/`susuki-habitat.mjs`; compare actual route, run 34 targeted tests.
- [ ] Sawane: local scene watergate/terrace visuals, verify open/closed water and walking paths.
- [ ] Shore: lakeside and east port life props; verify footprints/shore landings/entrances and representative game traversal.
- [ ] Forest: local `forest-satoyama-style.mjs`, `forest-dungeon-scene.mjs`, `woodwork-village-scene.mjs`; compare atmosphere and actual walk, run targeted tests.
- [ ] Integrate exact source patches from main a18fe48ad2791ed8fc5c1a689e7be80cf088870c, update dependency version keys, targeted regression and build, check original files retained; open PR for required CI, publish and verify Pages.
