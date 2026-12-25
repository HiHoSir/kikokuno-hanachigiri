# Enemy Facing Roster Implementation Plan
> **For agentic workers:** Use superpowers:executing-plans. 
**Goal:** apply the approved 10 species' additional directions without camera changes.
**Architecture:** existing one-sprite direction selection, per-species texture bank, retain only last bank.
**Tech Stack:** JavaScript, Three.js, WebP, Node tests and Playwright.
**Spec:** docs/superpowers/specs/2026-12-25-enemy-facing-roster-design.md
## Global Constraints
Preserve front images, existing world dimensions, foot anchor, shadows, collision, camera, and 3D bosses. No new render passes.
## Tasks
- [ ] Test exact species roster, three mapped images per species, fixed sprite height/anchor/maximum width. RED.
- [ ] Crop approved images: preserve threshold-visible height/baseline ratios and original aspect envelope. Export 30 WebPs. Copy approval sheets to docs/art.
- [ ] Register directions in opening-encounter-actor.mjs and update version keys. GREEN.
- [ ] Test sequential texture bank preparation, same-kind reuse, disposal on switching, retry on load failure, optional image failure fallback. RED.
- [ ] Replace unlimited cache with single latest bank; retire asynchronously without dropping newer retry. GREEN.
- [ ] Run full tests, archive checks, build; browser smoke real battle in both orientations, all normal enemy assets and direction selection. Verify camera file hashes, main connector commit and Pages.
