# HIT4 A special lands on the body; basics follow League and Unite

Model: O · Agreed with Arjun 23 Dec 2026 ("I'm more worried about special abilities", "Follow League and Pokémon rules",
"Basic attacks should not leave the opponent unable to act", then "Okay, go")
Status: shipped to main 23 Dec ("Ship all").

## Motion sheets (seconds from contact; the freeze holds the first, deepest frame)

Shared: a rising sound before, everything else dips for a split second, the move's own deep sound on contact. Freeze .12 for
a special, .18 for an ult. The Challenge button, speech bubbles and comic words clear for .6. The caster's camera swings to
the side as the move begins, so the enemy is beside his own champion and not behind him, and eases back .45 after. Damage,
stun and distances are what they were.

### Ram of Cassius, on a champion on foot
| Track | |
|---|---|
| Intent | He was hit by a door, and it kept coming. |
| Movement | 0 folded over the shield, arms and head thrown forward; .00-.30 driven back 2 m (eased, was one frame), torso low, both heels dug in front; .42 overshoot, tips back onto his rear foot, arms up; .62 settle, knees bent; .85 himself. Hair, crest and cloak lag on their own springs |
| Light | the flame burst where shield meets chest, nothing after it |
| Camera | side view .6 rad; a nudge along the blow as the freeze ends |
| Sound | the rush's whoosh, a dip, wood and iron with a low boom, then grit under his heels |
| Receiver | red edge on that side, a long buzz, a shake; he can act when the stun (.5) ends |
| Mark | two furrows from his heels, 3 s |

### Eagle's fall
| Intent | The sky landed on him. |
|---|---|
| Movement | 0 slammed to one knee, head bowed, a fist on the ground; held .40; .65 pushes up off the knee; 1.0 himself |
| Light | the white flash under Titus, then the cracks glow and go dark |
| Camera | rides the arc, side view for the landing; one drop, straight down |
| Sound | a rising wind through the fall (it was silent for .8), quiet .07, stone breaking over a very low hit |
| Mark | the ground cracked in a star round him, 4 s |

### Thunder Drop
| Intent | The floor kicked everyone. |
|---|---|
| Movement | .00-.32 he hops .3 m, legs loose, arms out; .32 lands deep in the knees; .50 sways one way, .68 the other, .85 a little back; 1.05 himself. Nobody is sent flying |
| Light | none; it is all dust and earth |
| Camera | side view; a bounce up, then down |
| Sound | rising through the leap, quiet .07, a double thump and a rumble rolling away |
| Mark | stones round the circle jump, fall and lie there 4 s |

If he starts moving once his stun is over, the pose lets go in .15 s: it never holds his legs.

## Basics (config `BASICS`, `core/sim/basics.js`)
- No champion's basic stops another champion moving, striking or using a special (`melee.js` hit, `free`): the third hit
  (Titus .45, Hrolf .3), a hit from behind (.5), on the beat (.75), the whirlwind (.9) and the cut after an evade (.45) lost
  their stun on champions. Extra damage and the push stay; his upper body rocks, his legs are his. Soldiers still stagger;
  a duel keeps its rules; specials and ults still lock. If Titus, Hrolf or Sigrun turn out weak: raise the third hit's damage.
- Still stun a champion, on purpose: a timed ride-by from the saddle, a timed pull off a horse (Arjun agreed 23 Dec: they take
  timing and only happen round horses).
- Titus: the clip is timed so the blade is on the man when the damage lands (`look.swingAt`: it came about .1 s later); his
  second swing is the backhand `attack` (was `slash3`, FEEL1: measured, that blade went up over the enemy's head and never
  crossed him). Hits one and two: no freeze, no shake, a .08 s red blink, a smaller spark and rock. The third: .05 s freeze,
  a nudge. A man cut down by a light hit doesn't stop the world.
- A blocked blow has no red, from anyone.

## Where
`config/bodyhit.js` (every number), `render/bodyhit.js` (the hit, the clear screen, the side view, the marks), poses `foldBack`,
`oneKnee`, `hopWobble` (`config/poses.js`; `plant` in posefx.js keeps his lowest foot or knee on the ground), `core/sim/drag.js`
(the 2 m, over .3 s, was one frame), `ui/bodysfx.js` (sounds; `boom` and `hush` in audio.js), `sideView` in camera.js (the
turning camera only: the high camera sees both). Thunder Drop's cracks (FX1c) are Eagle's fall's now; it has the stones.

## Done when
`store/r_HIT4.mjs` (fresh vite), `store/r_HIT4-join.mjs` (a joined phone) pass; `store/clip_HIT4.mjs` films before and after.

## Not in this ticket (next, after he plays it)
Pounce, Piercing shot, Tiger's volley, the Net, the other champions' basics; Shield, Rage and A Round for the Table last.
Into a wall, off a shield, head-on, and mounted: as they were.
