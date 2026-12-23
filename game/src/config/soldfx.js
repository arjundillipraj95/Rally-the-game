// (FEEL8, Arjun 8 Dec) soldiers' fight feel. Archers draw before they loose (draw s, plus up to ripple s by the man, so
// a line looses as a ripple, not one frame); an arrow stays where it struck stuckS s in a man, groundS s in the ground
// or a wall (stuckMax at once), sunk `sink` m; a fire arrow in the ground burns a patch fireS s, fireSize big.
// Spearmen bracing plant their spears with a stamp of dust; swordsmen and cavalry burst into a charge (burstS, lean
// rad); an axeman's shield shove and a rammer's blow on a gate kick dust (shoveN, ramN sparks).
export const SOLDFX = {
  draw: .28, ripple: .35, stuckS: 2, groundS: 3, stuckMax: 160, sink: .25, fireS: 3, fireSize: 1.6,
  burstS: .6, lean: .22, braceN: 5, shoveN: 6, ramN: 14,
  iron: { sparks: 14, wood: 18, ring: 3.2, near: 14, shake: .3 }, // (ARMY2: the Iron Head's first blow)
};
