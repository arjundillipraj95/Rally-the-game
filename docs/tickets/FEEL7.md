# FEEL7 Sigrun's Hunted, sure-hit aim marks, Titus's Riposte

Model: O · Written by the owner 2026-11-27 from Arjun's chat (27 Nov)
Status: shipped

## What to build
Arjun 27 Nov: "Devi always defeats Sigrun; a perfectly executed combo should let Sigrun kill Devi." Sigrun lost because
she couldn't pick Devi out of the soldiers, Devi Evaded once reached, and Devi walked back shooting.
- **Hunted (HUNT1)**: Pounce marks the champion it lands on for 4 s; each basic hit she lands on him adds 0.5 s (at most
  6 s from the Pounce). Meanwhile: +20% speed running at him; her basic hits slow him 20% (the third 30%) for 1 s (the
  strongest slow counts, none stack); +20% on all her blows on him; her hits lock on him over nearer soldiers; the Hunt
  takes him below 30% (20% otherwise). No re-Pounce (Arjun dropped it).
- **Pounce aim**: a tap goes to the nearest champion in reach; a drag snaps to a champion within 4 m of the finger.
- **Aim marks (AIM1)**, for every sure-hit move (Pounce, the Hunt, Eagle's fall), from the press: the move's reach as a
  ring round you, a red ring under everyone it could land on (champions bigger and brighter), a pulsing ring on the one
  it will land on and an arc to him; nobody: the arc goes grey and letting go of Pounce or the Hunt cancels (no recharge).
- **Riposte (RIPOSTE1)**, Titus's Shield of Cassius: what it blocks is stored and fills the Shield button; dropped (tapped
  again or its time) he slams it through his front arc (3 m): 1 blow + half of what it stored, at most 2 blows; each
  enemy pushed ~1 m and staggered 0.3 s. Nothing stored: a light shove. Dropped by another move or an ult: no slam.
  Never in a duel (duels have no specials).

## Done when
`game/store/r_HUNT1.mjs` (Sigrun and Titus rules, marks list, cancel); look: `game/store/shot_HUNT1.mjs`.

## Where it lives
`core/sim/hunted.js`, `core/sim/riposte.js`, `ui/aimmarks.js`, `render/huntedfx.js`; hooks in sigrun.js (Pounce pick and
mark, huntable), melee.js (damage, basic-hit slow, blocked amount), captain.js softAim, army.js speedOf, scutum.js,
deviShots.js and missiles.js (what the shield stops), net/netgame.js (a slow reaches a joined phone's own champion:
before this, Piercing shot's slow never slowed a joined player), ui/hud.js (Shield fill), render/scutumfx.js (slam).
Numbers: `champions/sigrun.js` sp1.champPick and `hunted`; `champions/titus.js` sp2.riposte.

## Open questions
none
