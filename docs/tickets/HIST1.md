# HIST1 Battle history (+ the Rage icon)

Model: O · Written by the owner 2026-11-28 from Arjun's chat (28 Nov)
Status: built (not shipped)

## What to build
- Rage (Berserkergang) had no button icon: an axe wrapped in flame. Rule from now on (CLAUDE.md 10): every move ships
  with its icon; `r_ICONS.mjs` checks every champion's.
- Battle history (Arjun: "anything from that Play icon in the main menu"): every battle started from Play is kept, on
  the phone (last 100) and on the account (last 100, so a new phone has it).
  - Main menu: a History button under Shop. List, newest first: date and length, your champion's face and faction
    colour, Victory / Defeat / Draw, your side's place and points, your kills / falls / assists, rating (or MVP),
    "vs computers". A line on top: battles, won, win %.
  - Tap one: the sides' scoreline with how the points came (castles, villages, Sceptre, Crown, kills), the points over
    time, every captain's line (champion, level, rating, kills, assists, fell, objectives, army kills, gold, MVP and
    awards), the moments (castles taken, the Sceptre, the Crown, nexus banners, first blood) and your party with Play
    again (invites them back).

## Done when
`game/store/r_HIST1.mjs` (record, keep once, Play only, cap and order, the list and the summary; shots /tmp/hist/),
`game/store/r_ICONS.mjs`.

## Where it lives
`app/history.js` + `app/history.css`; the end screen keeps the record (`app/endscreen.js`, once the tally is in);
`net/online.js` hist/histGet; `online/src/index.js` table `history` (id, t, data), m_hist (16 kB max, one per 20 s),
m_histGet. The account copy only works once `online/` is deployed (on ship to main).

## Open questions
none
