// Champion page: Hrolf, Viking Vanguard (HROLF1; design doc, Hrolf tab, agreed with Arjun 28 Nov). A drunk jarl from
// Birka: the slowest man on the field and the heaviest axe in it, 40 a hit at 1.0 a second, paid back with 500 health.
// He breaks into the enemy line (Thunder Drop), keeps his side drinking (A Round for the Table), and rages through
// the last of it (Last Round). His mount is Gristle, a brown war boar on the horse's rules (boar_hrolf.glb). His
// soldiers take the same shares off the base (champions/army.js): axemen (the swordsman with axe and round shield, a
// Shield-bash tier for Pursuit) and rammers. Moves: core/sim/eagle.js (the leap), core/sim/hrolf.js (the rest).
export default {
  id: 'hrolf', name: 'Hrolf', cls: 'vanguard', origin: 'Viking',
  lore: 'Hrolf kept the longest table in Birka, and no guest ever left it hungry or standing. Men say he has drunk every mead hall from Birka to Kaupang dry, and fought his way out of most of them. When word came that the star-born Crown had fallen, he set down his horn for the first time in twenty winters. He has no wish to rule. He only wants to see what the Crown holds.',
  loading: 'Hrolf has never lost a fight he remembers.',
  difficulty: 1, ranged: false, title: 'The Bottomless',
  // budget (C1g): health +25%, damage a second -5%, foot -15%, mount -11% = -5% (the edge; HROLF1: foot floor 5.3)
  stats: { hp: 500, dmg: 40, rate: 1, reach: 1.7, spd: 5.3 },
  levels: { hp: .04, dmg: .08 }, armyGrow: { dmg: .04 }, // (his trait is damage, the mirror of Titus; his men's too, at half)
  weapons: ['sword'], // (the Dane axe: the rules use the sword's)
  // his pieces: body (models/hrolf_anim.glb), the Dane axe in his right hand, no shield, the horn on his belt; Gristle;
  // his men: the Viking swordsman's body with axe and round shield, the rammers. swings: wide slash, backhand, belly
  // shove (the shield bash's lunge, no shield)
  art: '66% 18%', // (where he is in his splash)
  look: { model: 'hrolf', cloakBand: { band: .12, colour: 0x5a4a3c }, horn: 'horn_hrolf', sword: 'axe_hrolf', noShield: true, horse: 'boar_hrolf', swings: { 0: 'slashWide', 1: 'slashBack', 6: 'shieldBash' },
    swordsman: 'swordsman_viking', swordTop: 'swordsman_viking', soldierShield: 'roundshield_sigrun', soldierWeapon: 'axe_sigrun', rammer: 'rammer', ram: 'ram_hrolf' },
  // sweep, sweep, belly shove: his first two blows hit everyone in an arc of `arc` rad within his reach (at most `n`),
  // the third is his boosted hit (1.5x, as every champion's), a shove of the bash's push and a stagger of `stun` s
  combo: { sweep: { arc: 2 * Math.PI / 3, n: 6 }, bash: true, stun: .3 },
  mount: { kind: 'horse', hp: 250, spd: 10 }, // Gristle: health, m/s riding (his ride-by is the boar's ram)
  army: { sword: { name: 'Axemen', tiers: ['Bóndi', 'Hirðmaðr', 'Hersir'], role: 'Axes and round shields: the shield-bash, then mail' },
    ram: { name: 'Rammers', tiers: ['Rammers', 'Iron Head', 'Roofed Ram'], role: 'Two men and a ram: 3x on gates, walls, the nexus and stone throwers' } },
  recruits: ['sword', 'ram'],
  tiers: { sword: [{ name: 'Bóndi' }, { name: 'Hirðmaðr', bash: true, pursuit: false }, { name: 'Hersir', bash: true, pursuit: false }] },
  armySpdMin: .95, // (his men lose at most 5% of their pace for his slow feet, so his army keeps up)
  upNames: { sw1: ['Hirðmaðr', 'Shield-bash: every third blow staggers a man 0.4 s'], sw2: ['Hersir', 'Mail: +30% health, +15% damage, a better shield'] },
  influence: null,
  // Thunder Drop (level 3): he leaps onto a spot (up to `range` m; tap: the nearest enemy champion; aimed within `lockR`
  // m of one, it follows him through the crouch) and lands with a thud: within `r` m every enemy takes 2x his blow
  // (BAL1), champions staggered `champStun` s, soldiers knocked down `down` s and shoved. The landing circle shows for
  // the whole leap, so it can be dodged. From the saddle Gristle bounds and stomps and he stays mounted (`ride`). No heal.
  sp1: { name: 'Thunder Drop', short: 'Drop', cd: 8, range: 6, lockR: 1.5, crouch: .3, air: .5, after: .2, h: 1.4, r: 3, slot: 'special', ride: true, mounted: true,
    down: .4, champStun: .4, kb: 1, guard: 0, guardT: 0, airTaken: 1,
    ai: (u, foe, fd, B) => { if (foe.leader && fd > 3 && fd < 6) return { x: foe.x, z: foe.z }; const c = B.circle(u, foe.x, foe.z, 3); return fd < 6 && c.length >= 4 ? { x: foe.x, z: foe.z } : false; }, // (a champion 3-6 m off, or a crowd)
    run(u, at, B) { B.leap(u, at, this); } },
  // A Round for the Table (level 5): one tap, his horn up; everyone of his side within `r` m (him, his men, his side's
  // champions) heals `share` of their health over `dur` s; he can't be slowed meanwhile (his slows gone). Recharge `cd` s.
  sp2: { name: 'A Round for the Table', short: 'Round', cd: 14, r: 6, share: .25, dur: 3, mounted: true, tapOnly: true,
    ai: (u, foe, fd, B) => u.hp < u.max * .6 || B.allies(u, 6).filter(o => o.hp < o.max * .6).length >= 2 ? { x: u.x, z: u.z } : false,
    run(u, at, B) { B.round(u, this); } },
  // Last Round (ult, level 7): a drunken rage, one tap: for `dur` s every stat +`hp` (health: his most and +that much
  // now), damage +`dmg`, attack speed +`rate`, speed on foot and on Gristle +`spd`. Recharge `cd` s.
  ult: { wind: .75, /* (POSE1, Arjun 3 Dec: a longer wind-up, for the chug) */ name: 'Last Round', short: 'Last', cd: 40, dur: 8, hp: .2, dmg: .2, rate: .2, spd: .2, slow: 0, slowT: 0, rage: true, mounted: true, tapOnly: true, amber: true,
    ai: (u, foe, fd, B) => (foe.leader && fd < 6 && (u.hp < u.max * .6 || foe.hp < foe.max * .6)) || B.circle(u, u.x, u.z, 8).filter(o => o.leader).length >= 2 ? { x: u.x, z: u.z } : false,
    run(u, at, B) { B.lastRound(u, this); } },
  // Skjaldborg (army ult, from the full horn): his men within `r` m run to the band he drags and lock round shields in
  // a line (`form` s): for `march` s it holds (arrows, the gate's archers and ballista stop on it; enemies can't walk
  // through; SKJ2: his side behind it are covered, a blow on its front staggers), then breaks forward (`brk`). Testudo's rules, standing.
  armyUlt: { name: 'Skjaldborg', short: 'Skjald', aimFace: true, range: 10, r: 15, form: .6, march: 2.5, dist: 0, heal: 0, gap: .95,
    arc: 2 * Math.PI / 3, ultX: .3, shove: 1.9, shoutR: 2, beats: [], stab: [40, 25], endX: 1.6, down: [.4, .8],
    // (SKJ2, Arjun 3 Dec: hold, then break) the hold `march` s: his side behind the front take `cover.x` of a blow from the
    // front (within `cover.r` m behind it), and a blow turned by the front staggers its striker `stagger` s; then the break
    cover: { r: 4, x: .5 }, stagger: .4, brk: { dist: 4, dur: .5, dmg: [50, 35], down: [.6, 1], buff: .2, buffT: 4 },
    ai: (u, foe, fd, B) => fd < 14 && B.ownMen(u, 15).length >= 4,
    run(u, at, B) { B.testudo(u, at, this); } },
  // his lines and his army's (HROLF1, Arjun 28 Nov: for Hrolf the humour is broader and leans on the drinking; his
  // fighting stays serious), shown as speech bubbles until recorded
  lines: {
    self: { // (LINES2 form: three a moment, the agreed ten among them)
      back: ["I wasn't dead. I was napping.", 'Who moved the battle while I was out?', 'Not dead. Resting my eyes. Loudly.'],
      kill: ['Another round!', 'Stand still. The axe is heavy.', "That one's on your tab."],
      ult: ["Last round! Nobody leaves till I'm done!", 'Barkeep! Make it a double!', 'One more. Then one more.'],
      army: ["Shields up, lads. I'll hold the mead.", 'Skjaldborg! And nobody spill!', "Wall up! Pretend it's the bar door!"],
      castle: ["Nice hall. Where's the mead?", 'Sober men built this gate. It shows.', 'Mine now. Check the cellar.'],
      low: ['Ow. Was that meant to hurt?', 'Just a scratch. And a dent. And a hole.', 'I need a drink. Medicinal.'],
      crown: ['There it is. Mine looks bigger.', 'Shiny. Does it hold ale?', "First round's on me. Second round's on them."],
      taunt: ['Is the battle still on? Good. Pour.', 'Mind the floor!', 'Skål! Mugs up!', 'Birka will hear of this. As soon as I remember it.', "You fight like you've never been thrown out of a hall."],
    },
    army: {
      march: ['Follow the belly!', "Is it far? Tell me it's not far.", 'Left, right, burp.', 'Who packed the mead? Nobody packed the mead?!', 'Slow down, jarl! ...Said nobody ever.'],
      charge: ['For Hrolf! For the tab he owes us!', "Charge! The mead's on the other side!", 'Axes up! Mugs later!', 'Last one there buys!', 'Into them! They look thirsty!'],
      hold: ['We hold. Like the jarl holds his drink.', 'Nobody passes! Not even the cupbearer!', 'Plant your feet, Bjorn!', "The floor's spinning. Stand firm anyway."],
      testudo: ['Skjaldborg!', 'Shields together! Closer! Not that close, Bjorn.', 'Hú! Hú!', "Arrows? We've had worse hangovers.", 'Break!'],
      ram: ['Knock knock!', 'One, two, HEAVE!', 'Who builds a door this thick?', 'Put your back into it, Ulf!', 'Open up, we brought our own mead!'],
      round: ['Skål!', 'Mugs up!', 'To the jarl!', "Now we're fighting!"],
      kill: ['Hrolf! Hrolf! Hrolf!', "That's our jarl!", 'Did he even wake up for that?', 'Another round for the jarl!'],
      fell: ["The jarl's down!", "He's just resting his eyes!", 'Somebody guard his horn!'],
      back: ["He's back! Hide the mead!", 'The jarl returns! Thirsty!', 'Told you he was napping.'],
      taken: ['Our hall now!', 'Check the cellar!', 'Nice walls. Terrible mead.', 'Birka just got bigger!'],
      attacked: ["They're at the gate!", 'Not our cellar!', 'Back to the hall, lads!'],
      contact: ['Here they come! Pour faster!', 'Contact! Mugs down, axes up!', 'Enemy ahead. Sober. Dangerous.'],
      clout: ['Ow! Who threw that?', 'I felt that through the mead.', 'Still standing! Mostly!'],
      upgraded: ['New shield! Same headache.', 'Hersir now. Buy me a drink.', 'Promoted! Drinks on me. Wait, no.'],
      rout: ['Back to the hall!', 'Strategic retreat to the bar!', 'Regroup on the boar!'],
      crown: ['The hound is down! Somebody tell the jarl it was him!', 'The Crown! Up the mountain!', 'Shiny! The jarl wants it!'],
    },
  },
};
