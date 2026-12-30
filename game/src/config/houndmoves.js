// BOSSART (Arjun 30 Dec 2026, "Go"): how the Gatehound moves (sheets: Project doc claude/boss-motion-sheets.md, card
// docs/tickets/BOSSART.md). Keys: render/rig/keys.js. Times s from the start of the move, tied to HOUND's own times, so a blow
// is seen when it lands. Sizes are the model's own (.62 to its ears; x10 in the arena). Looks only: nothing here is a rule.
import { HOUND } from './hound.js';
const legs = (f, b = f) => ({ frontL: f, frontR: f, backL: b, backR: b });

const B = HOUND.bite.wind, BE = B + HOUND.bite.hold;
// s: the side its head twists to, the other one each time
export const BITE = s => [[0, {}],
  [B * .62, { z: -.055, y: -.015, pitch: -.035, neck: [-.42, -.1 * s], head: [-.08, 0, -.05 * s], jaw: [-.22], tail1: [.12] }],
  [B * .84, { z: -.06, y: -.02, pitch: -.045, neck: [-.48, -.12 * s], head: [-.26, 0, -.08 * s], jaw: [.24], tail1: [.15] }],
  [B, { z: .1, y: -.02, pitch: .085, neck: [.46, .06 * s], head: [.14, 0, .1 * s], jaw: [-.42] }, 'in'],
  [B + .07, { z: .125, y: -.03, pitch: .11, neck: [.58, .16 * s], head: [.04, .1 * s, .34 * s], jaw: [-.42], tail1: [-.12] }, 'out'],
  [BE, { neck: [.05], jaw: [-.33] }]];

const W = HOUND.pounce.warn, F = HOUND.pounce.fly, L = HOUND.pounce.hold;
const LOW = { y: -.12, z: -.05, pitch: .19, neck: [.36], head: [-.52], jaw: [-.3], tail1: [-.32], tail2: [.1], ...legs([.012, 0, .02], [.014, 0, .02]) };
export const CROUCH = [[0, {}], [W * .35, LOW, 'out'], [W * .85, { ...LOW, y: -.13 }], [W * .93, { ...LOW, y: -.15, z: -.075, pitch: .17 }], [W, { ...LOW, y: -.15, z: -.075, pitch: .17 }]];
export const SWAY = { from: W * .35, to: W * .85, n: 2, roll: .055, tail: .4 }; // (its hips, twice, like a cat's; then nothing moves)
export const LEAP = [[0, { y: -.06, z: .02, pitch: -.14, neck: [-.1], jaw: [-.05], ...legs([0, .02, .06], [0, 0, -.05]) }],
  [F * .3, { z: .08, pitch: -.24, neck: [.1], head: [-.1], jaw: [.12], tail1: [-.05], ...legs([-.01, .1, .2], [0, .01, -.2]) }, 'out'],
  [F * .62, { z: .05, pitch: .04, neck: [.12], head: [-.12], jaw: [.18], tail1: [.25], ...legs([-.04, .08, .2], [.01, .09, -.13]) }],
  [F, { pitch: .3, neck: [-.12], head: [-.05], jaw: [.1], tail1: [.15], ...legs([-.03, 0, .14], [.02, .14, .02]) }]];
const HIT = { pitch: .3, neck: [-.12], head: [-.05], jaw: [.1], tail1: [.15], ...legs([-.02, 0, .12], [.02, .14, .02]) };
export const LAND = [[0, HIT], [.1, { y: -.15, z: .05, pitch: .24, neck: [.3], head: [.1], jaw: [-.38], tail1: [.2], ...legs([.045, 0, .09], [.02, .06, .05]) }, 'out'],
  [.19, { y: -.15, pitch: .03, neck: [.42], head: [.08], jaw: [-.36], tail1: [-.2], ...legs([.045, 0, .05], [.04, 0, .06]) }], [L, { y: -.02, neck: [.08] }]];
// out of the gate: the same leap, longer; then the stare: its head stays down, comes up slowly, and it looks round
const N = HOUND.enter;
export const ENTER = LEAP.map(([t, p, h]) => [t / F * N, p, h]);
export const STARE = [[0, HIT], [.12, { y: -.17, z: .05, pitch: .24, neck: [.42], head: [.2], jaw: [-.38], tail1: [.2], ...legs([.05, 0, .09], [.02, .06, .05]) }, 'out'],
  [.24, { y: -.16, pitch: .03, neck: [.6], head: [.3], jaw: [-.38], tail1: [-.2], ...legs([.05, 0, .05], [.04, 0, .06]) }], [.42, { y: -.13, pitch: .03, neck: [.62], head: [.3], jaw: [-.38], ...legs([.05, 0, .05], [.04, 0, .06]) }],
  [1.1, { y: -.02, neck: [-.12], head: [.12], jaw: [-.3] }], [1.45, { neck: [-.08, .38], head: [.1, .2], jaw: [-.26] }], [1.9, { neck: [-.08, -.38], head: [.1, -.2], jaw: [-.26] }], [2.3, {}]];

const H = HOUND.howl.t, UP = { pitch: -.17, y: -.02, neck: [-.8], head: [-.42], jaw: [.18], tail1: [.35], ...legs([.012, 0, 0]) };
export const HOWL = [[0, {}], [H * .15, { y: -.07, z: -.02, pitch: .13, neck: [.5], head: [.1], jaw: [-.38], tail1: [-.3], ...legs([.02, 0, 0]) }], [H * .22, { y: -.08, z: -.03, pitch: .14, neck: [.54], head: [.12], jaw: [-.38], tail1: [-.35], ...legs([.02, 0, 0]) }],
  [H * .37, { ...UP, pitch: -.23, neck: [-1], head: [-.55] }, 'out'], [H * .47, UP], [H * .8, { ...UP, jaw: [.12] }], [H, { y: -.03, pitch: .06, neck: [.3], head: [-.12], jaw: [-.02], ...legs([.018, 0, 0]) }]];
export const RAGE = { y: -.026, pitch: .02, neck: [.1], head: [-.04], ...legs([.016, 0, 0], [.012, 0, 0]) }; // (from its howl on it stands lower and wider)

const S = HOUND.charge.warn, SET = { y: -.05, pitch: .09, neck: [.46], head: [-.16], jaw: [-.3], tail1: [-.3] };
export const SCRAPE = [[0, {}], [S * .16, SET], [S * .24, { ...SET, frontR: [0, .05, .11] }], [S * .3, { ...SET, frontR: [0, 0, .12] }], [S * .48, { ...SET, y: -.06, z: -.015, frontR: [0, 0, -.09] }, 'in'],
  [S * .57, { ...SET, y: -.065, neck: [.52], frontR: [0, .07, .13] }], [S * .63, { ...SET, y: -.07, neck: [.55], frontR: [0, 0, .14] }], [S * .82, { ...SET, y: -.08, z: -.03, pitch: .13, neck: [.6], frontR: [0, 0, -.13] }, 'in'],
  [S * .95, { y: -.105, z: -.1, pitch: -.02, neck: [.42], head: [-.2], jaw: [-.1], tail1: [-.35], ...legs([0, 0, .03], [0, 0, .02]) }], [S, { y: -.11, z: -.11, pitch: -.03, neck: [.42], head: [-.2], jaw: [-.05], tail1: [-.35], ...legs([0, 0, .03], [0, 0, .02]) }]];
export const FURROWS = [S * .48, S * .82]; // (the claws have dragged by then: a mark each)
export const RUN = { y: -.035, pitch: .03, neck: [.34], head: [-.16], jaw: [.02], tail1: [-.2] };

const Z = HOUND.daze.t, HANG = { y: -.13, z: -.05, neck: [.62], head: [.18], jaw: [-.14], tail1: [-.35], ...legs([.055, 0, .02], [.03, 0, .03]) };
export const DAZED = [[0, { z: .06, pitch: .1, neck: [.3], jaw: [0] }], [.07, { z: .13, y: -.03, pitch: .32, roll: .08, neck: [.95, .35], head: [.4, 0, .4], jaw: [-.42], tail1: [.3], ...legs([.03, 0, .06], [.02, .2, .06]) }, 'out'],
  [.3, { z: .04, y: -.07, pitch: .2, roll: .12, yaw: .34, neck: [.7, .3], head: [.25, 0, .3], jaw: [-.2], tail1: [.2], ...legs([.04, 0, .04], [.03, .12, .06]) }], [.42, { z: 0, y: -.14, pitch: .02, yaw: .46, neck: [.55, .1], jaw: [-.2], ...legs([.05, 0, .02], [.03, 0, .04]) }],
  [.58, { ...HANG, y: -.1, yaw: .42, roll: -.1, frontL: [.07, .07, .05] }], [.74, { ...HANG, yaw: .38, roll: -.13 }], [.9, { ...HANG, y: -.1, yaw: .34, roll: .08, frontR: [.07, .07, .05] }], [1.06, { ...HANG, yaw: .3, roll: .12 }],
  [1.22, { ...HANG, y: -.11, yaw: .28, backL: [.05, .06, 0] }], [1.4, { ...HANG, yaw: .26 }], [Z * .8, { ...HANG, y: -.14, yaw: .22 }], [Z * .85, { ...HANG, y: -.12, yaw: .18, neck: [.3], head: [0] }], [Z, { y: -.02, neck: [.05] }, 'out']];
export const WOBBLE = { from: .5, to: Z * .78, spd: 2.7, neck: .3, head: .24, roll: .04 }, SHAKE = { from: Z * .82, to: Z * .97, spd: 34, neck: .2, head: .42 }; // (its head hangs and swings; then it shakes it clear)

const DOWN = { y: -.2, roll: 1.35, neck: [.15], head: [.1], jaw: [-.16], tail1: [.1], frontL: [.2, .1, .03], frontR: [-.12, .02, .02], backL: [.2, .1, -.02], backR: [-.12, .02, -.03] };
export const DEAD = [[0, {}], [.16, { y: .01, z: -.05, pitch: -.2, neck: [-.62, .15], head: [-.3, 0, .2], jaw: [.2], tail1: [-.2], ...legs([0, .03, .05], [0, 0, 0]) }, 'out'], [.45, { y: -.13, pitch: .22, neck: [.35], head: [.1], jaw: [-.1], ...legs([.05, 0, .07], [.01, 0, 0]) }, 'in'],
  [.72, { y: -.07, pitch: .1, roll: -.05, neck: [-.15], head: [-.1], jaw: [-.2], ...legs([.04, 0, .05], [.01, 0, 0]) }], [.98, { y: -.14, pitch: .16, roll: .12, neck: [.25], jaw: [-.1], ...legs([.07, 0, .06], [.02, 0, .02]) }, 'in'],
  [1.36, { ...DOWN, neck: [-.25, 0, -.2], head: [0] }, 'in'], [1.5, { ...DOWN, y: -.19, roll: 1.3, neck: [.1] }, 'out'], [1.62, DOWN], [2.1, { ...DOWN, y: -.205, jaw: [-.05] }], [2.7, { ...DOWN, y: -.215, jaw: [-.2] }]];

// what glows: how bright, and from the head how far back (1: all of it, 0: the eyes and the muzzle only)
export const GLOW = { calm: [.55, .1], crouch: [1.5, .16], stare: [1.7, .12], howl: 2.7, rage: [1.45, 1], run: [2.3, 1], out: [.05, 1] };
// parts that trail the body: [how stiff (rad/s), how damped (1: no swing past)], and how far a turn or a stop throws them
export const LAG = { neck: [34, .8], head: [24, .5], jaw: [60, .9], tail1: [12, .34], tail2: [9, .28] };
export const THROW = { turn: { neck: -.03, head: -.05, tail1: -.13, tail2: -.2 }, stop: { neck: .005, head: .007, tail1: .004, tail2: .008 } };
// a big blow taken (health lost at once): its head and shoulders jerk away from it; it never stops what it's doing
export const FLINCH = { dmg: 85, every: .4, t: .24, neck: .42, chest: .16, back: .2 };
export const LIMP = { hind: 'backR', lift: .55, dip: .022 }; // (its rage half: one hind leg short)
