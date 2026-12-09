# OTHO2 Net (special 1)

Model: O · Written by the owner 9 Dec from the design doc's Otho tab (rev 9; mirror `docs/spec/design/17-otho.md`), all agreed with Arjun 9 Dec
Status: built 9 Dec on launch26 (r_OTHO2). Nets sent to every phone (snapshot section 17).

## What to build
- Level 3. Drag to aim a 2.5 m circle up to 8 m; tap = at the nearest enemy in 8 m. Thrown net lands, arms in 0.5 s.
- Two down at a time, a third replaces the oldest; 2 charges, each refills in 10 s (charges shown on the button).
- Lasts until replaced or triggered. Snaps on the first enemies inside, up to 5 army places (champion = 1, stone
  thrower its places, cavalry 2): 40 damage, then a 1.5 s hold: can't move or attack, +50% damage taken from all.
  Re-catch allowed (no immunity). Rulebook exception, logged.
- Look: a semi-transparent camouflaged rope net on the ground, always visible but subtle; on snap a rope lash and the
  caught tied up by rope. A mounted champion is held with his mount. Stops Titus's Ram; Eagle's fall can land in it.
  The Mega Autootho counts as 5 places.
- Computer players path around nets they can see (within about 6 m).
- Icon: net.

## Done when
`r_OTHO2.mjs`: charges and replacement; snap cap by places; 1.5 s hold, no attack, +50%; re-catch; mounted held; Ram
stopped; bots walk round. Screenshot of a net and a catch at 851x393.

## Design rules it relies on
17-otho.md section 3 (Net), 5 (controls, fairness, edge cases).

## Where to start in the code
`core/sim/holds.js`, `buffs.js` (damage taken), `ram.js`, `eagle.js`, aiming in the special-button code (AIM2),
`render/holds.js` / `fxkit.js` for the look.

## Out of scope
Scorpions, ult, army.

## Open questions
none
