# INPUT1: a special is never thrown away

Status: on launch26 12 Dec, not shipped. Agreed with Arjun 12 Dec ("Goo").

- Cause: every champion arrow stunned the man hit .12 s (missiles.js push), every light melee blow .22 s (melee.js hit),
  and `blocked()` refuses a special while `stun > 0`: the press was dropped with no word, so no aim line, no Ram.
- Basic hits (no explicit stun, not fixed/ult, not a guard break) no longer stun a champion. Soldiers unchanged.
- `pressAbility` (core/sim/abilities.js): busy -> kept `FEEL.input.buf` (0.4 s) in G.abBuf, fired from abilityTick when
  free; else `fxnotnow` -> "Stunned"/"Busy" over your champion. Used by the host's own presses and joined phones' (netgame).
- The button aims even while busy (champnet abilityReady). A joined phone no longer sets the cooldown itself.
- Check: `node store/r_INPUT1.mjs`.
