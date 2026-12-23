# GOLD4 More gold, and a bounty on the leaders

Model: O · Agreed with Arjun 23 Dec 2026 ("people keep running out of gold", "increase the bounty from the leading team?", then "Okay, go")
Status: shipped to main 23 Dec ("Ship all").

## What was built
- Income 3/s (was 2), a castle 1.5/s to each champion of its side (was 1), a village 1/s as before (config `CROWN2`).
- Bounty (config `BOUNTY`, `core/sim/bounty.js`): from 2:00 to 8:00 a side 5 or more points ahead of the next is wanted.
  A champion of theirs pays 150 (was 50); a castle of theirs pays every champion of the side that takes it +100. Their
  soldiers pay what everyone's do. Stops at 8:00, when the leaders have the last objective to defend.
- What shows: a call when a side becomes wanted (once a minute a side at most), a WANTED tag by a leading champion's
  bar (with the price on an enemy's, over your own if it's you), a gold ring on the minimap and round the side's letter,
  "Bounty +150" over the fallen, "bounty +150" in the feed.
- Bug: the 60 gold for holding a castle was paid every tick while the capture circle emptied (three champions got about
  8,400 each in one test match). Now once in 20 s a castle (`siege.js`, `CASTLE26.moment.heldGap`).

## Why these numbers
12 computers, 4 sides, 2 matches a version: time with room for a soldier but no gold for one, all / two weakest sides:
today 24% / 34%; castles at 2/s 14% / 24%; base 3 and castles 1.5 9% / 12%. The bounty alone adds about 120 gold a
champion a match: it is for the chase, not the purse.

## Done when
`store/r_GOLD4.mjs` passes; full matches offline and online run to the end.
