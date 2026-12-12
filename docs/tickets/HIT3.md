# HIT3: every champion's hits, on every phone, with sound

Status: on launch26 12 Dec, not shipped. Agreed with Arjun 11 Dec ("okay with your recommendations"), go 12 Dec.

- Looks per champion in `game/src/config/hitfx.js` (moved out of config.js; `FEEL.hitfx` points at it). Shared base:
  glint, red flash, blue ring when blocked. Accent colours from the weapon, never the faction.
  Devi: arrow streak, Piercing line flash (devifx fxpierce), volley glint+dust (devifx fxvhit). Sigrun: steep chop, heavier
  third; on the wolf claws (third = bite); red while raging. Hrolf: wide flat sweep; belly shove ring+dust. Otho: bolt
  glint+splinters, machine bolts smaller, Focused hammer ring. Titus as HIT2.
- Host: missiles.js tags a champion's arrow/bolt hit (and his machines'); melee blows were already tagged.
- Joined phones: `net/hitguess.js` (melee champion mid-swing in reach, or ranged champion facing him in range).
  Rage red shows on the host only (no rage flag in the snapshot).
- Sounds: `ui/hitsfx.js` (thump by weight, block ting, ramWhoosh at fxram, ramBoom at fxramhit). Placeholders.
- Soldiers' blows unchanged (Arjun 11 Dec).
- Checks: `node store/r_HIT3.mjs`; `node store/shot_HIT3.mjs [champ]` (slow under swiftshader, ~3 min a champion).
