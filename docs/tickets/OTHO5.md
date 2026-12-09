# OTHO5 Mega Autootho (army ult)

Model: O · Written by the owner 9 Dec from the design doc's Otho tab (rev 9; mirror `docs/spec/design/17-otho.md`), all agreed with Arjun 9 Dec
Status: built 9 Dec on launch26 (r_OTHO5). Health uses his men's current health (they grow with his level).

## What to build
- Army ult (charged like the others), army band aim. Needs 3+ Autootho in the band; merges 3 to 10 (extras stay).
- They walk together and lock into one giant in about 1 s (planks snapping); it can be hit while merging. Size grows
  with the count.
- Hit = 40 + 7 per Autootho at 0.85/s, same to soldiers and champions; each blow sweeps a 3 m arc in front, soldiers
  staggered 0.4 s, nobody flies. Health = their summed current health x 1.5. About 3.5 m/s. Can't be shoved or pulled;
  counts as 5 places for a net; hits gates normally.
- Lasts until destroyed; their places stay locked until then; destroyed = every Autootho in it gone. One at a time.
- Fabri repair it only out of combat (OTHO4 rule).
- Icon: Mega. Stand-in: a scaled Autootho.

## Done when
`r_OTHO5.mjs`: the 3-unit minimum and 10 cap; hit, rate, health formula (3/6/10 = 61/82/110 hit, 383/765/1275 base
health); locked places until death; sweep and stagger; no shove/pull; one at a time.

## Design rules it relies on
17-otho.md section 4 (Army ult).

## Where to start in the code
Army-ult path (`armyUlt` in `champions/hrolf.js` and its runner), `core/sim/army.js` (places), `soldier.js`.

## Out of scope
Art.

## Open questions
none
