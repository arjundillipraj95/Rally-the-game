# BOSSART the bosses' full movement, light, sound and what their blows do to a body

Model: O · Sheets agreed with Arjun 30 Dec 2026 ("Go"): Project doc claude/boss-motion-sheets.md. Looks only: no rule, number or warning changed.
Status: part 1, the hound, built on launch26 30 Dec (test site only; not on main until he says "ship"). Part 2, the dragon, waits for his look at it.

## Part 1: the hound
- Every move is written as keys (`config/houndmoves.js`, played by `render/rig/keys.js`), tied to `config/hound.js`'s times, so a blow is seen when
  it lands. `render/houndmotion.js` puts them over how it stands, breathes, walks and turns. Head, jaw and tail are on springs (`LAG`,
  `rig/houndrig.js` trail): they come late, swing past, settle.
- Bite twists its head to the other side each time. Pounce: hips sway twice, then nothing moves, then it springs; front paws land first. The
  entrance lands low and stares round (skipped if someone is near). Howl: its glow runs from the eyes back along the scars; the ghosts step out
  of it. Charge: two scrapes with furrows, then dark in the daze (hit it now). Death: front legs give, it tries to stand, falls on its side,
  its scars go out from the tail to the eyes. Its rage half stands lower and limps on one hind leg.
- `feelBlow`: health lost at once of 85 or more (a special) jerks its head and shoulders away for .24 s; it stops nothing.
- A champion hit (`fxbeast` from core/sim/hound.js, `render/beasthit.js`, numbers `config/bodyhit.js`): pounce puts him on one knee, the charge
  folds him and drives him back, a bite rocks his shoulders. A .08 freeze for him alone, .18 for all in the arena on the last hit. No stun: the
  pose lets go once he moves.
- Sounds on the beats (`ui/houndsfx.js`), the rest dips before a heavy one. Cracks and stones where it lands, stones off the wall it hits.

## Done when (part 1)
store/r_BOSSART.mjs, r_HOUND1 (roles off, on), r_HOUND1-join, r_HIT4. Look: `node store/clip_BOSSART.mjs dir side|front|play move[@times]`.
