# CROWD1 Soldiers vs champions: crowds kill slower, champions cut through faster

Model: S · Written by the owner 12 Dec 2026 from Arjun's agreement (chat, 12 Dec)
Status: built (not shipped)

## What to build
Arjun (12 Dec): "a crowd kills me quickly, also the time it takes for me to kill them; castles etc are fine".
Today 5 footmen kill a lone base champion (400 hp) in ~4 s, and he needs 4 hits (30 vs 100) per footman, so
~12 s to kill all 5. His own anchor (15 Nov) was 3 hits, 2 from behind. Three agreed changes, numbers in config:

1. **Champions' basic hits on soldiers ×1.4** (`UNITS.vsMen: 1.4` in `config/champs.js`). Base champion 30 → 42 on a
   soldier: a footman in 3 hits, 2 from behind (BACKSTAB already ×1.5). Applies to every champion's basic hits, on
   foot and mounted, melee and ranged (Titus/Hrolf/Sigrun blows, wolf claws, Devi's basic arrows, Otho's basic bolts,
   the combo's 3rd hit and its cleave, ride-by releases). Target = any non-champion unit (footman, archer, swordsman,
   cavalryman and his horse, rammers, thrower, Autootho, fabri, neutral garrisons and camp men).
   NOT specials, ults, army ults, duel Focused mode or anything with `extra.fixed` (Arjun: specials already hit ×2).
2. **Soldiers' hits on champions ×0.5** (`UNITS.menOnChamp: .5`). Footman 20 → 10, arrow 10 → 5, javelins and stones
   too. Applies to the champion and to his mount (horse, wolf, boar, Wind-up Cart), with the spear-on-horse ×1.2
   counter still on top. Soldiers' damage on soldiers, gates, nexus, chest and machines is unchanged.
   NOT castle shooters (archers, ballista), Otho's scorpions / Giant Ballista, Mega Autootho, army ults.
3. **At most 3 soldiers swing at one champion at a time** (`CROWD = { swing: 3, wait: 2.6 }`). Others whose foe is
   that champion hold a ring `wait` m out, facing him, and step in when a slot frees (a swinger dies, retargets, or
   the champion moves out of his reach). Archers and javelins are not capped (they already do ×0.5). Counts per side
   is not needed: max 3 melee attackers per champion in total, nearest first. Recount every sim tick, host only.

Expected (base champion vs 5 footmen, test checks within ±25%): his death ~13 s (was ~4 s); he kills all 5 in ~9 s
(was ~12 s).

## Done when
`game/store/r_CROWD1.mjs`:
- footman hit on a champion ≈ 10 (±20% roll), on a footman ≈ 20; archer arrow on a champion ≈ 5.
- base champion's basic hit on a footman ≈ 42, on a champion ≈ 30; a special on a footman unchanged.
- 10 enemy footmen around a stationary champion: never more than 3 in a swing at once over 10 s.
- the 5-footmen duel numbers above, in sim.
- spear-on-horse still ×1.2 over the new base; gate damage by soldiers unchanged.
Then r_INPUT1, r_HIT3 and crown2sim + crown2online, roles off and on, pass. Screenshots (851x393) of a champion in a
crowd showing the waiting ring.

## Design rules it relies on
- Soldiers do real damage, not weak minions (15 Nov): kept against soldiers and structures, halved on champions only.
- Hits-to-kill anchor (15 Nov): a champion kills a footman in 3 hits, 2 from behind.
- Castles are fine as they are (12 Dec).

## Where to start in the code
- `core/sim/melee.js` `hit(a, b, mult, extra)`: the damage line (`let dmg = a.dmg * ...`) and before
  `horseDamage` (mounted target). Apply 1 and 2 here; tell basic from special by how specials call `hit`
  (`extra`, `mult`): confirm with `graphify explain hit`, add an `extra.special` flag where a special doesn't mark itself.
- `core/sim/missiles.js` (~line 56 and the `b.hp -= dmg` at ~96): arrows, javelins; `deviShots.js`, `otho.js` for
  champions' ranged basics; `thrower.js` for stones.
- `core/sim/soldier.js` around the melee branch (`go(u, foe.x, foe.z, ...)` / `startSwing(u, foe)`): the slot check.
- Numbers: `config/champs.js` `UNITS`, new `CROWD` beside it.

## Out of scope
Champion vs champion damage, castles and their shooters, specials and ults, duels, soldier vs soldier, AI lane plans,
hit looks (HIT3), animations.

## Open questions
none
