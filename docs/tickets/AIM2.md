# AIM2 Aiming specials: one drag-to-aim rule for every move

Model: O · Written by the owner 2026-11-28 from design rev 162
Status: shipped 28 Nov; Tiger's volley circle and mounted hold-for-power still wait on Arjun

## What to build
Arjun's go 28 Nov ("you build the aiming things") on the design's Controls > Aiming specials. Most of it is built
(C3l drag to aim, AIM1 lock-on marks, BS2 army ult drag); this card is the gap, found by reading the code:
1. **✕ cancel**: while aiming any special, ult or army ult, a ✕ shows above the buttons; letting go on it cancels
   (dragging back onto the button still cancels too). No recharge spent.
2. **Camera still while aiming**: a second finger's look-drag doesn't turn the camera while a move is being aimed.
3. **Tap**: Ram's tap goes at the nearest enemy champion within his charge, else straight ahead (was: always ahead).
   An army ult's tap goes toward the nearest enemy within its reach, else ahead. Evade keeps "away from the
   nearest enemy"; Pounce and the Hunt keep their own taps; the rest keep autoAim (champions first; the Settings
   "nearest" choice still applies).
4. **Circle guide**: a circle move shows a faint max-range ring round the champion plus the landing circle
   (Arrow storm; Tiger's volley once Arjun picks circle or line).
5. **Army band**: Testudo and Svinfylking show a band as wide as the army, from the soldiers' middle to the aim
   point (from the champion when the army is spread far from him), not the old ring. Drawing only.
6. **Army ult button on the right**: a round button above the ult in the thumb arc (Ram, Shield, ult, army ult),
   keeping its horn bar and ready glow; its own icon per army ult (Testudo, Snout, Storm).

## Done when
`game/store/r_AIM2.mjs`: the ✕ shows while aiming and a release on it fires nothing; a look-drag while aiming
leaves `cam.yaw` alone; a Ram tap with an enemy champion in reach faces him; Testudo's drag shows the band
(`__aim.shown().band > 0`); Arrow storm's drag shows the range ring; the army button sits in the right-hand arc;
r_ICONS passes with the army icons. Regression: crown2sim / crown2online roles off+on, r_BS2, r_ICONS, r_HUNT1.

## Design rules it relies on
docs/spec/design/10-controls-and-battle-screen.md, "Aiming specials (agreed 28 Nov)".

## Where to start in the code
`game/src/ui/abilaim.js` (aimStart/aimMove/aimEnd, drawAbilAim), `ui/aimmarks.js`, `ui/input.js` (ab1-3 and
armyBtn handlers, look pointer), `ui/battlehud.js` (ICON, army button), `ui/battle.css` (`.pad` arc),
`champions/blocks.js` aimOf (taps), `index.html` (#armyBtn).

## Out of scope
What any move does in the sim (only where its tap points). Hold-for-power on mounted charges and Tiger's volley as
a circle wait for Arjun's answers (asked 28 Nov).

## Open questions
Tiger's volley circle or line; mounted hold-for-power numbers. Built parts don't depend on them.
