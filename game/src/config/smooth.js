// SMOOTH1: how often each thing in a battle is worked out (seconds between). Bodies still move every frame; only the
// thinking and the posing are spaced out. Your champion, and every captain near you, always run every frame.
export const PACE = {
  think: 1 / 30,     // a soldier in or near a fight decides 30 times a second
  thinkFar: 1 / 12,  // one with no enemy within `foe` m and no player within `man` m
  foe: 14, man: 26,
  pose: .045,        // a soldier drawn as the light far figure
  poseRest: .25,     // the same, standing asleep at his post
  poseOut: .2,       // anyone outside the picture (his springs and health kept current)
  capFar: 35, capPose: .06, // a captain further than this (m) moves his limbs this often
  manNear: 7, manPose: .04, // a full-model soldier past this (m), not striking: his limbs this often
  margin: [3, 6],    // m round the picture still drawn (shadows off, on)
  mini: .045,        // the minimap
};
