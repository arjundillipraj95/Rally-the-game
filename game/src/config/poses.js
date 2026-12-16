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
export const POSES = {
  smug: { keys: [[0, SMUG], [1, SMUG]] },
  // (HOME2) everyone else for now: chin up, chest out (their own stances come next: Devi, Sigrun, Otho)
  proud: { keys: [[0, PROUD], [1, PROUD]] },
  // Titus: upright, arms crossed, chin up, sword and shield put away; now and then a slow, unimpressed nod
  crossArms: { hide: true, lift: .3, aim: CROSSAIM, aimYaw: -.5, hands: 'grip', keys: [[0, CROSS], [1, CROSS]] },
  crossNod: { hide: true, lift: .3, aim: CROSSAIM, aimYaw: -.5, hands: 'grip', keys: [[0, CROSS], [.35, NOD], [.6, NOD], [1.1, CROSS]] },
  // Hrolf: the horn at his belly, belly out; now and then a long swig
  hornHold: { prop: 'horn', hands: { R: 'wrap' }, keys: [[0, HORNHOLD], [1, HORNHOLD]] },
  hornSwig: { prop: 'horn', hands: { R: 'wrap' }, keys: [[0, HORNHOLD], [.3, LIFT], [.7, CHUG], [1.7, CHUG], [2.2, HORNHOLD]] },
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
