# Local settlement visual consistency

Goal: compare actual Sawane, Lake, Earth, Bridge west/east and Tenyo shrine screens with the same viewport and existing camera; fix only confirmed quality gaps, not new story/map layouts.

- Earth: replace paper-thin workshop roof with the existing carpentry roof system (open workshop, not a reused house); clay kiln shapes keep dimensions but continuous fired-clay shading and finer arc geometry reuse loaded clay texture.
- Bridge west/east: use the existing room's exterior profile (cedar/plaster/fisher) instead of fisher for every home; old house/door footprints and indoor templates unchanged. Reuse existing carpentry/rope/basket and terrain-following rail primitives; align actual rail spans with the ground. Use the same contact ground paint (not a screen shadow or new shadow target) and authored local path distance; protect doors and shore, retain village and sky geometry.
- No new camera, lighting passes, collision, geometry scale, map extents, story, save or battle changes. Existing accepted Sawane, Lake and Tenyo are references, not blanket redesign targets.
- Before/after actual WebKit screenshots at identical coordinates and landscape viewport; portrait checks on changed maps. Test common geometry, rendering and walkability, full tests and build/archive verification before main.
