// Turns rule announcements ('castleDown', 'flagTaken'...) into banners, sounds and buzzes,
// worded for this player. Hosts and clients use the same wording.
import { TEAMS, MODES, UPGRADES, CALM, DUEL, CROWN2 } from '../config.js';
import { G, isEnemyTi, colorOf, bus, rules } from '../core/state.js';
import { allianceCaps, horseCooldown } from '../core/sim.js';
import { groundY } from '../core/world.js';
import { banner } from './hud.js';
import { sfx, buzz, musicCue } from './audio.js';
import { floatText } from '../render/effects.js';
import { cam } from '../render/camera.js';
import { LEVELS } from '../config.js';
import { champOf } from '../champions/index.js';

export const allyNames = a => TEAMS.filter((_, i) => G.ALLY[i] === a).map(t => t.name).join(' & ');

export function msgText(k, a) {
  const myTi = G.myTi, nm = i => namer(i) || TEAMS[colorOf(i)].name, css = i => TEAMS[colorOf(i)].css, mine = i => i === myTi, ally = i => !isEnemyTi(i, myTi);
  switch (k) {
    case 'start': if (G.map && G.map.id === 'mount') return ['The Crown', 'Take your castles, push the lanes, climb the mountain. A dragon comes at 8:00'];
      if (G.mode === 'crown') return ['The Crown', 'The trumpet sounds in 15 seconds. Pick a castle and run for it!'];
      return [MODES[G.mode].name, G.mode === 'conquest' ? 'Tear down every enemy castle' : G.mode === 'dm' ? 'Last side with tickets wins' : G.mode === 'ctrl' ? 'Hold the points to build your score' : `Bring the banner home ${rules().caps} times`];
    // a[0] here is the castle's color: a Duo teammate shares it, so both see it as "your castle"
    case 'castleDown': return colorOf(a[0]) === colorOf(myTi) ? ['Your castle has fallen!', 'No more recruits. Stay alive.', '#e0352b']
      : [`${nm(a[0])} castle destroyed!`, a[1] === myTi ? 'Your doing' : `by ${nm(a[1])}`, css(a[0])];
    case 'tickets0': return [`${nm(a[0])} out of tickets!`, mine(a[0]) ? 'No more respawns' : ally(a[0]) ? 'Protect your ally' : 'Finish them off', css(a[0])];
    case 'bounty': return [`Bounty on ${nm(a[0])}'s captain`, mine(a[0]) ? 'Everyone is coming for you' : 'Double gold for the kill', css(a[0])];
    case 'bountyClaimed': return mine(a[0]) ? ['Bounty claimed!', '+50 gold', '#ffcf3a'] : null;
    case 'capDown': return mine(a[1]) ? [`${nm(a[0])} captain down`, '', css(a[0])] : null;
    case 'fell': return null; // (F5: the death card says it now, with who and how: ui/death.js)
    case 'respawn': return mine(a[0]) ? ['Back on your feet', 'Rally your squad'] : null;
    case 'horseDown': return mine(a[0]) ? ['Your horse is down!', `New horse in ${horseCooldown(a[0])} seconds`, '#e0352b'] : null;
    case 'rideNo': return mine(a[0]) ? (a[1] === 'banner' ? ['Not with the banner', 'Carry it home on foot'] : a[1] === 'rest' ? ['Your horse is resting', `Ready in ${a[2]} seconds`] : a[1] === 'duel' ? ['Not in a duel', 'Fight it out on foot'] : ['Too hot to call your horse', 'Get clear of the fight first']) : null;
    case 'flagTaken': return mine(a[0]) ? ['You have the banner!', 'Carry it home. Your squad will escort you.', css(a[0])]
      : [`${nm(a[0])} has the banner!`, ally(a[0]) ? 'Escort them home' : 'Stop the carrier', css(a[0])];
    case 'flagDropped': return mine(a[0]) ? ['Banner dropped!', 'Grab it again before it returns'] : [`${nm(a[0])} dropped the banner`, '', css(a[0])];
    case 'flagHome': return ['The banner returns to the fort', ''];
    case 'capture': return [`${nm(a[0])} captures the banner!`, `${allianceCaps(G.ALLY[colorOf(a[0])])} of ${rules().caps}`, css(a[0])];
    case 'upgrade': { const u = UPGRADES.find(x => x.id === a[1]); return mine(a[0]) && u ? [`${u.name} level ${a[2]}`, u.desc, '#ffcf3a'] : null; }
    case 'rout': return mine(a[0]) ? ['Your men are breaking!', G.teams[myTi] && G.teams[myTi].rally >= 100 ? 'Hold the Order button to sound the rally!' : 'Stay alive: they regroup in a few seconds', '#e0352b']
      : [`${nm(a[0])}'s army breaks and runs!`, ally(a[0]) ? 'Cover them' : 'Cut them down', css(a[0])];
    case 'focusDone': return mine(a[0]) ? ['Group destroyed', 'Your men fall back in', '#ffcf3a'] : null;
    case 'left': return [`${nm(a[0])}'s player left`, 'The computer takes over their army', css(a[0])];
    case 'rejoined': return ['Back in the battle', 'Your phone froze for a moment and another phone took over hosting. Play on', css(a[0])];
    case 'switchHost': return ['Switching host…', 'A better connection takes over. Play on', '#ffd23a']; // (NET2)
    case 'newHost': return mine(a[0]) ? ['The host left: your phone runs the battle now', 'Play on. Everyone else is linking back up', css(a[0])] : ['The host left', `${nm(a[0])}'s phone runs the battle now. Play on`, css(a[0])];
    case 'idle': return mine(a[0]) ? ['You went quiet', 'The computer is leading your army. Move to take it back', css(a[0])] : null;
    case 'back': return mine(a[0]) ? ['Welcome back', 'Your army is yours again', css(a[0])] : null;
    case 'joined': return mine(a[0]) ? null : [`A player joins as ${nm(a[0])}`, 'They take over that army', css(a[0])];
    case 'holdTaken': { // a[0]: the alliance that took it, a[1]: what it is, a[2]: which
      const ours = a[0] === G.ALLY[colorOf(myTi)], h = G.holds && G.holds[a[2]], what = (h && h.name) || (a[1] === 'oasis' ? 'the Oasis' : 'a village');
      const give = { castle: ['Gold for every army. Fortify it before they come back', 'Its banner is rising. Take it back once it\'s up'], mine: ['Gold pours in', 'Their purses fill. Take it back'], oasis: ['Your men heal in it, and gold flows in', 'They heal there and grow rich. Take it back'], shrine: ['Gold flows in, and your rally horns fill', 'Their horns fill and they grow rich. Take it back'], village: ['It will send you footmen', 'It sends them men. Take it back'] }[a[1]] || ['', ''];
      return ours ? [`Your side holds ${what}!`, give[0], '#ffcf3a'] : [`${allyNames(a[0])} took ${what}`, give[1], '#e0352b'];
    }
    // the war chest: a[0] the hold it lands in
    case 'chestSoon': return ['The Sceptre is coming!', `It lands in ${(G.holds && G.holds[a[0]] && G.holds[a[0]].name) || 'the middle'} in ${a[1]} seconds`, '#ffcf3a'];
    case 'chestUp': return ['The Sceptre has landed!', `${(G.holds && G.holds[a[0]] && G.holds[a[0]].name) || 'The middle'} is up for grabs: take it`, '#ffcf3a'];
    case 'chestTaken': if (c2On()) return [`${a[2] === myTi ? 'You' : a[2] >= 0 ? nm(a[2]) : allyNames(a[0])} slayed the hound.`, a[0] === G.ALLY[colorOf(myTi)] ? `+${CROWN2.points.chest} points, +${a[1]} gold for every army` : `+${CROWN2.points.chest} points for ${allyNames(a[0])}`, a[0] === G.ALLY[colorOf(myTi)] ? '#ffcf3a' : '#e0352b']; // (HOUND1)
      return a[0] === G.ALLY[colorOf(myTi)] ? ['Your side took the Sceptre!', `+${a[1]} gold for every army, horns full`, '#ffcf3a'] : [`${allyNames(a[0])} took the Sceptre`, 'Their horns are full: brace yourself', '#e0352b'];
    case 'breach': { // a[0]: the castle (color) breached, a[1]: by whom
      if (colorOf(a[0]) === colorOf(myTi)) return ['Your palisade is breached!', 'Hold the gap', '#e0352b'];
      return !isEnemyTi(a[1], myTi) ? [`Breach in ${nm(a[0])}'s palisade!`, a[1] === myTi ? 'Your doing: through the gap!' : 'Through the gap!', css(a[0])] : null;
    }
    case 'fortUp': // a[0]: the castle, a[1]: its Fortify level now
      if (colorOf(a[0]) === colorOf(myTi)) return [a[1] >= 2 ? 'Gates and towers built' : 'Palisade built', a[1] >= 2 ? 'The gates open for your men only; the towers shoot whoever comes at them' : 'Two gates: hold them (drag Order onto a gate)', '#ffcf3a'];
      return !isEnemyTi(a[0], myTi) ? null : [`${nm(a[0])} ${a[1] >= 2 ? 'built gate towers' : 'built a palisade'}`, 'Find a gate, or hack a breach', css(a[0])];
    // the duel. duelAsk: a[0] calls out a[1]; duelOn/duelDraw: a[0] and a[1]; duelWon: a[0] beat a[1];
    // duelBroken: a[0] forced his way into a[1] and a[2]'s; duelNo: a[0] turned a[1] down
    case 'duelAsk': return mine(a[1]) ? ['⚔ You are challenged!', `${nm(a[0])}'s captain calls you out. Walk up to him, or tap ⚔ Accept`, css(a[0])]
      : mine(a[0]) ? ['⚔ Challenge made', `Waiting for ${nm(a[1])}'s answer`, '#ffcf3a'] : null;
    case 'duelOn': return mine(a[0]) || mine(a[1]) ? ['DUEL!', 'Your men hold the ring. Win it, and his army breaks', '#ffcf3a']
      : ally(a[0]) || ally(a[1]) ? [`${nm(ally(a[0]) ? a[0] : a[1])} is in a duel!`, 'A duel is sacred: you can only watch', '#ffcf3a'] : null;
    case 'duelWon': return mine(a[0]) ? ['You won the duel!', 'Rally horn full. His army breaks!', '#ffcf3a'] : mine(a[1]) ? ['Duel lost', 'Your men break and run', '#e0352b']
      : ally(a[0]) ? [`${nm(a[0])} wins the duel!`, `${nm(a[1])}'s army breaks: cut them down`, css(a[0])] : ally(a[1]) ? [`${nm(a[1])} lost the duel`, 'Cover his men', css(a[0])] : null;
    case 'duelDraw': return mine(a[0]) || mine(a[1]) ? ['Honours even', 'Time ran out: the duel is a draw', '#ffcf3a'] : null;
    case 'duelBroken': return mine(a[0]) ? ['You broke the duel!', 'Your men think the less of you', '#e0352b']
      : mine(a[1]) || mine(a[2]) ? ['The duel is broken!', `${nm(a[0])} forced his way in. Your men take heart`, css(a[0])] : null;
    case 'duelNo': return mine(a[1]) ? [`${nm(a[0])} refuses!`, 'His men lose heart', css(a[0])] : mine(a[0]) ? ['You refused the duel', 'Your men lose heart', '#e0352b'] : null;
    case 'duelSacred': return mine(a[0]) ? ['A duel is sacred', 'You can watch, not step in'] : null;
    case 'volleyCharge': return mine(a[0]) ? ['Volley and charge!', 'They\'re reeling: your men hit harder while it lasts', '#ffcf3a'] : null;
    case 'gateBroken': // a[0]: the castle whose gate fell, a[1]: by whom
      if (colorOf(a[0]) === colorOf(myTi)) return ['Your gate is broken!', 'Mend it from Upgrades: Fortify', '#e0352b'];
      return !isEnemyTi(a[0], myTi) ? [`${nm(a[0])}'s gate is broken!`, 'Help them hold it', css(a[0])] : [`${nm(a[0])}'s gate is down!`, a[1] === myTi ? 'Your doing: through it!' : 'Through it!', css(a[0])];
    case 'gateRepaired': return colorOf(a[0]) === colorOf(myTi) ? ['Gate mended', 'It holds again', '#ffcf3a'] : null;
    case 'armourOn': return mine(a[0]) ? ['Armour on', 'It soaks most of each blow. It won\'t mend: buy it again when it\'s gone', '#ffcf3a'] : null;
    case 'lastStand': // a[0]: the castle (color) breached, a[1]: by whom
      if (colorOf(a[0]) === colorOf(myTi)) return ['Last stand!', 'Your walls are breached. By the castle your men hit harder and won\'t run. Horn ready!', '#e0352b'];
      return !isEnemyTi(a[0], myTi) ? [`${nm(a[0])}'s castle is breached!`, 'Their last stand: get back and help them hold', css(a[0])] : [`${nm(a[0])}'s castle is breached!`, a[1] === myTi ? 'Your doing. Their last stand: finish it' : 'Their last stand: finish it', css(a[0])];
    // the Crown's phases
    case 'castleFort': { const nmC = (G.holds && G.holds[a[1]] && G.holds[a[1]].name) || 'The castle'; return !isEnemyTi(a[0], myTi) ? [`${nmC} fortified`, a[2] >= 3 ? 'An iron layer on every gate' : a[2] === 2 ? 'A stone layer on every gate, more archers' : 'Gates shut, archers on the walls', '#ffcf3a'] : null; }
    // (GOLD4) a[0]: the leading side, a[1]: the price on each of its champions
    case 'wantedOn': return a[0] === G.ALLY[colorOf(myTi)] ? ['Your side is wanted', `Winning has a price: ${a[1]} gold`, '#ffcf3a'] : [`${allyNames(a[0])}: wanted`, `${a[1]} gold a head. First place isn't free`, '#ffcf3a'];
    case 'nexusBroken': { const mine = G.ALLY[colorOf(myTi)], own = G.ALLY[a[0]]; // (CASTLE8) a[0]: whose nexus (colour), a[1]: the side that broke it
      return own === mine ? ['Your banner has fallen!', 'Your armies lose heart for a while', '#e0352b'] : a[1] === mine ? ['Their banner falls!', `+${a[3]} points`, '#ffcf3a'] : [`${TEAMS[a[0]].name}'s banner has fallen`, `${allyNames(a[1])} broke it`, '#efe9d8']; }
    case 'nexusShut': { if (a[0] !== G.ALLY[colorOf(myTi)]) return null; const h = a[2] >= 0 && G.holds && G.holds[a[2]]; // (FIX6) a[0]: the hitting side, a[1]: whose banner (colour), a[2]: the castle that shields it
      return [`${TEAMS[a[1]].name}'s banner is shielded`, h ? `Take ${h.name || 'their middle castle'} first` : '', '#efe9d8']; }
    case 'shardTaken': return a[0] === G.ALLY[colorOf(myTi)] ? ['A Crown shard is yours', 'It charges your armies\' horns', '#7fd8ff'] : null; // (CASTLE6)
    case 'castleAttacked': { const nmC = (G.holds && G.holds[a[1]] && G.holds[a[1]].name) || 'A castle'; return a[0] === G.ALLY[colorOf(myTi)] ? [`${nmC} is under attack!`, `${allyNames(a[2])} at the walls`, '#e0352b'] : null; } // (CASTLE5)
    case 'castleHeld': { const nmC = (G.holds && G.holds[a[1]] && G.holds[a[1]].name) || 'The castle'; return a[0] === G.ALLY[colorOf(myTi)] ? [`Held! ${nmC} stands`, `+${a[2]} gold for every army`, '#ffcf3a'] : null; }
    case 'castleRepair': { const nmC = (G.holds && G.holds[a[1]] && G.holds[a[1]].name) || 'The castle'; return !isEnemyTi(a[0], myTi) ? [`${nmC}: a gate repaired`, 'One bar back on; its ballista and archers shoot again', '#ffcf3a'] : null; } // (CASTLE11)
    case 'castleGate': { // a[0]: the side holding it, a[1]: who broke it, a[2]: the castle
      const nmC = (G.holds && G.holds[a[2]] && G.holds[a[2]].name) || 'a castle';
      const which = a[3] ? 'side gate' : 'main gate';
      if (a[0] === G.ALLY[colorOf(myTi)]) return [`${nmC}'s ${which} is broken!`, (G.cgates && G.cgates[a[2]] && (G.cgates[a[2]].lv | 0) >= 3) ? 'Its ballista and those archers are down. Repair shuts it again' : 'Get men into the yard before they take it. Fortify shuts it again', '#e0352b'];
      return a[1] === myTi || !isEnemyTi(a[1], myTi) ? [`${nmC}'s ${which} is down!`, a[3] ? 'Slip in one at a time and hold the yard' : 'Into the yard and hold it', '#ffcf3a'] : null;
    }
    case 'plazaGate': return [a[1] === myTi ? 'You broke a plaza gate!' : `${nm(a[1])} broke a plaza gate!`, 'The way to the Crown is open', css(a[1])];
    case 'crownTaken': return mine(a[0]) ? ['You have the Crown!', 'Stay alive until 10:00. Keep enemies away', '#ffcf3a']
      : [`${nm(a[0])} has the Crown!`, ally(a[0]) ? 'Guard them with your life' : 'Cut them down before 10:00', css(a[0])];
    case 'villageFort': return mine(a[0]) ? ['Palisade up!', `${(G.holds[a[1]] || {}).name || 'The village'} now takes 11 seconds to take`, css(a[0])] : null;
    case 'c2capPoint': return mine(a[0]) ? ['Captain point claimed!', `You cut down ${nm(a[1])}: +${a[2] || 1}`, '#ffcf3a'] : null;
    case 'mineOn': return mine(a[0]) ? ["He's mine!", `${nm(a[1])} won't duel. Your men leave him to you for ${DUEL.mineT} seconds`, css(a[0])] : mine(a[1]) ? [`${nm(a[0])} is coming for you`, "You refused the duel: his men are leaving you to him", css(a[0])] : null;
    case 'c2chestSoon': return ['The Gatehound stirs', `In ${a[0]} seconds the lake drains and the arena opens to everyone`, '#ff9a5c']; // (HOUND1)
    case 'c2chestUp': return ['The Gatehound is at the gate', 'The arena is open', '#ff9a5c'];
    case 'houndHowl': return ['The hound howls', 'Its ghosts are loose', '#8fd0ff'];
    case 'houndGods': return ['The hound is dead', 'The gods have slain it themselves', '#bfe6f5'];
    case 'c2flood': return ['The waters rise!', `In ${a[0]} seconds the lake floods the arena and washes everyone out`, '#8fd8ff'];
    case 'c2nightSoon': return ['Night is coming', 'The dragon descends at 8:00', '#bfe6f5'];
    // (DRAGON1) a[0]: whose god; the last hit's captain, then whose god
    case 'dragonComes': return [`${TEAMS[a[0]].name} descends.`, ally(a[0]) ? 'The dragon is yours' : 'The dragon is theirs', TEAMS[a[0]].css];
    case 'dragonSlain': return [mine(a[0]) ? 'You slayed the dragon.' : `${nameOf(a[0])} slayed the dragon.`, `+${CROWN2.points.crown} points`, css(a[0])];
    case 'dragonStands': return [`${TEAMS[a[0]].name} still stands.`, '', TEAMS[a[0]].css];
    case 'c2crack': return ['Thirty seconds left', '', '#bfe6f5'];
    case 'pointCaptured': return mine(a[0]) ? [`You captured Point ${a[1]}!`, '', css(a[0])] : [`${nm(a[0])} captured Point ${a[1]}!`, ally(a[0]) ? 'Reinforce them' : 'Take it back', css(a[0])];
  }
  return null;
}


// ---------- the mountain's announcements: three tiers ----------
// 1, the herald and the big banner: only what moves the whole match (the hound, night, the dragon).
// 2, your side's feed: what happens to your side (a place taken or lost, your castle's gate, an ally
// down), merged and spaced. Everything between the other sides stays quiet. Highlights wait for the
// results screen. Your own personal moments (gold, a new man, your horse) keep their small cues.
const TIER1 = new Set(['start', 'c2chestSoon', 'c2chestUp', 'chestTaken', 'houndHowl', 'houndGods', 'c2flood', 'c2nightSoon', 'dragonComes', 'dragonSlain', 'dragonStands', 'c2crack', 'wantedOn']); // (GOLD4: wantedOn)
const PERSONAL = new Set(['gold', 'holdMen', 'respawn', 'horseDown', 'horseBack', 'armourOn', 'villageFort', 'castleFort', 'castleRepair', 'gateRepaired', 'duelOn', 'duelWon', 'duelNo', 'duelDraw', 'duelBroken', 'execReady']);
const lastOwner = {};
export function c2Tier(k, a) {
  const myTi = G.myTi, mine = G.ALLY[colorOf(myTi)];
  if (k === 'start') for (const id in lastOwner) delete lastOwner[id]; // (a new battle: nobody owns anything yet)
  if (TIER1.has(k)) return 1;
  if (k === 'holdTaken') { const was = lastOwner[a[2]]; lastOwner[a[2]] = a[0]; return a[0] === mine || was === mine ? 2 : 0; }
  if (k === 'capDown') return a[1] >= 0 || G.ALLY[colorOf(a[0])] === mine ? 2 : 0; // (F5: every captain cut down is a line in the feed, whoever's side; one who fell to the mountain, only your side's)
  if (k === 'c2capPoint') return a[0] === myTi ? 3 : G.ALLY[colorOf(a[0])] === mine ? 2 : 0;
  if (k === 'houndCastles') return 2; // (HOUND1: whose castles went up: everyone's feed)
  if (k === 'castleGate') { const h = G.holds && G.holds[a[2]]; return h && h.owner === mine ? 2 : 0; }
  if (PERSONAL.has(k)) return a[0] === myTi ? 3 : 0;
  return 0;
}
export const c2On = () => G.mode === 'crown' && G.map && G.map.id === 'mount';
let namer = () => null; export const setNamer = f => { namer = f; }; export const nameOf = i => namer(i) || TEAMS[colorOf(i)].name; // (captains by name: players' nicknames, computer captains' names)
export const glory = { chest: null, crown: null, nexus: [] }; // (GOLD3: nexus: each banner broken, {c, a, ti, v, T}) // (who slew the hound and the dragon, and when)
export const claimed = {}; // (enemy captains your side has claimed on the mountain: for the +2 marker on every phone)
function note(k, a) { // (bookkeeping every phone does from the messages: the host's arrive here too)
  if (k === 'mineOn' && G.teams && G.teams[a[0]]) G.teams[a[0]].mine = { ti: a[1], id: (G.teams[a[1]] && G.teams[a[1]].leader || {}).id, until: G.T + DUEL.mineT };
  if (k === 'c2capPoint' && G.ALLY) claimed[G.ALLY[colorOf(a[0])] + ':' + a[1]] = { by: a[0], v: a[2] || 1, T: G.T }; // (who got him, and for what)
  if (k === 'chestTaken' && G.ALLY) glory.chest = { a: a[0], T: G.T, ti: a[2] ?? -1 };
  if (k === 'dragonSlain' && G.ALLY) glory.crown = { a: G.ALLY[colorOf(a[0])], ti: a[0], T: G.T };
  if (k === 'start') { for (const x in claimed) delete claimed[x]; glory.chest = glory.crown = null; glory.nexus = []; }
  if (k === 'nexusBroken' && G.ALLY) glory.nexus.push({ c: a[0], a: a[1], ti: a[2] ?? -1, v: a[3] | 0, T: G.T });
}
export function showMsg(k, a) {
  if (k === 'levelUp') { levelUp(a); return; }
  if (k === 'ability') { abilityName(a); return; } // (C1c) // (C1b: only your own champion's, and quietly)
  note(k, a || []);
  bus.emit('shownMsg', { k, a });
  const myTi = G.myTi;
  if (k === 'gold') { if (a[0] === myTi) { floatText(a[1], groundY(a[1], a[2]) + 2.6, a[2], a[4] ? `Bounty +${a[3]}` : `+${a[3]} gold`, '#ffcf3a'); sfx.coin(); } return; }
  if (k === 'bountyCastle') { const p = G.player; if (a[0] === G.ALLY[colorOf(myTi)] && p) { floatText(p.x, p.y + 3.6, p.z, `Bounty +${a[2]}`, '#ffcf3a'); sfx.coin(); } return; } // (GOLD4)
  if (k === 'wantedOn') sfx.coin();
  if (k === 'holdMen') { const p = G.player; if (a[0] === myTi && p && !p.dead) floatText(p.x, p.y + 3.4, p.z, '+1 footman from the village', '#ffcf3a'); return; }
  if (k === 'chestUp') sfx.horn();
  if (k === 'lastStand') { sfx.crumble(); sfx.horn(); if (colorOf(a[0]) === colorOf(myTi)) { buzz([120, 60, 120]); cam.shake = .5; } }
  if (k === 'chestTaken') { sfx.capture(); if (a[0] === G.ALLY[colorOf(myTi)]) { sfx.coin(); sfx.cheer(); buzz([60, 40, 60]); } }
  if (k === 'dragonComes') musicCue('night');
  if (k === 'dragonSlain') { sfx.capture(); if (G.ALLY[colorOf(a[0])] === G.ALLY[colorOf(myTi)]) { sfx.cheer(); buzz([60, 40, 60]); } }
  if (k === 'c2flood') sfx.horn(); // (F7a: the countdown's horn)
  if (k === 'holdTaken') { sfx.capture(); if (a[0] === G.ALLY[colorOf(myTi)]) { sfx.cheer(); buzz([50, 30, 50]); } }
  const m = msgText(k, a); if (!m) return;
  if (c2On()) { const t = c2Tier(k, a); if (t !== 1 && t !== 3) return; } // (the mountain: only the match's beats, and your own, take the banner)
  else if (G.mode === 'crown' && CALM.quiet.has(k)) return; // (the Crown: small things don't take the banner)
  banner(m[0], m[1], m[2]);
  if (k === 'horseDown' && a[0] === myTi) { buzz(120); cam.shake = .5; }
  if (k === 'capture') { sfx.capture(); sfx.cheer(); if (!isEnemyTi(a[0], myTi)) buzz([60, 40, 60]); }
  if (k === 'castleDown') { sfx.crumble(); sfx.cheer(); cam.shake = .6; if (a[0] === myTi) buzz([100, 60, 100]); }
  if (k === 'flagTaken' && a[0] === myTi) { sfx.order(); buzz(50); }
}

// (C1b) your champion levelled up: the number over his head, a chime, and a banner when it opens a slot
function levelUp(a) {
  if (a[0] !== G.myTi) return; const p = G.player, lv = a[1];
  if (p && !p.dead) floatText(p.x, p.y + 3.8, p.z, `Level ${lv}`, '#9fd8ff');
  sfx.coin(); buzz(40);
  const ch = champOf(G.myTi), open = Object.entries(LEVELS.unlock).filter(([slot, at]) => at === lv && ch[slot]).map(([slot]) => ch[slot].name);
  if (open.length) banner(`Level ${lv}`, `${open.join(' and ')} ready`, '#9fd8ff');
}
// (C1c) a champion fired a special or an ult: its name over him (near you), and a sound
function abilityName(a) {
  const ti = a[0], slot = ['sp1', 'sp2', 'ult', 'armyUlt'][a[1]], d = champOf(ti)[slot], L = G.units.find(u => u.leader && u.ti === ti && !u.dead), p = G.player;
  if (!d || !L || L.dead) return; if (p && Math.hypot(L.x - p.x, L.z - p.z) > 40 && ti !== G.myTi) return;
  floatText(L.x, L.y + 3.6, L.z, d.name, slot === 'ult' || slot === 'armyUlt' ? '#ffd77a' : '#d6beff');
  if (slot === 'ult' || slot === 'armyUlt') sfx.horn(); else sfx.order();
}
