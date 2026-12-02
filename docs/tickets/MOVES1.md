# MOVES1 A Moves tab on the champion card

Model: O · Written by the owner 3 Dec from Arjun's go (3 Dec, chat)
Status: built (not shipped)

## What to build
- The Champions screen's card gets a fourth tab, Moves (Stats · Moves · Army · Lore).
- One row per move: Basic combo, Ride-by, Special 1, Special 2, Ult, Army ult. Each row: the move's battle-button
  icon, its name, the level it opens (Basic 1, Special 1 at 3, Special 2 at 5, both ults at 7), one plain line on
  what it does, plain numbers (damage at level 1, recharge, reach) taken from the champion's page and `LEVELS.mult`
  so they never drift, and how it's aimed (tap / drag / lock-on / circle / hold).
- Tap a row to open it: the mounted version where it differs, and a note.
- The army ult moves from the Army tab into Moves.
- Words live in `champions/movetext.js` (one entry per champion); a champion with no entry shows his moves' names only.

## Done when
`game/store/r_MOVES1.mjs`: every built champion has words for all six rows; Titus's Moves tab shows six rows, Ram at
60 damage / 6 s / Lv 3, Eagle's fall 150 / 60 s / Lv 7; a tap opens a row; the army ult is no longer on the Army
tab; nothing cut at 851x393. Screenshots for Arjun. r_MENU5 updated for the army ult's move.

## Design rules it relies on
- Plain numbers to players, not percentages (17 Nov). A move's damage = his blow x LEVELS.mult (special 2, ult 5; BAL1).
- Level path: special 1 at 3, special 2 at 5, both ults at 7.

## Where to start in the code
`app/champpage.js` panel(); `ui/battlehud.js` ICON; `champions/stats.js` moveHit; `config/champs.js` LEVELS.

## Out of scope
The lobby's champion pick (agreed 17 Nov, not built yet): it reuses this tab when it's built. Move video clips (parked).

## Open questions
none
