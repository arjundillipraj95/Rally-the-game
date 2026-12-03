# RIDER1 Riders and the grab

Model: O · Written by the owner 2026-12-04 from design rev 167 (Changes for the owner, 3 Dec "Riders and the pull-down (RIDER1)")
Status: shipped 2026-12-04

## What was built
- A mount run into a champion on foot no longer shoves or tramples him: it checks and slides round (core/sim/step.js).
  Soldiers are still bowled over by a real charge.
- Steady: after a ride-by lands on a champion on foot, more ride-by blows for 1.5 s still hurt but don't shove (guard.js).
- The side grab (pulldown.js): only from the rider's side (0.55 to 3 m off his line), on letting Attack go; a slow rider
  (< 8 m/s, not a Raider) gives a fair window (0.35 s), at a gallop or a Raider only the beat (0.12 s). Off the beat the
  held blow lands. A ring closes round the Attack button (pullfx.js).
- The tackle: mounted, ride alongside an enemy rider (2.8 m, same way, speeds within 3.5) and let a held Attack go: both
  down 1.1 s, the tackler up 0.3 s sooner. A gold edge on the Attack button when it's on.
- Feel: the grabber's camera in close, the rider's screen edge, the mount cries; the tackle: hit-stop, TACKLED!, dust.

## Done when
`game/store/r_RIDER1.mjs` passes (bump, steady, grab side/front/gallop/beat, tackle); crown2sim runs to 10:00.
