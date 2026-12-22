# SIG1 Hrolf's one signature horn, and Sigrun's own long axe

Model: O · Written by the owner 22 Dec 2026 from Arjun's answers (chat) to HOME3's two open questions; no design rev (art)
Status: built on launch26 22 Dec (Arjun's "Go"); shipped to main 22 Dec with the belt (his "It can be in his belt ... Then ship to main").

## What to build
- **Horn** (Arjun: "he needs to have a signature horn for himself, it cant keep changing"): the home's size (.55 of the old
  battle one) and one hold in every pose: home hold and swig, Last Round's chug and belch, A Round for the Table's toast.
- **Axe** (Arjun: "End is making sense to me", "remember she is a rider"): her hand was already near the end; the axe was too
  short to show it. Her own axe, `axe_sigrun_long.glb`: the haft .25 m longer (about 40%), the same head and grip. Her
  swordsmen and Hrolf's axemen keep `axe_sigrun.glb`. No rule or number changes (reach 1.3 m, damage 27).

## Motion sheet (camera, light and sound unchanged)
- **Chug (.75 s).** Intent: he really drinks from it. 0–.1 a dip; .32 the rim at his lips; .55 head back, horn tipped, chest
  and right shoulder turned into it. The arm eases in from the battle clip (.12 s).
- **Belch.** 0–.25 the horn comes down from his lips; .4 his axe is back in his hand; arm eased back to the clip.
- **Toast (1.4 s).** 0–.1 dip; .34 arm up, a little past; .46 settled, horn upright over his head; eased out over the last .3 s.
- **Home swig**: times as in HOME3; now the rim meets his lips and his head turns to the horn.
- **Sigrun, home**: the haft over her shoulder, the head up behind her; the axe turn points down at her side.

## Found on the way
His fist sat inside the horn's mouth (live on the home since HOME3). Now round the outside, a third of the way down.

## How it works
`HORN_HOLD` (config/poses.js): the horn's size, turn and place in his fist for every pose, and its rim. posefx.js: `mix`
(a battle pose's aimed arm eased from and to the clip), `propTo`, reach `by: 'rim'`, `face`, `w`. Hand shape `horn`.

## Done when
store/r_SIG1.mjs passes; r_HOME3, r_HOME2, r_HAND2, r_POSE1, r_ULTFX1, r_ICONS and crown2sim / crown2online (roles off and on).
Look: store/shot_SIG1.mjs.

## The belt (Arjun 22 Dec: "It can be in his belt")
Whenever the horn isn't in his fist it hangs on his left hip, mouth up, tip out past his cloak (`HORN_HOLD.belt`, champgear.js
`beltHorn`); posefx.js `prop` shows one or the other, never both. The home stance holds it in his hand, so his belt is empty there.
