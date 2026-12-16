# HAND1 Working hands (the rig, the shapes, Titus)

Model: O · Written 16 Dec 2026 from Arjun's go in chat (no design rule: pure tech/art)
Status: built (not shipped)

## What to build
Every champion's hands can close and open. Agreed with Arjun 16 Dec: four bones a hand on the shared skeleton
(22 -> 30): the four fingers close together as one (knuckles + middle joints), the thumb has two. Named shapes kept
in config (open, relaxed, wrap, grip, fist). HAND1 does the rig, the shapes and Titus end to end; HAND2 the others.

Built:
- `tools/models/hands.mjs <body>`: adds <Side>Fingers1/2 and <Side>Thumb1/2 to `<body>_anim.glb` and moves the hand's
  skin onto them. Where each joint sits and which skin is which is measured per body, per hand (HANDS table), because
  every model was made holding its own grip. Each bone closes about its own x; how closed the model already is goes on
  the bone (extras.curl), so a shape looks the same on every body. Needs `npm i --no-save @gltf-transform/core@4 playwright@1.63.0` in game/.
- `config/hands.js` HAND_SHAPES; `render/rig/hands.js` setHands(R, shapes); a pose names its shape (`hands:`), posefx applies it
  and puts the hands back when the pose ends. Battle hands are untouched (the model's own grip).
- Titus: bones added; his crossed arms use 'grip' (the front hand holds the other forearm).
- Dev: `store/shot_HAND.mjs` + `dev/handview.html` (close-ups of a body's hand, coloured by bone or place, for measuring).

## Done when
`store/r_HAND1.mjs`: Titus has 30 bones; on the home his hands are at the pose's shape; in battle the hand bones sit as the model has them; no errors.

## Out of scope (HAND2)
Hrolf, Devi, Sigrun, Otho (Arjun to say on Autootho and Fabri); battle grips on weapons; the LOD bodies.
