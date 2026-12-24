# Weathered stones implementation plan
1. Add regression tests for template bounds, shared vertex colors, bounded geometry, smaller stones, batching and material behavior.
2. Generate continuous paint and moss on common templates and share a single neutral mineral texture loaded before scene construction. Integrate with the existing instanced/baked library.
3. Reuse the same shape/paint for separately authored small natural pebbles, preserving the existing locations and sizes. Leave stone walls and sacred carved objects alone.
4. Compare shader output in browser, verify WebGL and fallback, test scene routes/occlusion and all existing tests/build. Publish only the tested main source.
