// Game data shared by the rules, the renderer and the UI. No engine code here,
// so this file carries over unchanged if Rally ever moves to a native engine.
export * from './config/hound.js'; // (HOUND1)
export * from './config/dragon.js'; // (DRAGON1)
export * from './config/champs.js'; // (C1: the champions' shared tables)
import { UNITS } from './config/champs.js';
import { HOUND } from './config/hound.js';
import { DRAGON } from './config/dragon.js';
import { HITFX } from './config/hitfx.js'; // (HIT3)
const INF = UNITS.inf, HIT = UNITS.inf * UNITS.hit.foot, ARW = UNITS.inf * UNITS.hit.arrow; // (C1d: the baselines in hit points)

// (GODS1, Arjun 16 Dec) the four sides are the four dragon gods, born when the Sun's light passed through the glass
// Moon (FAC1's Tideseat/Emberseat/Stoneseat/Windseat retired): name (its letter on the top bar), colour (`color`,
// where a colour is meant), element (`el`); colours from the style guide
export const TEAMS = [
  { name: 'Marina', color: 'Blue',   el: 'water', hex: 0x4a96ff, css: '#4a96ff', pos: [-56,  56] },
  { name: 'Ash',    color: 'Red',    el: 'fire',  hex: 0xff5a43, css: '#ff5a43', pos: [ 56, -56] },
  { name: 'Onyx',   color: 'Green',  el: 'earth', hex: 0x45c46c, css: '#45c46c', pos: [-56, -56] },
  { name: 'Skye',   color: 'Yellow', el: 'air',   hex: 0xffd23a, css: '#ffd23a', pos: [ 56,  56] },
];


export const PRESETS = { ffa: [0, 1, 2, 3], '2v2': [0, 1, 1, 0], '2v1v1': [0, 1, 2, 0], '3v1': [0, 1, 0, 0] };
export const AL_LETTER = ['A', 'B', 'C', 'D'];

export const MODES = {
  conquest: { name: 'Conquest', time: 600, title: 'Castle Strength', desc: 'Knock down every enemy castle. A castle only takes damage from fighters on foot.' },
  dm:       { name: 'Deathmatch', time: 480, title: 'Tickets', desc: 'Each team has {tickets} tickets. A lost soldier costs 1, a lost captain 5. The leading captain carries a bounty worth double gold.' },
  ctf:      { name: 'Capture the Fort', time: 600, title: 'Captures', desc: 'A banner waits in the fort at the centre. Carry it home on foot to score. Allies pool captures; first side to {caps} wins.' },
  ctrl:     { name: 'Control', time: 600, title: 'Control Score', desc: 'Five points are scattered across the map. Whoever has the most soldiers on a point owns it, and every point you hold adds to your score each second. Allies pool their score; first alliance to {win} wins.' },
  crown:    { name: 'The Crown', time: 600, title: 'Places held', desc: 'Four armies, one mountain, ten minutes. Take castles, keeps and villages to grow your army; slay the hound at 5:00; at 8:00 a god dragon descends for the side in the lead. Most points at the end wins.' },
};
// The Crown: the online mode's ten minutes, in phases. Times in seconds.
// (F24) when a joined phone takes over from a silent host, and how long the old host may come back
export const HANDOVER = {
  closedMs: 1500,  // the host's link closed: take over this long after it drops out of the list (it drops after 6 s of silence)
  silentMs: 6000,  // the host is silent but its link is still open (a frozen or backgrounded phone, or one that vanished without closing): wait this much longer, about 12 s in all
  rejoinMs: 40e3,  // the old host, back from a freeze, may rejoin the battle that moved on without it this long
};
// (REJOIN1, Arjun 8 Dec) a player whose phone dropped out of an online battle (signal, app closed, page reloaded) can
// come back for as long as the battle runs. ahead: how many hand-over codes past the last one known to try; waitS: s to
// wait for the host in each room; autoS: after a drop on the same page, s the menu keeps trying by itself
// (LOBBY3, Arjun 8 Dec) the two-step lobby: not locked in with autoLockS s left, your current pick (your main unless
// you chose) is locked for you; no lane with autoLaneS s left, you get one your side hasn't taken
export const LOBBY3 = { autoLockS: 20, autoLaneS: 3 };
// (NET2, Arjun 8 Dec) the host steps down: joined phones' median ping to it over pingMs for holdS s, and its own round
// trip to the Hub at least ratio x the best joined phone's; not before minT s of battle
export const STEPDOWN = { pingMs: 350, holdS: 15, ratio: 2, minT: 30, leaveMs: 600 };
// (NET3, P0.8) fair timing: the host judges a joined player's blow where the target was on his screen, up to maxMs
// back (half his ping plus drawMs, the drawing delay); keepS s of positions kept
export const FAIR = { maxMs: 200, drawMs: 100, keepS: .35 };
export const REJOIN = { ahead: 3, waitS: 10, autoS: 60, key: 'rally-rejoin' };
export const CROWN = {
  breakout: 15, siege: 240, // (the break-out countdown at the start; castles stormable from 4:00)
  castleTake: 2.2, // (a castle takes this much longer to capture than a village)
  carrierSlow: .85, wallR: 17.5, gateHp: 1000, // (the arena's wall and its four gates)
  lateJoin: 120, // (a friend, or the next searcher, can still take over a computer captain in its first two minutes)
  tower: { build: 4, reach: 2.2 }, // (ARMY2: the watchtower is gone; Otho's machines use these: build s, a man's reach to hit one)
  cgateW: 6.4, // (every castle gateway's width, GATES2: a rider with a soldier each side fits. CASTLE1: gate health, fortify and archers are CASTLE26's)
};
// The Crown (the mountain). A terraced
// round mountain, the same for every side: four homes on the rim, two lanes each (home, castle, open
// field, castle, home), the jungle ring above with four villages and eight bandit camps, the meltwater
// river (wade it anywhere, slowly; eight narrow bridges), four keeps on the top ring and, behind a
// chasm, the arena where the Crown sits frozen in a glacier. Radii are fractions of the field's radius.
// F13: a day in one battle (the Crown, always 10:00). The match clock (seconds) picks the light: sunrise at 0:00, noon at 5:00 (the war chest),
// gold in the afternoon, and at 7:30 (450) the map's own light, from where dusk (CROWN2.dusk) and night take over exactly as before.
// el: the sun's height in degrees (the light), sky: where its disc shows, az: degrees swung round from the map's own sun, gold: 0-1 warm tint,
// sunI / hemiI: multiples of the map's own sun and fill, mist: multiple of the haze distance (<1 = low mist in the valleys). null = the map's own.
export const DAY = [
  { t: 0,   el: 9,    sky: 2,    az: -75, gold: 1,   sunI: .62, hemiI: .85, mist: .55 },
  { t: 150, el: 28,   sky: 14,   az: -50, gold: .5,  sunI: .85, hemiI: .95, mist: .8 },
  { t: 300, el: 70,   sky: 60,   az: -10, gold: 0,   sunI: 1.12, hemiI: 1,  mist: 1 },
  { t: 400, el: 52,   sky: 22,   az: -2,  gold: .35, sunI: 1,   hemiI: 1,   mist: 1 },
  { t: 450, el: null, sky: null, az: 0,   gold: 0,   sunI: 1,   hemiI: 1,   mist: 1 },
];
export const CROWN2 = {
  // (MAP6: the mountain's size and radii are CROWN26's)
  h: { lane: 0, jungle: 3.4, top: 6.8, chasm: -9 }, // (ground heights of the tiers)
  safeR: 9.6, safe: { dmg: 45, heal: 18, shield: 3, boost: 1.3, boostT: 4 }, // (home: enemies inside burn, yours heal; after you step out you're untouchable shield s and quicker for boostT s. F7: safeR is the yard inside the walls, was 15)
  yard: { r: 10.5, open: 10, h: 2.5, post: 3.6 }, // (F7: each home is a courtyard, walls r m round its middle, open at the front `open` m wide toward the keep; h: wall height, post: the two posts at the opening)
  base: 5, perCastle: 5, perVillage: 3, startSquad: ['foot', 'foot', 'foot', 'arch', 'arch'],
  income: 3, gold: { castle: 1.5, village: 1 }, startGold: 150, // (GOLD1, Arjun 15 Nov: 2/s base (was 6), +1/s a castle held (was 2), 150 a capture (was 200)) (GOLD4, Arjun 23 Dec: 3/s base, 1.5/s a castle: players kept running out)
  bonus: { castle: 150, village: 100 }, steal: { castle: .1, village: .05 },
  take: { village: 7, villageFort: 11, castle: [10, 14, 18] }, villageFort: 80, // (seconds to take: a village; a castle at level 1, 2, 3)
  // the neutral garrisons (F4): a castle's guards and a jungle camp's bandits are real soldiers, 3 footmen and 2 archers,
  // each fighting and dying on his own. They hold their post until an army's man comes within `ambush` m (or one of them
  // is struck), then the whole post wakes: footmen go for the nearest foe but never past `leash` m from the post, archers
  // shoot from it out to `archR` m. With no foe inside the leash for `calm` s they walk back and, at their spots, heal to
  // full. `manGold`: gold for each man cut down (GOLD3: 20 a man, guards and camps alike; the camp pays nothing more when cleared); `back`: s till a
  // cleared camp's men return. A castle can't be taken while one of its guards lives.
  guards: { foot: 3, arch: 2, ambush: 9, leash: 14, calm: 3, archR: 18, manGold: 20 },
  camp: { foot: 3, arch: 2, ambush: 9, leash: 14, calm: 3, archR: 18, manGold: 20, gold: 0, back: 90 },
  points: { castle: 3, village: 2, chest: 5, crown: 8, killCaptain: 2, killArmy: 1 }, // (an enemy captain is worth 2 to the captain who cuts him down, 1 if your men get there first; once only)
  chest: 300, chestWarn: 30, // (HOUND1: the Gatehound comes at 5:00, called 30 s before; config/hound.js has the rest. `chest` in names: the prize of 5:00, once a chest, then the Sceptre)
  // (the hound comes at 5:00, armies let in; slain, or at 7:30, the arena shuts)
  dusk: 450, night: 480, crack: 570, glacierHits: 80, // (dusk at 7:30; at 8:00 the arena opens to captains and the glacier can be hit; it breaks after so many captain blows)
  bridgeHw: 2.2, chasmBridgeHw: 2.1, arenaGateW: 5.2,
  // F7 the summit's lake: it fills the arena (only the glacier shows) and is what keeps everyone out. It drains at
  // 5:00 (the chest) and at 8:00 (the Crown). After the hound (slain, or 7:30) a countdown of `count` s, then
  // it rushes back out from the glacier at `rush` m/s and carries everyone it touches out of the nearest gate at
  // `carry` m/s, over the bridge, `out` m past the chasm's far rim. Nobody crosses while it's above `cross`.
  // depth: the water's height over the floor when full; drain: seconds to go down; pool: how far the water wells up
  // round the glacier in the countdown; causeW, causeH: the four rock causeways, gate to glacier (drawn only).
  // wait: (F7c, from 8:00) soldiers whose captain goes in wait this far past the chasm's far rim, in line with his gate.
  // ramp: seconds the water takes to sweep a man up to full speed; lane: how far off his gate's middle he rides
  // the bridge, at most (it's 2.1 either side), and spread: how much wider they fan out past it, in ranks row m apart;
  // land: the stagger when he's set down
  lake: { depth: 1.1, drain: 5, cross: .25, count: 10, rush: 14, carry: 9, ramp: .35, out: 2.5, lane: 1.3, spread: 2.4, row: 1.1, land: .3, pool: 4.6, causeW: 3.4, causeH: .22, wait: 3 },
};
// MAP the mountain (the relaunch's, MAP6: the only one): each side a country (base, nexus, 3 castles) on the lane ring,
// border fields between countries, a King's Road from each middle castle to the summit, the jungle inside split by it.
// R: one size for every battle (12 champions; no party scaling). r: radii as fractions of R (same keys mountY reads).
// castleA: the outer castles' angle from the middle one; bridgeA: the river ring's side bridges, angle from the King's Road.
// camps: each jungle half's camps, [angle from the King's Road, radius, kind]; the buff camp is the war drum on the
// left half and swift on the right (placed only: their rules come later).
// (RATE1, design 15 Nov) the match rating out of 10, skill only (place doesn't matter, gold isn't counted): points the
// champion brought his side 35%, champion kills and assists against deaths 25%, army 25% (enemy soldiers killed and soldiers
// recruited against soldiers lost), teamwork 15% (objective assists, kill assists, cover). Each part is scored against this
// match's average, so an average game is about `avg` and 9+ takes about three times the average in every part.
// assistT/coverT: seconds a blow on a champion counts toward an assist / as cover; objR: m from an objective for its assist.
// (GOLD2, Arjun 25 Nov) gold for kills, to the killer's army: a champion 50; a soldier 20 when your champion lands the
// blow, 8 when your soldiers do; an enemy champion's mount (horse or wolf) 20. byT: s a blow on a mount still credits its killer.
export const KILLGOLD = { champ: 50, byChamp: 20, soldier: 8, mount: 20, byT: 4 };
// (GOLD4, Arjun 23 Dec) the bounty on the leaders (core/sim/bounty.js): between `from` and `until` s, a side `lead`
// points ahead of the next: its champions pay `kill`, its castles `castle` to every army of the side that takes one
export const BOUNTY = { from: 120, until: 480, lead: 5, kill: 150, castle: 100, callGap: 60 };
export const RATING = { w: { pts: .35, kda: .25, army: .25, team: .15 }, avg: 6, assistT: 10, coverT: 5, objR: 30, recruitX: .5, assistX: .5, coverX: .1 };

export const CROWN26 = {
  R: 170, // (MAP12: the mountain's rim, 15 m behind the castles' walls; each base, its nexus and road stand out on a peak over the clouds)
  r: { home: 1.2235, nexus: 1.0529, lane: 0.8471, ridge: 0.6965, river: 0.4824, riverW: 0.0241, chasm: 0.2111, chasmW: 0.0289, arena: 0.1809 }, // (metres: base 208, nexus 179, lane 144, ridge 118, river 82)
  peak: { hw: 7, base: 14, nexus: 9 }, // (MAP7: the peak road's half-width (3 armies abreast), the base's and the nexus's ground, m)
  castleA: .475, bridgeA: .43, castleR: 10.5, wallH: 3, border: { open: 9, short: 14 }, river: { bend: 3, wind: 3.5, pool: 3.2 }, // (MAP13: the ring's bends between its bridges, the border rivers' winding, their spring pools, m) // (MAP8: the ridge's opening in each border field, half-width m; how far short of the ridge the border river ends, m)
  camps: [[.13, 0.6353, 'gold'], [.27, 0.5659, 'buff'], [.64, 0.6094, 'gold']], buff: { left: 'drum', right: 'swift' },
  bush: { n: 5, r: [3.6, 5.2], reveal: 1.5, inner: { a: .3, r: 4.5 } }, // (MAP10: two on the inner ring each side: angle from the King's Road, radius m) // (MAP5: bushes per jungle half, their radius range in m, seconds a man stays seen after he attacks)
  // (CAMP1) each jungle half's camps: 2 gold camps of 3 men, a buff camp of 5 men and a mini captain (boss) at its middle;
  // cutting the mini captain down gives his killer's side the camp's buff for buffs.t s
  campMen: { gold: { foot: 2, arch: 1, boss: 0 }, buff: { foot: 3, arch: 2, boss: 1 } }, boss: { hp: 520, dmg: 20 },
  buffs: { t: 90, drum: { dmg: 1.15 }, swift: { spd: 1.15, cd: .85 } },
  jungle: { solo: .35, threatR: 70, near: 50 }, // (AI2: a lone computer captain goes for his buff camps about a third of his plans, when no castle of his is under threat)
  allGo: 40, // (seconds before the Crown cracks that every computer captain heads for the glacier: the walk up is longer here)
};
// (CASTLE1) the mountain's castles, levels 0-3. Level 0: gates stand open, nothing shoots (neutral castles, and every
// castle just taken). Fortify (fortCost by the level you're on) adds one layer to every gate: layer health by gate
// (plate health: big, the lane gate and the middle castle's back gate; small, the rest; layerPlates: the plates each
// level adds). Damage never heals and fortify never refills it; a broken gate gets that level's fresh layer. Each plate knocked off pays plateGold to
// every army of the side that broke it. archers/every: the wall archers by level and their seconds between shots.
// shield: seconds after a capture that nobody can take it (the banner rising). Starting numbers: CASTLE10 tunes them.
export const CASTLE26 = {
  fortCost: [100, 170, 250], plate: 450, layerPlates: [3, 2, 2], plateGold: 30, // (CASTLE10: each level adds layerPlates plates; level 1, 2, 3 = 1x, 1.67x, 2.33x the gate)
  archers: [0, 2, 3, 4], every: [0, 1.8, 1.8, 1.8], shield: 45, neutralLv: 0,
  // (CASTLE11, Arjun 26 Nov) a broken gate silences the ballista and the wall archers on the towers beside it (within
  // nearR m of the gate); at level III, Repair puts one bar (plate) back on the most damaged gate for `cost` gold
  repair: { cost: 120, nearR: 10 },
  // (CASTLE2) level 3: the keep's ballista (a bolt every `every` s, range m, damage; shields don't stop it), the
  // watchtower (lights every bush within `watch` m for the owner's side), the spike ditch (from the wall out to
  // `w` m: the castle's enemies in it move at `slow` and lose `dmg` health a second)
  ballista: { every: 4, dmg: 28, champ: 70 }, watch: 45, ditch: { w: 3, slow: .6, dmg: 2 }, // (C1d ballista.champ: on a champion, rescaled with his 400% health)
  // (CASTLE3) League turret rules for every castle shooter (wall archers and ballista): range m from the castle's
  // middle; one target a castle: an enemy champion who hit one of the castle's side's champions in range within
  // `aggro` s first, else whoever it is already shooting, else the nearest soldier, else the nearest champion.
  // soldier/champ: damage of one archer's arrow; on the same champion each volley adds rampStep, up to +rampMax.
  // ring: the range circle shows within ring m of the range's edge
  turret: { range: 24, soldier: 32, champ: 25, rampStep: .4, rampMax: 1.2, aggro: 2.5, ring: 10 },
  // (CASTLE4) the capture circle round the courtyard banner: radius m; seconds to fill with soldiers alone, 1, 2, 3+ champions; each
  // soldier of theirs in it adds `soldier` (up to `soldierMax`); an empty circle drains a full bar in `drain` s;
  // inside it the camera pulls back by `cam`
  // (CASTLE5) a capture pays `side` gold to every other army on the taker's side too; an attack beaten off (a plate
  // broken or the circle started, then no enemy within the turret's range for `heldAfter` s) pays the defenders `held`
  // each; an attack (a gate hit, the circle started, the turret on a champion) warns the owners, once in `alertGap` s
  moment: { side: 80, held: 60, heldAfter: 8, heldGap: 20, alertGap: 20 },
  // (CASTLE7) a champion's wait to come back, by the match clock ([s, wait s], straight lines between: about 6 s early,
  // 20 s late, Arjun 16 Nov); he comes back at his side's castle nearest where he fell unless it was attacked in `calm` s
  // (CASTLE8) the nexus: health; points to the side that breaks it; its owners' morale -morale at once and no higher than
  // `low` for lowT s
  // (CASTLE6) holding a castle: points at the end (middle, outer); +heal health every healEvery s for its side's men in
  // its yard while no enemy is in it; a Crown shard (the first side to take it) adds shardRally to each army's horn;
  // breaking a nexus takes up to nexusShards of its side's shards
  hold: { pts: { mid: 5, outer: 3 }, heal: 8, healEvery: 1, healChamp: 20, healMan: 10, shardRally: 25, nexusShards: 2 }, // (HEAL1, Arjun 25 Nov: every second, champions +20, soldiers +10, a "+20" over each champion healed; `heal` is the old flat 8, unused)
  nexus: { hp: 3000, pts: 5, morale: 30, low: 50, lowT: 60 },
  // (CASTLE9) computer champions: go for an open enemy nexus within nexusR m, and at a fortified castle, only with
  // minMen soldiers; fortify a castle of theirs within fortR m when they have its cost and fortSpare more; an attack
  // alert in the last alertT s makes a castle worth defending
  ai: { nexusR: 90, minMen: 3, fortR: 45, fortSpare: 20, alertT: 10 },
  // (AI3, Arjun 26 Nov) lanes: a left-laner defends an owned castle of his lane within defendR m (a right-laner any); the
  // jungler helps a lane mate within pushingR m of his next castle when it is within helpR m, steals an enemy camp within
  // stealR m with no enemy champion within stealSafeR m. Hound plans: score lead >= strat.lead holds, within
  // strat.close it's all in when strength >= strat.bold of the average (else third party). (DRAGON1) at the dragon everyone
  // goes, a side weaker than strat.weak of the average waiting waitD s for its moment. A man counts manW of a level. Lurk lurkR m off the prize; go in when its health < stealAt, or two sides'
  // champions within prizeR m are below hurtAt on average, or after waitT s. Backdoor: a castle with no owner champion within emptyR m.
  lanes: { early: 14, defendR: 60, pushingR: 25, helpR: 80, stealR: 60, stealSafeR: 30, lurkR: 20, prizeR: 14, stealAt: .3, hurtAt: .6, waitT: 45, waitD: 18, emptyR: 35, manW: .2,
    strat: { lead: 8, close: 5, bold: 1.1, weak: .7 } },
  respawn: { clock: [[0, 6], [180, 8], [360, 13], [480, 17], [600, 20]], calm: 8 },
  circle: { r: 4.5, fill: [10, 6, 4, 3], soldier: .1, soldierMax: .5, drain: 12, cam: .15 }, // (fill[0]: soldiers alone, Arjun 16 Nov; then 1, 2, 3+ champions)
};
// Match length, in minutes: Quick, Standard (the default) or Long. A shorter battle runs hotter: more
// gold, and computer armies march out with smaller squads (gather).
export const TIMES = [[5, 'Quick'], [10, 'Standard'], [15, 'Long']];
export const PACE = { 5: { gather: .6, gold: 1.5 }, 10: { gather: 1, gold: 1 }, 15: { gather: 1.15, gold: .9 } };
// Each mode's own target, chosen before the battle: how hard castles are to knock down (the damage
// they take is multiplied by it), tickets each side has, captures to win, score to win.
export const TARGETS = {
  conquest: { label: 'Castles', key: 'castle', def: 1.4, opts: [[2.2, 'Weak'], [1.4, 'Normal'], [1, 'Strong']] },
  dm: { label: 'Tickets', key: 'tickets', def: 150, opts: [[100, '100'], [150, '150'], [200, '200']] },
  ctf: { label: 'Captures to win', key: 'caps', def: 5, opts: [[3, '3'], [5, '5'], [7, '7']] },
  ctrl: { label: 'Score to win', key: 'win', def: 450, opts: [[250, '250'], [450, '450'], [650, '650']] },
};
// Control mode: capture points, how they flip, and how fast score builds.
export const CTRL = { points: 5, captureTime: 5, rate: 1, win: 450, radius: 5 };

export const MAPS = {
  forum:     { id: 'forum',     name: 'Forum',        desc: 'A Roman city. Rows of houses wall off every corner, so armies meet in the streets and fight for the gates between them. Four temples give the high ground: fighting down their steps deals +20% damage and archers on top shoot 30% farther.', sky: 0xdcd6c6, fog: [70, 200], g1: 0xd9cdb4, g2: 0xc8b99c, g3: 0xb5a584, hill: 0x8a7c66, rock: 0x9b9384 },
  colosseum: { id: 'colosseum', name: 'Colosseum',    desc: 'An arena ringed by a roaring crowd. The inner pit has four gates that slam shut for 20 seconds every minute.', sky: 0xdcd6c6, fog: [80, 220], g1: 0xdcc08e, g2: 0xcdae78, g3: 0xb89a6a, hill: 0x8a7c66, rock: 0x9b9384 },
  desert:    { id: 'desert',    name: 'Desert Fort',  desc: 'Canyon country: a maze of sandstone mesas between the castles and an old walled fort. Narrow canyons, blind ends, and you never see far. Inside the fort is a spring: hold it to heal your men and earn extra gold.', sky: 0xe6d6b8, fog: [70, 230], g1: 0xe2bd82, g2: 0xd2a468, g3: 0xb98f5c, hill: 0x9c7a50, rock: 0xa58a68 },
  wooden:    { id: 'wooden',    name: 'Wooden Fort',  desc: 'Every castle sits inside a log palisade with two gates, in a green valley of huts and watchtowers. Defenders fight at the gates.', sky: 0xcfdde0, fog: [60, 210], g1: 0x7fa04a, g2: 0x6c8a42, g3: 0x5d6f40, hill: 0x5b6a55, rock: 0x8a8d86 },
  valley:    { id: 'valley',    name: 'Grass Valley', desc: 'Open farmland: no ridges, only hedgerows and stone walls, so any direction is a way through. Good ground for horses and flanking. A village on each side sends footmen to whoever holds it.', sky: 0xcfdde0, fog: [60, 220], g1: 0x8aad50, g2: 0x76983f, g3: 0x5d6f40, hill: 0x5b6a55, rock: 0x8f8f86 },
  dunes:  { id: 'dunes',  name: 'Dune Field',  desc: 'Open sand and scattered fences. Straight fights.', sky: 0xdcd6c6, fog: [70, 190], g1: 0xc9a978, g2: 0xb8956a, g3: 0xa88a62, hill: 0x6e6258, rock: 0x8d8174 },
  river:  { id: 'river',  name: 'River Ford',  desc: 'A river splits the field. Two bridges and a shallow ford that slows everyone crossing it.', sky: 0xcfdde0, fog: [70, 190], g1: 0x7f9a4c, g2: 0x6c8a42, g3: 0x5d6f40, hill: 0x5b6a55, rock: 0x8a8d86 },
  forest: { id: 'forest', name: 'Pine Forest', desc: 'Dense pine clusters. Trees stop arrows and hide ambushes.', sky: 0xb9c8b0, fog: [34, 120], g1: 0x55733a, g2: 0x62803f, g3: 0x44582f, hill: 0x3e4c34, rock: 0x7a7c70 },
  mount:  { id: 'mount', name: 'The Mountain', hidden: true, desc: 'The new Crown: a terraced mountain with the Crown frozen at its summit.', sky: 0xcfdde0, fog: [90, 320], g1: 0x8aad50, g2: 0x76983f, g3: 0x5d6f40, hill: 0x5b6a55, rock: 0x8f8f86 },
  frost:  { id: 'frost',  name: 'Frost Hill',  desc: 'A snowy hill in the middle, walled off by pine forests and crags, with frozen ponds in two of the passes: on the ice you slide. Fighting downhill deals +20% damage and archers on top shoot 30% farther.', sky: 0xe4ecf2, fog: [60, 170], g1: 0xeef3f6, g2: 0xd7e0e8, g3: 0xb8c4ce, hill: 0x9aa6b2, rock: 0x8e969c },
};

export const KINDS = ['captain', 'foot', 'arch', 'thrower', 'sword', 'cav', 'ram', 'hound', 'ghost', 'dragon']; // (C2: the stone thrower) (C2b: the swordsman and the cavalryman) (HROLF1: Hrolf's rammers)
// The Crown is for thinking: these small happenings stay out of the banners, the side feed and the
// herald there (they still happen, and show in the results). Castles, the Crown, the war chest and the
// last stands are the beats that move the plan, so they keep their voice.
export const CALM = {
  quiet: new Set(['fortUp', 'rout', 'armourOn', 'duelNo', 'duelDraw', 'duelBroken', 'gateRepaired', 'bounty', 'bountyClaimed', 'flagTaken', 'pointCaptured', 'tickets0']),
  herald: new Set(['c2chestSoon', 'c2chestUp', 'c2nightSoon', 'dragonComes', 'dragonSlain', 'dragonStands', 'c2crack', 'start', 'first', 'castleDown', 'chestSoon', 'chestTaken', 'crownTaken', 'lastStand', 'last']),
  heraldGap: 20000, // (in the Crown the herald speaks at most this often)
  bubbles: 1, bubbleGap: 5, // (speech bubbles: one at a time, and a longer pause between)
};
// Quick shouts (in battle, instead of typing): your captain calls it out, your side sees it in the feed
export const SHOUTS = ['Follow me!', 'Defend!', 'Attack their castle!', 'Good game!', 'Attack here!', 'Defend here!', 'Help!', 'On my way!']; // (BS2: 4+ are pings, at a place)
export const PINGS = { from: 4, life: 5 }; // (BS2: a ping shows `life` s on the minimap and the ground)
export const STATS = {
  captain: { hp: INF * UNITS.hp.champ, dmg: INF * UNITS.hit.champ, reach: 1.3,  cd: .6,  spd: 6.2, r: .62, block: .3 }, // (SPD1: = CAPTAIN_SPD.foot)
  foot:    { hp: INF, dmg: HIT, reach: 1.25, cd: .95, spd: 5.4, r: .55, block: .35, cost: 40, name: 'Footman' },
  arch:    { hp: INF * UNITS.hp.arch, dmg: 6,  reach: 1.1,  cd: 1.2, spd: 5.3, r: .5,  block: 0,   cost: 50, name: 'Archer', range: 22, shoot: 2.3, arrow: ARW, jitter: .8 },
  thrower: { hp: INF * UNITS.hp.thrower, dmg: 45, reach: 0, cd: 6, spd: 3.2, r: 1.4, block: 0, cost: 200, name: 'Stone thrower', range: 24, shoot: 6 }, // (C2: 300 health; a stone 45 at its centre; reload 6 s; slow)
  sword:   { hp: INF * UNITS.hp.sword, dmg: HIT, reach: 1.2, cd: .85, spd: 5.9, r: .55, block: .3, cost: 40, name: 'Swordsman' }, // (C2b: fast, a small shield)
  cav:     { hp: INF * UNITS.hp.cavMan, dmg: HIT, reach: 1.6, cd: .9, spd: 5.9, r: .95, block: 0, cost: 50, name: 'Cavalry' }, // (C2b: a swordsman on a horse; `cost` is the mount's)
  // (HROLF1, Arjun 28 Nov) Hrolf's rammers: two men and a ram, one unit of two places; a soldier's blow every 2.5 s,
  // `structX` times on gates, walls, the nexus, towers and stone throwers (about twice a thrower's per place)
  ram:     { hp: INF * 2, dmg: HIT, reach: 1.6, cd: 2.5, spd: 4.5, r: .9, block: 0, cost: 80, name: 'Rammers', structX: 3 },
  hound:   { hp: HOUND.hp, dmg: HOUND.bite.dmg, reach: HOUND.bite.reach, cd: 1, spd: HOUND.spd, r: HOUND.r, block: 0, cost: 0, name: 'The Gatehound' }, // (HOUND1)
  dragon:  { hp: DRAGON.hp, dmg: DRAGON.bite.dmg, reach: DRAGON.bite.reach, cd: 1, spd: 0, r: DRAGON.r, block: 0, cost: 0, name: 'The god dragon' }, // (DRAGON1)
  ghost:   { hp: HOUND.ghosts.hp, dmg: HOUND.ghosts.dmg, reach: 1.1, cd: 1, spd: 6.8, r: .7, block: 0, cost: 0, name: 'Ghost hound' },
};
// (SPD1) one speed for every captain, the player's or the computer's: on foot, and the horse's multiple
export const CAPTAIN_SPD = { foot: 6.2, mount: 1.8 };
export const HUMAN_CAPTAIN = { dmg: INF * UNITS.hit.champ, spd: CAPTAIN_SPD.foot }; // (C1d: the same blow as a computer champion's)
export const RECRUITS = ['foot', 'arch', 'thrower', 'sword', 'cav', 'ram'];
// (C2) army places a soldier takes (every other kind: 1)
export const PLACES = { thrower: 5, cav: 2, ram: 2 }; // (C2b: a mounted swordsman two) (HROLF1: the rammers two)
// (HROLF1) the rammers as drawn: the second man `gap` beside the first, the ram at their hands (`y` from his hips, `s` its
// size), thrust `thrust` forward when they strike
export const RAMMERS = { gap: .95, y: -.2, s: .85, thrust: .45 };
// (ARMY2, Arjun 23 Dec: every soldier has two upgrades) the rammers' tiers (ram1 + ram2): Iron Head (after a run-up of
// `run` m his first blow on a gate or palisade does x`x`) -> Roofed Ram (+50% health, arrows do `roof` of their damage)
export const RAM_TIERS = [
  { hp: INF * 2, dmg: HIT, reach: 1.6, cd: 2.5, spd: 4.5, r: .9, block: 0, name: 'Rammers' },
  { hp: INF * 2, dmg: HIT, reach: 1.6, cd: 2.5, spd: 4.5, r: .9, block: 0, iron: { x: 2, run: 6 }, name: 'Rammers (Iron Head)' },
  { hp: INF * 2 * 1.5, dmg: HIT, reach: 1.6, cd: 2.5, spd: 4.5, r: .9, block: 0, iron: { x: 2, run: 6 }, roof: .5, name: 'Rammers (Roofed Ram)' },
];

// Footman's 3 tiers: sword & shield -> spear, javelin & a better shield -> heavier armor & hp.
// Index = number of foot upgrades bought (foot1 + foot2), so 0/1/2.
export const FOOT_TIERS = [
  { hp: INF, dmg: HIT, reach: 1.25, cd: .95, spd: 5.4, r: .55, block: .35, javelin: false, name: 'Footman' }, // (C1d: an infantry hit is 20% of a man)
  { hp: 105, dmg: HIT * 1.15, reach: 2.1,  cd: 1.0,  spd: 5.2, r: .55, block: .4,  javelin: true,  name: 'Footman (Arms)' },
  { hp: 130, dmg: HIT * 1.23, reach: 2.1,  cd: 1.0,  spd: 5.0, r: .55, block: .45, javelin: true,  name: 'Footman (Armor)' },
];
// Archer's 3 tiers: base -> a balanced all-round bump -> more range & tighter accuracy.
// jitter is the aim-spread radius (lower = more accurate = more head/critical shots).
export const ARCH_TIERS = [
  { hp: INF * .6, dmg: 6, reach: 1.1, cd: 1.2, spd: 5.3, r: .5, block: 0, range: 22, shoot: 2.3, arrow: ARW, jitter: .8,  name: 'Archer' }, // (C1d: 60% of a man; an arrow 10%)
  { hp: INF * .68, dmg: 7, reach: 1.1, cd: 1.1, spd: 5.4, r: .5, block: 0, range: 23, shoot: 2.1, arrow: ARW * 1.1, jitter: .7,  name: 'Archer (Training)' },
  { hp: INF * .68, dmg: 7, reach: 1.1, cd: 1.1, spd: 5.4, r: .5, block: 0, range: 29, shoot: 2.0, arrow: ARW * 1.2, jitter: .45, name: 'Archer (Marksman)' },
];
// (C2) the stone thrower's tiers: base -> fire pots (every third stone burns the ground, a quicker reload) ->
// reinforced (half again the health, longer range, faster on the move). Index = thr1 + thr2 bought.
export const THROWER_TIERS = [
  { hp: INF * UNITS.hp.thrower, dmg: 45, reach: 0, cd: 6, spd: 3.2, r: 1.4, block: 0, range: 24, shoot: 6, fire: false, name: 'Stone thrower' },
  { hp: INF * UNITS.hp.thrower, dmg: 45, reach: 0, cd: 5.5, spd: 3.2, r: 1.4, block: 0, range: 24, shoot: 5.5, fire: true, name: 'Stone thrower (Fire pots)' },
  { hp: INF * UNITS.hp.thrower * 1.5, dmg: 45, reach: 0, cd: 5.5, spd: 3.8, r: 1.4, block: 0, range: 30, shoot: 5.5, fire: true, name: 'Stone thrower (Reinforced)' },
];
// (C2b) the swordsman's tiers (design "Soldiers and their upgrades", Raider): base -> Pursuit (his first hit on a man
// running slows him `pursuit` s by `slowK`; from behind x`behind`) -> Mail (+30% health, +15% damage, a better block).
// Index = sw1 + sw2 bought. A champion's page may rename them and give the last its own look (C5: Ulfhednar).
// (HROLF1) Hrolf's axemen from the Hirðmaðr tier (his page's tiers: bash): every third blow staggers a man `stun` s
export const SHIELD_BASH = { stun: .4 };
export const SWORD_TIERS = [
  { hp: INF * UNITS.hp.sword, dmg: HIT, reach: 1.2, cd: .85, spd: 5.9, r: .55, block: .3, pursuit: false, name: 'Swordsman' },
  { hp: INF * UNITS.hp.sword, dmg: HIT, reach: 1.2, cd: .85, spd: 5.9, r: .55, block: .3, pursuit: true, behind: 1.5, name: 'Swordsman (Pursuit)' },
  { hp: INF * UNITS.hp.sword * 1.3, dmg: HIT * 1.15, reach: 1.2, cd: .85, spd: 5.9, r: .55, block: .45, pursuit: true, behind: 1.5, name: 'Swordsman (Mail)' },
];
// (C2b) the cavalryman: a swordsman on a horse (two health bars: the horse's `horse` first, then the man's). Mounting a
// swordsman costs STATS.cav.cost and a place more; the horse goes to the swordsman with the most health. When the horse
// dies he fights on as a swordsman. Tiers (cav1 + cav2): Lances (+40% charge damage, the lance back 10 s after a
// charge, +10 horse health), Barding (horse health +50%; a galloping horse is hit 10 points less often).
export const CAV_TIERS = [
  { hp: INF * UNITS.hp.cavMan, dmg: HIT, reach: 1.6, cd: .9, spd: 5.9, r: .95, block: 0, horse: INF * UNITS.hp.cavHorse, chargeX: 1, dodge: 0, name: 'Cavalry' },
  { hp: INF * UNITS.hp.cavMan, dmg: HIT, reach: 1.6, cd: .9, spd: 5.9, r: .95, block: 0, horse: INF * UNITS.hp.cavHorse + 10, chargeX: 1.4, dodge: 0, lance: true, name: 'Cavalry (Lances)' },
  { hp: INF * UNITS.hp.cavMan, dmg: HIT, reach: 1.6, cd: .9, spd: 5.9, r: .95, block: 0, horse: (INF * UNITS.hp.cavHorse + 10) * 1.5, chargeX: 1.4, dodge: .1, lance: true, name: 'Cavalry (Barding)' },
];
// (C2b) how a cavalryman rides: his horse at `mul` of his pace; he charges a foe `near`-`far` m ahead (`cd` s apart, the
// lance back `lance` s after a charge), rides past `past` m, wheels and charges again; he keeps `avoid` m off a braced line
export const CAV = { mul: 1.75, near: 4, far: 14, cd: 6, lance: 10, past: 6, avoid: 5 };
// The captain rides the Footman upgrade line: a small stat bump plus the javelin at tier 1+,
// so playing the captain always mirrors what the squad's Footman upgrades are doing.
export const CAPTAIN_TIERS = [
  { hpB: 0,  dmgB: 0, reachB: 0,  javelin: false },
  { hpB: 15, dmgB: 4, reachB: .3, javelin: true },
  { hpB: 35, dmgB: 7, reachB: .3, javelin: true },
];
// A single javelin throw: reuses the arrow flight/hit pipeline, flat damage, on a cooldown.
export const JAVELIN = { dmg: 24, range: 10, cd: 6.5 };
// Missile volley: a squad-wide "fire at will" command on its own team cooldown, separate from
// individual archer/javelin cooldowns so it stays a burst rather than a free DPS button.
export const VOLLEY = { cd: 9, spread: 2.6 };
// Volley, then charge: Charge ordered within window s of your volley landing: for dur s your men hit
// dmg x harder (and shove further), and every army the volley hit loses morale.
export const VCHARGE = { window: 4, dur: 8, dmg: 1.3, kb: 1.25, morale: 12 }; // spread: how far an aimed volley scatters around the mark
// Horse charge: a burst of speed that bowls over everyone in front (braced spears still stop it)
// Fighting as a captain. Enemy captains (and veteran footmen) wind up their heavy blows where you can
// see them: a raised weapon, a shout, then a glint as it comes down. Tap Block during the glint to
// parry: the blow is turned, the attacker staggers, and your next couple of hits land harder and
// can't be blocked. Hold Block against a heavy blow and your guard is broken instead.
// window: how long before the blow a Block tap still parries (s); remote: extra allowance for a
// joining player's press crossing the network; lock: a second tap this soon after the last doesn't
// open a window (no parrying by mashing); light: the tighter window for an ordinary, unannounced blow.
// The streak: a player captain's blows that land, one after another, without being hit back (gap: the
// most seconds between them). At n, his next Attack is a finisher: a whirlwind that can't be blocked.
// The last stand (conquest): a castle beaten down below at its strength is breached. Once, the moment
// is marked for everyone; its armies' horns fill, and from then on its men within r of it fight harder
// (dmg x), never break, and keep their heart up (moraleFloor).
export const LAST = { at: 25, r: 32, dmg: 1.3, moraleFloor: 45 };
// The sword's rhythm: each blow of a combo pressed on the beat (at s after the last, give or take w)
// counts; the third blow after two on the beat is a rhythm finisher: mult x harder, a bigger shove and stagger.
export const RHYTHM = { at: .52, w: .12, mult: 1.45, kb: 1.5, stun: .75 };
// The shield wall's push: Attack while your men are in shieldwall (nobody in your own reach): the
// whole wall heaves forward a step, and every enemy right in front of it is shoved back (kb), knocked
// off balance (stun) with his shield knocked aside, for a little damage (mult of a footman's blow).
export const PUSH = { cd: 4, reach: 2.4, kb: 9, stun: .7, mult: .4, step: 6 };
// Captain's armour (the Armour upgrade): hp more to get through, taking soak of each blow that lands
// (pierce of a heavy blow, a backstab or a broken guard). It never mends; when it's gone it can be
// bought again (cost, then step more each time, up to maxCost). Lost when the captain falls.
export const ARMOUR = { hp: 60, cost: 70, step: 20, maxCost: 150, soak: .8, pierce: .45 };
export const STREAK = { gap: 3, n: 8, mult: 2.2, kb: 2.2, stun: .9, cleaveN: 5 };
// The shield bash: Block tapped, then Attack within window s (not at once: one after the other). A shove
// with the shield: little damage, but it knocks a raised shield or guard aside (open s stunned). Unless
// that Block press parried something: then it's the riposte as ever.
export const BASH = { shove: { r: 2.4, cos: .35, kb: 9, stun: .25 }, step: 3.2, window: .3, cd: 1.5, mult: .3, kb: 1.8, stun: .45, open: 1.1, reach: 2.6 };
export const PARRY = { perfect: .08, disarm: 2.5, window: .26, light: .14, remote: .28, lock: .6, slow: .25, slowT: .4, stun: .8, heavyStun: 1.3, riposteT: 1.8, riposteN: 2, riposteMult: 1.5 };
// slow/slowT: a parry slows the two men in it (only them) to this speed for this long.
// Enemy captains raise their guard in spells you can see (shield up, pressing in). While guarded they
// turn most light blows aside, staggering the attacker; a heavy blow smashes the guard and leaves them
// reeling. share: about how much of a fight each difficulty spends guarded (Recruit, Soldier, Warlord);
// punish: how often a captain cuts in with a quick blow when you wind up a heavy one in his face.
// A footman squaring up to a captain fights in a rhythm you can read: shield up for a moment (he
// blocks everything from the front), then down to strike (he can't block). share: the part of each
// cycle spent behind the shield, by footman tier; a shield wall or a held line keeps it up longer.
// A sword blow on a raised shield knocks it aside: open for a moment, so the next blow lands.
export const SHIELD = { cycle: [1.6, 2.3], share: [.35, .42, .5], wall: .3, held: .12, r: 4.5, open: .9, openStun: .3 };
export const GUARD = { share: [.1, .25, .4], dur: 1.4, parry: 1, stun: .55, broken: 1.1, punish: [0, .5, .85] };
// windup by difficulty (Recruit, Soldier, Warlord); chance: how often a ready captain picks one
export const HEAVY = { windup: [.95, .8, .68], chance: [.22, .32, .4], vetChance: .12, mult: 1.75, kb: 1.8, reach: 1.1, guardBreak: .6, guardDmg: .55 };
// Holding Attack does something different with each weapon: the sword winds up a guard-breaking
// heavy blow; the spear is planted (braced) and skewers whoever runs or rides onto it; javelins are
// drawn back for a harder, longer throw that can knock a rider off his horse.
export const HOLD_ATK = { sword: .38, swordFull: .7, brace: .28, braceCd: .65, braceSlow: .15, jav: .22, javFull: .85, javMult: .75, javRange: 9, unhorse: .7 };
// Fighting on horseback. Riding straight builds a gallop (gallop: seconds from a trot to full speed);
// turning hard loses it. Hold Attack to lock onto whoever is ahead (within lockR, inside lockCone of
// straight on): a ring closes on him as you come in. Let go as it meets his inner ring (turns gold)
// and the ride-by blow lands in full, harder the faster you're going. perfect/good: how far off the
// strike distance (m) still counts; remote: extra for a joining player's release crossing the network.
// at: the strike distance for each weapon; mult: its power. A tap (shorter than `tap` s) is a weak swipe.
// ai: how often a computer rider times it perfectly / well, per difficulty (the rest only graze).
// PULL1 the pull down: an enemy rider passing within `reach` m (plus his size) at `spd` m/s or more; Attack within
// `perfect` s of the beat (`lead` s before his closest pass, before his own ride-by blow lands) is on it, within `good` s near it (a joined phone gets `remote` s more); the ring
// shows from `show` s out. Pulled off: `mult` of a blow, down `stun` s, your next swing `cd` s off. Computer captains
// catch it `ai` of the time (by difficulty).
export const PULL = { lead: .25, reach: 3, side: .55, spd: 1.5, gallop: 8, perfect: .12, good: .35, remote: .08, show: 1.1, mult: 1, stun: .7, cd: .7, ai: [.15, .3, .45],
  // (RIDER1, Arjun 3 Dec) the side grab: only from his side (`side` m off his line, within `reach`), on letting Attack go; a rider at `gallop` m/s
  // or more, or a Raider, only on the beat. The tackle: ride alongside an enemy rider (within `tR` m, heading within `tCos`, speeds within `tDv`)
  // and let a held Attack go: both down (`tStun` s), the tackler up `tFirst` s sooner. `steady`: after a ride-by lands on a champion on foot,
  // more ride-by blows still hurt but don't shove him for that long.
  tR: 2.8, tCos: .75, tDv: 3.5, tStun: 1.1, tFirst: .3, tMult: .6, steady: 1.5 };
export const RIDE = { ringY: .9, /* FEEL2f: the ride-by ring's height on the target (m) */ gallop: 1.6, turnLoss: 1.1, lockR: 16, lockCone: .9, perfect: 1.2, good: 2.6, remote: .9, tap: .2, tapMult: .55,
  sword: { at: 2.6, mult: 1.45 }, spear: { at: 3.6, mult: 1.65 }, perfectX: 1.7, goodX: 1.0, grazeX: .45, ai: { perfect: [.2, .4, .6], good: [.45, .4, .3] } };
// Morale. Every army has the heart to fight (0-100). Losing men drains it (more when they fall to a
// blow from the side or behind: flankAng is how far off their front that counts), and so does losing
// its captain; it comes back while the captain stands and no enemy is close. At `rout` the army breaks:
// its men run for home for routT seconds, taking flankX damage as they go, then regroup at `regroup`.
// Blows from the side or behind always land flankX harder on soldiers.
export const MORALE = { death: 7, flankDeath: 5, captain: 35, regen: 3, calmR: 15, rout: 20, waver: 40, regroup: 45, routT: 6, steady: 12, homeR: 32, flankAng: 2.0, flankX: UNITS.behind }; // (C1d: a blow from behind 1.5x)
// (steady: after regrouping, an army can't break again for this long; homeR: men this close to their own castle fight with their backs to the wall and don't break)
// Places on a map worth taking: each map's own question. Stand in one with more of your side's men
// than anyone else's and, after capture s (quicker with more men), it turns your side's colour; allies
// share it. oasis: your men in it heal, and every army on your side earns gold. village: every `every`
// seconds a footman walks out to the army on your side with the most men there.
export const HOLDS = { capture: 7, oasis: { r: 13, heal: 6, gold: 2.5, name: 'the Oasis' }, village: { r: 11, every: 15, name: 'a village' }, shrine: { r: 12, gold: 1.5, rally: 1.4 } };
// Every map's middle is worth having (conquest and deathmatch): a holding with the map's own name.
// kind: what it gives (oasis: heals and pays; shrine: pays and fills the rally horns). Desert's oasis is its own.
export const CENTRES = { forum: ['shrine', 'the Forum'], colosseum: ['shrine', 'the Arena'], wooden: ['shrine', 'the Market'], dunes: ['oasis', 'the Well'], river: ['shrine', 'the Ford'],
  forest: ['shrine', 'the Grove'], frost: ['shrine', 'the Summit'], valley: ['shrine', 'the Stones'] };
// Once a match, the war chest: warned warn s ahead, it lands in the middle at at of the match time and
// the middle goes back up for grabs; the side that takes it gets gold for every army and full horns.
export const CHEST = { at: .4, warn: 20, gold: 150, hold: 2.2, last: 75 }; // (hold: it takes this many times longer to take than the middle does; last: s after landing, it goes to whoever has most men there)
// The evade (the Jump button, on foot): which way depends on the stick, judged against the enemy
// you're facing. Toward him: a pounce; to the side: a sidestep; away (or no stick): a backstep. Each
// starts with iframe s untouchable (joiners get remote more, for the trip to the host), then cd s
// before the next; two in a row within chain s and you're winded (tired). Attack within follow s of
// one is its follow-up: the pounce a leap strike, the sidestep a flank cut, the backstep a counter-lunge.
// A pounce clears low walls and hedges. Computer captains evade a captain's blow at ai[difficulty].
export const EVADE = { iframe: .2, remote: .12, cd: .45, tired: 1.3, chain: 1.1, follow: .45, rally: 8,
  pounce: { v: 12.5, dash: .2, hop: 5.5 }, side: { v: 9, dash: .16, hop: 3.2 }, back: { v: 10, dash: .17, hop: 3.2 },
  flank: { mult: 1.35, stun: .45 }, counter: { mult: 1.3, lunge: 8, dash: .14, reachB: .7 }, ai: [.12, .25, .4] };
// The duel: a captain challenges an enemy captain within offerR (both on foot, neither marked for
// execution, neither duelled yet this life); he has offerT s to accept. Then both armies' men within
// guardR form a guard ring (ring metres round the two) facing outward and only fight outsiders; the
// two fight it out inside, untouchable by anyone else, for up to time s (then it's a draw). The winner's
// army: rally horn full, morale +winMorale; the loser's army breaks. Refusing costs morale (decline).
// An outsider's man or an enemy captain getting into the ring breaks it: his army loses heart (broken)
// and the duellists' armies get rally (brokenRally). Computer captains accept at accept[difficulty];
// they challenge a player at aiChallenge[difficulty] per second when in range (aiVsAi between themselves).
export const DUEL = { mineT: 15, // (a refused challenge: "He's mine!" for this many seconds)
  offerR: 10, ring: 6, guardR: 25, offerT: 5, time: 60, accept: [.55, .75, .9], aiChallenge: [.02, .045, .08], aiVsAi: .02, decline: 8, winMorale: 30, broken: 20, brokenRally: 25, draw: 10,
  shoveT: .3 }; // (F7e: when a duel starts, anyone inside the ring is shoved to its edge over shoveT seconds, not in one frame)
// A blow from behind (a captain's): harder, and it staggers. Circle him.
export const BACKSTAB = { mult: UNITS.behind, stun: .5 }; // (C1d)
// The execution: an enemy captain beaten down (hp at or under hp of his max, or hpStunned while
// reeling) with none of his own men within clearR of him is marked to finish. Attack within reach
// executes him (F7f: the executioner slides to his spot over `slide` s, and the camera pushes in a little more, `push`): he drops to his knees, the blow comes down at strikeAt into dur; both untouchable.
export const EXEC = { hp: .3, hpStunned: .45, clearR: 5, reach: 2.9, markR: 7, dur: 1.3, strikeAt: .75, gap: 1.95, slide: .25, push: .08, beatenSpd: .7, beatenCd: 1.8, morale: 15, rally: 20 };
// a captain cut down by another: the two of them in slow motion for this long (like a parry, only them)
export const CAPKILL_SLOW = .7;
// The rally horn. A captain fills it fighting well (per kill, captain kill, parry, perfect ride-by, guard
// smashed, rider unhorsed); full, he can sound it: his army's morale +morale and any rout ends, his men
// within r surge (dmg, spd) for buffT s, and enemies within enemyR flinch and lose enemyMorale.
export const RALLY = { kill: 9, capKill: 30, parry: 15, ride: 12, guardBreak: 10, unhorse: 15, r: 18, morale: 45, buffT: 8, dmg: 1.25, spd: 1.15, enemyR: 11, enemyMorale: 15, hold: .45 };
// A held line: footmen in their places take this share of the damage and knockback from the front,
// and a charge into them stalls, hurting the horse.
export const HOLD = { dmg: .7, kb: .3, horse: 30 };
export const CHARGE = { dur: 2.2, cd: 12, spd: 1.45, dmg: 32, kb: 15,
  // F9 what a charge does to each man it meets: spearmen on Hold, still and facing it stop it (the horse hurt
  // `stopHorse`, the rider thrown); a man standing still and facing it slows it (the charge ends, the horse checked
  // by `slowBrake` of its speed and `slowStun` s; the man shoved `slowKb` of the knock for `slowDmg` of the damage);
  // a man moving faster than `still` m/s, or hit outside `front` rad of where he faces, is bowled over.
  // setR: how near a rider coming at `setSpd`+ m/s has the spearmen set their spears (the brace pose).
  front: 1.0, still: 1.2, stopHorse: 55, slowDmg: .35, slowKb: .3, slowBrake: .55, slowStun: .25, setR: 10, setSpd: 5 };
// The player captain's three weapons, switched with one button. The sword chains a 3-hit combo
// (the 3rd hit cleaves), the spear trades speed for reach and pierces a second man, javelins are
// a limited, regenerating ranged burst. Attacking in mid-air is a leap slam that hits a whole arc.
export const WEAPONS = ['sword', 'spear', 'jav'];
// Computer captains' names (the same on every phone in a battle: picked from the battle's seed)
export const BOT_NAMES = ['Monk', 'Big Ron', 'Sir Bumble', 'Gus', 'Old Tom', 'Wobbly Pete', 'Brother Ham', 'Mad Meg', 'Lord Puddle', 'Turnip', 'Bertram', 'Fat Olaf', 'Nell', 'Sir Clank', 'Mungo', 'Dame Prue',
  'Bodger', 'Hamish', 'Little John', 'Grim Gary', 'Sir Soggy', 'Ma Kettle', 'Baldric', 'Dunstan', 'Hilda', 'Captain Crumb', 'Waldo', 'Sir Snore', 'Rufus', 'Gertie', 'Tubby', 'Osric',
  'Mildred', 'Sir Mud', 'Barnaby', 'Edwin the Late', 'Wilf', 'Lady Grudge', 'Norbert', 'Ivo'];
export const WEAPON_NAMES = { sword: 'Sword', spear: 'Spear', jav: 'Javelins' };
// the three weapon classes: primary (the sword family, the fast combo), secondary (the spear family, reach and
// the skewer), ranged (javelins, thrown and recovered over time). Shown on the weapon picker.
export const WEAPON_CLASS = { sword: 'Primary', spear: 'Secondary', jav: 'Ranged' };
// Captain stamina (every captain, computer ones too). Each action draws on it: a light blow, a heavy
// one, an evade, a shield bash, a blow taken on the guard. It comes back regen per second, after delay
// s without spending. Run dry and he's winded: slower between blows (cdSlow), blows land softer
// (tiredMult), no evades or bashes, and a blow on his guard breaks it. A parry gives some back.
export const STAMINA = { max: 100, regen: 30, delay: .7, blockRegen: .4, light: 9, heavy: 22, evade: 20, bash: 16, block: 9, parry: 12, low: 15, cdSlow: .6, tiredMult: .8, breakStun: .6 };
// Duels: blows come from a side. The attacker's stick at the moment he swings picks it (pushed to his
// left or right, or neither: overhead); the defender holding Block turns it only by pushing his stick
// the same way, toward the arrow (neither, for overhead). A light blow shows its side for tell s
// before it lands. read: how often a computer captain on guard reads the side (Recruit, Soldier, Warlord).
export const DUEL_DIR = { tell: .34, lat: .42, read: [.35, .55, .75], wrongStun: .25 };
export const CAPTAIN_COMBAT = {
  sword: { cd: .36, finisherCd: .62, window: .85, mult: 1, finisherMult: 1.5, aim: 3.6, step: 2.2, spinN: 3 }, // the third blow of a combo is a spin that cuts all round
  spear: { cd: .8, reachB: 1.1, mult: 1.3, pierce: .8, pierceN: 1, kb: 1.7, stun: .35, lunge: 5, aim: 4.6, shieldDmg: .3,
    window: 1.15, cd2: .7, // thrust, then a sweep, then the skewer: a running lunge through the whole line
    // F17d (Arjun): the combo's second blow is a sweep, struck like a sword swing: normal damage, his own reach (none of the
    // spear's extra), the man in front only, a light knock and a half-step in. (The Defender's Spear sweep ability, Phase 1,
    // is the big one: more damage, longer range.)
    sweep: { mult: 1, kb: .25, step: 2.2, aim: 3.6 },
    // F25 the hit area is where the spear you see reaches when the blow lands (measured by store/r_F25.mjs on the clips):
    // the tip this far from his centre (poke, sweep, thrust), a man struck if his body is within it, no more than `width`
    // off the shaft's line; the sweep over the arc it has crossed by then (`arc`, rad from his facing, + to his left).
    // t: when the poke and the sweep land (s after the press); the clips are timed to it (ANIM.swing hd).
    area: { poke: 2.65, sweep: 2.35, thrust: 2.95, width: .45, arc: [-1.75, .25] }, t: .15, // (F26: poke, thrust re-measured with the clip's own hold)
    skewer: { mult: 1.6, reachB: 2.6, pierce: .75, pierceN: 3, kb: 2.4, stun: .6, lunge: 11, dash: .19, aim: 6, cd: 1.05, t: .2, line: .45 } }, // fewer, heavier thrusts: a lunge that shoves and runs through
  jav: { cd: .8, dmg: 30, range: 16, ammo: Infinity, regen: 4 }, // unlimited: the gap between throws is the limit
  jump: { v: 7.6, g: 22, cd: .3 },
  leap: { mult: 1.4, range: 3, arc: 1.3, stun: .6, cd: .7 },
};

// Progression: XP earned per battle climbs these ranks, and each rank unlocks a crest colour for
// your captain's helmet plume and shield trim (purely a look; everyone fights the same).
export const RANKS = [
  { name: 'Recruit', xp: 0, joke: 'still has all ten fingers' }, { name: 'Legionary', xp: 150, joke: 'owns a pointy stick' },
  { name: 'Veteran', xp: 400, joke: 'has seen things (mostly mud)' }, { name: 'Centurion', xp: 800, joke: 'can count to a hundred, mostly' },
  { name: 'Tribune', xp: 1400, joke: 'has a nicer helmet than you' }, { name: 'Legate', xp: 2200, joke: 'hasn\u2019t walked anywhere in years' },
  { name: 'General', xp: 3200, joke: 'points at maps, dramatically' }, { name: 'Warlord', xp: 4500, joke: 'even the goats salute' },
];
export const CRESTS = [
  { name: 'Gold', hex: 0xffcf3a, css: '#ffcf3a' }, { name: 'Silver', hex: 0xd8dde3, css: '#d8dde3' }, { name: 'Crimson', hex: 0xc0262d, css: '#c0262d' },
  { name: 'Obsidian', hex: 0x2a2a30, css: '#2a2a30' }, { name: 'Royal', hex: 0x6a3fb5, css: '#6a3fb5' }, { name: 'Ivory', hex: 0xf4efe1, css: '#f4efe1' },
  { name: 'Emerald', hex: 0x2fa35a, css: '#2fa35a' }, { name: 'Flame', hex: 0xff6a1a, css: '#ff6a1a' },
]; // crest i unlocks at rank i
// Cheek for the results screen and the menu.
export const QUIPS = { // F18 tone: proud, with a dry line now and then
  win: ['Glory to the legion.', 'The field is ours.', 'They will remember this day.', 'Well fought. Mostly.', 'Rome thanks you. Eventually.'],
  lose: ['Regroup. Return stronger.', 'A setback, not the end.', 'The legion remembers its losses.', 'Next time, more shields.'],
  draw: ['Honours even.', 'Neither side yields.', 'A hard-fought stalemate.'],
};
export const TIPS = [
  'Hitting people is faster than asking nicely.', 'Spears beat horses. Horses beat feet. Nobody beats the goat.',
  'A shieldwall stops arrows, not gossip.', 'Jump, then hit. Physics does the rest.', 'Archers aim for the head. Wear a helmet. Keep it on.',
  'Three sword swings in a row: the third one really means it.', 'Your aura makes men braver. Or at least louder.',
  'Horses are fast. Stopping them is a spearman\u2019s hobby.', 'Castles only take damage from men on foot. Horses refuse to help.',
];
export const XP = { base: 25, perKill: 4, maxKills: 40, win: 75, draw: 35, diffMult: [.75, 1, 1.35] };

export const DIFF = [{ name: 'Recruit', dmg: .7, income: 8 }, { name: 'Soldier', dmg: 1, income: 10 }, { name: 'Warlord', dmg: 1.25, income: 12 }];
// Gold per second for a human player, and how often the computer tries to hire.
export const ECON = { humanIncome: 10, startGold: 60, aiRecruitEvery: [1.5, 3] };

export const START_SQUAD = ['foot', 'foot', 'foot', 'foot', 'foot', 'foot', 'foot', 'arch', 'arch', 'arch'];
export const FULL_SQUAD = ['foot', 'foot', 'foot', 'foot', 'foot', 'foot', 'foot', 'foot', 'foot', 'foot', 'foot', 'foot', 'foot', 'foot', 'arch', 'arch', 'arch', 'arch', 'arch', 'arch'];
export const ORDERS = ['follow', 'hold', 'charge', 'shieldwall'];
export const ORDER_NAMES = { follow: 'Follow me!', hold: 'Hold here!', charge: 'Charge!', shieldwall: 'Shieldwall!', focus: 'Take them!' };
// (focus, the attack on one enemy group, is given by dragging the order button onto them; not in the tap cycle)

// Upgrades bought with gold during a battle. Footman/Archer tiers are single-purchase (one
// cost each, foot2/arch2 require foot1/arch1 first); Aura/Horse stay repeatable up to 3 levels.
export const UPGRADES = [
  { id: 'foot1', name: 'Arms',     desc: 'Footmen: spear + javelin throw, better sword & shield', cost: [90] },
  { id: 'foot2', name: 'Armor',    desc: 'Footmen: heavier armor, more HP',                        cost: [160] },
  { id: 'arch1', name: 'Training', desc: 'Archers: all-round stat increase',                       cost: [90] },
  { id: 'arch2', name: 'Marksman', desc: 'Archers: +range, +accuracy',                              cost: [160] },
  { id: 'thr1', name: 'Fire pots',  desc: 'Stone throwers: every third stone burns the ground', cost: [120] }, // (C2)
  { id: 'thr2', name: 'Reinforced', desc: 'Stone throwers: tougher, longer range, faster', cost: [220] },
  { id: 'sw1', name: 'Pursuit', desc: 'Swordsmen: the first hit on a runner slows him; x1.5 from behind', cost: [100] }, // (C2b)
  { id: 'sw2', name: 'Mail', desc: 'Swordsmen: +30% health, +15% damage, a better block', cost: [200] },
  { id: 'cav1', name: 'Lances', desc: 'Cavalry: a lance charge, +40% charge damage, +10 horse health', cost: [110] },
  { id: 'cav2', name: 'Barding', desc: 'Cavalry: horse health +50%, harder to hit at a gallop', cost: [200] },
  { id: 'ram1', name: 'Iron Head', desc: 'Rammers: the first blow on a gate after a run-up hits twice as hard', cost: [110] }, // (ARMY2)
  { id: 'ram2', name: 'Roofed Ram', desc: 'Rammers: +50% health, arrows do half damage', cost: [200] },
  { id: 'aura',  name: 'Aura',     desc: 'Bigger, stronger aura',                                   cost: [80, 140, 220] },
  { id: 'arm',   name: 'Armour',   desc: 'Your captain: plate that soaks most of each blow. Never mends, buy it again', cost: [70] },
  { id: 'fort',  name: 'Fortify',  desc: 'Your castle: a palisade, then gates only your men can pass and gate towers that shoot. A broken gate can be mended', cost: [110, 170] },
];
// Fortify (bought for the castle, shared by everyone in it): a palisade ring of r with two open gates
// (gateW wide), in segs sections; then a tower at each gate shooting every towerEvery s. It can't be
// shut: a gate is held by men (the Hold order). And it can be broken: each section has segHp, and a
// blow does wallDmg of the striker's damage (a captain's more), so a squad hacks a breach in seconds.
export const FORT = { gateHp: 480, repair: 60, r: 22, h: 3.4, segs: 12, gateW: 3.4, segHp: 360, wallDmg: .48, capWall: 1.9, // (C1d: rescaled with the new blows, so gates fall as fast as before)
   towerEvery: 1.8, towerRange: 20, towerDmg: 6 };
// The captain's aura: soldiers this close fight harder, block more and move a little faster.
export const AURA = { range: 8, perRange: 3, bonus: .1, perBonus: .05 };
export const CASTLE_R = 9.5, CASTLE_REACH = 11;
export const HORSE_HP = INF * UNITS.hp.champHorse, HORSE_CD = 20; // (C1d: a champion's horse is 200% of a man; his own page may change it)
// Ping readout (P0.3): a joiner's round trip to the host, sent as ping/pong. A reading every `every` ms; the
// shown ping is the median of the last `keep` readings. `bands` are the upper limits (ms) for the colours, in
// order: dark green (no data loss), green (acceptable data loss), amber (visible data loss), red, dark red.
// At or above the last limit the game is not fine (shown as "not fine").
export const PING = { every: 2000, keep: 10, bands: [60, 100, 150, 200, 300] };
// The mountain's neutral soldiers (M1): castle garrisons and jungle camps are drawn with the real soldier model
// in grey steel, under a grey banner. `hex` is the grey the model's cloth and shield face are tinted to;
// the banner is a pole (`h` tall) with a cloth (`w` x `ch`) in `cloth`, drawn `off` from the middle of the post.
// F4: the post's spots, footmen on a ring `ringF` m round its middle and archers on `ringA` m, facing out; `scan`: s between
// a sleeping post's looks round for passers-by; `home`: m from his spot that counts as back at it.
export const NEUTRAL = { css: '#9aa0a6', hex: 0x8d939a, cloth: 0xa4a9b0, pole: 0x5a4632, h: 4.2, w: 1.5, ch: 1, off: 1, ringF: 1.3, ringA: 2.5, scan: .25, home: .6 };
// F1a the map in batches: still scenery folded into one mesh per material per square cell this many metres wide
export const BATCH = { cell: 120 };

// (P0.7) How a joining phone draws everyone else: a moment in the past, between two of the host's snapshots.
// gaps: how many snapshot gaps behind (2 rides out one lost snapshot); min/max: limits on that delay in ms;
// ahead: how long to carry a unit on its last heading when no newer snapshot has come, in ms; ease: how fast
// the drawn position closes on the worked-out one (per second).
export const SMOOTH = { gaps: 2, min: 70, max: 320, ahead: 140, ease: 28 };

// ---------- F6 hit feel and F5 the death sequence: every number for how a fight feels ----------
// Seconds, metres, metres a second; shake is 0..1 of the camera's shake; buzz is the phone's vibration in ms.
// stop: both bodies hold their pose this long. world: when the moment is your own, the whole screen holds this
// long instead. shake and buzz pairs are [seen near you / the other man's, your own].
export const FEEL = {
  // two captains' blades meet: both swinging at each other within win seconds, each inside arc radians of facing the other
  clash: { win: .36, arc: 1.1, push: 6, stun: .22, cd: .45, stop: .08, world: .075, flash: 3, flashT: .16, sparks: 16, reel: 7, shake: [.3, .5], kick: .32, buzz: 45, near: 24 },
  // a blow taken on a shield. kb: how much of the blow's push the defender still takes (he slides back a little)
  block: { kb: .55, stop: .045, world: .03, flash: 1.7, flashT: .2, recoil: 8, jolt: 3, shake: [.12, .22], kick: .16, buzz: [18, 25], near: 20 },
  // a captain cuts a soldier down. kb, up: how he's thrown on a joined phone (the host's rules throw him there); launch: a big hit
  cut: { stop: .09, world: .1, kb: 14, launch: 8, up: [2, 4], slash: 2.9, stars: 6, star: .5, starT: .7, shake: [.1, .28], kick: .22, buzz: 40, near: 24 },
  // (FX1, Arjun 21 Nov) a special landing on a champion, felt by both: reel (his body rocked from the hit side), flash,
  // and for the one hit: a red edge on that side of his screen, a shake, a buzz; for the one who landed it: a beat's hold, a kick
  special: { stone: 1.4, reel: 6, flash: 2.6, flashT: .18, shake: [.22, .42], buzz: [35, 70], stop: .06, kick: .22, near: 26 },
  // (FX2) a champion's horse hit: a toss of the head (`toss` rad/s a unit of power) and a step aside (`side` m/s); at
  // `rearAt` power or more it rears (`rear` rad/s, at most `rearMax` rad, nose up) with a whinny. Springs: [stiffness, damping]
  horse: { toss: 1.6, side: 2.4, twist: 1.4, rearAt: 1.2, rear: 4.6, rearMax: .62, lift: 1.1, rearK: [22, 5.5], sideK: [60, 10] },
  // your own blows, as before F6 (seconds of hold, shake) plus a short buzz when one lands
  // FEEL1b a champion's basic blow on a champion, for the one hit (render/champhit.js): power of FX1's impact (red edge,
  // shake, buzz, kick) for a slash and the bash; the bash also staggers him back (ANIM.impact.bashRate)
  basic: { slash: .4, bash: 1.1, reel: [0, 2], rebound: 5 }, // reel: extra body rock [slash, bash] on top of every blow's own (soldiers.js); rebound: FEEL2b the rock back off the Shield of Cassius
  // FEEL2e (Arjun 26 Nov) the most a blow from a mount (horse, wolf) pushes: [champion, soldier] m/s; a push of v m/s
  // slides him about v/1.8 m (measured, r_FEEL2 e): a champion ~1 m, a soldier ~1.5 m (was up to 22 m/s: ~6 m)
  mountPush: [1.8, 2.7],
  own: { pred: { hold: 700, sev: [.8, 1] }, // (FEEL4: a joined phone shows its own blow's hit on the target at once; the host's word inside `hold` ms isn't played again)
    stop: { blocked: .03, heavy: .1, shove: .075, hit: .055 }, shake: { heavy: .22, shove: .16, hit: .1 }, buzz: { hit: 12, heavy: 28, blocked: 0 } },
  hitfx: HITFX, // (HIT2/HIT3: how a champion's blow lands, one block per champion: config/hitfx.js)
  // any blow that lands on anybody: the struck man holds his pose this long, by how hard it was (light, heavy)
  light: { stop: [.025, .06], near: 22, flash: [.95, .7], red: [1, .07, .05] }, // flash: FEEL1 (Arjun 26 Nov, was .55/.75: read as a white body) the red of a hit (HIT1, Arjun 11 Dec: a quick mild red instead of white; red = its colour), [3D bodies' glow, far figures' tint]
  // blows you take
  hurt: { shake: .35, buzz: 35, blockBuzz: 15, arrowShake: .25, arrowBuzz: 20 },
  // (INPUT1, Arjun 12 Dec) a special pressed while he is briefly busy (stunned, mid-move) is kept `buf` s and fires as soon
  // as he is free; a champion's basic hits (arrows, light blows, from anyone) flinch him but no longer lock his moves
  input: { buf: .4 },
  // the death sequence. body: how long a fallen man lies before he is taken away (he sinks into the ground over the last
  // seconds, see render/soldiers.js); fadeOut: black this long before you're back; hold: black after the camera has moved;
  // fadeIn: back in; watch: with no way back, how long the camera stays on him; blackMax: never black longer than this;
  // zoom, lift: the camera pulls back and up over a fallen captain; msgs: fight moments kept for joined phones
  death: { body: 14, fadeOut: .4, hold: .1, fadeIn: .4, watch: 4, blackMax: 3, zoom: 1.18, lift: 1.4 },
  end: { hold: 1.5, fade: .6 }, // (F7h: the last moment holds for `hold` s, then the results fade in over `fade` s, no hard cut)
  // F7 "300" over the chasm's edge: he teeters at the rim in slow motion for `teeter` s (flailing, the scream), then drops out of
  // sight and is dead at `fall` s; g: gravity once he drops, drift: how much of his run carries him on, hide: he's gone this far below the rim
  chasm: { teeter: .5, fall: 1.2, slow: .25, g: 22, drift: .6, hide: 4.5 },
  // F7 stepping out (a captain's respawn, the start, and soldiers recruited): he walks out of the yard for `cap` s (soldiers `men`)
  // at `pace` of his speed, untouchable for that long; a stick push takes over at once. fade: the start's fade to black and back
  march: { cap: 1, men: .8, pace: .85, fade: .4 },
  // F7 duel: the shoved stumble for `stumble` s with dust (at most `dust` puffs), then the ring rises over `rise` s
  duel: { stumble: .3, dust: 8, rise: .25 },
  // F7 execution: two quick steps into place (EXEC.slide), then `slowT` s of slow motion on the blow, the two of them, at `slow`
  exec: { slowT: .15, slow: .3 },
  net: { msgs: 12 },
};

// F8 captain animation: Mixamo clips on the shared skeleton (files made by tools/models/prep.mjs, which
// prints each clip's length, the moment of its blow and the ground it covers per loop).
//   fade: seconds to blend from one clip to the next (fast: into a blow or a hit); code: into and out of a
//   move that is still posed in code. legs: the bones the legs' clip moves (the rest follow the upper body's).
//   loco: standing below idleBelow m/s, running above runAbove; side: how much more sideways than forward he
//   must be going to strafe; rate: slowest and fastest a moving clip is played; stride: metres per loop (model size).
//   swing: per blow, the clip's second of the blow (hit), how long before it the clip is entered (lead), and
//   its speed after the blow; hitDelay: seconds from the button to the blow landing in the rules.
//   acts: moves the game doesn't have yet (set unit.act = { name, t: G.T }, hold: true to stay in it).
export const ANIM = {
  file: 'models/captain_anim.glb', soldierFile: 'models/soldier_anim.glb',
  fade: .18, fast: .07, code: .12, out: .22,
  legs: ['Hips', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase'],
  loco: { idleBelow: .35, runAbove: 2.6, side: 1.2, rate: [.55, 1.8],
    stride: { walk: 1.19, walkBack: 1.02, run: 2.1, runBack: 1.69, strafeL: 1.02, strafeR: 1.01, strafeRunL: 1.68, strafeRunR: 1.72 } },
  hitDelay: .15, swingTail: .3,
  // FEEL1 (Arjun 25 Nov): sword combo blows (swingKind in `kinds`) play out to his next blow: the clip after it lands at
  // (clip left)/(gap to the next blow - hitDelay), within [min, max]; let go `out` s before the clip's end. bashGap: a
  // bash outside the combo. bash: his body into it (rad): spine `lean` forward, chest `twist` (shield shoulder in), hips, held `hold` s
  flow: { kinds: [0, 1, 6], min: .6, /* BAL1: Titus at 0.9 a second (level 1): the follow-through slows to meet his next blow */ max: 1.5, out: .05, bashGap: .55, hold: { shieldBash: { clip: 'blockIdle', free: .25, min: .5, max: .9 } }, bash: { lean: .38, twist: -.45, hips: .12, hold: .14 },
    stab: { hit: .15, dur: .45, reach: 1.6, up: .1, chest: .3 } }, // FEEL2b the stab over the shield (s; m ahead of / above his shoulder; chest turn rad)
  shield: { at: [.1, .09, 0] }, // (where the shield is strapped for the clips, from the left elbow: [toward the hand, off the back of the arm, across it], model units)
  swing: { slash1: { hit: .467, lead: .3, after: 1.5 }, slash2: { hit: .467, lead: .3, after: 1.5 }, slash3: { hit: .4, lead: .28, after: 1.5 },
    attack: { hit: .467, lead: .3, after: 1.5 }, attackBoost: { hit: .5, lead: .34, after: 1.5 },
    // F17 (Cosindra clips, tools/models/extra.py): hit = the moment the hand is fastest, seconds into the clip; F25 hd: the
    // blow's own landing time, from the rules (default hitDelay)
    spin: { hit: 1.33, lead: .6, after: 1.4 }, leapSmash: { hit: .97, lead: .5, after: 1.3 }, overhead: { hit: .7, lead: .45, after: 1.4 },
    slashWide: { hit: .33, lead: .25, after: 1.4, hd: CAPTAIN_COMBAT.spear.t }, slashBack: { hit: .3, lead: .25, after: 1.4 },
    spearThrust: { hit: .47, lead: .3, after: 1.4, hd: CAPTAIN_COMBAT.spear.t }, spearLunge: { hit: .47, lead: .45, after: 1.1, hd: CAPTAIN_COMBAT.spear.skewer.t }, javThrow: { hit: 1.27, lead: .5, after: 1.4 }, shieldBash: { hit: .36, lead: .3, after: 1.3 } /* FEEL1: drawn on the block clip (clipOf): the shield comes up in front, the body drives it */ },
  // the clip for each swingKind, by weapon: 0-1 combo, 2 leap, 3 spear thrust, 4 sword spin finisher / javelin throw / streak, 5 held heavy blow or skewer, 6 shield bash
  swingKind: ['slash1', 'slash2', 'leapSmash', 'attack', 'spin', 'overhead', 'shieldBash'], boost: 'attackBoost', boostWithin: .7,
  // F17c spear combo (Arjun): 1 poke, 2 sweep, 3 a stronger thrust. The rules send a spear's presses as swingKind 3, 3, then 5
  // (the skewer: a running lunge through the line); the second 3 (combo 1) is drawn as the sweep, the skewer as the lunge
  // (the thrust clip, wound up longer, his legs stepping into it). spearSweep: the clip for combo step 1 of swingKind 3.
  weaponSwing: { spear: ['spearThrust', 'spearThrust', 'leapSmash', 'spearThrust', 'slashWide', 'spearLunge', 'shieldBash'],
    jav: [null, null, 'leapSmash', null, 'javThrow', null, 'shieldBash'] },
  spearSweep: 'slashWide',
  swingLegs: ['spin', 'leapSmash', 'spearLunge'],
  wolfSwing: ['slashWide', 'slashBack'], // (POSE1: Sigrun's axe from the wolf's back, alternating, as the wolf claws and bites)
  clipOf: { spearLunge: 'spearThrust', shieldBash: 'block' }, // (FEEL1: Mixamo's bash pushes the arm out straight, so the strapped shield turned edge-on) // (a blow that plays another's clip, its own timing) // (these play head to toe, even on the run: the spin turns on its feet, the leap tucks its legs)
  // F17c how a spear or javelin is held: upright at his side when he stands, walks or runs (tipped `lean` rad forward, butt
  // `ground` m off the ground); level along his facing in the leap and the javelin's throw (`dip` rad down) and when he braces
  // behind the shield; mounted, couched (dipped `rideDip`); eased at `ease`/s. F26: in the spear's strikes (strikeFace.yaw) it
  // is held as the clip holds it (along the forearm), reached within ANIM.fast s.
  shaftAim: { lean: .17, ground: .06, dip: .04, rideDip: .12, ease: 20, slideEase: 14, level: ['leapSmash', 'javThrow'] },
  // F26 spear strikes face the target (Arjun: animation decides how a move looks, code where it points; never bend the weapon).
  // yaw: per clip, the whole captain is turned by this (rad, + to his left) through the strike: minus the clip's own yaw at its
  // hit frame (the tip's direction from the hips; measured by store/r_F26.mjs: thrust -42 deg, sweep -86 deg), so the clip's
  // strike lands along his facing (the rules turn that to the target on the press, synced to every phone). turn: s to turn into
  // it from the press (his old facing to the new); out: s to ease it out at the blow's end. arc: the sweep's arc, made by
  // turning his body (rad from the strike line): from [0] at the press, dead ahead as it lands, on to [1] over [2] s.
  // head/chest: rad his head, then (past the head's limit) his chest, turn to look along his facing during the strike.
  strikeFace: { yaw: { spearThrust: .74, spearLunge: .74, slashWide: 1.5 }, turn: .1, out: .2, arc: { slashWide: [-1.75, 1.2, .22] }, head: 1.05, chest: .52 },
  shaftGrip: { spear: .2, jav: .2 }, // (clips: these lie along the forearm, the point lifted this much, radians) // (his upper body while he stands or walks with this weapon)
  turn: { clip: 'turn180', min: 2.3, maxSpeed: 1.5, rate: 2 },
  skyLegs: 'crouchIdle', skyLean: [-.45, -.3], // (ARCH4: archers loosing into the Arrow storm kneel low while they stand; their spine and chest lean back to the sky, rad)
  block: ['block', 'blockIdle'], blockHit: { clip: 'blockImpact', rate: 1.4 },
  impact: { clips: ['impact', 'impact2'], rate: 1.5, minDmg: .5, bashRate: 1 }, // (FEEL1b: bashed, the reaction plays slower: a stagger)
  death: { front: 'death', back: 'death2', rate: 1.15 },
  acts: { kick: { steps: ['kick'], legs: true }, crouch: { steps: ['crouch', 'crouchIdle'], legs: true, then: 'crouchUp' }, crouchUp: { steps: ['crouchUp'], legs: true },
    sheath: { steps: ['sheath1', 'sheath2'] }, powerUp: { steps: ['powerUp'] }, cast: { steps: ['casting'] },
    knockdown: { steps: ['knockdown'], legs: true, then: 'getUp', rate: 2.2, cut: .22 }, getUp: { steps: ['getUp'], legs: true, rate: 2.6, cut: .85 }, // (FALL1: the fall only (first 22% of the 4.8 s clip, fast), held while the rules keep him down (act.down s), then a quick get-up; moving or swinging cancels it)
    eagle: { steps: ['leapSmash'], legs: true, from: .85, rate: .15, cut: .5, down: 1.45, pose: 'slam' }, /* (POSE1, Arjun 3 Dec: the sword up through the leap, driven into the floor on landing, held; was the shield-first eagleFall) */ ultRaise: { steps: ['leapSmash'], legs: true, rate: 1.8, cut: .43, hold: true }, volleyDraw: { steps: ['bowOverdraw'], hold: true }, /* (POSE1: Tiger's volley: drawn through the wind-up and the stream) */ /* (POSE1: Eagle's fall's wind-up: the sword raised) */ pounce: { steps: ['leapSmash'], legs: true, rate: 2.2 }, /* (C5c: her pouncing strike, quick) */ spin: { steps: ['spin'], legs: true, hold: true, rate: 1.5 }, /* (C5d: her spin, the axe out, looped) */ ram: { steps: ['blockIdle'], hold: true, lean: .32, pose: 'ramPush' } /* (POSE1, Arjun 3 Dec: bent lower, the shield pushed out: lean .2 -> .32) */ }, // (RAM2: the charge: scutum driven out in front, his legs running (the loco below), leaning `lean` rad into it; was the overhead shieldBash) // (C3b Ram of Cassius: the shield-first lunge) // (C3d Eagle's fall: crouch, leap, the slam at .97 s, on the rules' landing at 1.0 s) // (F17: ready for the roles' knockdowns; nothing sets them yet)
};

// F14 Adapts to any phone (graphics on Auto only; Low/Medium/High are fixed choices).
// rungs: the ladder, best first. One step down follows Arjun's order: render resolution (pr, the pixel ratio
// cap), then shadows (sh: which level's shadows), then clouds and far scenery (far), then detail on distant
// soldiers (near: the detailed-model radius in m, ol: outlines), then the last-resort resolution. lv is the
// level for what is built once at a battle's start (grass, crowd, antialias, particle caps).
// guess: the starting rung from the graphics chip; big screens (more than bigPx real pixels) start one lower.
// Measuring: windows of win s; the first settle s after a battle start or a change are skipped; a frame longer
// than gap s (a stall, a hidden tab) voids the window. The first window (probe s) may jump several rungs: one
// per probeStep fps under down; at probeUp fps or more it climbs one. Then, after a change, wait cool s:
// under down fps: one rung down; at up fps or more for upAfter s in a row: one rung up, never back to a rung
// it fell from within ban s. A phone held at 30 fps by its browser (cap: that share of frames within
// capMs ms, e.g. iPhone Low Power Mode) is left alone. Mid-fight (a swing or blow within calmR m of the
// camera's captain in the last calmS s) only resolution steps happen; a visible step waits, and meanwhile
// the resolution drops to fightScale. The rung reached is kept per phone (chip + screen) for the next battle.
export const QUALITY = {
  rungs: [
    { lv: 'high',   pr: 2,   sh: 'high',   far: 1, near: 26, ol: 1 },
    { lv: 'high',   pr: 1.7, sh: 'high',   far: 1, near: 26, ol: 1 },
    { lv: 'medium', pr: 1.4, sh: 'high',   far: 1, near: 26, ol: 1 },
    { lv: 'medium', pr: 1.4, sh: 'medium', far: 1, near: 26, ol: 1 },
    { lv: 'medium', pr: 1.4, sh: 'low',    far: 1, near: 26, ol: 1 },
    { lv: 'low',    pr: 1.4, sh: 'low',    far: 0, near: 26, ol: 1 },
    { lv: 'low',    pr: 1.4, sh: 'low',    far: 0, near: 14, ol: 0 },
    { lv: 'low',    pr: 1,   sh: 'low',    far: 0, near: 14, ol: 0 },
    { lv: 'low',    pr: .8,  sh: 'low',    far: 0, near: 14, ol: 0 },
  ],
  guess: { desktop: 0, strong: 1, apple: 1, mid: 3, unknown: 4, weak: 7, bigPx: 3.6e6 },
  win: 3, settle: 2, gap: 1, probe: 5, probeStep: 8, probeUp: 57,
  down: 40, up: 55, upAfter: 20, cool: 10, ban: 60,
  cap: .85, capMs: [30.5, 36],
  calmR: 25, calmS: 2, fightScale: .8,
  // PERF1c: full models for at most this many men near the camera (by level; the rest are the light far figure),
  // and how many m nearer a man already full ranks, so the edge doesn't flicker (render/crowd.js)
  full: { low: 16, medium: 28, high: 40 }, fullKeep: 2, corpses: { low: 8, medium: 12, high: 16 }, // (CORPSE1: the fallen near you drawn in the new bodies, the nearest this many)
};

// F18 grounded knockback: a captain's killing blow throws a soldier this far (m/s across, m/s up); was 8.5-12 and 9-12
export const LAUNCH = { push: [6, 8], up: [4, 6] };
// F18 the Crown on its carrier: a soft gold beam (radius, height m, opacity) and a pulse ring (m) when it changes hands
export const CROWNFX = { beamR: 1.1, beamH: 40, beamOp: .16, ringR: 10 };
// F19 the living world (render/ambient.js; nothing on Low). motes: how many per level; box: half-size round the
// camera (x, height, z m); drift/wind m/s; emberRise m/s within crownR m of the summit; shafts: how many per level,
// spread shaftR m sideways and shaftAhead m ahead of the camera, width and height m, opacity by day plus extra in the golden hours.
export const AMBIENT = { motes: { low: 0, medium: 50, high: 90 }, box: [22, 9, 22], size: .2, op: .45, clear: 6, drift: .35, wind: [.25, .1], // (READ1: shafts 26+ m ahead; one 8 m ahead crossed the screen as a big see-through wedge)
  emberRise: .9, crownR: 40, shafts: { low: 0, medium: 3, high: 5 }, shaftR: 22, shaftAhead: [26, 42], shaftW: [4, 8], shaftH: 34, shaftDay: .05, shaftGold: .12 };
// READ1 (Arjun 28 Nov): your champion readable in a crowd. No dust within dustClear m of you; a comic word near you
// sits at least powGap px above your head; in a big fight (crowdN men within crowdR m) only the urgent fight tips show.
export const READ = { dustClear: 4, powNear: 5, powGap: 46, crowdN: 25, crowdR: 12 };
