// HOUND1 (Arjun 23 Dec 2026): the Gatehound, the boss that replaces the Sceptre in the summit's arena at 5:00 (design:
// Project doc claude/hound-and-dragon-design.md). Times in seconds, distances in metres. Starting numbers for playtests.
export const HOUND = {
  hp: 10000, menX: .5,        // (soldiers, their arrows and machines deal menX of their damage to it)
  r: 2.4, spd: 5.4, turn: 3.6, at: .5, // (its body; its walk; how fast it turns; where it lands: a share of the arena's radius)
  wait: 4.5,                  // (after 5:00: the lake drains first)
  enter: 1.4,                 // (out of the gate in the middle, a leap to its spot)
  slain: 450,                 // (7:30: still alive, the gods slay it; nobody is paid)
  sees: 26,                   // (whom it goes for: the nearest within this)
  // bite: every `every` s (rage: its second half); wind: the head drawn back; reach from its body's edge; arc each side
  bite: { every: 2, rage: 1.6, wind: .4, hold: .3, reach: 2.7, arc: .85, dmg: 35 },
  // pounce: crouches `warn` s on a marked circle of r, leaps there in `fly` s, at anyone in range (HOUND2: it picked champions, and twice in a row in its rage)
  pounce: { every: 8, warn: 1, fly: .5, hold: .45, r: 3.5, min: 3.5, range: 10, dmg: 45, push: 10, stun: .9, h: 2.6 },
  // howl: once, at `at` of its health; men within r walk at `slow` for slowT s; its ghosts come
  howl: { at: .5, t: 1.6, r: 12, slow: .5, slowT: 2 },
  ghosts: { hp: 150, life: 15, dmg: 14, out: 4.5 },
  // charge (rage only): at the farthest champion at least `min` m off; warn s with its line shown, then straight on at spd
  // until the arena's wall or the ice stops it; half: half the line's width
  charge: { every: 10, first: 3, warn: 1.2, spd: 19, half: 2.6, min: 7, run: 6, dmg: 60, push: 13, stun: 1.1 },
  daze: { t: 3, x: 1.5 },     // (after a charge: no attacks, and it takes x the damage)
  dodge: [.35, .7, .9],       // (computer champions step out of a marked attack this often, by difficulty)
  scale: 10, ghostScale: 3,  // (drawn size: the model is .62 m to its ears)
};
