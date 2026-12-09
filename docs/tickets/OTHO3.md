# OTHO3 Scorpion (special 2) and Giant Ballista (ult): owned machines

Model: O · Written by the owner 9 Dec from the design doc's Otho tab (rev 9; mirror `docs/spec/design/17-otho.md`), all agreed with Arjun 9 Dec
Status: built 9 Dec on launch26 (r_OTHO3). Machines live in G.wtowers (mk 'sc'/'gb'): hit and targeted like a watchtower, taking blows as a gate does.

## What to build
- **Owned machine** (new, shared): a placed structure with health, team, `owner`, range and a shooter, built on the
  castle turret code (`core/sim/turret.js`), but targeting **closest enemy first, switching to an enemy champion
  who hits a champion** (castles keep their own rule). Blows credited to the owner (kill credit, OTHO1). Can't be placed
  on walls or water. Hit by everyone like a gate; soldiers and champions can target it.
- **Scorpion** (level 5): drag a marker up to 6 m with its 12 m range ring; tap = in front of him. 2 charges, 2 s
  between placements, each refills in 15 s; two on the field, a third replaces the oldest; stays until replaced or
  broken, wherever he is. 240 health; 20 a bolt at 1/s, no boosted hit, same to soldiers and champions; normal
  damage to structures.
- **Giant Ballista** (ult, level 7; ult wind-up rules, ULTFX1): drag to place with its range ring. 20 s, 480 health.
  A bolt every 3 s: 70 to champions, 28 to soldiers, 70 to structures; shields don't stop it. Recharge 60 s.
- Icons: scorpion, giant ballista. Stand-in models: a small and a big ballista from the castle's (`render/castlefort.js`).

## Done when
`r_OTHO3.mjs`: charges, 2 s gap, replacement; closest-first and the champion switch; health and breaking; kill credit
to Otho; ballista 3 s bolts, 70/28, 20 s, gate damage. Screenshot at 851x393.

## Design rules it relies on
17-otho.md section 3 (Scorpion, Giant Ballista), 4 (taking castles), 5.

## Where to start in the code
`core/sim/turret.js` (turretTarget, turretShot), `castle3.js`, `missiles.js`, `credit.js`, `render/bolts.js`,
`render/castlefort.js`.

## Out of scope
Castle targeting (unchanged). Repair (OTHO4).

## Open questions
none
