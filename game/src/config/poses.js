// POSE1 (Arjun 3 Dec) body poses for the moves that had none: keys [time s, { Bone: [x, y, z] rad }], eased between,
// laid over the clip playing (render/rig/posefx.js). Bones are the shared (Mixamo) skeleton's.
const SLAM = { Spine: [.6, 0, 0], Spine2: [.3, 0, 0], RightArm: [1.3, 0, 0], RightForeArm: [.3, 0, 0], RightHand: [1.7, 0, 0], LeftArm: [-.4, 0, .3] };
const ROAR = { Spine: [-.25, 0, 0], Spine2: [-.15, 0, 0], Head: [-.4, 0, 0], RightArm: [-.35, 0, -1.2], RightForeArm: [-.5, 0, 0], LeftArm: [-.35, 0, 1.2], LeftForeArm: [-.5, 0, 0] };
const CHUG = { Spine: [-.35, 0, 0], Spine2: [-.25, 0, 0], Head: [-.6, 0, 0], RightArm: [-2.2, 0, .9], RightForeArm: [-1.1, 0, 0], LeftArm: [0, 0, .5] };
const LIFT = { Spine: [-.05, 0, 0], RightArm: [-1.5, 0, -.2], RightForeArm: [-1.4, 0, 0] };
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
const CROSS = { Hips: [0, .55, 0], Neck: [0, -.15, 0], Head: [-.15, -.35, 0], Spine: [-.1, 0, 0], Spine2: [-.06, 0, 0], LeftHand: [0, 0, 0], RightHand: [0, 0, 0] };
// the arms themselves, pointed (x his left, y up, z ahead): upper arms down and a little forward, forearms folded across
// his chest, the left over the right
const CROSSAIM = { RightArm: [.55, -.56, .62], LeftArm: [-.5, -.62, .6], RightForeArm: [.95, .1, .3], LeftForeArm: [-.97, .2, .04], RightHand: [.75, -.4, -.5], LeftHand: [-.75, -.4, -.5],
  RightUpLeg: [-.1, -1, .02], LeftUpLeg: [.1, -1, .02], RightLeg: [-.1, -1, -.03], LeftLeg: [.1, -1, -.03], RightFoot: [-.18, -.25, 1], LeftFoot: [.18, -.25, 1], RightToeBase: [-.18, -.06, 1], LeftToeBase: [.18, -.06, 1] }; // (both forearms out in front of the breastplate, left over right; legs straight, toes a little out)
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
const H_LEGS = LEGS(.16, .16), D_LEGS = LEGS(.03, .2, 0, .12), S_LEGS = LEGS(.05, .24, 0, .14), O_LEGS = LEGS(.1, .12, .04, 0);
// Hrolf: the horn cradled at his belly, its mouth up by his chest (the horn turned in his fist so its mouth comes out of
// the top of the fist: `propBasis`); the swig raises the fist over his face, the mouth down to his lips, the tip up
const HB = [[1, 0, 0], [0, -1, 0], [0, 0, -1]], RIM = [-.34, 0, .94], FLAT = [0, -1, 0], HSH = [.091, .023, -.284], HAX = [.65, 0, -.76], MOUTH = [-.04, -.2, .18], MB = [-.1, -.72, .3]; // (HAX: from its mouth to its tip; MOUTH, MB: his fist at his lips, at his belly, from his head) // (RIM: from his fist to the horn's mouth, FLAT: the side of its curve, in the hand socket; HSH: held near the mouth)
const HORN_A = { ...H_LEGS, RightArm: [-.3, -.7, .7], RightForeArm: [.4, .15, 1], RightHand: [...HAX, .25, -.75, .6, ...FLAT, 1, 0, 0], LeftArm: [.25, -1, .25], LeftForeArm: [-.55, -.2, 1], LeftHand: [-.7, -.3, 1] };
const HORN_UP = { ...HORN_A, RightArm: [-.25, -.5, .85], RightForeArm: [.3, .9, .15], RightHand: [...HAX, -.45, .3, .85, ...FLAT, 0, 0, 1] };
const HORN_TIP = { ...HORN_A, RightArm: [-.2, -.35, .9], RightForeArm: [.35, .85, -.1], RightHand: [...HAX, -.6, .7, .4, ...FLAT, 0, 0, 1] };
// Devi: the bow upright at her left side, its lower tip on the stone (the bow lies along the hand's own (.11, .32, .94));
// an arrow low in her right hand, pointing down (it lies along the hand's -x)
const DSH = { R: [.011, -.102, .066], L: [-.008, -.024, -.07] }; // (her arrow slid into her pinch; her bow slid down in her fist, its tip to the stone)
const BOWV = [-.22, 1, .06], ARW = [-.99, -.15, -.02];
const BOWREST = { ...D_LEGS, LeftArm: [.3, -1, .04], LeftForeArm: [.2, -1, .2], LeftHand: [.11, .32, .94, ...BOWV, .96, .21, -.18, .3, 0, 1], RightArm: [.03, -1, .02], RightForeArm: [.06, -1, .1], RightHand: [...ARW, .05, -1, .25, -.06, .27, .96, -1, 0, 0] };
const SIGHT = { ...BOWREST, RightArm: [-.35, -.65, .45], RightForeArm: [.15, .9, .4], RightHand: [...ARW, -.85, .08, .5, -.06, .27, .96, 0, 1, 0] };
// Sigrun: the axe on her right shoulder (its haft along the hand's z, the head at +z), the shield hanging low in her left
const AXE = [.15, .03, .99], EDGE = [-.99, 0, .15], SHF = [.17, .99, -.03], SHX = [-.92, .15, -.35]; // (the haft, head end; the blade's side)
const AXESH = { ...S_LEGS, RightArm: [-.3, -.9, .25], RightForeArm: [.25, 1, .15], RightHand: [...AXE, -.12, .42, -.9, ...EDGE, 0, .5, -1], LeftArm: [.2, -1, .02], LeftForeArm: [.14, -1, .12], LeftHand: [...SHF, .75, 0, .65, ...SHX, 0, -1, 0] };
const AXEDOWN = { ...AXESH, RightArm: [-.25, -1, .15], RightForeArm: [-.05, -.75, .65], RightHand: [...AXE, -.05, -.15, 1, ...EDGE, -1, 0, 0] };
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
  crossArms: { hide: true, lift: .3, aim: CROSSAIM, aimYaw: -.5, hands: 'grip', keys: [[0, CROSS], [1, CROSS]] },
  crossNod: { hide: true, lift: .3, aim: CROSSAIM, aimYaw: -.5, hands: 'grip', keys: [[0, CROSS], [.35, NOD], [.6, NOD], [1.1, CROSS]] },
  // Hrolf: the horn at his belly, belly out; now and then a long swig
  // (HOME3: re-made: mouth up at his belly; the swig takes the rim to his lips, the head following the horn)
  hornHold: { square: true, prop: 'horn', propBasis: HB, propShift: HSH, propScale: .55, hands: { R: 'wrap' }, aim: HORN_A, keys: [[0, { Head: [-.1, .1, .05] }], [1, { Head: [-.1, .1, .05] }]] },
  hornSwig: { square: true, reach: { R: { on: 'head', keys: [[0, MB], [.25, [-.12, -.8, .34]], [.7, MOUTH], [1.6, MOUTH], [1.8, MB], [2.1, MB]] } }, prop: 'horn', propBasis: HB, propShift: HSH, propScale: .55, hands: { R: 'wrap' }, sfx: [[.9, 'gulp']],
    aimKeys: [[0, HORN_A], [.25, { ...HORN_A, RightForeArm: [.6, -.3, 1] }], [.7, HORN_UP], [1.0, HORN_TIP], [1.6, HORN_TIP], [1.8, HORN_A], [2.1, HORN_A]],
    keys: [[0, { Head: [-.1, .1, .05] }], [.25, { Head: [0, .1, 0], Spine: [.06, 0, 0] }], [.5, { Head: [-.1, 0, 0] }], [.9, { Head: [-.55, 0, 0], Spine: [-.15, 0, 0], Spine2: [-.1, 0, 0] }],
      [1.6, { Head: [-.6, 0, 0], Spine: [-.2, 0, 0], Spine2: [-.12, 0, 0] }], [1.8, { Head: [.1, 0, 0], Spine: [.1, 0, 0] }], [2.1, { Head: [-.1, .1, .05] }]] },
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
  // Last Round's wind-up (.75 s): the horn up to his lips, then tipped back and chugged; prop: the horn in his fist
  chug: { prop: 'horn', hands: { R: 'wrap' }, keys: [[0, {}], [.2, LIFT], [.6, CHUG], [.8, CHUG]] },
  // ...and the belch: forward over his belly, arms out
  belch: { keys: [[0, CHUG], [.12, { Spine: [.3, 0, 0], Spine2: [.15, 0, 0], Head: [.2, 0, 0], RightArm: [-.3, 0, -.6], LeftArm: [-.3, 0, .6] }], [.7, { Spine: [.3, 0, 0], Spine2: [.15, 0, 0], Head: [.2, 0, 0], RightArm: [-.3, 0, -.6], LeftArm: [-.3, 0, .6] }], [1, {}]] },
  // A Round for the Table: the horn raised high for the toast
  toast: { prop: 'horn', hands: { R: 'wrap' }, keys: [[0, {}], [.25, { RightArm: [-3.1, 0, -.35], RightForeArm: [.2, 0, 0], Spine: [-.12, 0, 0], Head: [-.25, 0, 0] }], [1.1, { RightArm: [-3.1, 0, -.35], RightForeArm: [.2, 0, 0], Spine: [-.12, 0, 0], Head: [-.25, 0, 0] }], [1.4, {}]] },
  // Tiger's volley: feet wide, leaning back into the draw (held with `until`)
  volleyBrace: { keys: [[0, {}], [.25, BRACE], [.3, BRACE]] },
  // Ram of Cassius (act 'ram', while it lasts): bent lower into it, the scutum driven out at arm's length
  ramPush: { whileAct: true, keys: [[0, {}], [.12, { Spine: [.15, 0, 0], Spine2: [.1, 0, 0], LeftArm: [-.55, 0, 0], LeftForeArm: [-.3, 0, 0], Head: [-.3, 0, 0] }], [99, { Spine: [.15, 0, 0], Spine2: [.1, 0, 0], LeftArm: [-.55, 0, 0], LeftForeArm: [-.3, 0, 0], Head: [-.3, 0, 0] }]] },
  // Eagle's fall and Thunder Drop (act 'eagle': land at 1.0 s): bent over, the blade driven point-down into the floor
  slam: { keys: [[0, {}], [.8, {}], [1, SLAM], [1.45, SLAM], [1.75, {}]] },
};
