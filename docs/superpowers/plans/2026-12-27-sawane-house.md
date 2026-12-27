# 沢音の家 3D化 Implementation Plan
> Implement test-first, shared components and full regression.
**Goal:** 承認済み間取りの探索可能な室内・対応する外観。
**Architecture:** 共通の実寸配置を室内・外観・接触ラインの源とする。室内は既存 iframe と共通材質、操作・セーブ・カメラを再利用。
**Spec:** ../specs/2026-12-27-sawane-house-design.md

- [ ] Shared layout and route: physical footprint, door lines, room levels, furniture footprints and two exits. Tests walk central/edge, dirt→living→bedroom/veranda; block solid walls.
- [ ] Outdoor house and foundation: front wall remains fixed, porch only on living side, ground door, supported stairs and shoji. Test doorway and seat actual height, elder routes, old saves.
- [ ] Common indoor runtime: add sawane to room registry and room plan; entry/exit portal keys and saved position, keep other templates unchanged.
- [ ] Scene finish: earth floor, raised wood/tatami, full height timber walls, sliding fusuma/shoji open only actual gaps, life-sized recognizable kamado/水甕/薪/野菜/寝具. No extra rendering passes or camera rig.
- [ ] Verify full npm test, archive, build and actual WebKit route both directions, tea, portrait/landscape, save and resume; compare house shape and visual.
