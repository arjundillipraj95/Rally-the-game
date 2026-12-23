// HIT2 + HIT3 (Arjun 11-12 Dec): how a champion's blow lands (render/hitfx.js), one block per champion. The shared base
// (white glint, the red flash in FEEL.light, a blue ring when blocked) is the same for all; each champion adds his own
// shapes from his weapon, in his weapon's accent colour (never a faction colour). A new champion needs his own block
// (template: docs/spec/design/16, "Hit look"); without one his blows fall back to the old dots.
// A kind: shape name -> { tex, size [from, to] m, life s, hold (share of life at full), grow, color, op, squash (height
// share), aim: 'jit' (a little random turn) | 'swing' (along the blow, mirrored each hit) | 'blow' (along the blow) |
// 'steep' (across the blow, chopping down) | 'rand' | 'none', lite: false = skipped on low-quality phones, red: turns red
// while she rages }; tex 'groundring' lies flat on the ground. Not shapes: dust (puffs), chips (share of the Ram's wood
// chips), thump (weight of the low thump under the hit, 0 = none). kick: his own heavy blow nudges the camera (by kind).
const glint = (a, b, extra) => ({ tex: 'glint', size: [a, b], life: .13, hold: .3, grow: 3, aim: 'jit', ...extra });
const gring = (to, color, extra) => ({ tex: 'groundring', size: [1, to], life: .35, hold: .15, grow: 1.6, color, op: .8, ...extra });
const clang = { glint: glint(1.5, 2.2, { life: .12, color: '#dcecff' }), block: { tex: 'ring', size: [1.6, 2.6], life: .3, hold: .3, grow: 2.5, color: '#5aa0ff', aim: 'none' }, thump: 0 };

export const HITFX = {
  kick: { bash: .12, ram: .16, wall: .2, pierce: .1 },
  base: { clang },
  // Titus, gladius and scutum (HIT2): a crescent across a sword hit, a ground ring under the bash, flames on the Ram
  titus: {
    slash: { glint: glint(1, 1.5, { life: .1 }), crescent: { tex: 'crescent', size: [2.1, 2.9], life: .14, hold: .2, grow: 2.6, color: '#ffe6c0', aim: 'swing', lite: false }, thump: .7 }, // (HIT4: a quick light hit)
    bash: { glint: glint(2.2, 3.2, { life: .15 }), dust: 1, ring: gring(4.2, '#ffd9a0'), thump: 1.3 },
    ram: { glint: glint(1.5, 2.3, { life: .12 }), dust: 0, chips: 0, thump: 1.6, // (HIT4: small enough that the freeze shows his body fold, not a ball of fire)
      burst: { tex: 'burst', size: [1.1, 2.6], life: .2, hold: .2, grow: 2.2, op: .7, color: '#ffe2b8', aim: 'rand' },
      ring: gring(5.5, '#ffc98a', { life: .45, hold: .1, grow: 1.4, op: .85 }) },
    wall: { glint: glint(3, 4.2, { life: .18 }), dust: 1, chips: .15, thump: 2,
      burst: { tex: 'burst', size: [3, 5.6], life: .42, hold: .3, grow: 2, color: '#ffe2b8', aim: 'rand' },
      ring: gring(6.5, '#ffc98a', { life: .5, hold: .1, grow: 1.3, op: .9 }) },
  },
  // Devi, the bow (gold): a short streak along the arrow's flight; Piercing shot a long line flash through each man;
  // Tiger's volley a small glint and dust where each arrow lands
  devi: {
    arrow: { glint: glint(1.1, 1.6, { life: .11 }), streak: { tex: 'streak', size: [1.8, 2.6], life: .14, hold: .25, grow: 3, color: '#ffd27a', squash: .22, aim: 'blow' }, thump: .5 },
    pierce: { glint: glint(2, 3, { life: .16 }), streak: { tex: 'streak', size: [3.6, 5.4], life: .22, hold: .3, grow: 3, color: '#ffe9b0', squash: .2, aim: 'blow' }, ring: gring(2.6, '#ffd27a', { life: .3 }), thump: 1.2 },
    volley: { glint: glint(.9, 1.3, { life: .1 }), dust: 1, thump: 0 },
  },
  // Sigrun, the axe (and her wolf): a short steep chop; the third, heavier; on the wolf three claw streaks and a snap
  // ring on the bite; while she rages her crescents burn red
  sigrun: {
    slash: { glint: glint(1.5, 2.2), crescent: { tex: 'crescent', size: [2.4, 3.2], life: .15, hold: .2, grow: 2.8, color: '#ffd0a0', squash: 1.15, aim: 'steep', lite: false, red: true }, thump: 1 },
    bash: { glint: glint(2, 2.9, { life: .14 }), crescent: { tex: 'crescent', size: [3, 3.9], life: .17, hold: .2, grow: 2.6, color: '#ffc890', squash: 1.2, aim: 'steep', lite: false, red: true }, dust: 1, thump: 1.4 },
    claw: { glint: glint(1.1, 1.6, { life: .1 }), claws: { tex: 'claws', size: [1.8, 2.6], life: .16, hold: .25, grow: 3, color: '#fff0dc', aim: 'steep', red: true }, thump: .8 },
    bite: { glint: glint(1.6, 2.3), snap: { tex: 'ring', size: [.6, 1.7], life: .16, hold: .2, grow: 3.5, color: '#fff0e0', aim: 'none' }, thump: 1.2 },
  },
  // Hrolf, the two-handed axe: a wide, flat sweep; the belly shove a ground ring and dust
  hrolf: {
    slash: { glint: glint(1.8, 2.6), crescent: { tex: 'crescent', size: [3.8, 5], life: .2, hold: .2, grow: 2.3, color: '#ffcf90', squash: .55, aim: 'swing', lite: false }, thump: 1.2 },
    bash: { glint: glint(2.2, 3, { life: .15 }), ring: gring(4.4, '#ffd9a0'), dust: 2, thump: 1.5 },
  },
  // Otho, bolts and his hammer (wood): a glint and splinters on a bolt, smaller from his machines; in Focused mode the
  // hammer lands like a bash
  otho: {
    bolt: { glint: glint(1.3, 1.9, { life: .12 }), splinters: { tex: 'splinters', size: [1.9, 2.7], life: .22, hold: .2, grow: 2.6, color: '#e8c9a0', aim: 'blow' }, thump: .7 },
    mbolt: { glint: glint(1, 1.4, { life: .1 }), splinters: { tex: 'splinters', size: [1.3, 1.8], life: .18, hold: .2, grow: 2.6, color: '#e8c9a0', aim: 'blow' }, thump: .4 },
    slash: { glint: glint(1.8, 2.6, { life: .14 }), ring: gring(3.2, '#ffd9a0', { life: .3 }), thump: 1.2 },
    bash: { glint: glint(2.2, 3.2, { life: .15 }), ring: gring(4.2, '#ffd9a0'), dust: 1, thump: 1.4 },
  },
};
