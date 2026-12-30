// HIT4 (Arjun 23 Dec) how a special lands on a champion's body (render/bodyhit.js) and how basics feel (League and Unite's
// rules). Looks, sound and camera only: damage, stun and distances are the moves' own. Motion sheets: docs/tickets/HIT4.md.
export const BODYHIT = {
  freeze: { special: .12, ult: .18 }, // s the world holds for the two in it
  clear: .6, // s the Challenge button, speech bubbles and comic words stay away
  view: { rush: .6, leap: 1, after: .45, in: 7, out: 3.2 }, // the caster's camera swung to the side (rad: a rush; a leap that lands on him), s past the hit, how quickly in and out
  hush: { pre: .07, to: .08, back: .12 }, // the other sounds dip to this share for the split second before the hit
  letGo: .15, // s the pose takes to let go once he moves
  // per reaction: pose (config/poses.js), lead: how far into it the first frame is (the freeze shows it), dur, minHold (his stun
  // aside, it never lets go before this), felt by the one hit: edge, shake, buzz (ms or a pattern); kick: the camera's nudge (m)
  ram: { pose: 'foldBack', lead: .06, dur: .86, turn: true, edge: 1.3, shake: .5, buzz: 90, kick: .3, mine: { shake: .26, buzz: 45 } },
  eagle: { pose: 'oneKnee', lead: .06, dur: 1.02, edge: 1.5, shake: .7, buzz: [120, 40, 60], drop: .35, mine: { shake: .45, buzz: 80 } },
  thud: { pose: 'hopWobble', lead: 0, dur: 1.06, hop: .3, hopT: .32, edge: 1.1, shake: .55, buzz: [60, 60, 60], drop: -.22, mine: { shake: .38, buzz: [40, 50, 40] } },
  // (BOSSART) a boss's blow (render/beasthit.js): freeze: s the world holds for the one hit; free: s before he can break out of the
  // pose by moving (a boss never holds his legs); turn: he is turned to what hit him
  beast: { freeze: .08, again: .3, near: 22, last: .18, rock: 6, edge: .55, buzz: 35 },
  floored: { pose: 'oneKnee', lead: .06, dur: 1.02, free: .42, edge: 1.4, shake: .65, buzz: [110, 40, 50], drop: .3 },
  bowled: { pose: 'foldBack', lead: .06, dur: .86, free: .42, turn: true, edge: 1.4, shake: .6, buzz: 110, kick: .35 },
  slide: .3, // s a rammed champion takes over his 2 m (core/sim/drag.js)
  marks: { drag: 3, crack: 4, stones: 4, crackR: 1.25, stoneN: 18, stoneUp: 2.6 }, // s each lies there; cracks: x the circle's radius
};
// the basics, for the champions done so far (Titus): hits one and two are quick and light, the boosted third is the heavy one.
// own: what the one who struck feels (as FEEL.own); flash: how fast the red goes (1/s: 12 is .08 s); reel: x the usual rock;
// hold: false = the struck man doesn't freeze for a beat
export const BASICS = {
  who: ['titus'],
  own: { stop: { blocked: 0, heavy: .05, shove: .05, hit: 0 }, shake: { heavy: .12, shove: .1, hit: 0 }, buzz: { hit: 10, heavy: 26, blocked: 0 } },
  light: { flash: 12, reel: .45, hold: false }, third: { flash: 9, reel: 1.1, hold: true },
};
