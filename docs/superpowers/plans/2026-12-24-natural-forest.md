# Natural forest and trail rendering plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** 山肌と地面の密な自然植生、苔と踏み跡を表現し、通常画角・衝突を維持する。
**Architecture:** 共有の地表マスク、絵素材ベースの地面用マテリアルと遠景樹冠用マテリアル、予算付きの決定的配置。既存の木・シダ・岩素材を再利用。
**Tech Stack:** ES Modules, Three.js, WebGL2, node:test.
**Spec:** docs/superpowers/specs/2026-12-24-natural-forest-design.md

## Global Constraints
- No geometry, collision, camera, saved position or water level changes. New trees in impassable areas only; near grass decorative. Preserve fallback.
- Preserve farm/water/path appearance as required; no false routes. Use only existing art style and approved concept.
- One additional forest texture sample in forest ground material; far mountain texture only on mountain meshes; bounded static batches.

## Tasks
- [ ] Test common mask: water, cultivated land and road centre remain clear, hillside dense; existing narrow footpath uses trampled-grass mask. Implement ground shader in sawane-ground-finish + regional sample; use generated forest-floor and canopy tiles via shared materials loader.
- [ ] Test deterministic clustered placements: no blocking route/water or arrival, explicit placement maximum and no added solid obstacles, render bounds. Implement common dense forest and fern placement helpers; use existing regionalWoodland and fitBankPlants.
- [ ] Apply mountain foothills first, compare rendered screenshots, scope and performance. Reuse same system for other mountainous scenes without changing existing maps. Preserve paddy, water and building/camera entrance constraints.
- [ ] QA all tests, archive, build, actual portrait and landscape. Save approved concept and rules; publish via connector on main then verify public bytes.
