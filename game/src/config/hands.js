// HAND1: hand shapes. How closed each hand bone is, in radians from a flat open hand:
// [knuckles, middle joints, thumb base, thumb middle]. The four fingers close together as one.
// A body's own hands are already closed some way in the model (written on its bones by tools/models/hands.mjs),
// so the same shape looks the same on every champion. A pose names a shape per hand: { R: 'wrap', L: 'fist' }.
export const HAND_SHAPES = {
  open: [0, 0, 0, 0],
  relaxed: [.35, .45, .15, .1],
  wrap: [.55, .65, .3, .2], // (round something big: an arm, a shoulder)
  grip: [.75, .8, .35, .3], // (round a handle)
  fist: [1, 1.05, .6, .45],
};
