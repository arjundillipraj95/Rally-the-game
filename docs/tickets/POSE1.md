# POSE1 The ults' and specials' bodies, Testudo's walk, Skjaldborg hold-and-break (SKJ2)

Model: O · Written by the owner 2026-12-03 from Arjun's review of the move clips (chat, 3 Dec)
Status: built (not shipped)

## What to build
- A pose layer over the clips (`render/rig/posefx.js`, poses in `config/poses.js`): turns per bone about the champion's
  own axes, eased between keys, set on every phone (unit.posefx), or by an act's `pose`.
- Titus: Eagle's fall: the sword raised overhead in the wind-up and held through the leap, driven point-down into the
  floor on landing and held (act `eagle` = the leap-smash from its sword-up frame, pose `slam`). Ram: bent lower, the
  shield pushed out (lean .32, pose `ramPush`). Testudo: the men walk (their stepping speed, `walkV`).
- Devi: the bow was held back to front (flipped in the fist); Tiger's volley: drawn and braced, feet wide.
- Sigrun: on the wolf she swings her axe as it strikes; Berserkergang: a roar, arms wide; the Hunt: crouch in the
  wind-up, the pounce, a roar after the kill.
- Hrolf: Last Round: wind-up 0.75 s, the drinking horn chugged, then the belch; Thunder Drop: Eagle's slam with his
  axe; A Round for the Table: the horn raised. The horn (`horn_hrolf.glb`) swaps with the axe while held.
- SKJ2 Skjaldborg: hold 2.5 s (his side behind the front take half from the front; a blow on the front staggers its
  striker 0.4 s), then the break: 4 m in 0.5 s, each enemy in front hit once (50 champion / 35 soldier) and knocked
  down; his men +20% damage for 4 s. "SKJALDBORG!", shields slam, BREAK! with dust and a crash.

## Done when
`game/store/r_POSE1.mjs` (wind-up bodies, Skjaldborg hold/cover/stagger/break/buff, Testudo walk) and r_ULTFX1 pass;
clips at 851x393 sent to Arjun.

## Out of scope
Hrolf's own two-handed clips and the boar's leap (HROLF2); FX1b-d.

## Open questions
none
