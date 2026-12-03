// ULTFX1 (FX1a, Arjun 3 Dec) the ult moment: every champion ult winds up, shows a banner, moves its caster's camera
// and lands with a felt hit. Looks, sound and camera only: no damage, cooldown or range here.
export const ULTFX = {
  wind: .5, // s planted before the move runs (a page's `wind` overrides); nothing stops him, he still takes damage
  banner: { t: 1.4, small: .55, seeR: 32 }, // s on screen; the enemies' copy at `small` of the size, if he is within `seeR` m of what they see
  cam: { push: .3, pushZoom: .78, pushLift: -.4, wide: .65, wideZoom: 1.3, wideLift: 1.6 }, // the caster's camera: in for `push` s, then out for `wide` s
  hit: { stop: .08, shake: .45, near: 14 }, // anyone an ult hits (and the caster when it lands near him)
  eagle: { arcFollow: 1.15, arcLift: 1.8 }, // the caster's camera up with him on the arc
  volley: { shoulder: .72, shoulderLift: .6, arrowW: 2.4, arrowLen: 1.6, perShake: .12 }, // over her shoulder; thicker arrows; each arrow that lands
  hunt: { stop: .15, close: .62, closeLift: -.6, closeT: .9 }, // the kill: a freeze, and in close for Sigrun
  lastRound: { belchR: 6, glow: 4.6 }, // the belch's shockwave (looks only); the amber glow round him
};
// FX1b (Arjun 3 Dec) an army ult's moment: the caster's camera wide `wide` s; horn, shout and quiet bubbles within
// `hearR` m (quiet up to `hush` s); a glow under up to `maxMarks` of its men; Arrow storm's sky darkens to `sky`;
// Svinfylking's form-up and Testudo's drum beats shake (`rumble`, `drum`) within `rumbleR` m
export const ARMYFX = { wide: 1, hearR: 40, hush: 5, maxMarks: 24, sky: .45, rumble: .12, drum: .1, rumbleR: 18 };
// FX1c (Arjun 3 Dec) the specials' touches: Thunder Drop's `cracks` lines last `crackT` s, its shake; the beats held
// when a Ram or Riposte lands on you or by you; the Hunted mark's height over the head
export const SPECFX = { cracks: 7, crackT: 3, thudShake: .6, ramStop: .07, ripStop: .09, headY: 3.4 };
// FX1d (Arjun 3 Dec) the moments: a screen flash fades in `flashMs` ms (a kill's gold edges in `edgeMs`); a perfect ride-by
// holds `rideStop` s; a gate's `splinters`
export const MOMENTFX = { flashMs: 260, edgeMs: 700, rideStop: .06, splinters: 30 };
