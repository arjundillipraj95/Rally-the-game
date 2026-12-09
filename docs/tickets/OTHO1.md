# OTHO1 Otho core: page, stats, bolts, the Wind-up Cart, Focused mode

Model: O · Written by the owner 9 Dec from the design doc's Otho tab (rev 9; mirror `docs/spec/design/17-otho.md`), all agreed with Arjun 9 Dec
Status: built 9 Dec on launch26 (r_OTHO1). Notes: the cart has no parked state: off the seat he repairs it standing still and out of a fight (20/s); stand-in body Titus's with Devi's bow until Arjun's GLBs.

## What to build
- **Page** `champions/otho.js` (pattern: `champions/hrolf.js`): id `otho`, Otho, The Architect, Roman Striker, ranged.
  Lore, loading line and lines from 17-otho.md (lines: LINES2 form, `self` 3 a moment; `army` = the fabri lines).
- **Stats**: 340 health, 20 a hit at 1.7/s, range 12 m, 5.8 m/s on foot, mount 11.2 m/s. Budget exception (about -50%,
  agreed): note it in `champions/limits.js` like Hrolf's foot floor; every stat stays inside floor/ceiling.
- **Basic**: bolt, bolt, heavy bolt (20, 20, 30), target snap, from a hand ballista (Devi's ranged path:
  `core/sim/ranged.js`, `deviShots.js`; bolt look from `render/bolts.js`). Champion bolts skip the counter rule.
- **The Wind-up Cart** (mount): horse rules (call, path from base, can be hit, kill gold, 30 s return, recharge halves on
  death) with: no regeneration unridden: Otho repairs it (standing by it, 20/s); side grab pulls him off the seat;
  hold-and-release ride-by shot; mounted shots never lose aim; about 1.4 m wide, passes soldiers like a horse.
  Stand-in model until the art card: a box cart from the horse slot (`render/mount26.js`).
- **Focused mode (duels only)**: on duel start he swaps to hammer and pry-bar: 40 a hit at 1.2/s, reach 1.3 m, 7.2 m/s;
  standard duel rules (`core/sim/duel.js`): basic, block, parry, finisher; swaps back after.
- **Kill credit**: kills by his scorpions (OTHO3) and Giant Ballista count as his (gold, XP, score, kill lines):
  give machines an `owner` and route their blows through `creditHit` / the kill path with the owner as attacker.
- Lobby/menus: playable, in the champion grid and bot pool; Moves tab text in OTHO7.

## Done when
`game/store/r_OTHO1.mjs`: stats on the page; 3-bolt combo 20/20/30 at 1.7/s; cart call/ride/ride-by; cart doesn't
regenerate, Otho repairs it; duel swaps to Focused numbers and back. crown2sim and crown2online, roles off and on.

## Design rules it relies on
17-otho.md sections 1-3, 5 (kill credit, edge cases); the rulebook in 08-champions.md.

## Where to start in the code
`champions/index.js` (register), `champions/hrolf.js`, `champions/devi.js` (ranged page), `core/sim/ranged.js`,
`deviShots.js`, `duel.js`, `mountdraw.js`, `credit.js`, `render/mount26.js`. Confirm with graphify.

## Out of scope
Net, scorpions, ult (OTHO2/3), army (OTHO4/5), real art (OTHO6), AI (OTHO7).

## Open questions
none
