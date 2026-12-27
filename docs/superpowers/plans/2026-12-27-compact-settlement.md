# Compact settlement consistency repair

**Goal:** Restore the lake/pottery-village convention: a whole, compact field settlement symbol, followed by a separate full-size local map.
**Architecture:** Reuse the existing field house/gate geometry; one compact field-settlement specification defines house plots, entry sides and physical footprint. The bridgehead symbol straddles the only approach onto the bridge. East port is a single field symbol; the full island is not an invisible village-sized collision box. Local layouts, camera, flags and boat routes stay unchanged.

- [x] Establish before screenshots and dimensions; add regression tests for footprint, real contact lines and reachability.
- [x] Move bridge field entrances together near actual bridgehead; render one compact perimeter and shared gates, leave inland terrain walkable; separate local road/vegetation from field rendering. Compact east symbol and retain local coordinates.
- [x] Preserve existing saves, local room access and permit; verify no bypass around shore or bridge, cross both contacts and both local exits, verify existing village comparison, unchanged camera, full tests/build/archives.
- [x] Review real vertical/horizontal WebKit screenshots before publishing. No claim of iPhone hardware performance.
