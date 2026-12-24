# Battle impact SE and evasion

**Goal:** Use the four approved Sound assets and restore the previously reviewed C2 dodge for campaign encounters.
**Rules:** The prior dodge trial used 8% fixed; campaign equal speed uses 8%, +0.3 percentage points per speed difference, clamped 3–13%. Large boss defenders do not sidestep; the hero can evade their attacks. Critical hits connect; guarding is distinct from evasion; shell turns with no attack have no impact sound. No damage or hit flash/knockback on a dodge. Existing combat lab runs with no evasion callback remain unchanged.
**Implementation:** test true state transitions with injected decisions; play one cue per attack/defense at the existing contact time with the approved short onset lead, never on a no-attack shell turn. Use the existing dodge pose bank and align its 0.32s contact with the enemy attack; normal 2D enemies move within their existing safe recoil allowance, without damage reaction. Preserve existing win/return music.
- [x] Test red: campaign evasion, normal/critical/guard cues, no attack shell, speeds and repeated ticks.
- [x] Implement rules, state, sound cue routing, approved assets, and existing animation reuse.
- [x] Verify ruby, exact approved audio bytes, build, full tests, mobile-shaped real browser.

Slow-frame verification: campaign battle clock limits logical advancement to 180 ms per rendered frame, so attack/result phases cannot be skipped and the sound plays with the observed impact. Original standalone clock remains unchanged by default.

Verified: 612 tests, site build, original 244 archive blobs, SHA-256 of all four approved SE and the original mesh/dodge, all 14 C2 clips. Mobile-shaped WebGL run: both parties evade with zero damage/no hit flash, then distinct hit, guard, critical cues with no page errors.
