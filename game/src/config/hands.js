// HAND1: hand shapes. How closed each hand bone is, in radians from a flat open hand:
// [knuckles, middle joints, thumb base, thumb middle]. The four fingers close together as one.
// A body's own hands are already closed some way in the model (written on its bones by tools/models/hands.mjs),
// so the same shape looks the same on every champion. A pose names a shape per hand: { R: 'wrap', L: 'fist' }.
export const HAND_SHAPES = {
  open: [0, 0, 0, 0],
  relaxed: [.35, .45, .15, .1],
  wrap: [.55, .65, .3, .2], // (round something big: an arm, a shoulder)
  horn: [.45, .55, .25, .15], // (SIG1: round Hrolf's horn)
  grip: [.75, .8, .35, .3], // (round a handle)
  fist: [1, 1.05, .6, .45],
  hold: [1, 1.05, .55, .4], // (HAND2: shut round a weapon's handle: a hilt, a haft, a bow's grip)
  pinch: [.45, .55, .55, .4], // (HAND2: an arrow on the string, between the thumb and the side of the index finger)
};
// HAND2: each champion's hands in battle and on the home screen, when no pose names its own: { R, L }, and in a duel
// (duel: { R, L }). A pose's hands win over these, hand by hand. Keyed by the champion's look.model.
export const BATTLE_HANDS = {
  titus: { R: 'hold', L: 'grip' }, // (gladius; the scutum's handle)
  hrolf: { R: 'hold', L: 'relaxed' }, // (the axe; his free hand)
  devi: { R: 'pinch', L: 'hold', duel: { R: 'hold', L: 'hold' } }, // (an arrow on the string; the bow) (arrows held as daggers)
  sigrun: { R: 'hold', L: 'grip' }, // (the axe; the shield's grip)
  otho: { R: 'hold', L: 'wrap', duel: { R: 'hold', L: 'hold' } }, // (the crossbow's stock; under it) (hammer and pry-bar)
};
