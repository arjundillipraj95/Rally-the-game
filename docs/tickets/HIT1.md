# HIT1 Titus's hit effects: sparks, a mild red hit tint, Ram impact

Model: O · Written by the builder 11 Dec from Arjun's agreed answers (no design-doc section yet)
Status: replaced by HIT2 (sparks dropped), branch `hit1-sparks`, waiting for Arjun's look

## What to build
Arjun (10-11 Dec), after the Effekseer test (`fx-effekseer-spike`, comic burst judged too cartoony): a champion's blows throw
streaks of hot sparks, "a little better than plain"; dust cut right back; the white hit flash becomes a quick mild red;
Ram of Cassius gets the same sparks and fewer chips. Titus first (`FEEL.sparks.who`); other champions keep the old dots.
- `render/hitsparks.js`: one pool of spark streaks (white-hot, gold, orange; glow at the head; gravity, one bounce) plus a
  tiny contact flash, drawn on the 2D layer (`overlay.js`), ticked by `effectsTick`. Numbers: `FEEL.sparks` (config.js).
- Triggers: host blows (`core/sim/melee.js` hit(): the spark carries `hit` slash|bash|clang, `by`, `ang`), a joined phone's own
  predicted blow (`net/netgame.js`), Ram (`render/ramfx.js`: ram|wall). `app/fxbus.js` routes them; a bash and Ram add one faint
  dust puff; his own bash/Ram push the camera a little along the blow (`FEEL.sparks.kick`).
- Red tint: `FEEL.light.red` replaces white in the hit flash (`render/heroes.js` emissive, `render/soldiers.js` instance tint).

## Done when
`node store/shot_HIT1.mjs` (from `game/`, ~7 min; shots to /tmp/hit1) shows sparks and the red tint on Titus's sword hits, shield
bash and Ram at 851x393, no page errors. No `r_HIT1.mjs` assertion test yet (visual check only).

## Design rules it relies on
Arjun 26 Nov: the hit flash is toned down, applied to champions and soldiers alike. 17 Nov: knockbacks look real, nobody flies.
Moves look like what they do (13 Nov). No toon or comic shapes; no colour invert, afterimage, camera zoom or tilt, squash.

## Where to start in the code
`render/hitsparks.js`, `app/fxbus.js` ('spark' handler), `render/ramfx.js` (fxramhit), `core/sim/melee.js` (hit()).

## Out of scope
Other champions' sparks; joined phones seeing other players' Titus hits with the new look (their sparks come from the snapshot
flag, `net/netgame.js` ~368: old dots); the Effekseer branch.

## Open questions
Phone check of the tint strength and spark size; whether to widen `who` to every champion.
