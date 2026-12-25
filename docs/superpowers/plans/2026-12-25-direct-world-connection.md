# Direct broad-field connection after the earth rift

> User approved the structure diagram at 23:39 JST. Preserve the existing field and all local maps/saves. No mandatory narrow middle map.

**Goal:** After water and earth resolution, walking across the established east road contact line takes the player directly to the wind broad field at the translated world coordinates, and the player can walk back across the same line.

**Architecture:** Keep the original overland geometry and shared broad camera unchanged. Add only the approved short joining road from the translated earth exit to the existing wind entry, matching old ground on the west and grading smoothly into the existing new peninsula. Keep the old earthland exit and its save compatibility for existing players, but new traversal bypasses it. No new local rest stop or wind story content.

- [x] Add regression tests: locked/direct contacts along the line, preserved terrain, continuous route & safe return, legacy mid-map save.
- [x] Add joining geometry/road from existing world gate and return; use exact translated positions; preserve original open terrain and existing route.
- [x] Update debug route and automated browser verification; verify real walking both directions and legacy exit with old and new save state.
- [ ] Report public release after full CI/Pages. Next regional design remains 雫森の島.

Local verification: 55 related Node checks passed, including preservation of original geometry references, save compatibility, real terrain and line checks. Actual WebKit 26.5 walked from the existing world road into windfield, along the new 16m road, returned directly to world, and exited the legacy earthland save point. Same shared 72-degree camera, no new broad-field shadow. Old-world landscape and actual props were reused on the adjacent view; original scene geometry was not replaced. Actual bridge traversal reached 30.09m along the deck with lateral error 0.04m. The browser coverage records actual wind bridge movement and reruns only an isolated WebKit startup crash (not a battle assertion or runtime crash).
