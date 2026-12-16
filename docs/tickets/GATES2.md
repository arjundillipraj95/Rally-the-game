# GATES2: four wide gates on every castle; soldiers use a broken gate

Status: shipped to main 16 Dec. GATES3 (equal gate health) on launch26.

Arjun 16 Dec: gates bigger and equal on all four sides (a mounted champion couldn't get through the narrow ones);
soldiers and computers walked to a standing gate and hit it instead of going in through a broken one.

Done:
- Every castle has 4 gates (outer castles get a back gate, toward the rim), all `CROWN.cgateW` 6.4 m (clear 4.8–5.9 m
  between the wall posts). `cgateSmall` removed. Gate health unchanged: gates 0 and 3 use the big plates, 1 and 2 the small.
- Pathfinder (`core/nav.js`): castle gate cells know their gate; `setCastleGateNav` (called from `applyCastleGates`) marks
  a gate open to all (broken, level 0, unheld) or open only for its holder. `findPath/los/openGoal/walkable` take a side;
  `move.js nav()` passes the unit's alliance and re-plans when any gate opens or shuts (`navStamp`). No way round (every
  gate shut): the old search, so the men still go to the nearest gate and break it. An order on a gate still hits it.
- Attacks through walls left as they are (Arjun).

Tests: r_GATES2 (new), r_GATE1, r_CASTLE10, r_CASTLE11, r_AI3 pass; crown2sim full match runs. r_CASTLE1 ("level 3:
nothing more to buy") and r_CASTLE3 fail the same before this change.
Open: the screenshot script (store/shot_GATES2.mjs) renders blank here; check on the test site.

GATES3 (16 Dec, Arjun): every gate equally strong: `CASTLE26.plate` 450 for all (the lane gate's, unchanged); side gates were 300.
r_CASTLE10 passes 3 of 4 runs; its level-1 timing (>= 19 s) was already flaky (16–29 s run to run).
