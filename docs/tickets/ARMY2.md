# ARMY2 Two upgrades for every soldier, no watchtower

Model: O · Agreed with Arjun 23 Dec 2026 ("remove the watch tower and ensure every soldier has 2 upgrades", then "Okay, go")
Status: shipped to main 23 Dec ("Ship all").

## What was built
- **Watchtower** out of the Upgrade menu; computers no longer buy it; its drawing, volleys and messages are gone. `G.wtowers`
  stays: it is the list Otho's machines live on. The level III castle's own watchtower (bush sight) stays.
- **Horse** upgrade out: players never had the button, only computers bought it. A mount is what his page says.
- **Rammers**, the only soldiers without upgrades (config `RAM_TIERS`, `core/sim/army.js` applyRamTier):
  - Iron Head, 110: after a run-up of 6 m the first blow on a gate or palisade does double (`melee.js` ramRun, ironHead;
    a stop of more than 1.5 s wipes the run-up). Deep boom, sparks, ring (`fxiron`, `render/soldierfx.js`).
  - Roofed Ram, 200: +50% health, arrows do half (`missiles.js`; ballista bolts and javelins in full).
  - Looks (`render/rig/ramlook.js`): a cast ram's head with horns; then a hide roof trimmed in the team's colour.
- Found on the way and fixed: a joined phone never showed an upgraded soldier's look, nor Otho's men as his (tagMen sat
  inside a comment in `clientUnit`); fabri already in the field didn't get their better repair (the same, `applyArchTier`);
  a champion shot by a castle's archers, or by Devi's storm, was told "a watchtower" did it.

## Done when
`store/r_ARMY2.mjs` passes; full matches offline and online run to the end.

## Out of scope, still open
Titus's archers and Otho's Autootho get only numbers from their first upgrade: ideas to Arjun before changing them.
