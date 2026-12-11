# EAGLE2: Eagle's fall lands like an ult on the one hit

Status: on launch26 11 Dec, not shipped. Agreed with Arjun 11 Dec.

- An enemy champion in the circle staggers 0.5 s (🌀) and is shoved about 1.5 m away from the landing. Was a 0.22 s stun
  and a ~1.9 m slide that read like a basic hit. Not a knockdown (kept for a Ram into a wall).
- Soldiers unchanged (down 1 s). Hrolf's Thunder Drop unchanged (its own champStun/kb).
- Numbers: `champStun: .5, kb: .5` on Titus's ult (`champions/titus.js`); `eagle.js` already reads them.
- Check: `node game/store/r_EAGLE2.mjs` (stagger 0.5, shove 1.1-1.9 m, soldier down). r_C3d was already failing before this.
