# ULTFX1 Champion ults: the ult moment (FX1a)

Model: O · Written by the owner 2026-12-03 from design rev 167 (Changes for the owner, 3 Dec "Effects pass (FX1)")
Status: built (not shipped)

## What to build
Every champion ult gets one shared "ult moment", then its own effects. Looks, sound and camera only: no damage,
cooldown, range or growth changes. Army ults are FX1b (next card).

Shared (every champion ult):
- Wind-up ~0.5 s before the move runs: the caster is planted and nothing stops him (no stun, no shove); he still
  takes damage. The cooldown starts at the press. If he dies in it, or the move's target is gone when it fires, the
  cooldown is given back.
- Banner: the champion's story art and the ult's name slide across the caster's screen; a smaller one on the
  screens of enemies who can see him.
- Caster's camera only: pushes in ~0.3 s, then pulls wide ~0.6 s and eases back. Nobody else's camera moves;
  no freeze or slow-motion for anyone else.
- Anyone the ult hits: ~80 ms hit-stop, screen shake and a heavy sound.

Per ult:
- Eagle's fall: camera follows the arc; landing circle gold for his side, red for enemies; slam hit-stop, shake,
  dust ring.
- Tiger's volley: a tiger roar at the start; over-the-shoulder camera showing the 18 m line; a faint red line on
  the ground for enemies; a small shake per arrow that lands; thicker, brighter arrows.
- The Hunt: the lock-on line red on the target's screen; the kill gets a 150 ms freeze and a close camera for
  Sigrun; no gore. Rules unchanged (below 20% of max health, 30% if Hunted).
- Last Round: a gulp in the wind-up, then a belch shockwave (looks only, no push); the amber glow on Hrolf, not on
  his screen (no screen tint); his side cheers.

## Done when
`game/store/r_ULTFX1.mjs`: each of the four ults fires after its wind-up, the caster isn't stunned or moved in it,
the cooldown runs from the press, a death in the wind-up refunds it, the banner shows, Last Round leaves no screen
tint. Clips at 851x393 sent to Arjun.

## Design rules it relies on
Design doc, Changes for the owner, 3 Dec: Effects pass (FX1), "Every ult and army ult" and the four ults.

## Where to start in the code
core/sim/abilities.js useAbility (the ult slot goes through a wind-up), core/sim/step.js driveCaptain (planted),
render/camera.js direct() (the caster's push and pull), render/eaglefx.js, render/devifx.js, render/sigrunfx.js,
render/ragefx.js (Last Round's tint), net/netgame.js (fx moments ride by unit id).

## Out of scope
Army ults (FX1b), specials (FX1c), skill and big moments (FX1d), Hrolf's drinking clip (HROLF2: he roars meanwhile).

## Open questions
none
