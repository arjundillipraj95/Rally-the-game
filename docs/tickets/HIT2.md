# HIT2: Titus's hits land as bold shapes (after the MazeBreaker clip)

Status: built on `hit1-sparks` (not shipped). Replaces HIT1's sparks (Arjun: "too much and too weird").

Agreed with Arjun 11 Dec:
- Sword hit: white star glint + glowing orange crescent; red flash on the enemy.
- Shield bash: glint + ground ring + a little dust.
- Ram of Cassius: flame burst + glint + big ground ring + strong red flash (old starburst, shockwave and most chips off).
- Blocked: blue ring. No "BLOCKED!" or "BASH!" words over his hits (Arjun 11 Dec).
- Strong red body flash replaces the white one, for everybody.
- Textures drawn in code (`render/hitfx.js`), numbers in `FEEL.hitfx` (config.js). Titus only (`who`).

Check: `node store/shot_HIT2.mjs` (phone size, /tmp/hit2/). No assertion test.
Open: hit audio (proposed, waiting for go), other champions, joined phones see others' hits as the old dots.
