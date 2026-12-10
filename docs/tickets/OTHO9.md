# OTHO9 Otho: machine and net tuning, the hand ballista seen, hands, the Bronze Plating freeze

Model: S · Written by the owner 11 Dec, agreed with Arjun 11 Dec ("Go")
Status: built 11 Dec on launch26 (r_OTHO2, r_OTHO3; crown2sim and crown2online, roles off and on: 0 errors).

## What to build (agreed)
- **Scorpion**: a bolt every 0.8 s (25 a second).
- **Giant Ballista**: 8 s, a bolt a second, 50 to champions, 20 to soldiers (50 on buildings). Shoots any enemy
  champion in reach first, soldiers only when there is none. The bolt flies at where he stands (no homing) and on
  through the line to its full reach: everyone on its path takes it once. A champion who keeps moving can dodge it.
- **Net**: x2 damage taken during the 1.5 s hold (net + a ballista bolt = 100), then 30% slow for 1.5 s.

## Fixes from Arjun's playtest (11 Dec)
- **Freeze**: an Autootho with Bronze Plating crashed every frame (the old armour fitted onto his clip body). He
  keeps his own body; `addArmour` skips a body without the old skeleton.
- **The hand ballista was never drawn**: folded into his gear at one angle (layer 31), so the aimed one was unseen.
  It stays its own piece (`noFold`), held out in front of his right side, a little bigger (bowScale .8).
- **"Weird hands"**: the slimming had joined faces from his hands to his hips; with his arms up they stretched into
  long sticks. export_otho.py cuts faces between a forearm/hand and the body (68 faces).
