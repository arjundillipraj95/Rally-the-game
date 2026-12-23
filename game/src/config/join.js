// JOIN1 (Arjun 23 Dec): your champion hurts an enemy champion and up to `max` of your men go for him too (core/sim/join.js).
export const JOIN = {
  sec: 3,           // s after your last hit on him they keep at it
  max: 3,           // joined men on one champion, all armies together
  r: 8,             // m from you: whose men count as with you
  reach: 10,        // m from him: a man on foot further than this stays (archers: their bow's range)
  keep: 4,          // m more of both for a man already at it, so nobody turns back at the edge
  run: [1.35, .8],  // they set off at a run: x pace, s
  hold: .5,         // s: a second champion you hit in the same moment doesn't call them off the first
  cue: 6,           // s between shouts and rings
  ring: { from: 2.6, to: 1.1, sec: .5 }, // the ring closing on him, m, s
};
