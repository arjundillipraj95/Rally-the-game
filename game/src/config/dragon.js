// DRAGON1 (Arjun 23 Dec 2026): the god dragon of 8:00 (design: Project doc claude/hound-and-dragon-design.md): its look, its
// arrival, and its fight. It belongs to the side leading at 8:00: that side's three guard it, the other nine attack it.
// Times in seconds, distances in metres. Starting numbers for playtests.
export const DRAGON = {
  scale: 21,                  // (the model is .5 m to its horns: 10.5 m, 22 m from wing to wing)
  // the arrival's beats, the same for all four: the element gathers, breaks, the dragon rises, settles
  arrive: { gather: 1, breaks: 2.8, reveal: 3.2, up: 4.3, end: 5 },
  // by colour (config TEAMS): hide, belly and horns, the wings' skin, what glows; sky: the tint of the sky, sun: of the light
  looks: [
    { god: 'Marina', hide: 0x2a74cc, pale: 0xbfe9f2, skin: 0x37a6d8, glow: 0x7ff2ff, glowK: 1.5, sky: 0x0b3f78, sun: 0x8fd6ff },
    { god: 'Ash', hide: 0xb52c1c, pale: 0xf0b27a, skin: 0xd9481c, glow: 0xff7a1c, glowK: 2.4, sky: 0x4a0a06, sun: 0xff9a5c },
    { god: 'Onyx', hide: 0x3f8a55, pale: 0xb9b08c, skin: 0x5c8a4a, glow: 0x9dff7a, glowK: 1.6, sky: 0x16402a, sun: 0xb6e8a0 },
    { god: 'Skye', hide: 0xf2c550, pale: 0xfff3d0, skin: 0xffe49a, glow: 0xfff6c0, glowK: 1.5, sky: 0x2c3242, sun: 0xffe6a0 },
  ],
  // ---------- the fight ----------
  hp: 1500, hpEach: 500,      // (its health: hp, and hpEach for every champion against it: 9 in a Trio battle, 3 in a Solo one)
  r: 3.8, turn: 1.7, // (its body: nobody walks through it; how fast it turns; it never leaves the middle)
  // bite: at the one it's after, in front of it only; head: how far ahead of the middle its jaws reach
  bite: { every: 2, wind: .6, hold: .35, reach: 3.4, arc: .8, dmg: 45 },
  // tail: when attackers stand behind it; warn s, then the half behind it (arc each side of straight back) out to r
  tail: { every: 6, warn: .7, hold: .5, r: 11, arc: 1.3, dmg: 35, push: 11 },
  // breath: a cone from its chest, len beyond its body, half rad each side, shown for warn s, then t s of it
  breath: { every: 10, first: 5, warn: 1.2, t: .9, len: 12, half: .42, dmg: 80 },
  // its god's own attack, at these shares of its health: wings open for warn s with the marks shown; the same harm for all four
  sign: { at: [.7, .35], warn: 1.5, dmg: 70 },
  ember: { n: 9, r: 3.1, apart: 7, burn: 4, tick: .5, burnDmg: 8 },   // Ash: n burning rocks, the ground burns after
  tide: { from: 4, spd: 11, gaps: 3, half: .38, wide: 1.2 },          // Marina: a ring rolls out with gaps; it carries whoever it hits
  fault: { n: 5, half: 1.5, stand: 4, hold: .5 },                     // Onyx: n lines out to the wall; the rocks stand and stop arrows
  storm: { t: 2, pull: 3.2, r: 11, push: 14 },                        // Skye: the wind pulls in for t s, then bursts within r
  // a living defender of each class in the arena (it lasts `linger` s after he leaves): the dragon's harm, harm taken, attack speed
  cls: { striker: 1.25, vanguard: .8, raider: 1.25, linger: 2 },
  anger: 3,                   // (it turns on an attacker who hit a defender within these seconds)
  go: .9, run: [5, 2.5],      // (a computer champion with no lane goes for it this often; on his way he stops only for a champion this near, or a soldier)
  focus: .85,                  // (a computer attacker goes for the dragon, not the rival beside him, this often)
  dodge: [.35, .65, .85],     // (computer champions step out of a mark this often, by difficulty)
  tint: { sign: .55, top: .9, stay: .3 }, // (how much of the sky turns: during the sign and the gathering, at the break, afterwards)
};
