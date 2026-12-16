# HAND2 Working hands for Hrolf, Devi, Sigrun and Otho; real grips in battle

Model: O · Written by the owner 16 Dec 2026 from Arjun's HAND2 brief (chat); no design rev (tech/art)
Status: built (not shipped)

## What to build
1. **Hand bones on four bodies.** Add HANDS entries for hrolf, devi, sigrun and otho in tools/models/hands.mjs, measuring each hand on its own with shot_HAND (PAINT=J, curl tests, OFF). Back up each `_anim.glb` before running the tool. What the 16 Dec close-ups show:
   - Hrolf: both hands are half-closed claws with the fingers apart, like Titus. Easiest of the four.
   - Devi: hands open, fingers spread and a little curled.
   - Sigrun: flat mitten hands with the fingers modelled as one block. That suits "four fingers as one", but her thumb lies along the palm, so its cut needs care.
   - Otho: both hands half-closed. Under his left fingers is one stray stretched face; check that it doesn't grow when the fingers move.
   - Check every hand open and in a fist from several angles before moving on.
2. **Grips in battle, for all five champions** (HAND1 left Titus's battle hands as modelled, so he's included here).
   - Today every weapon floats beside an open hand. The handle passes under the fingers or below the palm (see the before sheet).
   - For each champion and each hand, record where the held piece sits so that its handle lies across the palm along the knuckle line (an offset plus a small turn), and which shape the hand takes. Both go in a GRIP table in config/hands.js and are applied when the gear is hung, in champGear.
   - Shapes:
     - `grip` for handles: sword, axes, bow, hammer, pry-bar, crossbow stock, shield grips.
     - `relaxed` for an empty hand.
     - `wrap` for something thick: Hrolf's horn, and Otho's left hand under the crossbow stock.
     - A new `pinch` for Devi's nocked arrow (thumb closed onto the side of the index finger).
   - Each champion's hands:

     | Champion | Right hand | Left hand | In a duel |
     |---|---|---|---|
     | Titus | gladius, grip | scutum handle, grip | |
     | Hrolf | axe, grip | relaxed; grips the haft in the two-handed sweeps, only if the hand reaches it | |
     | Devi | arrow, pinch | bow, grip | both hands grip (arrows held as daggers) |
     | Sigrun | axe, grip | shield, grip | |
     | Otho | crossbow, grip | wrap under the stock | hammer and pry-bar, both grip |

     Hands are the same on a mount.
   - Which shape wins each frame: the pose's own `hands` first, then the duel shapes, then the champion's battle hands. poseFx calls battleHands (render/rig/hands.js) where it now puts the hands back to the model's shape.
3. **Home:** Hrolf's hand closes around his horn. hornHold and hornSwig get `hands: { R: 'wrap' }`, and the horn moves into his palm. The chug and toast poses in battle get the same.
4. **Tests and images.**
   - Write r_HAND2.
   - Change r_HAND1's battle check from "hands as the model holds them" to "hands at Titus's battle grip", because HAND2 changes that on purpose.
   - Add shot_HAND2: before and after close-ups of every weapon hand in battle, plus 851x393 views.

## Follow-up (Arjun 16 Dec, "do it")
Weapons fitted to each champion's own hand: each handle turned along the knuckle line, placed in the hole the closed hand leaves, and the hand closed only as far as the handle is thick (render/rig/gripfit.js). Otho's crossbow stock hangs from his right fist. r_HAND2 measures the gap between each handle and the hand's skin.

## Done when
store/r_HAND2.mjs passes:
- each of the five champion bodies has 30 bones
- home poses apply their shapes (Titus's crossed arms grip, Hrolf's horn wrap) to within .01 rad
- in battle each champion's hands are at their battle shapes; in a duel Devi's and Otho's switch; each held handle sits inside the closed hand (within 3 cm of the palm point)
- no console errors

r_HAND1, r_HOME2, crown2sim and crown2online (roles off and on) also pass. Everything goes in one commit, pushed to launch26, and the before/after images go to Arjun. It goes to main only when he says "ship".

## Design rules it relies on
None (tech/art). Arjun 16 Dec: weapons are held in a closed grip in battle and idle hands are relaxed; on the home screen Hrolf's hand closes around his horn.

## Where to start in the code
- tools/models/hands.mjs: the HANDS table (+4 bodies). game/store/shot_HAND.mjs and game/dev/handview.html for measuring.
- config/hands.js: HAND_SHAPES (+pinch), plus the new BATTLE_HANDS and GRIP tables.
- render/rig/hands.js: setHands, plus the new battleHands(R, u).
- render/rig/posefx.js: poseFx, the "no pose: hands back" line.
- render/rig/champgear.js: champGear, holdBow, holdArrow, duelLook (crossbow, duel tools, horn). Set R.battleHands here as well.
- render/rig/captainrig.js addGear (sword, axe, shields) and render/heroload.js make.
- config/poses.js: hornHold, hornSwig, chug, toast, twoHand, crossbow.
- store/r_HAND1.mjs: its battle check.
- render/heroes.js is already at 342 lines, so it gets no new lines.

## Out of scope
- Autootho and fabri hands (see open question 1).
- The champion `<body>_lod.glb` files: the game never loads them. The only far figures are the soldiers' static ones, which have no skeleton.
- Soldiers' hands, new clips, and finger movement inside clips (a hand holds one shape for each state).

## Open questions
1. Do Autootho and fabri get hands? Recommended: no. They are soldiers, many are on screen at once, and their hands are a few pixels at the battle camera. No other army has hand bones, so Otho's men alone would be the odd ones out. If soldiers' hands are wanted, they should be one later ticket that covers every army.
2. Can the lower-detail distance models stay without the new bones? Recommended: yes, with nothing to do. The champions' distance files aren't loaded at all.
