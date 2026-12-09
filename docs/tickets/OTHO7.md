# OTHO7 Otho: computer play, lines, Moves tab

Model: S · Written by the owner 9 Dec from the design doc's Otho tab (rev 9; mirror `docs/spec/design/17-otho.md`), all agreed with Arjun 9 Dec
Status: built 9 Dec on launch26 (r_OTHO7: an all-Otho match uses every move).

## What to build
- **Computer play** (`core/sim/ai26.js`, page `ai` hooks): left lane as a Striker; nets at chokes or under an
  enemy champion charging him; scorpions at gates under attack, at the Crown, or beside himself in fights; ult to
  defend a castle or push a gate with 2+ allies; Mega at 6+ Autootho when a fight starts. No block/evade outside duels.
- **Lines**: 17-otho.md tables into the page (`self` and `army`, LINES2 form); Autootho only click and creak.
- **Moves tab**: `champions/movetext.js` entry (six rows) including what Hold does (cart ride-by).

## Done when
`r_OTHO7.mjs`: an all-Otho bot match uses every move; lines fire by moment; Moves tab rows present.
crown2sim all-Otho.

## Out of scope
Rules and art.

## Open questions
none
