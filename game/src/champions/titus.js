// Champion page: Titus Cassius, Roman Vanguard (C3; design doc, Titus card and "Base champion", 17 Nov). Shown
// numbers: slow and heavy, 30 a hit at 1.2 a second, paid back with 480 health. His soldiers take the same shares
// off the base (champions/army.js).
const VOLLEY = { every: 6, hold: .9, min: 3, foes: 2, r: 3.5, pin: 1, free: 4, spread: 2.2, fly: .95, peak: 5.5 };
export default {
  id: 'titus', name: 'Titus Cassius', cls: 'vanguard', origin: 'Roman',
  // (LORE1) his page: lore from the design doc's Titus card; difficulty in stars (of 3); Melee or Ranged
  lore: 'Eldest son of Lucius Cassius, a beloved consul-general who died mysteriously. The Senate banished his family; Titus swore to return to Rome only with the Crown. He still loves Rome.',
  difficulty: 2, ranged: false, title: 'The Exile of Rome',
  stats: { hp: 480, dmg: 30, rate: 1.2, reach: 1.4, spd: 5.9 },
  levels: { hp: .08, dmg: .04, rate: [.9, 1.2] }, armyGrow: { hp: .04 }, // (BAL1: his trait is health; his men's too, at half)
  weapons: ['sword'], // gladius and scutum
  look: { shield: 'scutum_titus', sword: 'gladius_titus', model: 'titus', swings: { 1: 'attack', 3: 'blockIdle' }, swingAt: { slash1: { hit: .485, lead: .3, after: 1.5, hd: .125 }, attack: { hit: .525, lead: .3, after: 1.5, hd: .125 }, shieldBash: { hit: .36, lead: .3, after: 1.3, hd: .125 } } } /* (FEEL2b: the stab keeps the shield up; the arm's thrust is drawn over it, swingflow.js) */, // (FEEL1: his second blow ends back on guard, not arms thrown up) // his own pieces (models/<name>.glb, <model>_anim.glb: body, helmet, cloak); team-colour areas stay shared
  combo: { bash: true, stun: .45 }, // slash, slash, shield bash: his boosted hit (1.5x, as every champion's third), a stagger of `stun` s
  mount: { kind: 'horse', hp: 200, spd: 11.2 }, // Roman battle horse: health, m/s riding
  army: { foot: { name: 'Spearmen', tiers: ['Hastatus', 'Princeps', 'Triarius'], role: 'Javelins and reach, then heavy armour' }, arch: { name: 'Archers', tiers: ['Tiro', 'Sagittarius', 'Cretan archer'], role: 'Volleys from the walls, then marksmen' } }, // (MENU5: shown on his card; design "Army upgrades")
  recruits: ['foot', 'arch'], spearmen: true, // his footmen carry the spear from the start
  // (ARMY3, Arjun 23 Dec) the volley drill, his archers' first upgrade (Sagittarius) (core/sim/drill.js): every `every` s, with `min` or more of
  // them in range of men and `foes` or more enemy soldiers together, they hold their next arrow `hold` s and loose as one,
  // `fly` s through the air (`peak` m high, scattered `spread` m). Soldiers within `r` m stop `pin` s, the same man not again for `free` s
  tiers: { arch: [{}, { volley: VOLLEY }, { volley: VOLLEY }] },
  upNames: { arch1: ['Sagittarius', 'They shoot as one. Soldiers under it stop and duck'] },
  influence: null, // shield discipline: the designer decides
  // Testudo march (C3e, agreed 17 Nov), from the full horn: his soldiers within `r` m lock shields in `form` s (heal
  // `heal`), march `dist` m in `march` s the way he faces (`gap` m apart) and shout, shoving enemies within `shoutR` m
  // of the front `shove` m. From a front of `arc` rad blows are turned (an ult lands at `ultX`); arrows do nothing.
  // his lines and his army's (design doc, Titus card: dry humour, he loves Rome), shown as speech bubbles (C3j) until
  // they are recorded: his own when he comes back, kills a champion or calls an ult; his men's by the moment
  lines: { // (LINES2, Arjun 28 Nov: by the moment, every line said once before any repeats)
    self: {
      back: ["I was resting my eyes.", "Rome exiled me. Death tried. Neither stuck.", "Did anyone take my castle? Good. Don't."],
      kill: ["You fought well. For a provincial.", "Rome sends its regards. I deliver them.", "Write that down. The Senate likes paperwork."],
      ult: ["Make room. Rome is landing.", "Eagles don't take stairs.", "My knees will regret this."],
      army: ["Shields together. Pretend you like each other.", "Like a tortoise, but rude.", "Forward. Slowly. Menacingly."],
      castle: ["Tell the Senate I bought property.", "New walls. Same old Rome.", "I always wanted a second home."],
      low: ["This is a tactical limp.", "Just a scratch. Several scratches.", "Romans don't bleed. We leak with dignity."],
      crown: ["The Crown, then home. In that order.", "Shiny. The Senate will hate it.", "I didn't climb this for the view."],
      taunt: ["Kneel. It's easier on the knees.", "Is that your army, or a queue?", "Go home. Mine is taken.", "I've seen better shields on a cart.", "Rome has a word for you. Several."],
    },
    army: {
      march: ["Left, right, left. Mostly left.", "My sandals have filed a complaint.", "Is Rome this way? It's always this way.", "Twenty miles a day. Character building, they said.", "Keep pace with the general!", "Wherever he goes, we go. Sadly.", "Eyes forward. Feet complaining."],
      charge: ["For Titus! For Rome! For overtime pay!", "Pila first, questions never!", "Charge! Wait, all of us?", "Last one there polishes the eagle!", "Into them, lads!", "At them! Politely! No, not politely!", "Forward! The general is watching!"],
      hold: ["Spears down! Brace!", "We hold. It's in the contract.", "Plant your feet, Marcus! Your own feet!", "Nobody passes. Except lunch.", "Hold the line!", "Not one step back. Maybe half."],
      testudo: ["Testudo!", "Shields up, heads down, complaints later!", "Lock them tight, I can see daylight!", "Who's breathing on my neck? Gaius?"],
      kill: ["Go Titus! Go Titus! Go Titus!", "That's our general!", "Somebody carve that on a column!", "Rome remembers that one. We'll remind it."],
      fell: ["The general's down!", "He's only resting! Loudly resting!", "Hold until he's back! Look tough!"],
      back: ["He's back! Look busy!", "Told you he was resting.", "Quick, hide the dice!"],
      taken: ["The castle is ours!", "Raise the eagle!", "Nice walls. We'll keep them.", "Somebody tell the Senate. Slowly, they're old."],
      attacked: ["They're at the gate!", "To the walls!", "Not our castle! Not today!", "Who left the gate open? Lucius?"],
      upgraded: ["New shields! Finally!", "Promoted! Same pay.", "Triarii now. Call me sir.", "Better armour. Same knees."],
      archers: ["Loose!", "Aim for the shiny ones!", "Cretan arrows, Roman targets.", "Shoot the one shouting the most."],
      rout: ["This is a tactical walk!", "Regroup on the eagle!", "Back! Back! Forward was a rumour!"],
      crown: ["The Crown! Up the mountain!", "Titus, Crown, home. In that order.", "Grab it before he makes a speech!"],
      launch: ["Aagh! Not the face!", "Man down! It's me! I'm the man!", "I'm fine. The ground broke my fall.", "Tell my mother I marched well."],
      clout: ["Ngh! Still standing.", "Is that all? Asking for a friend.", "That one goes in my report.", "I felt that through the shield."],
      stars: ["Which one of you is the real enemy?", "Get up, soldier! Which way is up?", "I see three eagles.", "Head's ringing. In Latin."],
      contact: ["Here they come! Look Roman!", "Contact! Shields!", "Enemy ahead. Large. Rude.", "Steady. Let them get tired first."],
    },
  },
  armyUlt: { name: 'Testudo march', short: 'Testudo', aimFace: true, range: 10, r: 15, form: .6, march: 4, dist: 10, heal: .25, gap: .95,
    arc: 2 * Math.PI / 3, ultX: .3, shove: 1, shoutR: 2,
    // FEEL2d (Arjun 26 Nov): shove, stab, heavy shove. `beats`: at that share of the march; `stab` [champion, soldier];
    // the end shove is `endX` the shove and knocks them down `down` [champion, soldier] s
    beats: [{ t: .3, k: 'shove' }, { t: .65, k: 'stab' }], stab: [40, 25], endX: 1.6, down: [.6, 1],
    ai: (u, foe, fd, B) => fd < 12 && B.ownMen(u, 15).length >= 4, // (a computer Titus: with his men round him and a fight close)
    run(u, at, B) { B.testudo(u, at, this); } },
  // Shield of Cassius (C3c, agreed 17 Nov): tap raises the scutum for up to `up` s, tap again drops it. Blocks all from
  // a front arc of `arc` rad, for him and his side in a zone `zone` m behind (`rideZone` from the saddle), `zw` m to
  // either side. He can't swing (FEEL2b: his Attack is a gladius stab over it); moves at `pace`, turning `turn` rad/s toward where he walks (never round to walk
  // backward). An ult breaks it and lands at `ultX`. Recharge `cd` s from when it drops.
  sp2: { name: 'Shield of Cassius', short: 'Shield', cd: 10, up: 4, toggle: true, mounted: true, stab: { mult: .6, cd: .55, reach: 1.6, reachB: .25, arc: 1 }, rebound: { kb: 6, stun: .3, near: 4 }, /* FEEL2b: a champion's blow off it: pushed back `kb` m/s, off balance `stun` s */ /* FEEL2b: Attack behind it = a gladius stab, `mult` of a blow, every `cd` s at his pace, at what's within `arc` rad of his front */ arc: 2 * Math.PI / 3, zone: 6, rideZone: 4, zw: 2.5, pace: .7, turn: 2.5, ultX: .3,
    // (RIPOSTE1, Arjun 27 Nov) what the shield stops, it gives back: when it drops (tapped again, or its time) he slams it
    // forward through an arc of `arc` rad within `r` m: 1 of his blows plus `share` of the damage it blocked, at most
    // `cap` blows; each enemy pushed `push` m and staggered `stun` s. Blocked nothing: a light shove (`shove` m), no harm.
    // Broken by an ult, or he fell: no slam. Never in a duel (no specials there).
    riposte: { arc: 2 * Math.PI / 3, r: 3, share: .5, cap: 2, push: 1, stun: .3, shove: .5 },
    ai: (u, foe, fd, B) => (!!foe.leader && fd < 6 && u.hp < u.max * .75) || B.circle(u, u.x, u.z, 14).filter(o => o.kind === 'arch').length >= 4,
    run(u, at, B) { B.raise(u, this); } },
  // Ram of Cassius (C3b, agreed 17 Nov): tap rushes the way he faces; a `wind` s wind-up, then `dist` m in `dur` s
  // (`rideDist` m from the saddle, still mounted), `w` m either side of his line. Soldiers: `soldier`, shoved aside at
  // `shove` m/s, stumbling `stumble` s. The first champion: `champ`, knocked back `kb` m, stunned `stun` s; into a
  // wall, gate or rock `wall` and `wallStun` s. A braced spear line stops it (the horse takes their blows x`horseX`).
  // Damage +`lvlUp` a level from 3. Recharge `cd` s.
  sp1: { name: 'Ram of Cassius', short: 'Ram', cd: 6, range: 5, aimFace: true, mounted: true, wind: .3, part: 5, /* FEEL2a: wind .15 -> .3 (a fair warning at 400 ms lag); own men step aside at `part` m/s */ dist: 5, rideDist: 8, dur: .35, w: .7,
    soldier: 20, shove: 6, stumble: .3, champ: 35, kb: 2, stun: .5, wall: 70, wallStun: 1, horseX: 1.2, lvlUp: .05,
    // (C3k) bounced off a shield, a braced line or a testudo: `recoil` m back, `recoilStun` s; the holder slides `slide` m;
    // the spears bite `braceHurt`; head-on with another ram: `clashKb` m apart, `clashStun` s; each soldier in the way takes
    // `slow` off his pace and path, the `men`th stops him; a gate takes `gateX` of his blows; a rider he can't unseat is
    // pushed `horsePush` m; a champion knocked into another: that one takes `chainX`, stunned `chainStun` s
    recoil: 1, recoilStun: .4, slide: .5, braceHurt: 15, clashKb: 1.5, clashStun: .35, slow: .15, men: 3, gateX: 4, horsePush: 1.5, chainX: .5, chainStun: .25,
    run(u, at, B) { B.ram(u, at, this); } },
  // Eagle's fall (C3d, agreed 17 Nov): a leap of up to `range` m onto the spot marked when he jumps (tap: the nearest
  // enemy champion); a `crouch` s crouch, an `air` s arc `h` m high, the slam, `after` s to stand. Within `r` m of it:
  // `champ` to enemy champions (+`lvlUp` a level from 7), `soldier` to soldiers, down for `down` s; allies take `guard`
  // less for `guardT` s. In the air he takes `airTaken` of a blow. Recharge `cd` s.
  ult: { name: "Eagle's fall", short: 'Eagle', cd: 60, range: 10, lockR: 1.8, /* FEEL2c: aimed within `lockR` m of a champion, it locks on him */ crouch: .2, air: .8, after: .2, h: 3, r: 4,
    champ: 100, lvlUp: .05, soldier: 40, down: 1, guard: .2, guardT: 4, airTaken: .5,
    champStun: .5, kb: .5, /* EAGLE2 (Arjun 11 Dec): an enemy champion staggers `champStun` s and is shoved ~1.5 m from the landing (was .22 s and kb 1.3, ~1.9 m); not a knockdown */
    ai: (u, foe, fd, B) => { const a = B.autoAim(u, 9.5); return a.u && a.u.leader && Math.hypot(a.x - u.x, a.z - u.z) > 2.5 ? a : false; }, // (a computer Titus: onto a champion 2.5-9.5 m away)
    run(u, at, B) { B.leap(u, at, this); } },
};
