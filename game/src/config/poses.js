// POSE1 (Arjun 3 Dec) body poses for the moves that had none: keys [time s, { Bone: [x, y, z] rad }], eased between,
// laid over the clip playing (render/rig/posefx.js). Bones are the shared (Mixamo) skeleton's.
const SLAM = { Spine: [.6, 0, 0], Spine2: [.3, 0, 0], RightArm: [1.3, 0, 0], RightForeArm: [.3, 0, 0], RightHand: [1.7, 0, 0], LeftArm: [-.4, 0, .3] };
const ROAR = { Spine: [-.25, 0, 0], Spine2: [-.15, 0, 0], Head: [-.4, 0, 0], RightArm: [-.35, 0, -1.2], RightForeArm: [-.5, 0, 0], LeftArm: [-.35, 0, 1.2], LeftForeArm: [-.5, 0, 0] };
const BRACE = { LeftUpLeg: [0, 0, .28], RightUpLeg: [0, 0, -.28], Spine: [-.12, 0, 0] };
const CARRY = { RightArm: [-.85, 0, .35], RightForeArm: [-.9, 0, 0], LeftArm: [-.85, 0, -.35], LeftForeArm: [-.9, 0, 0], Spine: [.1, 0, 0] };
// (Arjun 10 Dec) Otho's hand ballista held like a crossbow: both arms forward at the chest, upright, over the plain clips
const XBOW = { RightArm: [-1.2, .8, 0], RightForeArm: [-1.0, 0, 0], LeftArm: [-.5, .3, 0], LeftForeArm: [-.6, 0, 0], Spine2: [-.04, 0, 0] };
const XBOWSHOT = { ...XBOW, Spine: [-.1, 0, 0], RightArm: [-1.15, -.25, .25], LeftArm: [-1.35, .15, -.15] };
const TWO = { LeftArm: [-.7, 0, -.7], LeftForeArm: [-.6, 0, 0], Spine: [.08, 0, 0] };
// (HOME2, Arjun 16 Dec) the home stage: smug. Chin up, chest out, weight on one hip, the weapon resting on his shoulder
const SMUG = { Head: [-.22, .2, .1], Neck: [-.06, 0, 0], Spine: [-.12, 0, 0], Spine2: [-.07, 0, 0], Hips: [0, 0, .05], RightUpLeg: [0, 0, -.1], LeftUpLeg: [0, 0, .04],
  RightArm: [-1.4, 0, -.4], RightForeArm: [-2.0, 0, 0], LeftArm: [.75, 0, .3], LeftForeArm: [.5, 0, 0] };
// (HOME2) each champion's stance on the home stage, and the little thing they do every few seconds
const CROSS = { Hips: [0, .15, 0], Neck: [0, -.05, 0], Head: [-.15, -.1, 0], Spine: [-.1, 0, 0], Spine2: [-.06, 0, 0], LeftHand: [0, 0, 0], RightHand: [0, 0, 0] };
// the arms themselves, pointed (x his left, y up, z ahead): upper arms down and a little forward, forearms folded across
// his chest, the left over the right
const CROSSAIM = { RightArm: [.55, -.56, .62], LeftArm: [-.5, -.62, .6], RightForeArm: [.95, .1, .3], LeftForeArm: [-.97, .2, .04], RightHand: [.75, -.4, -.5], LeftHand: [-.75, -.4, -.5] }; // (both forearms out in front of the breastplate, left over right; HOME3: legs from the bind pose, `square`)
const NOD = { ...CROSS, Head: [.08, -.35, 0] };
const PROUD = { Head: [-.2, .12, .06], Neck: [-.05, 0, 0], Spine: [-.12, 0, 0], Spine2: [-.06, 0, 0] };
const HORNHOLD = { RightArm: [-1.3, 0, -.35], RightForeArm: [-1.1, 0, 0], Spine: [-.16, 0, 0], Spine2: [-.08, 0, 0], Head: [-.12, .15, .1], LeftArm: [.1, 0, .25] };
// (HOME3, Arjun 17 Dec) the home stances: legs pointed straight so the feet sit flat on the ledge (the battle idle is a
// fighting crouch), arms pointed in his own frame (x his left, y up, z ahead; a 6-number aim also sets where the bone's
// own x faces: for a hand, its knuckle line). Flourishes as aimKeys, eased, with a wind-up, overshoot and settle
// (the rally-motion sheets in docs/tickets/HOME3.md).
const Q = Math.PI / 2; // (the figure's own frame is a quarter turn from his facing: this puts z ahead, x his left)
const LEGS = (sR = .1, sL = .1, kR = 0, kL = 0) => ({ RightUpLeg: [-sR, -1, .02 + kR], LeftUpLeg: [sL, -1, .02 + kL], RightLeg: [-sR * .6, -1, -.03 - kR * .6], LeftLeg: [sL * .6, -1, -.03 - kL * .6],
  RightFoot: [-.18, -.25, 1], LeftFoot: [.18, -.25, 1], RightToeBase: [-.18, -.06, 1], LeftToeBase: [.18, -.06, 1] }); // (spread each side, a loose knee forward)
const H_LEGS = {}, D_LEGS = {}, S_LEGS = {}, O_LEGS = {}; // (legs: the bind pose, `square` in posefx.js)
// Hrolf: the horn cradled at his belly, its mouth up by his chest (its mouth comes out of the
// top of his fist: HORN_HOLD); the swig raises the fist over his face, the mouth down to his lips, the tip up
const HAX = [.22, 0, -.975], FLAT = [0, -1, 0]; // (in the hand socket: from the horn's mouth to its tip, and the side of its curve)
const LIPS = w => ({ R: { on: 'head', by: 'rim', face: true, at: [0, .05, .27], w } }); // (SIG1: the horn's rim brought to his lips (`at`: from his head bone, turning with his head), as far as `w` says [time, 0..1])
const HORN_A = { ...H_LEGS, RightArm: [-.3, -.7, .7], RightForeArm: [.4, .15, 1], RightHand: [...HAX, .25, -.75, .6, ...FLAT, 1, 0, 0], LeftArm: [.25, -1, .25], LeftForeArm: [-.55, -.2, 1], LeftHand: [-.7, -.3, 1] };
const HORN_UP = { ...HORN_A, RightArm: [-.25, -.5, .85], RightForeArm: [.3, .9, .15], RightHand: [...HAX, -.8, -.05, .55, ...FLAT, -.55, 0, -.8] };
const HORN_TIP = { ...HORN_A, RightArm: [-.2, -.35, .9], RightForeArm: [.35, .85, -.1], RightHand: [...HAX, -.8, .4, .4, ...FLAT, -.45, 0, -.9] };
// (SIG1, Arjun 22 Dec: one signature horn) how he holds it in every pose, home and battle: its size, turn and place in his fist
// (his fist round the outside of it, a third of the way down from its mouth, where it is thin enough to hold)
export const HORN_HOLD = { basis: [[.885, 0, -.465], [0, -1, 0], [-.465, 0, -.885]], shift: [.02, 0, -.095], scale: .55, rim: [-.06, 0, -.166],
  belt: { at: [.4, .02, .02], rot: [Math.PI / 2, .7, 0] } }; // (on his belt when it isn't in his fist: from his hips, in his frame, m at his scale; its turn)
// the same arm in battle, his left arm left to the clip: up to his lips (Last Round), high over his head (the toast)
const R_ONLY = o => ({ RightArm: o.RightArm, RightForeArm: o.RightForeArm, RightHand: o.RightHand });
const HR_A = { ...R_ONLY(HORN_A), RightArm: [-.75, -.6, .7], RightForeArm: [-.25, .2, 1], RightHand: [...HAX, -.1, -.75, .6, ...FLAT, 1, 0, 0] }, HR_UP = R_ONLY(HORN_UP), HR_TIP = R_ONLY(HORN_TIP);
const TOAST = { RightArm: [-.45, 1, .2], RightForeArm: [-.2, 1, .15], RightHand: [...HAX, .1, -1, .2, ...FLAT, 1, 0, 0] };
const TOASTB = { RightShoulder: [0, 0, -.45], Spine: [-.12, 0, 0], Head: [-.25, 0, 0] }, GULP = { RightShoulder: [0, .4, -.45], Spine: [-.16, .25, 0], Spine2: [-.12, .5, 0], Head: [-.5, -.75, 0], LeftArm: [0, 0, .5] };
// Devi: the bow upright at her left side, its lower tip on the stone (the bow lies along the hand's own (.11, .32, .94));
// an arrow low in her right hand, pointing down (it lies along the hand's -x)
const DSH = { R: [.011, -.102, .066], L: [-.016, -.047, -.139] }; // (her arrow slid into her pinch; her bow slid down in her fist, its tip to the stone)
const BOWV = [-.22, 1, .06], ARW = [-.99, -.15, -.02];
const BOWREST = { ...D_LEGS, LeftArm: [.3, -1, .04], LeftForeArm: [.2, -1, .2], LeftHand: [.11, .32, .94, ...BOWV, .96, .21, -.18, .3, 0, 1], RightArm: [.03, -1, .02], RightForeArm: [.06, -1, .1], RightHand: [...ARW, .05, -1, .25, -.06, .27, .96, -1, 0, 0] };
const SIGHT = { ...BOWREST, RightArm: [-.35, -.65, .45], RightForeArm: [.15, .9, .4], RightHand: [...ARW, -.85, .08, .5, -.06, .27, .96, 0, 1, 0] };
// Sigrun: the axe on her right shoulder (its haft along the hand's z, the head at +z), the shield hanging low in her left
const AXE = [.15, .03, .99], EDGE = [-.99, 0, .15], SHF = [.17, .99, -.03], SHX = [-.92, .15, -.35]; // (the haft, head end; the blade's side)
const AXESH = { ...S_LEGS, RightArm: [-.3, -.9, .25], RightForeArm: [.25, 1, .15], RightHand: [...AXE, -.35, .62, -.7, ...EDGE, 0, .5, -1], LeftArm: [.2, -1, .02], LeftForeArm: [.14, -1, .12], LeftHand: [...SHF, .75, 0, .65, ...SHX, 0, -1, 0] };
const AXEDOWN = { ...AXESH, RightArm: [-.25, -1, .15], RightForeArm: [-.05, -.75, .65], RightHand: [...AXE, -.25, -.5, .8, ...EDGE, -1, 0, 0] };
// Otho: the crossbow low across his belly, both hands on it, head down at it
const TINK = { ...O_LEGS, RightArm: [-.2, -1, .2], RightForeArm: [.55, .15, .8], RightHand: [.3, 0, 1], LeftArm: [.25, -1, .3], LeftForeArm: [-.35, -.1, 1], LeftHand: [-.3, .1, 1] };
const XB = [1.4, -.2, .5, .009, .007, -.023], XB_FORE = [0, -.02, .1]; // (XB_FORE: his left hand under the crossbow's fore-stock, in its own space)
const C = (k, t) => [t, [.01, -.03 + .02 * Math.cos(k * Math.PI / 2), -.02 - .02 * Math.sin(k * Math.PI / 2)]]; // (the winch, a turn in four points)
const WIND = [[0, XB_FORE], C(0, .3), ...[1, 2, 3, 4, 5, 6, 7, 8].map(k => C(k, .3 + k * .12)), [1.6, XB_FORE]]; // (two turns of the winch, then back to the fore-stock)
const TINK_T = { Neck: [.12, 0, 0], Head: [.3, .15, 0], Spine: [-.06, 0, 0] };
export const POSES = {
  bowRest: { square: true, shift: DSH, hands: { L: 'hold', R: 'pinch' }, aim: BOWREST, keys: [[0, { Head: [-.05, 0, 0] }], [1, { Head: [-.05, 0, 0] }]] },
  arrowSight: { square: true, shift: DSH, hands: { L: 'hold', R: 'pinch' }, aimKeys: [[0, BOWREST], [.2, { ...BOWREST, RightForeArm: [-.1, -1, .05] }], [.8, SIGHT], [1.5, SIGHT], [2.0, BOWREST]],
    keys: [[0, { Head: [-.05, 0, 0] }], [.8, { Head: [.08, -.4, 0] }], [1.4, { Head: [.08, -.4, 0] }], [1.5, { Head: [.2, -.4, 0] }], [1.65, { Head: [.06, -.4, 0] }], [2.0, { Head: [-.05, 0, 0] }]] },
  axeShoulder: { square: true, hands: { R: 'hold', L: 'grip' }, aim: AXESH, keys: [[0, { Head: [-.15, .15, .08], Hips: [0, 0, -.06], Spine: [-.08, 0, .05] }], [1, { Head: [-.15, .15, .08], Hips: [0, 0, -.06], Spine: [-.08, 0, .05] }]] },
  axeTurn: { square: true, hands: { R: 'hold', L: 'grip' }, twirl: [.5, 1.0, 1], sfx: [[.75, 'swing']],
    aimKeys: [[0, AXESH], [.2, { ...AXESH, RightArm: [-.55, -.35, .55] }], [.5, AXEDOWN], [1.0, AXEDOWN], [1.25, { ...AXESH, RightArm: [-.55, -.45, .6] }], [1.4, AXESH]],
    keys: [[0, { Head: [-.15, .15, .08], Hips: [0, 0, -.06], Spine: [-.08, 0, .05] }], [1.25, { Head: [-.15, .15, .08], Hips: [0, 0, -.1], Spine: [-.08, 0, .05] }], [1.4, { Head: [-.15, .15, .08], Hips: [0, 0, -.06], Spine: [-.08, 0, .05] }]] },
  tinker: { square: true, reach: { L: { on: 'xbow', at: XB_FORE } }, hands: { R: 'hold', L: 'hold' }, xbow: XB, aim: TINK, keys: [[0, TINK_T], [1, TINK_T]] },
  tinkerWind: { square: true, reach: { L: { on: 'xbow', keys: WIND } }, hands: { R: 'hold', L: 'hold' }, xbow: XB, sfx: [[.5, 'ratchet'], [1.1, 'ratchet']],
    aimKeys: [[0, TINK], [.5, { ...TINK, LeftForeArm: [-.2, .2, 1] }], [.8, { ...TINK, LeftForeArm: [-.45, -.3, 1] }], [1.1, { ...TINK, LeftForeArm: [-.2, .2, 1] }], [1.4, TINK], [1.6, { ...TINK, RightForeArm: [.3, .1, 1] }], [2.2, TINK]],
    keys: [[0, TINK_T], [1.6, { ...TINK_T, Head: [.2, 0, 0] }], [1.7, { ...TINK_T, Head: [.45, 0, 0] }], [1.85, { ...TINK_T, Head: [.3, 0, 0] }], [2.2, TINK_T]] },
  smug: { keys: [[0, SMUG], [1, SMUG]] },
  // (HOME2) everyone else for now: chin up, chest out (their own stances come next: Devi, Sigrun, Otho)
  proud: { keys: [[0, PROUD], [1, PROUD]] },
  // Titus: upright, arms crossed, chin up, sword and shield put away; now and then a slow, unimpressed nod
  crossArms: { square: true, hide: true, lift: .3, aim: CROSSAIM, aimYaw: .15, hands: 'grip', keys: [[0, CROSS], [1, CROSS]] },
  crossNod: { square: true, hide: true, lift: .3, aim: CROSSAIM, aimYaw: .15, hands: 'grip', keys: [[0, CROSS], [.35, NOD], [.6, NOD], [1.1, CROSS]] },
  // Hrolf: the horn at his belly, belly out; now and then a long swig
  // (HOME3: re-made: mouth up at his belly; the swig takes the rim to his lips, the head following the horn)
  hornHold: { square: true, prop: 'horn', hands: { R: 'horn' }, aim: HORN_A, keys: [[0, { Head: [-.1, .1, .05] }], [1, { Head: [-.1, .1, .05] }]] },
  hornSwig: { square: true, reach: LIPS([[0, 0], [.25, 0], [.7, 1], [1.6, 1], [1.8, 0]]), prop: 'horn', hands: { R: 'horn' }, sfx: [[.9, 'gulp']],
    aimKeys: [[0, HORN_A], [.25, { ...HORN_A, RightForeArm: [.6, -.3, 1] }], [.7, HORN_UP], [1.0, HORN_TIP], [1.6, HORN_TIP], [1.8, HORN_A], [2.1, HORN_A]],
    keys: [[0, { Head: [-.1, .1, .05] }], [.25, { Head: [0, .1, 0], Spine: [.06, 0, 0] }], [.5, { RightShoulder: [0, .1, -.2], Head: [-.1, -.3, 0], Spine2: [0, .15, 0] }], [.9, { RightShoulder: [0, .2, -.4], Head: [-.12, -.6, 0], Spine: [-.08, 0, 0], Spine2: [-.05, .25, 0] }],
      [1.6, { RightShoulder: [0, .2, -.4], Head: [-.17, -.6, 0], Spine: [-.13, 0, 0], Spine2: [-.07, .25, 0] }], [1.8, { Head: [.1, 0, 0], Spine: [.1, 0, 0] }], [2.1, { Head: [-.1, .1, .05] }]] },
  // (HROLF2) the rammers: both arms forward and in, gripping the ram's beam at the waist (held while they live)
  carry: { keys: [[0, CARRY], [1, CARRY]] },
  // (Arjun 10 Dec) Otho: the crossbow hold (held while he lives, out of duels), and its kick on each shot
  crossbow: { keys: [[0, XBOW], [1, XBOW]] },
  crossbowShot: { keys: [[0, XBOW], [.06, XBOWSHOT], [.3, XBOW]] },
  // (HROLF2) Hrolf's sweeps: his off hand comes onto the axe's haft, a two-handed swing over the clip's
  twoHand: { keys: [[0, {}], [.08, TWO], [.4, TWO], [.55, {}]] },
  // (HROLF2) the belly shove: rocked back, then the belly driven forward
  bellyShove: { keys: [[0, {}], [.12, { Spine: [-.35, 0, 0], Spine2: [-.2, 0, 0], RightArm: [0, 0, -.6], LeftArm: [0, 0, .6] }], [.3, { Spine: [.2, 0, 0], Spine2: [.1, 0, 0], Hips: [-.25, 0, 0], RightArm: [.3, 0, -.9], LeftArm: [.3, 0, .9] }], [.6, {}]] },
  // a roar: chest out, head back, both arms flung wide (Berserkergang; Sigrun after the Hunt's kill)
  roar: { keys: [[0, {}], [.18, ROAR], [1, ROAR], [1.3, {}]] },
  // Last Round's wind-up (.75 s): a dip, the horn's rim to his lips, then his head back and the horn tipped (SIG1: as in the
  // home's swig, so he drinks from it); prop: the horn in his fist; mix: [s in, s out], his arm eased from and to the clip
  chug: { prop: 'horn', hands: { R: 'horn' }, mix: [.12, 0], reach: LIPS([[0, 0], [.1, 0], [.32, 1], [.8, 1]]),
    aimKeys: [[0, HR_A], [.1, HR_A], [.32, HR_UP], [.5, HR_TIP], [.8, HR_TIP]],
    keys: [[0, {}], [.1, { Spine: [.08, 0, 0] }], [.3, { RightShoulder: [0, .3, -.3], Head: [-.1, -.6, 0], Spine: [0, .2, 0], Spine2: [0, .4, 0] }], [.55, GULP], [.8, GULP]] },
  // ...and the belch: forward over his belly, arms out; the horn comes down from his lips, then his axe is back (propTo)
  belch: { prop: 'horn', propTo: .4, hands: { R: 'horn' }, mix: [0, .55], reach: LIPS([[0, 1], [.22, 0], [1, 0]]),
    aimKeys: [[0, HR_TIP], [.25, HR_A], [1, HR_A]],
    keys: [[0, GULP], [.12, { Spine: [.3, 0, 0], Spine2: [.15, 0, 0], Head: [.2, 0, 0], LeftArm: [-.3, 0, .6] }], [.7, { Spine: [.3, 0, 0], Spine2: [.15, 0, 0], Head: [.2, 0, 0], LeftArm: [-.3, 0, .6] }], [1, {}]] },
  // A Round for the Table: the horn raised high for the toast (SIG1: arm right up, the horn upright over his head)
  toast: { prop: 'horn', hands: { R: 'horn' }, mix: [.2, .3],
    aimKeys: [[0, HR_A], [.1, HR_A], [.34, { ...TOAST, RightForeArm: [-.1, 1, -.05] }], [.46, TOAST], [1.4, TOAST]],
    keys: [[0, {}], [.1, { Spine: [.08, 0, 0] }], [.34, { RightShoulder: [0, 0, -.55], Spine: [-.16, 0, 0], Head: [-.3, 0, 0] }], [.46, TOASTB], [1.1, TOASTB], [1.4, {}]] },
  // Tiger's volley: feet wide, leaning back into the draw (held with `until`)
  volleyBrace: { keys: [[0, {}], [.25, BRACE], [.3, BRACE]] },
  // Ram of Cassius (act 'ram', while it lasts): bent lower into it, the scutum driven out at arm's length
  ramPush: { whileAct: true, keys: [[0, {}], [.12, { Spine: [.15, 0, 0], Spine2: [.1, 0, 0], LeftArm: [-.55, 0, 0], LeftForeArm: [-.3, 0, 0], Head: [-.3, 0, 0] }], [99, { Spine: [.15, 0, 0], Spine2: [.1, 0, 0], LeftArm: [-.55, 0, 0], LeftForeArm: [-.3, 0, 0], Head: [-.3, 0, 0] }]] },
  // Eagle's fall and Thunder Drop (act 'eagle': land at 1.0 s): bent over, the blade driven point-down into the floor
  slam: { keys: [[0, {}], [.8, {}], [1, SLAM], [1.45, SLAM], [1.75, {}]] },
};
