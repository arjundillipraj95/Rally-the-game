# OTHO4 Otho's army: Autootho, fabri, repair

Model: O · Written by the owner 9 Dec from the design doc's Otho tab (rev 9; mirror `docs/spec/design/17-otho.md`), all agreed with Arjun 9 Dec
Status: built 9 Dec on launch26 (r_OTHO4). Autootho are footmen with u.auto, fabri archers with u.fabri (infantry/archer rules for free); not new kinds.

## What to build
- **Autootho** (new kind `auto`, 1 place): infantry rules and animations; 85 health, 16 a hit, 1.26 hits/s, 5.05 m/s
  (his shares capped at +-20%: add the cap for his page). Tiers: Oak Frame (+25% health), Bronze Plating (+30% health,
  +15% damage, better block). Counter rule: infantry. Heal in castles like soldiers. Death: planks and gears, the
  shard glow flickers out (no gore). Stand-in: the legionary body tinted wood until the art card.
- **Fabri** (new kind `fabri`, 1 place, unlocked after his first castle, at most 4): archer body; 60 health, 16 m,
  a bolt every 1.5 s: 10 to soldiers, 20 to machines, gates, stone throwers and rams. Count as archers for cavalry's
  bonus; no archer bonus on infantry. Tiers: Toolkit (repair 15/s), Heavy Bolts (+50% repair, 2.5x on machines/gates).
- **Repair**: an idle fabri goes to the nearest damaged friendly machine, gate or Autootho within 8 m: 10/s, at most 3
  on one target. Priority: Giant Ballista, scorpions, Wind-up Cart, Autootho/Mega, gates. Hit: stops 2 s and shoots
  back. Autootho and the Mega only out of combat (no hit dealt or taken 3 s). Gates: damaged plates only, never a
  broken gate (castle level III Repair stays). Look: hammer taps, sparks, green +10 a second.
- **Drag-to-repair**: dragging the army order onto a friendly machine, gate or unit sends the fabri to repair it.
- Recruit menu, upgrade names and army tab for both.

## Done when
`r_OTHO4.mjs`: stats and tiers; fabri unlock and cap; repair rates, cap of 3, priority, interruption, out-of-combat
rule, broken gate untouched; drag order; cavalry bonus on fabri. crown2sim/online off+on.

## Design rules it relies on
17-otho.md section 4.

## Where to start in the code
`champions/army.js`, `stats.js`, `core/sim/army.js` (recruit, orders), `soldier.js`, `siege.js`, `forts.js`
(repairGate), `config.js` (FOOT_TIERS, ARCH_TIERS, UNITS).

## Out of scope
Mega (OTHO5), art.

## Open questions
none
