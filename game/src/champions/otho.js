// Champion page: Otho, Roman Striker (OTHO1-7; design doc, Otho tab, agreed with Arjun 9 Dec). The lazy genius: a weak
// hand ballista (20 a bolt at 1.7 a second, the floor) paid back by his machines: Net, Scorpion, Giant Ballista, and an
// army of Autootho (oak legionaries powered by Crown shards) that merge into the Mega Autootho. His mount is the
// Wind-up Cart: a horse's rules, but it doesn't heal on its own: he repairs it. In duels, Focused mode: hammer and pry-bar.
// Rules: core/sim/othoNet.js, machines.js (scorpion, ballista), fabri.js (repair), mega.js; his ranged basic is
// core/sim/ranged.js (the third bolt one heavy bolt). His Autootho are footmen (kind 'foot', u.auto), his fabri archers
// (kind 'arch', u.fabri): infantry and archer rules for the counters, their own numbers here.
const RISE = { hp: .25, lie: 1.1, up: .9 };
export default {
  id: 'otho', name: 'Otho', cls: 'striker', origin: 'Roman', title: 'The Architect',
  lore: 'A legion surveyor from Carnuntum who laid out roads and forts by counting paces and trusts numbers more than men. He designed the realm\'s defences, every castle ballista included; his giant ballista is the original prototype. He found that a sliver of Crown shard makes oak walk: one sliver moves one soldier, so the whole Crown would move an army. That is why he climbs the mountain.',
  loading: 'Forty-two paces. Wind from the left. You may want to move.',
  difficulty: 3, ranged: true,
  // (agreed 9 Dec) every stat under the base on purpose: about -50% of the budget, an agreed exception (champions/limits.js)
  budgetOk: .11, // (Arjun 10 Dec: health -10%, damage a second -3%, foot -6.5%, ranged +30% = +10.6%: the agreed exception)
  stats: { hp: 360, dmg: 24, rate: 1.7, reach: 12, spd: 5.8 },
  levels: { hp: .04, dmg: .04 }, armyGrow: { hp: .03 },
  ranged: { third: 36, heavy: true, bolt: true, slow: [.3, 1] }, // bolt, bolt, heavy bolt (24, 24, 36): the third is one bolt, slowing 30% for 1 s (Arjun 10 Dec)
  weapons: ['sword'], // (Focused mode in a duel: hammer and pry-bar; the rules use the sword's)
  // Focused mode (duels only): hammer and iron pry-bar, 40 a hit at 1.2 a second, reach 1.3 m, 7.2 m/s on foot
  focused: { dmg: 40, rate: 1.2, reach: 1.3, spd: 7.2 },
  // his pieces (OTHO6): Arjun's body (tools/models/otho), the hand ballista in his left fist, the cart on the horse's slot,
  // hammer and pry-bar in a duel; his fabri in their own body, as Devi's archers are
  art: '27% 28%', // (where he is in his splash)
  look: { model: 'otho', bow: 'handballista_otho', bowTurn: [0, Math.PI, 0], bowScale: .8, crossbow: true, noShield: true, xbowRot: [.6, Math.PI / 2, 0], doubleSide: true, horse: 'cart_otho', cart: true, archer: 'fabri', duelGear: ['hammer_otho', 'prybar_otho'],
    swings: { 7: 'idle', 8: 'idle', 9: 'idle' } }, // (Arjun 10 Dec: the plain stance, the crossbow hold laid over it, no loose arrow)
  // the Wind-up Cart: a horse's health and speed; no regeneration off it: he repairs it standing still (`repair` a
  // second, out of a fight `calm` s); its ride-by is a shot that never loses aim
  mount: { kind: 'horse', hp: 200, spd: 11.2, cart: true, repair: 20, calm: 2, w: 1.4 },
  recruits: ['foot', 'arch'],
  // (OTHO4) his men's shares are capped at +-20% of the base's (his stats sit far under it)
  armyCap: .2,
  // Autootho (footmen, u.auto): his shares; Oak Frame: the first time it falls it lies `lie` s, then gets up in `up` s with
  // `hp` of its health (ARMY3, Arjun 23 Dec; was +25% health: in all it takes the same); Bronze Plating +30% health, +15% damage, a better
  // block; no spears. Fabri (archers, u.fabri): fixed numbers (not his shares), 60 health, 16 m, a bolt every 1.5 s:
  // 10 to soldiers, x2 on machines, gates, stone throwers and rams; Toolkit repairs 15/s; Heavy Bolts +50% repair, x2.5
  tiers: {
    foot: [{ name: 'Autootho', from0: true, noSpear: true, reach: 1.25, javelin: false },
      { name: 'Oak Frame', from0: true, noSpear: true, rise: RISE, hpX: 1, dmgX: 1, reach: 1.25, block: .35, javelin: false },
      { name: 'Bronze Plating', from0: true, noSpear: true, rise: RISE, hpX: 1.3, dmgX: 1.15, reach: 1.25, block: .45, javelin: false }],
    arch: [{ name: 'Fabri', fixed: true, hp: 60, range: 16, shoot: 1.5, arrow: 10, jitter: .3, repair: 10, structX: 2 },
      { name: 'Toolkit', fixed: true, hp: 60, range: 16, shoot: 1.5, arrow: 10, jitter: .3, repair: 15, structX: 2 },
      { name: 'Heavy Bolts', fixed: true, hp: 60, range: 16, shoot: 1.5, arrow: 10, jitter: .3, repair: 22.5, structX: 2.5 }],
  },
  army: { foot: { name: 'Autootho', tiers: ['Autootho', 'Oak Frame', 'Bronze Plating'], role: 'Oak legionaries powered by Crown shards. Fabri repair them; they merge' },
    arch: { name: 'Fabri', tiers: ['Fabri', 'Toolkit', 'Heavy Bolts'], role: 'Apprentices with hand ballistae: x2 on machines and gates, and they repair. After his first castle, at most 4' } },
  upNames: { foot1: ['Oak Frame', 'Goes down once. Gets back up'], foot2: ['Bronze Plating', '+30% health, +15% damage, a better block'],
    arch1: ['Toolkit', 'Repair 15 a second'], arch2: ['Heavy Bolts', '+50% repair, x2.5 on machines and gates'] },
  fabri: { castles: 1, max: 4, cost: 50 },
  costs: { foot: 25 }, // (Arjun 10 Dec: an Autootho is cheap: 25 gold) // (unlocked after his side's first castle; at most 4)
  influence: null,
  // Net (level 3): a rope net thrown up to `range` m (tap: the nearest enemy); arms `arm` s after landing, radius `r`.
  // `charges` down at a time (a third replaces the oldest), each refilling `refill` s. Snaps on the first enemies in
  // it, up to `places` army places: `dmg`, then a `hold` s hold: can't move or attack, +`taken` damage from everyone; then `after` [slow, s].
  sp1: { name: 'Net', short: 'Net', cd: 0, charges: 2, refill: 10, gap: .3, range: 8, r: 2.5, arm: .5, places: 5, dmg: 40, hold: 1.5, taken: 1, after: [.3, 1.5], mounted: true, circle: 2.5,
    ai: (u, foe, fd, B) => { if (foe.leader && fd < 8 && fd > 2) return { x: foe.x, z: foe.z }; const c = B.circle(u, foe.x, foe.z, 2.5); return fd < 8 && c.length >= 3 ? { x: foe.x, z: foe.z } : false; },
    run(u, at, B) { return B.net(u, at, this); } },
  // Scorpion (level 5): a scorpion up to `range` m off (tap: in front of him); `charges` 2, `gap` s between, each
  // refilling `refill` s; two on the field, a third replaces the oldest. `hp` health, `reachM` m, `dmg` a bolt every
  // `every` s, the same to everyone; closest enemy first, switching to a champion who hits a champion.
  sp2: { name: 'Scorpion', short: 'Scorp', cd: 0, charges: 2, refill: 15, gap: 2, range: 6, hp: 240, reachM: 12, dmg: 20, every: .8, max: 2, mounted: true, place: true,
    ai: (u, foe, fd, B) => (fd < 14 ? { x: u.x + Math.sin(u.face) * 3, z: u.z + Math.cos(u.face) * 3 } : false),
    run(u, at, B) { return B.machine(u, at, this, 'sc'); } },
  // Giant Ballista (ult, level 7): his prototype for `life` s, `hp` health; a bolt every `every` s: `champ` to
  // champions, `soldier` to soldiers, `bld` to structures; shields don't stop it. Champions in reach first; the bolt
  // flies at where he stands and on through the line, hitting everyone on its path once (OTHO9). Recharge `cd` s.
  ult: { name: 'Giant Ballista', short: 'Ballista', cd: 60, range: 6, life: 8, hp: 480, reachM: 16, every: 1, champ: 50, soldier: 20, bld: 50, max: 1, mounted: true, place: true,
    ai: (u, foe, fd, B) => (fd < 16 && (B.allies(u, 15).filter(o => o.leader && o !== u).length >= 2 || B.circle(u, u.x, u.z, 16).length >= 6 || (foe.leader && foe.hp < foe.max * .6)) ? { x: u.x + Math.sin(u.face) * 3, z: u.z + Math.cos(u.face) * 3 } : false), // (OTHO7: to push or hold with 2+ allies, or into a big fight)
    run(u, at, B) { return B.machine(u, at, this, 'gb'); } },
  // Mega Autootho (army ult, from the full horn): `min`-`max` Autootho in the band merge into one giant in `merge` s;
  // a hit `hit` + `per` each at `rate` a second, a `arc` m sweep, soldiers staggered `stagger` s; health their summed
  // health x `hpX`; `spd` m/s; lasts until destroyed. One at a time.
  armyUlt: { name: 'Mega Autootho', short: 'Mega', aimFace: true, range: 10, r: 15, reach: 15, min: 3, max: 10, merge: 1, hit: 40, per: 7, rate: .85, arc: 3, stagger: .4, hpX: 1.5, spd: 3.5, places: 5,
    ai: (u, foe, fd, B) => fd < 16 && B.autos(u, 15).length >= 6,
    run(u, at, B) { return B.mega(u, at, this); } },
  lines: { // (LINES2 form: three a moment; agreed 9 Dec)
    self: {
      back: ['Right. Where was I. Ah yes, winning.', 'Death is just a design flaw. Noted.', 'Someone wind the cart.'],
      kill: ['I did the maths. You lose.', 'I set that up yesterday.', 'Forty-two paces. As calculated.'],
      ult: ['The original. Accept no copies.', 'I built the entire defence system in this realm. This was the first draft.', 'Big problems, bigger bolts.'],
      army: ['Powered by the Crown. Some assembly required.', 'I named them after the best engineer I know.', 'Imagine what the whole hat could do.'],
      castle: ['My walls. Returned to their owner.', 'I know where it cracks. I put the crack there.', 'Lovely. Now nobody touch anything.'],
      low: ['This was not in the plan.', 'Retreating is a calculation too.', 'Fabri. Repair me. Oh. You can\'t.'],
      crown: ['Climbing a mountain. For a hat.', 'One sliver moves a soldier. The Crown moves an army.', 'Fine. I\'ll walk. Briefly.'],
      taunt: ['Walk left. No, your other left. Thank you.', 'Splinters, not blood. Much tidier.', 'Can we skip the middle and get to where you die?', 'It runs on gravity. Unlike you.', 'No hay. No complaints. No horse.'],
      duel: ['Every joint is a hinge.'],
    },
    army: { // (the fabri speak; the Autootho only click and creak)
      march: ['Walking. He\'s riding. Of course.', 'Tools up, keep up!', 'Mind the oak ones, they don\'t stop.', 'Right behind you. Carrying everything.', 'Is it far? It\'s always far.'],
      charge: ['Bolts first, then hide!', 'Go on, oak ones, we\'re right behind you. Way behind.', 'For Otho! He\'d want us to. Probably.', 'Aim for the machines!'],
      hold: ['We hold. We were tired anyway.', 'Plant the bolts!', 'Nobody touches the scorpion!', 'Stay close to the wood.'],
      repair: ['Fixed it. Again.', 'Who broke this? Don\'t answer.', 'Hold still, you big plank.', 'Hammer, nail, done.', 'He designs, we repair. Fair.', 'Good as new. Newer, actually.'],
      mega: ['Stand back, it\'s merging!', 'Ten planks walk into a battle...', 'That\'s the biggest one yet!', 'Don\'t ask how it works. We don\'t.', 'Big one\'s up! Everyone behind it!'],
      machines: ['Net\'s down, don\'t step there!', 'Scorpion\'s awake!', 'The big ballista! Cover it!', 'The cart\'s back. Nobody wind it but him.'],
      kill: ['Told you. Maths.', 'Otho! Otho! Otho!', 'He didn\'t even stand up.', 'That was planned. Yesterday.'],
      fell: ['The boss is down!', 'Protect the machines!', 'He\'ll be back. He left notes.'],
      back: ['He\'s back. Look busy!', 'The Architect returns!', 'Did you fix anything while I was gone? No.'],
      taken: ['Our castle now. He built it anyway.', 'Check the gates, he\'ll ask.', 'Nice walls. Familiar walls.', 'Raise the eagle! Then oil the hinges.'],
      attacked: ['They\'re at the gate! Tools out!', 'Patch it, patch it!', 'Not the gate, I just fixed it!', 'To the walls! Bring nails!'],
      upgraded: ['New tools! Finally!', 'Heavier bolts! Heavier bags.', 'Promoted. Same apron.'],
      rout: ['Leave the wood, save yourselves!', 'Strategic retreat! To the workshop!'],
      crown: ['The hound is down. He\'ll want to measure it.', 'The Crown! Up the mountain! He\'ll ride.'],
      contact: ['Contact! Bolts ready!', 'Here they come. Hide behind the oak ones.', 'Enemy close. Fetch the big hammer.'],
      clout: ['Ow! Wrong end of the hammer!', 'Still standing! Patch me later!', 'That one dented the apron.'],
    },
  },
};
