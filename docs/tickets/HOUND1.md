# HOUND1 the Gatehound: the boss in the summit's arena at 5:00 (replaces the Sceptre)

Model: O · Written by the owner 23 Dec 2026 from Arjun's answers (chat); design: Project doc claude/hound-and-dragon-design.md
Status: built on launch26 23 Dec (Arjun's "go", test site only). NOT on main until he says "ship".

## What it does
- 4:30 the warning; 5:00 the arena opens and the lake drains; 5:04.5 the hound comes out of the gate. 10,000 health (12,000 in
  the design: computer sides ran out of time); soldiers deal half. Nothing stuns, slows, nets or pushes it.
- First half: bite (50, every 1.6 s), pounce (3.5 m circle, 1 s warning, 60). At half health it howls: soldiers near it slow, four
  ghost hounds go for the sides' men (150 health, 15 s, pay nothing). Then: faster bites, two pounces in a row, and the charge
  (a line 1.2 s, 80, straight to the wall; never out of a gate), after which it is dazed 3 s and takes half as much again.
- The LAST HIT, a soldier's too, pays his side: 5 points, gold, XP, and every castle it holds goes up a level, to 3 (WARD1 adds
  the fourth). 7:30: still alive, the gods slay it and nobody is paid. Award Houndslayer.
- Computer champions fight it and step out of its marks (35/70/90% by difficulty), and wait outside until it has landed.
- Not built here: castle level 4 (WARD1), the final attack animations and sounds (BOSSART, motion sheets to Arjun first).

## How it works
- Numbers `config/hound.js`. Rules `core/sim/hound.js`: its record is a `breaks` entry (kind 'hound'), what it does is `b.st` since
  `b.t0`; its body and ghosts are neutral units, ids 990000-990004. `houndX` is its damage rule, in melee, missiles and charges.
- `K.chest`, `chestPts`, `glory.chest`, the messages `c2chestSoon/c2chestUp/chestTaken` keep their old names.
- Joined phones: `net/houndnet.js`, field 2 of the snapshot's mountain section.
- Drawing: `render/hound.js` (poses, marks, dust, glow, ghosts), `render/rig/houndrig.js` (19 bones, legs reach their spots),
  `ui/houndsfx.js`. Camera: within 17 m of it the camera pulls out and looks up (`CAMVIEW.boss`), unless that puts it outside the wall.
- Models: `tools/models/hound/build_hound.py` from Arjun's Hunyuan GLB (he keeps the original): 11,000 triangles, hips fuller, muzzle
  longer, scars and eyes that glow; ghosts 3,000.

## Found on the way
- Leaping, its body shoved whoever stood under it back into the circle: in the leap and the charge it now shoves nobody.
- FIX14 (own card): a change of host crashed the battle, because the mountain's neutral men were lost.

## Done when
store/r_HOUND1.mjs (roles off, on), r_HOUND1-join.mjs, r_FIX14.mjs, crown2sim and crown2online (roles off, on). r_SCEP1 is gone.
Look: store/shot_HOUND1.mjs. In computer battles one side alone needed about 40 s; contested fights took 55 to 135 s.

## HOUND2 (23 Dec, Arjun after playing: "The hound felt too strong"; his "Go both")
Alone with his army a computer champion died in 4 of 6 test fights with most of his men untouched: the pounce picked champions
and each bite took a tenth of him. Now: bite 35 every 2 s (1.6 s in its rage), pounce 45 at anyone in range and never twice in a
row, charge 60. Health and warnings unchanged. After it: 1 death in 9 fights; one army alone needs 37 to 82 s.
