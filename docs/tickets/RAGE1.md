# RAGE1 Sigrun's Berserkergang (replaces Spin)

Model: O · Written by the owner 2026-11-28 from Arjun's chat (28 Nov)
Status: built (not shipped)

## What to build
Arjun 28 Nov: Spin doesn't feel right for her; make special 2 a buff. Agreed:
- Berserkergang (level 5), a tap (no aiming): 5 s of +15% damage, +20% speed (on foot and on the wolf), +25% attack
  speed (the wolf's strikes too); her basic hits slow whoever they hit 15% for 1 s (a stronger slow, e.g. Hunted's,
  stays); her own slows cleared at the start. Recharge 12 s.
- Look, everyone: an ember-red glow round her (and the wolf), embers rising, BERSERK! and a roar (a howl on the wolf).
- Look, her own phone: the screen's edges deep red and drained of colour, the middle sharp and coloured, pulsing with a
  heartbeat; its last second flickers and fades. No blur, no full dim (readable fights, cheap on any phone).
- A computer Sigrun uses it with a champion within 6 m or 3+ enemies round her.

## Done when
`game/store/r_RAGE1.mjs`; look: `game/store/shot_RAGE1.mjs`.

## Where it lives
`core/sim/rage.js`, `render/ragefx.js`; hooks in melee.js (damage, on-hit slow), army.js speedOf, champions/stats.js
paceOf/blowGap, ui/abilaim.js (tapOnly: no aim), ui/wolfsfx.js (roar, heartbeat). Numbers: `champions/sigrun.js` sp2.
Spin's rules stay in core/sim/sigrun.js, unused; r_C5d and r_FEEL6's spin checks are retired.

## Open questions
none
