# HOME3 Home stances for Devi, Sigrun and Otho, and the home fixes from Arjun's 17 Dec screenshots

Model: O · Written by the owner 17 Dec 2026 from Arjun's HOME3 brief (chat); no design rev (art)
Status: built on launch26 (17 Dec, Arjun's go), waiting for his look and "ship". Changes from the sheets: Hrolf's horn is gripped by its mouth and drawn at .55 of its battle size on the home (it was 1.6 m); Devi sights the arrow pointing to her right so it reads from the front; no "ahh" sound (only the gulp). 17 Dec fix after Arjun's look: legs were knock-kneed (the battle idle twists the hips; now squared), and hands now close on what they hold (pieces slid into the fist, Otho's left hand and Hrolf's drinking fist placed by a two-bone reach); r_HOME3 checks every fist against its piece.

## What to build
Each stance shows who the champion is at a glance, on the ledge in the spotlight, readable at 851x393. Subtle, no big
gestures. Same machinery as HOME2: `HOME_POSE[id] = [hold, flourish, seconds]`, poses in config/poses.js (`aim` for
straight legs, as Titus has; `hands` per hand; `hide`/`prop`), flourish every 6–9 s, starting and ending on the hold.
Today all three stand 'proud' over the battle idle: knees bent, feet wide, weapon held for a fight.

| | Hold | Flourish | Hands |
|---|---|---|---|
| Devi (calm archer) | Legs straight, weight on her right leg. Bow upright at her left side, left hand on its grip with the arm straight down, the lower tip resting on the stone. Right hand low by her thigh, an arrow in it pointing down. Chin level, looking at you. | ~2.2 s: lifts the arrow to eye level, sights down the shaft, a small nod, lowers it. | L hold (bow grip), R pinch (arrow) |
| Sigrun (dry, cocky) | Weight on one hip, the other knee loose. Axe resting on her right shoulder (SMUG's arm, head behind the shoulder). Shield hanging low in her left hand, not raised. Chin up. | ~1.6 s: the axe comes off her shoulder, one lazy turn in her hand at her side, back onto the shoulder. | R hold (axe), L grip (shield) |
| Otho (lazy engineer) | Legs straight, slouched a little. Crossbow held low across his belly in both hands, tilted toward him; head down, looking at it, not at you. | ~2.4 s: his left hand turns the winch twice, then he nods at the crossbow, pleased. Still not looking at you. | R hold (stock), L pinch (at the winch) |

Changed from the brief (to discuss):
- Devi's half-draw: her bow has no string that bends (static model), so a drawn arrow would show a straight string. Sighting the arrow says "precise and calm" without it.
- Otho leaning on the crossbow: it is about 0.6 m long, so leaning means bending over. Tinkering, head down, keeps "doesn't look at you".

New tech this needs:
- A held piece turning in the hand during a pose (Sigrun's axe turn): a pose's `twirl: [from s, to s, turns]` in posefx.js.
- A held piece set for a pose: Devi's arrow pointing down in her hanging hand; Otho's crossbow following his hands on the home (not aimed level where he faces: heroes.js `aimXbow`, skipped for the home figure, no new lines in heroes.js).

From Arjun's 17 Dec screenshots (Hrolf and Otho on the home):
1. Hrolf's horn sticks straight out sideways from his hip like a tusk, in the hold and the swig. Proposed: mouth up against his belly in the hold; the swig brings the rim to his lips.
2. The men behind him are Titus's legionaries for every champion (Roman shields behind Hrolf and Otho). Proposed: his own men (Hrolf's axemen, Sigrun's Viking swordsmen, Devi's Chola archers, Otho's Autootho), a step further back in the dark.
3. Ghost figures behind the Friends and Missions panels and the Duo button: the two archers placed out wide show through the panels. Proposed: removed.
4. The champion is pixelated on the phone while the text is sharp: the home draws at the battle's resolution rung (down to about 0.6x). Proposed: the home draws at the phone's full sharpness (capped at 2x) and battles go back to their rung; if the home runs under 30 fps it falls back.
5. Otho's crossbow points sideways at his hip and every champion but Titus stands in the battle crouch: fixed by the stances.
6. The "+" places beside him sit on his horn and crossbow at the phone's wider screen: checked again after the stances.

Arjun 17 Dec (added): fix the legs and Hrolf's drinking.
7. Legs: Hrolf, Devi, Sigrun and Otho stand frozen mid-stride (one knee forward, the other foot kicked back) with
   their feet above the ledge and no shadow under them. Titus's legs are fine (his stance points them). Every home stance
   points its legs as Titus's does: feet flat, about shoulder width, weight on one leg per character, the body set so the
   soles touch the stone.
8. Hrolf's drinking: in the swig his head tips back but the horn stays at his hip pointing sideways, so he drinks from
   nothing. Re-made as a sheet below.

## Motion sheets (rally-motion skill; numbers settle in the build)
All on the home: camera still, light unchanged (his spotlight already holds the eye), hold 0.3 s at the end.

**Hrolf, swig (2.4 s).** Intent: a big, happy gulp from his huge horn.
- Hold: horn mouth up, tip down, cradled in his right hand against his belly; left hand resting on the belly.
- 0–.25 anticipation: shoulders drop, the horn dips a little.
- .25–.7 lift: elbow up, the rim comes to his lips; the head starts back at .5 (the horn leads, the head follows).
- .7–1.6 drink: head back, the horn tipped past level, a slow rock back through the spine.
- 1.6–1.8 overshoot: horn off his lips, he tips forward a touch past upright. 1.8–2.1 settle to the hold.
- Follow-through: the horn trails the arm by a late wrist key (the beard has no bone).
- Sound: three soft gulps at .9, 1.15, 1.4 and a small "ahh" at 1.8, quiet, only if the home has sound on (Last Round's gulp reused). No belch: that stays Last Round's.

**Devi, sights the arrow (2.2 s).** Intent: calm, precise; she checks her arrow is true.
- 0–.2 anticipation: the arrow hand dips. .2–.8 raise: arrow to eye level, along her line of sight; head tilts to it.
- .8–1.4 hold and sight; 1.4 a small nod (overshoot down .1 rad, settle). 1.5–2.0 lower to her thigh.
- Follow-through: her braid can't lag (no bone): none. Sound: none (quiet character).

**Sigrun, axe turn (1.6 s).** Intent: bored and cocky, showing off without trying.
- 0–.2 anticipation: the axe lifts a little off her shoulder. .2–.5 down to her side. .5–1.0 one full turn in her hand
  (fast in the middle). 1.0–1.25 up onto the shoulder, a little past (overshoot), 1.25–1.4 settle, a slight bounce in her hip.
- Sound: a soft whoosh at .75 and a light tap at 1.15 as the haft lands on her shoulder.

**Otho, winds it (2.4 s).** Intent: he trusts the machine, not you.
- 0–.2 anticipation: the crossbow tilts toward him. .2–1.4 the left hand turns the winch twice (two circles, the first
  slower). 1.4–1.6 the crossbow tilts up as he inspects it; 1.7 a small nod at it (overshoot, settle). Head never turns to the camera.
- Sound: two ratchet clicks per turn, quiet.

## Done when
store/r_HOME3.mjs passes. For each of Devi, Sigrun and Otho (`?champ=<id>`): the home figure takes his hold pose,
plays his flourish and returns to the hold; hands at the pose's shapes (within .01 rad); feet on the ledge (lowest
foot within 3 cm of the stone); what he holds inside the closed hand (as r_HAND2); Devi's bow tip on the stone; no
console errors. Also: Hrolf's horn mouth points up in the hold; the home's men are the champion's own; pixel ratio on
the home is min(device, 2) and back to the rung in battle.
r_HOME2, r_HAND2, crown2sim and crown2online (roles off and on) also pass. Checked by eye from the home camera and from
each side: hands closed on what they hold, nothing sunk into the body or cloak (Otho's cloak especially), feet on the
ledge. One commit, pushed to launch26; screenshots of all five champions on the home to Arjun. Main only on "ship".

## Design rules it relies on
- Otho (design 17): "Lazy genius: finds the least-effort way to win and lets his machines do the work. Dry and unhurried."
- Sigrun (C5): The Uninvited; "Dry, quick, cocky-but-understated; subtle humour."
- Arjun 13 Nov: humour subtle, not in your face. HOME2: no mounts on the home.

## Where to start in the code
- app/home.js: `HOME_POSE`, `homePose`, `seedDemo` (the men), `demo` (pixel ratio on the home).
- config/poses.js: SMUG (Sigrun's base), CROSS/CROSSAIM (straight legs via `aim`), HORNHOLD/hornSwig.
- render/rig/posefx.js: `poseFx`, `prop`, `empty` (+ `twirl`). render/rig/hands.js `handsNow`.
- render/rig/champgear.js: holdArrow, HORN; render/heroes.js line ~231 `aimXbow` (342 lines: no new lines).
- render/scene.js `applyPixelRatio`, render/quality.js. store/shot_HOME2.mjs, shot_HAND2.mjs `<champ> <out> home`.

## Out of scope
Titus's stance. Mounts on the home. Battle poses. New clips or models.

## Open questions
1. Devi: sight the arrow (proposed) or the half-draw with a straight string?
2. Otho: tinkering (proposed) or leaning?
3. Items 1–4 from the screenshots: all in this ticket?
