# LINES2 Funnier lines, by the moment, no repeats

Model: O · Written by the owner 2026-11-28 (lines agreed in chat with Arjun)
Status: built (not shipped)

## What to build
Arjun 28 Nov: Titus's and Devi's lines and their armies' funnier, matching their personality; champions 3 lines per
moment (same kept repeating); the attack order uses the charge lines.
- Champion lines by the moment: back, kill, ult, army ult, castle taken, low health (under 25%), Crown/Sceptre; plus
  taunts (a computer champion calling across). Sigrun keeps her one list for every moment.
- Each army its own lines for march (also Follow and quiet grumbles), charge (and attack), hold (6-7 each), being hit
  (launch, clout, stars) and a fight starting, besides the old ones.
- Every list says each line once, shuffled, before any repeats.

## Done when
`game/store/r_LINES2.mjs`. Regression: crown2sim/online roles off+on, r_AIM2, r_ICONS.

## Where in the code
`champions/titus.js`, `champions/devi.js` (lines), `render/banter.js` (poolOf, pick, the moments), `app/champpage.js`.
The lines now live in the code; the design doc's line lists are older.
