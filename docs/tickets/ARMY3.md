# ARMY3 Two first upgrades you can see: Titus's archers shoot as one, Otho's Autootho gets back up

Model: O · Agreed with Arjun 23 Dec 2026 (the ideas in "What next?", then "Ok build dont ship")
Status: built on launch26 23 Dec (test site only; not on main until he says "ship")

## Rules
- **Titus, archers' first upgrade (Sagittarius: "They shoot as one. Soldiers under it stop and duck")**: every 6 s, when 3 or more of his archers have men in range and 2 or more
  enemy soldiers stand together, they hold their next arrow .9 s, bows to the sky, and loose together at that spot. Enemy
  soldiers within 3.5 m of where it lands stop 1 s behind their shields: no walking, no blow, no arrow. The same man not again
  for 4 s. Champions, riders, the hound and its ghosts, men in a testudo or wedge, and men behind a raised Shield or
  Skjaldborg are not stopped; a champion takes an arrow like any other. The volley takes the place of the arrows they would have
  shot, so the damage stays where it was. Not while ordered at one target or in the shield wall. The rest of the upgrade as before.
- **Otho, Oak Frame**: the first time an Autootho falls it lies there 1.1 s and gets up with a quarter of its health (2 s in
  all). It replaces the +25% health, so in all it takes the same beating (Bronze Plating keeps +30%). While down it can't be
  hit or picked as a target. The fall pays nobody; the second one does. Not over the chasm, not the Mega.

## Motion sheets (seconds from the start)

### The volley
| Track | |
|---|---|
| Intent | One flight goes up; the men under it stop and duck. |
| Movement | 0-.9 the archers draw and lean back to the sky together; .9 loose; .9-1.8 the arrows climb high and drop together; 1.8 the men under them drop onto bent knees, shield arm up over the head (.15 s in, held, .2 s out) |
| Light | none added; the arrows are the light thing against the ground. A thin ring in Titus's colour at the spot as they land |
| Camera | still |
| Sound | a creak of bows as they draw; one deep twang for all of them; a whistle falling; a patter of thuds |
| Receiver | a soldier: down behind his shield, then himself. A champion: an arrow, nothing else |

### Getting back up
| Track | |
|---|---|
| Intent | It broke. It disagrees. |
| Movement | 0-.35 knocked onto its back; lies still to 1.1; 1.1 a jolt; 1.1-2.0 climbs to its feet, a small sway at the end |
| Light | dark while it lies; at 1.0 the shard in its chest flares amber, sparks from the joints |
| Camera | still |
| Sound | a crack of oak and a heavy fall; three clicks of a ratchet from .75; a thunk as the feet set |
| Receiver | whoever dropped it sees it rise: nobody is hurt by it |

## Where
`champions/titus.js` tiers.arch `volley`, `champions/otho.js` tiers.foot `rise` (every number); `core/sim/drill.js`,
`core/sim/getup.js`; `render/army3fx.js`, `ui/army3sfx.js`; pose `duck` (`config/poses.js`).

## Done when
`store/r_ARMY3.mjs` and `store/r_ARMY3-join.mjs` (a joined phone) pass; full matches offline and online run to the end.
Clips: `store/clip_ARMY3.mjs volley rise`.

## Notes
- The volley picks the middle of the biggest group its archers can reach; the arrows peak at 5.5 m so they stay in the picture.
- In 40 s against five footmen: 88 arrows without the upgrade, 106 with it (its faster draw is x1.1 by itself), damage +4%.
- After a change of host an Autootho that had already got up once could do it again (the new host doesn't know). Left.
- r_OTHO4 had the old health (113, 146); now 90 and 117.
