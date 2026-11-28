// Champion page: Devi, Chola Striker (C4; design doc, Devi card and "Base champion", 18 Nov). The ADC: 24 an arrow at
// 1.75 a second (42 a second, the base's), 14 m, paid for with 300 health and slower feet. Her basic attack is the
// ranged one (RANGE1, core/sim/ranged.js); her specials are in core/sim/deviShots.js. Her soldiers take the same
// shares off the base (champions/army.js): archers and stone throwers.
export default {
  id: 'devi', name: 'Devi', cls: 'striker', origin: 'Chola',
  lore: 'Daughter of a Chola sea captain lost at sea. The old Chola queen was the only bearer ever to give the Crown back; Devi wants it, to learn why.',
  difficulty: 2, title: 'The Captain\'s Daughter',
  stats: { hp: 300, dmg: 24, rate: 1.75, reach: 14, spd: 5.9 },
  levels: { hp: .04, dmg: .04, rate: [1.1, 1.8] }, armyGrow: { rate: .05 }, // (BAL1: her trait is attack speed; her archers' too)
  ranged: { third: 18 }, // arrows (RANGE1): homing, sticky on a champion; the third shot two arrows of `third`
  weapons: ['sword'], // (duels: two arrows held like daggers, C4g; the rules use the sword's)
  // her own pieces: body (models/devi_anim.glb), bow in her left hand, an arrow in her right (a second in her left in a
  // duel, the bow on her back), her horse, her archers' body; clips: the bow's for walking, shooting and dodging, the
  // daggers' in a duel
  look: { model: 'devi', bow: 'bow_devi', arrow: 'arrow_devi', horse: 'horse_devi', archer: 'archer_chola',
    clips: { idle: 'bowIdle', walk: 'bowWalkF', walkBack: 'bowWalkB', strafeL: 'bowWalkL', strafeR: 'bowWalkR', run: 'run', runBack: 'bowWalkB', strafeRunL: 'bowWalkL', strafeRunR: 'bowWalkR' }, // (FIX11: the captain's upright run, the bow down by her side)
    swings: { 7: 'bowRecoil', 8: 'bowRecoil', 9: 'bowOverdraw' }, duel: { 0: 'stab1', 1: 'stab2', 4: 'doubleStab', 5: 'stab3' } },
  mount: { kind: 'horse', hp: 200, spd: 11.2 }, // southern war horse: health, m/s riding
  recruits: ['arch', 'thrower'],
  // her archers' line (the base archer's tiers, renamed and changed): fire arrows (x3 on stone throwers), then the
  // longbow (26 m, a fifth more damage); stone throwers: fire pots, then reinforced (config THROWER_TIERS)
  tiers: { arch: [{ name: 'Villalar' }, { name: 'Agni Villalar', fireArrows: true }, { name: 'Vil Veeran', range: 26, dmgX: 1.2, fireArrows: true }] },
  upNames: { arch1: ['Agni Villalar', 'Fire arrows: x3 on siege engines'], arch2: ['Vil Veeran', 'Longbows: 26 m, harder'] },
  influence: null,
  lines: { // (LINES2, Arjun 28 Nov: by the moment, every line said once before any repeats)
    self: {
      back: ["Missed me? I didn't miss you.", "The tide goes out. The tide comes back.", "Where were we? Ah. Aiming."],
      kill: ["I don't miss. I wait.", "Stand still. It's kinder.", "Everyone has a weak spot. That was his."],
      ult: ["One arrow is an answer. This is an essay.", "Let the sky do the talking.", "Thanjavur sends its greetings. All thirty-two."],
      army: ["Everyone, look up.", "I brought friends. They brought arrows.", "Umbrellas won't help."],
      castle: ["Good walls. Better owner.", "The tiger banner suits it.", "Another port for the Cholas."],
      low: ["A scratch. I'll return it, with interest.", "Distance, Devi. Distance.", "The bow is long so I don't have to be brave."],
      crown: ["Every crown has a weak spot.", "The queen gave hers back. I won't.", "Up the mountain. Down the sights."],
      taunt: ["Come closer. Actually, don't.", "You're in range. You've been in range.", "Run if you like. Arrows are faster.", "Nice armour. Where's the gap?", "Stand still. It's kinder."],
    },
    army: {
      march: ["Bows dry, feet moving.", "She walks fast for someone who shoots from far.", "Quivers full? Snacks? Good.", "Tanjore to the Crown. Long walk, short war.", "Keep up with the captain!", "Mind the strings, it might rain.", "Count your arrows. Then count again."],
      charge: ["For Devi!", "Arrows first, apologies never!", "Close in, loose, run away. Classic.", "Forward, Villalar! Not too forward!", "Loose and follow!", "Into range, everyone!", "Go, go! Bows high!"],
      hold: ["Hold and shoot!", "Nobody gets close. That's the whole plan.", "Plant your feet, Kannan! Stop dancing!", "Let them come. Slowly. Into arrows.", "Pick them off.", "Stay here. Here is safe. Mostly."],
      storm: ["Darken the sky!", "Make it rain!", "Look up, friends! Not you, them!", "Nowhere to hide down there."],
      kill: ["Devi! Devi! Devi!", "Right through him!", "She didn't even blink!", "One arrow, one answer!"],
      fell: ["The captain's down!", "Cover her place!", "She'll be back. She hates missing things."],
      back: ["She's back!", "Told you. Keep shooting.", "Captain's back, look accurate!"],
      taken: ["The castle is ours!", "Raise the tiger!", "Good walls. Better now.", "Another one for the Cholas!"],
      attacked: ["They're at the gate!", "Shoot them off the gate!", "To the walls, bows ready!", "Not our castle! Not our arrows either!"],
      upgraded: ["Fire arrows! Finally!", "Longbows! Now we're talking.", "Same pay, longer range.", "Fire arrows. Please stand back, Kannan."],
      archers: ["Loose!", "Aim for the loud ones!", "Chola arrows, foreign targets.", "Wind's left. Aim right."],
      rout: ["Fall back to the captain!", "This is a long-range retreat!", "Back! More range, more safety!"],
      crown: ["The Crown! Up the mountain!", "The queen gave it back. We won't.", "Up there? Good angle."],
      launch: ["Aagh! My quiver!", "Down! Nobody saw that.", "I'm fine! I meant to lie down.", "Too close. Way too close."],
      clout: ["Ngh! Who let him this close?", "Still standing. Barely.", "That's why we shoot from far!", "Kannan, you were meant to stop that."],
      stars: ["Seeing two of everything. Double the targets.", "Which way's the enemy? All of them?", "Head's ringing like a temple bell.", "Up, up! Bows up!"],
      contact: ["Here they come! Nock!", "Targets ahead!", "Enemy close. Not for long.", "Draw! Wait for it…"],
    },
  },
  // Piercing shot (level 3, FIX9 like Spirit Shackle): hold to draw. Over `charge` s the line grows `len` m and the hit
  // `champ`/`soldier`, the slow `slow`; she walks at `walk` meanwhile; let go to loose (at least `draw` s in), full and
  // held `hold` s more looses by itself; back onto the button puts it away (recharge `cancelCd` s). Recharge `cd` s.
  sp1: { name: 'Piercing shot', short: 'Pierce', cd: 7, range: 22, len: [10, 22], w: .7, draw: .25, charge: 1.5, hold: 1, walk: .4, cancelCd: 2,
    share: [.75, 1.25], champ: [30, 70], soldier: [20, 45], // (BAL1: `share` of 2x her blow by the draw; champ/soldier no longer read)
    slow: [.2, .4], slowT: 1.5, stop: .5, blockX: .3, lvlUp: .05, mounted: true,
    ai: (u, foe, fd, B) => { const L = B.line(u, 22, .7); return (foe.leader && fd < 20) || L.length >= 3 ? { x: foe.x, z: foe.z } : false; },
    run(u, at, B) { B.pierce(u, at, this); } },
  // Evade (level 5): a `dist` m dash in `dur` s the way you drag (tap: away from the nearest enemy), untouchable; on
  // horseback the horse dashes. Recharge `cd` s.
  sp2: { name: 'Evade', short: 'Evade', cd: 8, dist: 5, dur: .2, range: 5, aimAway: true, mounted: true,
    ai: (u, foe, fd, B) => !!foe.leader && fd < 4 ? B.away(u, 5) : false, // (a computer Devi: away from a champion in her face)
    run(u, at, B) { B.evade(u, at, this); } },
  // Tiger's volley (level 7): `n` arrows over `dur` s down a `len` m line, `dmg` each into the first enemy; she turns
  // `turn` rad/s to follow; a raised shield lets 1 in `slip` through. Recharge `cd` s.
  ult: { name: 'Tiger\'s volley', short: 'Volley', cd: 60, range: 18, len: 18, w: .6, n: 32, dur: 4, /* FEEL5: 20 over 2.5 s -> 32 over 4 s (as Decidueye holds) */ dmg: 8, turn: Math.PI / 2, slip: 4, lvlUp: .05, mounted: true,
    ai: (u, foe, fd) => !!foe.leader && fd < 14 && foe.hp < foe.max * .7,
    run(u, at, B) { B.tigerVolley(u, at, this); } },
  // Arrow storm (army ult, level 7, from the full horn): a `warn` s mark, then for `dur` s her archers within `reach` m
  // shoot into the `r` m circle every `every` s; fire arrows set it burning after.
  armyUlt: { name: 'Arrow storm', short: 'Storm', range: 30, r: 5, warn: 2, dur: 4, every: .5, reach: 45,
    ai: (u, foe, fd, B) => B.ownMen(u, 40).filter(o => o.kind === 'arch').length >= 3 && B.circle(u, foe.x, foe.z, 5).length >= 4 ? { x: foe.x, z: foe.z } : false,
    run(u, at, B) { B.storm(u, at, this); } },
};
