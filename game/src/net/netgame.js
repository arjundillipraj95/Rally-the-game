// Online battles. The host runs the rules; every other phone sends its captain and button
// presses and draws the host's snapshots (a compact text string, roughly 1-4KB depending on
// how many soldiers are alive — more in a full 12-army Trio match — sent
// about 12 times a second).
import { pierceInput } from '../core/sim/deviShots.js'; // (FIX9)
import { holdingTick } from '../core/sim/holding.js'; // (HEAL1)
import { wolfRider, flyPounce, pounceStep, flySpin, spinStep, flyHunt, huntStep } from '../core/sim/sigrun.js'; // (C5b-C5e)
import { flyLunge, lungeStep } from '../core/sim/wolflunge.js'; // (LUNGE1)
import { CROWN2, CROWN26, SMOOTH, FEEL, NEUTRAL, HANDOVER, STEPDOWN } from '../config.js';
import { SHOUTS, CROWN, HUMAN_CAPTAIN, ARMOUR, RHYTHM, BASH, EVADE, TEAMS, MAPS, KINDS, STATS, RECRUITS, ORDERS, UPGRADES, WEAPONS, WEAPON_NAMES, CAPTAIN_COMBAT, HOLD_ATK, PARRY, STONE } from '../config.js';
import { G, bus, colorOf, isEnemyTi, activeFrom, ARMIES, duoStr, duoParse } from '../core/state.js';
import { makeLayout, groundY, clamp, rnd, turn, angDiff } from '../core/world.js';
import { buildNav, syncGates } from '../core/nav.js';
import { c2Begin, c2Water, startMarch, marchStep, chasmFallY, c2Man, tierOf } from '../core/sim.js';
import { dragonPack, dragonUnpack } from './dragonnet.js'; // (DRAGON1)
import { houndPack, houndUnpack, houndAdopt, isBeastRow } from './houndnet.js'; // (HOUND1)
import { inSpear, spearBlow, spearReach } from '../core/spearhit.js';
import { adoptBattle, applyCastleGates, applyPlazaWall, volleyCharge, captainBash, duelAct, duelOffer, duelTarget, initForts, applyFort, fortLvl, captainEvade, evadeKind, makeHolds, execTarget, rallyCry, blockPress, attackHold, attackRelease, rideRelease, newTeams, makeArrow, captainAttack, toggleHorseFor, recruit, integrate, driveCaptain, fallStep, arrowsTick, softAim, setOrder, canRecruit, squadOf, armyPlaces, placeOf, buyUpgrade, upgradeCost, horseMax, orderVolley, makeCtrlPoints, captainCharge, chargeTimers, switchWeapon, airborne, aimRange, javTarget, regenJavs } from '../core/sim.js';
import { session, isClient, isHost } from './session.js';
import { makeP2PRoom } from './p2p.js';
import { showMsg } from '../ui/messages.js';
import { tlPack, tlAdopt } from '../ui/timeline.js';
import { lookCode, lookFrom } from '../core/look.js';
import { champCode, champOf, champsFrom } from '../champions/index.js';
import { capOf } from '../core/state.js';
import { sfx, buzz, gateS } from '../ui/audio.js';
import { banner } from '../ui/hud.js';
import { readMove, inp, moveNow } from '../ui/input.js';
import { floatText } from '../render/effects.js';
import { cam, CAM_PITCH } from '../render/camera.js';
import { pingTick, pingPong, pingMedian } from './ping.js';
import { sameBuild } from './version.js'; // (P0.7b)
import { guessHit } from './hitguess.js'; // (HIT3)
import { ownFeel, newBasics } from '../core/sim/basics.js'; // (HIT4)
import { shouldStepDown, myHubRtt } from './stepdown.js'; // (NET2)
import { setLag } from '../core/sim/rewind.js'; // (NET3)
import { freshGates } from '../core/sim/forts.js';
import { applyChamp, champHp, champReach, paceOf } from '../champions/stats.js';
import { unitRow, tagMen } from '../champions/army.js';
import { orderRepair, repairSpot } from '../core/sim/fabri.js'; // (OTHO4)
import { SLOTS, pressAbility } from '../core/sim/abilities.js'; // (INPUT1: a joined phone's press is kept too)
import { eagleStep, flyEagle, leapOf } from '../core/sim/eagle.js';
import { endRam, flyRam, ramStep } from '../core/sim/ram.js';
import { scutumPace, scutumTick, showScutum } from '../core/sim/scutum.js';
import { aimChampPref } from '../core/sim/ranged.js'; // (RANGE1)
import { stonesTick } from '../core/sim/thrower.js'; // (C2)

export const C = {}; // client-side state
if (import.meta.env.DEV) window.__netC = C; // dev-only: lets tests watch the client's snapshots
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
const b36 = n => Math.max(0, Math.round(n)).toString(36);
const p36 = s => parseInt(s, 36);
const encX = x => b36((x + 300) * 50), decX = s => p36(s) / 50 - 300; // (P0.7b: 2 cm steps, still 3 characters) // (positions -300 to +300 m, a tenth of a metre; was -100: the new mountain reaches about 210 m, and men past -100 were pinned there on joined phones)
const encF = f => b36(((f % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / (Math.PI * 2) * 72 % 72), decF = s => p36(s) / 72 * Math.PI * 2;
export const myPeer = room => { const p = room.peers().find(p => p.sameTab); return p ? p.peer : null; };

let hooks = { onMatchStart() {}, onAbort() {}, onLobby() {} };
export function setNetHooks(h) { hooks = Object.assign(hooks, h); }

// the host keeps the last few announcements in every snapshot
bus.on('msg', m => {
  const NET = session.NET;
  if (isHost() && NET.msgs) { NET.msgs.push([++NET.msgN, m.k, ...m.a]); if (NET.msgs.length > FEEL.net.msgs) NET.msgs.shift(); }
});

// fight moments ride along with the announcements, by unit id, to be shown on every phone
bus.on('fxmsg', d => {
  const NET = session.NET;
  if (isHost() && NET.msgs && d.u && !d.fromNet && (d.k !== 'fxopen' || (d.a && d.a.human))) { NET.msgs.push([++NET.msgN, d.k, d.u.id, d.heavy ? 1 : 0, d.a ? d.a.id : -1, d.byAI ? 1 : 0, d.q || '']); if (NET.msgs.length > FEEL.net.msgs) NET.msgs.shift(); }
});

// ---------- host ----------
if (import.meta.env.DEV) window.__encodeSnap = () => encodeSnap(); // (dev: F4's test weighs a snapshot)
function encodeSnap() {
  const upPack = s => UPGRADES.reduce((n, u, k) => n + (s.up[u.id] | 0) * 4 ** k, 0);
  const teams = G.teams.map(s => [Math.round(s.points * 10), s.tickets, s.caps, Math.floor(s.gold), s.alive ? 1 : 0, Math.max(0, Math.ceil(s.leaderDeadT)), upPack(s), Math.round(s.morale || 0), Math.floor(s.rally || 0), s.routT > 0 ? 1 : 0, s.buff && s.buff.until > G.T ? (s.buff.kind === 'drum' ? 1000 : 2000) + Math.ceil(s.buff.until - G.T) : 0, s.lvl || 1, Math.floor(s.xp || 0), ...['sp1', 'sp2', 'ult'].map(k => Math.ceil(Math.max(0, (s.cds && s.cds[k]) || 0))), ...['sp1', 'sp2'].map(k => (s.chg && s.chg[k] ? s.chg[k].n : ''))].join(',')).join(';'); // (CAMP1: the side's buff and its seconds left)
  const us = [];
  for (const u of G.units) {
    if (u.dead || u.kind === 'dragon') continue; // (DRAGON1: the mountain section tells it)
    if (u.neutral && !u.post.awake && u.hp >= u.max && Math.hypot(u.x - u.px, u.z - u.pz) < NEUTRAL.home) continue; // (F4: a sleeping post's men at their spots: the mountain section says they live)
    const kt = KINDS.indexOf(u.kind) * 16 + u.ti;
    const fl = (u.swing > 0 ? 1 : 0) | (u.mounted ? 2 : 0) | ((u.blockT > 0 || (u.human && u.blocking)) ? 4 : 0) | (u.carrying ? 8 : 0) | (u.stun > 0 ? 16 : 0) | (u.aim ? 32 : 0) | (u.shieldwall ? 64 : 0) | (u.weapon === 'spear' ? 128 : u.weapon === 'jav' ? 256 : u.weapon === 'sword' ? 512 : 0) | (u.charge > 0 ? 1024 : 0)
      | (u.windup > 0 ? 2048 : 0) | (u.glint ? 4096 : 0) | (u.heavyCharge > 0 ? 8192 : 0) | (u.bracing ? 16384 : 0) | (u.javDraw > 0 ? 32768 : 0) | (u.couch || u.rideReady ? 65536 : 0) | (u.routing ? 131072 : 0) | (u.rallyT > 0 ? 262144 : 0) | (u.execReady ? 524288 : 0) | (u.execA ? 1048576 : 0) | (u.execV ? 2097152 : 0) | (u.leader && u.swing > 0 ? (u.swingKind & 7) * 4194304 : 0) | (u.dueled ? 33554432 : 0) | (u.armour > 0 ? Math.max(1, Math.round(u.armour / ARMOUR.hp * 7)) * 67108864 : 0) | (u.chasmT > 0 ? 536870912 : 0) | (u.bush >= 0 && G.T - (u.atkT ?? -99) < CROWN26.bush.reveal ? 1073741824 : 0); // (bit 30, NET1: in a bush and just struck: seen) // (bit 29, F7: going over the chasm's edge) // (bits 26-28: a captain's armour, in sevenths) // (bits 22-24: which blow a captain is swinging)
    const row = [b36(u.id), kt.toString(16), encX(u.x), encX(u.z), encF(u.face), b36(clamp(u.hp / u.max, 0, 1) * 35), b36(fl)];
    if (u.jy > .05) row.push(b36(u.jy * 10));
    us.push(row.join(','));
  }
  const ars = G.arrows.filter(a => !a.stuck && !a.done).slice(-18).map(a => [b36(a.id), encX(a.x0), encX(a.z0), b36(a.y0 * 10), encX(a.x1), encX(a.z1), b36(a.y1 * 10 + 20), b36(a.dur * 100), b36(a.peak * 10), b36(a.t * 100), a.ti, (a.bolt ? 1 : 0) | (a.champ ? 2 : 0) | (a.fire ? 4 : 0) | (a.bld ? 8 : 0) | (a.ult ? 16 : 0), a.tg && !a.tg.dead ? b36(a.tg.id) : ''].join(',')); // (FIX4: a ballista bolt is drawn as one) (RANGE1: whom a champion's arrow homes in on)
  const hs = G.horses.filter(h => h.state === 'coming').map(h => [encX(h.x), encX(h.z), encF(h.face), h.ti].join(','));
  const f = G.flag;
  const fl = f ? [f.state === 'home' ? 0 : f.state === 'dropped' ? 1 : f.state === 'cased' ? 3 : 2, encX(f.x), encX(f.z), f.carrier ? b36(f.carrier.id) : '', Math.round((f.casing || 0) * 99)].join(',') : '';
  const pl = G.teams.map((s, i) => {
    if (!s.human || i === G.myTi) return ''; const L = s.leader, k = L.kick;
    if (k.dirty) { k.n++; k.dirty = false; k.lvx = k.vx; k.lvz = k.vz; k.lst = k.st; k.lh = k.halt; k.vx = 0; k.vz = 0; k.st = 0; k.halt = 0; }
    return [i, b36(L.id), L.dead ? 1 : 0, Math.round(L.horseHp), Math.ceil(L.horseCd), L.summon ? 1 : 0, k.n, r1(k.lvx || 0), r1(k.lvz || 0), r2(k.lst || 0), Math.round(L.hp), k.lh ? 1 : '', L.streak | 0, Math.round(L.armour || 0), L.slowUntil > G.T ? r2(L.slowUntil - G.T) : '', L.slowUntil > G.T ? r2(L.slowK) : ''].join(','); // (14-15, HUNT1: a slow on him: his phone walks him slower too) // (11: F9 the kick ends his charge; 12: the streak)
  }).filter(Boolean).join(';');
  // the map's holdings, and control mode's points: who has each, and how far a capture has got
  const hd = (G.holds || []).map(h => [h.owner, Math.round(h.prog * 100), h.cap, h.contested ? 1 : 0, h.chest | 0, G.cgates && G.cgates[h.id] ? G.cgates[h.id].broken | 0 : 0, G.cgates && G.cgates[h.id] ? G.cgates[h.id].lv | 0 : 0, h.by ?? -1, h.fort | 0, G.cgates && G.cgates[h.id] ? [0, 1, 2, 3].map(gi => Math.round(Math.max(0, G.cgates[h.id].hp[gi] || 0)) + '_' + Math.round(G.cgates[h.id].max[gi] || 0)).join('.') : '', h.shieldT > G.T ? Math.ceil(h.shieldT - G.T) : 0, G.cgates && G.cgates[h.id] && G.cgates[h.id].tg != null && G.T - G.cgates[h.id].tgT < 2 ? G.cgates[h.id].tg : -1, h.shardBy ?? -1].join(',')).join(';'); // (CASTLE3: whom the castle is shooting; CASTLE6: who has its shard) // (GATE1, CASTLE1: each gate's health and full health; the banner shield's seconds left)
  const cp = (G.ctrlPoints || []).map(p => [p.owner, Math.round(p.prog * 100), p.capturer ?? -1].join(',')).join(';');
  const fo = (G.forts || []).map(f => f.broken).join(',') + (G.plazaWall ? ',' + (G.plazaWall.up ? 16 : 0) + G.plazaWall.broken : ''); // (Fortify: each castle's broken palisade sections)
  const du = (G.duels || []).map(d => [d.id, b36(d.a.id), b36(d.b.id), d.state === 'on' ? 1 : 0, encX(d.x), encX(d.z), Math.max(0, Math.ceil(d.t))].join(',')).join(';'); // (duels: called out, or on)
  const wt = (G.wtowers || []).map(w => [w.id, encX(w.x), encX(w.z), w.a, Math.max(0, Math.round(w.hp)), Math.round(w.build * 99), w.ti, w.mk || '', w.mk ? encF(w.face || 0) : '', w.mk ? Math.round(w.max) : '', w.until ? Math.max(0, Math.ceil(w.until - G.T)) : ''].join(',')).join(';'); // (OTHO3: and Otho's machines: kind, aim, health, time left) // (the Crown's watchtowers)
  // captains: stamina, and in a duel the side his blow is coming from (sideN counts the blows)
  const cx = G.units.filter(u => u.leader && !u.dead).map(u => [b36(u.id), Math.round(u.st ?? 100), (u.swingSide | 0) + 1, u.sideN | 0].join(',')).join(';');
  // the mountain: the arena's phase, the war chest, the points that aren't places, and what's left of every guard, camp and the glacier
  const K = G.c2, c2 = K ? (() => { const one = o => { const k = Object.keys(o).find(a => o[a]); return k == null ? -1 : k; };
    return [['shut', 'open', 'night'].indexOf(K.phase), K.chest, houndPack(), one(K.chestPts), one(K.crownPts), [0, 1, 2, 3].map(a => Object.values(K.kills[a] || {}).reduce((n, v) => n + v, 0)).join('.'), K.breaks.filter(b => !b.beast).map(b => b.post ? b.units.reduce((m, u, k) => m | (u && !u.dead ? 1 << k : 0), 0) : Math.max(0, Math.round(b.hp))).join('.'), K.floodAt == null ? '' : Math.round(K.floodAt * 10), [0, 1, 2, 3].map(a => Object.entries(K.kills[a] || {}).map(([ti, v]) => ti + '_' + v).join('+')).join('.'), [0, 1, 2, 3].map(a => (K.nexusPts && K.nexusPts[a]) || 0).join('.'), [0, 1, 2, 3].map(a => (K.shards && K.shards[a]) || 0).join('.'), dragonPack()].join(','); })() : ''; // (CASTLE8: nexus points, field 9; CASTLE6: shards, field 10) // (F7a: when the lake's countdown began)
  // (C2) stones in the air (s: id, from, to, how far along, fire pot, whose) and fire pots burning (f: id, where, seconds left)
  const sf = [...G.stones.map(st => ['s', b36(st.id), encX(st.x0), encX(st.z0), encX(st.x1), encX(st.z1), b36(st.t * 100), st.fire ? 1 : 0, st.sh ? b36(st.sh.id) : ''].join(',')),
    ...G.fires.map(f => ['f', b36(f.id), encX(f.x), encX(f.z), b36(Math.max(0, f.until - G.T) * 10)].join(',')),
    ...(G.storms || []).map(w => ['w', b36(w.id), encX(w.x), encX(w.z), b36(w.r * 10), b36(Math.max(0, G.T - w.T0) * 10), b36(w.warn * 10), b36(w.dur * 10), w.ti].join(','))].join(';'); // (C4: arrow storms, marked for everyone)
  // (BAR1) every champion's mount and armour, for the bars over their heads
  const lm = G.teams.map(t => t.leader && !t.leader.dead ? Math.round(t.leader.horseHp || 0) + ',' + Math.round(t.leader.armour || 0) : '').join(';');
  const ot = (G.nets || []).map(n => ['n', n.id, encX(n.x), encX(n.z), n.ti, n.state === 'snap' ? 1 : 0, Math.max(0, Math.round((n.armAt - G.T) * 10)), n.caught.map(b36).join('.')].join(','))
    .concat(G.units.filter(u => u.mega && !u.dead).map(u => ['m', b36(u.id), u.mega].join(',')), G.units.filter(u => u.merging && !u.dead).map(u => ['g', b36(u.id)].join(','))).join(';'); // (OTHO2/5: nets, the Mega, men merging)
  return [Math.round(G.T * 10), teams, us.join(';'), ars.join(';'), hs.join(';'), fl, pl, G.bounty, hd, cp, fo, du, wt, cx, c2, sf, lm, ot].join('|');
}
// a remote player's blow landing (or landing on them) goes out at once rather than waiting for the
// next regular snapshot, so their hits register as quickly as the network allows
bus.on('netFlush', () => { if (session.NET) session.NET.flush = true; });
export function netHostTick() {
  const since = performance.now() - (session.NET.lastSend || 0);
  // (P0.7) small snapshots go out 20 times a second, big ones (a full Trio) stay at 12, so a host's upload stays under about 40 KB/s per phone
  if (since < ((session.NET.lastSize || 9999) < 2000 ? 48 : 80) && !(session.NET.flush && since > 25)) return;
  session.NET.flush = false;
  netHostSend(false);
}
const SNAP = { cut: 3900, max: 6000, arrows: 250, msgs: 600 }; // (characters; ms an arrow or a moment is repeated for)
function trimSnap(NET, pres, now) {
  const at = NET.sentAt || (NET.sentAt = new Map()), parts = pres.s.split('|'), A = parts[3] ? parts[3].split(';') : [], key = r => 'a' + r.slice(0, r.indexOf(',')), age = k => { if (!at.has(k)) at.set(k, now); return now - at.get(k); };
  if (at.size > 400) for (const [k, t] of at) if (now - t > 5000) at.delete(k);
  const old = A.map(r => age(key(r)) > SNAP.arrows), M = pres.m, oldM = M.map(m => age(m[0]) > SNAP.msgs);
  let size = JSON.stringify(pres).length, a = A, m = M;
  const cutA = f => { a = a.filter(r => { const go = size > f.to && f.ok(A.indexOf(r)); if (go) size -= r.length + 1; return !go; }); };
  cutA({ to: SNAP.cut, ok: i => old[i] });
  m = M.filter((x, i) => { const go = size > SNAP.cut && oldM[i]; if (go) size -= JSON.stringify(x).length + 1; return !go; });
  cutA({ to: SNAP.max, ok: () => true });
  if (a !== A) { parts[3] = a.join(';'); pres.s = parts.join('|'); } pres.m = m;
  return JSON.stringify(pres);
}
export function netHostSend() {
  const NET = session.NET; if (!NET) return;
  NET.lastSend = performance.now();
  if (NET.me === 'me') { const id = myPeer(NET.room); if (id) { const t = NET.seats.me; delete NET.seats.me; NET.me = id; if (t !== undefined) NET.seats[id] = t; } } // (a battle that began before this phone knew its own link name: put the name right, or joined phones can't tell the host is a player and show a computer captain's name for him)
  const pres = { role: 'host', ph: G.state === 'end' ? 'end' : 'play', seed: G.seed, mode: G.mode, map: G.map.id, diff: G.diff, time: G.time, tgt: G.target, al: G.ALLY.join(''), duo: duoStr(G.duo), seats: NET.seats, nick: session.myNick || 'Host', lk: (G.looks || []).map(lookCode).join(','), ch: champCode(), cr: Array.from({ length: ARMIES }, (_, i) => (G.crests && G.crests[i]) | 0).join(''), n: ++NET.snapN, s: encodeSnap(), m: NET.msgs };
  if (G.state === 'end' && G.endInfo) { pres.res = [G.endInfo.w, G.endInfo.why]; pres.kl = G.teams.map(t => t.kills | 0).join(','); pres.st = G.teams.map(t => [t.capK | 0, t.menK | 0, t.falls | 0, t.lost | 0, Math.round(t.earned || 0), t.spent | 0, t.dist | 0, t.gold | 0, t.recruits | 0, t.assists | 0, t.cover | 0, t.objA | 0].join(',')).join(';'); pres.hl = G.teams.map(t => t.hl ? Object.entries(t.hl).map(([k, v]) => k + ':' + v).join(',') : '').join(';'); }
  if (!NET.steppedDown && shouldStepDown(NET)) stepDown(NET, pres); // (NET2)
  if (NET.steppedDown) pres.sd = 1;
  if (NET.pg) pres.pg = Object.entries(NET.pg).filter(([ti]) => Object.values(NET.seats).includes(+ti)).map(([ti, v]) => ti + ':' + v).join(','); // (NET1)
  if (NET.gone && NET.gone.size) pres.gn = [...NET.gone].join(','); // (REJOIN1: seats waiting for their player, so a new host keeps them)
  pres.ht = Math.round(performance.now()); // (P0.7: the host's clock, so phones can space snapshots as they were sent, not as they arrived)
  let json = JSON.stringify(pres);
  // (FIX15) a big battle's snapshot is cut to size: first the arrows and the moments every phone has had time to read (SNAP;
  // a phone reads only the newest snapshot, so one sending isn't enough), then new arrows. A new moment is never cut: from
  // about 7:30 the men alone fill it, and joined phones got no hits, specials or calls at all.
  if (json.length > SNAP.cut) json = trimSnap(NET, pres, performance.now());
  NET.lastSize = json.length;
  if (G.state === 'end' && G.c2 && performance.now() - (NET.storyAt || 0) > 1000) { NET.storyAt = performance.now(); try { pres.story = tlPack(); } catch (e) {} } // (the results' record, once a second: every phone shows the host's)
  NET.room.presence(pres).catch(() => {});
}
const IDLE_MS = 30e3; // (a player who does nothing this long is played by the computer until they're back)
export function netHostReadInputs() {
  const NET = session.NET, peers = NET.room.peers();
  const present = new Set(peers.map(p => p.peer));
  { const now = performance.now(); if (NET.readAt && now - NET.readAt > 2500 && NET.idle) for (const w of Object.values(NET.idle)) w.at = now; NET.readAt = now; } // (F24: back from our own freeze: nobody counts as idle for the time we were away)
  for (const [peer, ti] of Object.entries(NET.seats)) { // players who left: hand their army to the computer
    if (ti === G.myTi) continue;
    if (!present.has(peer)) { // (F24: one marked idle, so already played by the computer, still gives up his seat when he goes)
      if (G.teams[ti].human) {
        G.teams[ti].human = false; const L = G.teams[ti].leader;
        if (L) { L.human = false; L.remote = false; applyChamp(L); }
        bus.emit('msg', { k: 'left', a: [ti] });
        (NET.gone || (NET.gone = new Set())).add(ti); // (REJOIN1: their seat can be taken back while the battle runs)
      }
      delete NET.seats[peer];
      if (!Object.keys(NET.seats).some(k => NET.seats[k] !== G.myTi) && G.state === 'play') NET.orphanAt = performance.now(); // (F24: the last player gone)
    }
  }
  if (NET.orphanAt && !NET.seeking) seekMovedBattle(NET);
  // a matchmade Crown battle in its first minute: a friend who joined late takes over the computer army
  // the service gave them (it's played as theirs from the next moment). After a host handover, the
  // other players come back to their own armies the same way.
  const HO = NET.handover, late = NET.match && G.mode === 'crown' && G.T < CROWN.lateJoin, gone = NET.gone && NET.gone.size ? NET.gone : null;
  if (late || HO || gone) for (const p of peers) {
    if (p.sameTab || NET.seats[p.peer] !== undefined) continue;
    const pr = p.presence || {}, ti = pr.want; if (!sameBuild(pr.bv) || typeof ti !== 'number' || ti < 0 || ti >= ARMIES || Object.values(NET.seats).includes(ti)) continue;
    const s = G.teams[ti], back = (HO && HO.tis.includes(ti) && pr.seed === G.seed) || !!(gone && gone.has(ti) && pr.rj && pr.seed === G.seed); if (!s || !s.active || (s.human && !back) || (!late && !back)) continue;
    NET.seats[p.peer] = ti; s.human = true; if (gone) gone.delete(ti);
    const L = s.leader; if (L) { L.human = true; L.remote = true; applyChamp(L); }
    if (back) NET.inp[ti] = { sh: pr.sh | 0, atk: pr.atk | 0, chg: pr.chg | 0, ride: pr.ride | 0, vly: pr.vly | 0, par: pr.par | 0, ahN: pr.ahN | 0, bsh: pr.bsh | 0, evN: pr.evN | 0, dl: pr.dl | 0, rly: pr.rly | 0, hold: '', rec: (pr.rec || [0, 0, 0]).map(n => n | 0), up: UPGRADES.map((u, k) => (pr.up && pr.up[k]) | 0) }; // (their button counts carry on from where they were)
    else bus.emit('msg', { k: 'joined', a: [ti] });
    if (back && pr.rj) bus.emit('msg', { k: 'back', a: [ti] }); // (REJOIN1)
    netHostSend(true);
  }
  if (HO && performance.now() > HO.until) { // whoever didn't make it back: the computer plays their army
    for (const ti of HO.tis) if (!Object.values(NET.seats).includes(ti) && G.teams[ti].human) {
      G.teams[ti].human = false; const L = G.teams[ti].leader; if (L) { L.human = false; L.remote = false; applyChamp(L); }
      bus.emit('msg', { k: 'left', a: [ti] }); (NET.gone || (NET.gone = new Set())).add(ti); // (REJOIN1)
    }
    NET.handover = null;
  }
  for (const p of peers) {
    if (p.sameTab) continue;
    const ti = NET.seats[p.peer]; if (ti === undefined) continue;
    const pr = p.presence || {}; if (pr.seed !== G.seed || pr.ph !== 'play') continue;
    if (typeof pr.pg === 'number') { (NET.pg || (NET.pg = {}))[ti] = pr.pg; setLag(ti, pr.pg); } // (NET1: each phone's ping to the host, for picking the next host; NET3: how far back its screen is)
    if (typeof pr.hr === 'number') (NET.hr || (NET.hr = {}))[ti] = pr.hr; // (NET2: its round trip to the Hub)
    const s = G.teams[ti], L = s.leader;
    { // idle for 30 s: the computer plays their army until they touch the controls again
      const idle = NET.idle || (NET.idle = {}), sig = [Array.isArray(pr.cap) ? Math.round(pr.cap[1] * 2) + ',' + Math.round(pr.cap[2] * 2) : '', pr.atk, pr.par, pr.ahN, pr.ride, pr.chg, pr.vly, pr.ord, pr.evN, pr.blk, pr.ah].join('|');
      const w = idle[ti] || (idle[ti] = { sig, at: performance.now(), out: false });
      if (w.sig !== sig) { w.sig = sig; w.at = performance.now(); if (w.out) { w.out = false; s.human = true; if (L) { L.human = true; L.remote = true; applyChamp(L); } bus.emit('msg', { k: 'back', a: [ti] }); } }
      else if (!w.out && s.human && L && !L.dead && performance.now() - w.at > IDLE_MS) { w.out = true; s.human = false; L.human = false; L.remote = false; applyChamp(L); bus.emit('msg', { k: 'idle', a: [ti] }); }
    }
    if (!s.human) continue;
    const last = NET.inp[ti] || (NET.inp[ti] = { atk: 0, chg: 0, ride: 0, vly: 0, par: 0, ahN: 0, hold: '', rec: RECRUITS.map(() => 0), ab: [0, 0, 0], up: UPGRADES.map(() => 0) }); // (one count per upgrade: a short list once lost the Horse)
    if (L && !L.dead && Array.isArray(pr.cap) && pr.cap[0] === L.id) {
      L.x = +pr.cap[1]; L.z = +pr.cap[2]; L.face = +pr.cap[3]; L.vx = +pr.cap[4]; L.vz = +pr.cap[5];
      L.blocking = !!pr.blk && !!L.duelId; L.stickSide = (pr.gs | 0) || 0; L.jy = Math.max(0, +pr.cap[6] || 0); L.ahHeld = !!pr.ah; L.aimChamp = !!pr.ac; // (RANGE1: their Targeting setting) // (stickSide, in a duel: which way their stick points, for their guard and their blow) (C3d: jy and ahHeld were lost behind that comment)
      const w = WEAPONS[pr.cap[7] | 0]; if (w && L.weapon !== w && champOf(ti).weapons.includes(w)) { L.weapon = w; s.weapon = w; }
    }
    if (typeof pr.par === 'number' && pr.par > last.par) { if (L && !L.dead) blockPress(L); last.par = pr.par; } // Block pressed: a parry window
    if (typeof pr.ahN === 'number' && pr.ahN > last.ahN) { if (L && !L.dead) { if (typeof pr.face === 'number') L.face = pr.face; if (L.mounted) rideRelease(L, L.weapon || 'sword', +pr.ahD || 0); else attackRelease(L, L.weapon || 'sword', +pr.ahD || 0); } last.ahN = pr.ahN; } // Attack let go after a hold
    if (typeof pr.bsh === 'number' && pr.bsh > (last.bsh || 0)) { if (L && !L.dead) { if (typeof pr.face === 'number') L.face = pr.face; if (!captainBash(L)) captainAttack(L); } last.bsh = pr.bsh; } // (Block, then Attack: the shield bash)
    if (typeof pr.atk === 'number' && pr.atk > last.atk) { if (L && !L.dead) { if (typeof pr.face === 'number') L.face = pr.face; L.rbIn = typeof pr.rb === 'number' ? pr.rb : null; /* (the beats their phone counted) */ captainAttack(L); } last.atk = pr.atk; }
    if (typeof pr.ride === 'number' && pr.ride > last.ride) { if (L) toggleHorseFor(L); last.ride = pr.ride; }
    if (typeof pr.chg === 'number' && pr.chg > last.chg) { if (L && !L.dead) captainCharge(L); last.chg = pr.chg; }
    if (typeof pr.evN === 'number' && pr.evN > (last.evN || 0)) { if (L && !L.dead && ['pounce', 'left', 'right', 'back'].includes(pr.evK)) captainEvade(L, pr.evK, true); last.evN = pr.evN; } // (a joiner's evade: their phone moved them; here, the untouchable moment and the follow-up)
    if (typeof pr.dl === 'number' && pr.dl > (last.dl || 0)) { if (L && !L.dead) duelAct(L, pr.dlId == null ? null : pr.dlId | 0); last.dl = pr.dl; } // (⚔: a challenge, or taking one up)
    if (typeof pr.repN === 'number' && pr.repN > (last.repN || 0)) { if (Array.isArray(pr.rep)) orderRepair(ti, +pr.rep[0], +pr.rep[1]); last.repN = pr.repN; } // (OTHO4: a joiner's drag-to-repair)
    if (typeof pr.vly === 'number' && pr.vly > last.vly) { orderVolley(ti, Array.isArray(pr.vat) ? { x: +pr.vat[0], z: +pr.vat[1] } : null); last.vly = pr.vly; }
    if (Array.isArray(pr.up)) for (let k = 0; k < UPGRADES.length; k++) while ((pr.up[k] | 0) > last.up[k]) { last.up[k]++; buyUpgrade(ti, UPGRADES[k].id); }
    const holdKey = pr.ord === 'hold' && Array.isArray(pr.hold) ? pr.hold.join(',') : pr.ord === 'focus' && Array.isArray(pr.foc) ? 'f' + pr.foc.join(',') : '';
    if (pr.ord && (ORDERS.includes(pr.ord) || pr.ord === 'focus') && (pr.ord !== s.order || holdKey !== last.hold)) { // (a hold moved to a new spot, or a new group to attack, counts as a new order)
      s.order = pr.ord; last.hold = holdKey; if (pr.ord === 'charge') volleyCharge(ti); // (a charge hard on a volley)
      if (pr.ord === 'hold') setOrder(ti, 'hold', Array.isArray(pr.hold) ? { x: +pr.hold[0], z: +pr.hold[1], face: +pr.hold[2] } : null);
      if (pr.ord === 'focus') setOrder(ti, 'focus', Array.isArray(pr.foc) ? { x: +pr.foc[0], z: +pr.foc[1], id: pr.foc[2] | 0 } : null);
    }
    if (typeof pr.rly === 'number' && pr.rly > (last.rly || 0)) { const q = Array.isArray(pr.abAt) && pr.abAt[3]; rallyCry(ti, q ? { x: +q[0], z: +q[1] } : null); last.rly = pr.rly; } // the rally horn
    if (typeof pr.sh === 'number' && pr.sh > (last.sh || 0)) { last.sh = pr.sh; if (SHOUTS[pr.shK | 0]) bus.emit('msg', { k: 'callout', a: Number.isFinite(pr.shX) ? [ti, pr.shK | 0, +pr.shX, +pr.shZ] : [ti, pr.shK | 0] }); } // a quick shout
    if (Array.isArray(pr.ab)) for (let k = 0; k < 3; k++) if ((pr.ab[k] | 0) > last.ab[k]) { last.ab[k] = pr.ab[k] | 0; pressAbility(ti, SLOTS[k], Array.isArray(pr.abAt) && pr.abAt[k] ? { x: +pr.abAt[k][0], z: +pr.abAt[k][1] } : null); } // (C1c: a press of a special or the ult)
    if (Array.isArray(pr.pc) && L) pierceInput(L, pr.pc[0] | 0, +pr.pc[1], +pr.pc[2]); // (FIX9: her thumb on a drawn Piercing shot)
    if (Array.isArray(pr.rec)) for (let k = 0; k < RECRUITS.length; k++) while ((pr.rec[k] | 0) > (last.rec[k] | 0)) { last.rec[k] = (last.rec[k] | 0) + 1; recruit(ti, RECRUITS[k]); }
  }
}

// ---------- client ----------
export function clientStart(hp) {
  G.role = 'client'; G.warmup = null;
  G.mode = hp.mode; G.map = hp.mode === 'crown' ? MAPS.mount : MAPS[hp.map]; G.diff = hp.diff; G.time = [5, 10, 15].includes(+hp.time) ? +hp.time : 10; G.target = hp.tgt == null ? null : +hp.tgt; G.ALLY = hp.al.split('').map(Number); G.seed = hp.seed;
  G.looks = String(hp.lk || '').split(',').map(lookFrom);
  champsFrom(hp.ch); // (C1a: every army's champion, as the host has it)
  G.crests = String(hp.cr || '').split('').map(c => Math.min(7, +c || 0));
  G.duo = duoParse(hp.duo);
  G.layout = makeLayout(G.map.id, G.mode === 'ctf', G.mode === 'ctrl', G.seed); buildNav(G.layout);
  G.units = []; G.horses = []; G.arrows = [];
  G.T = 0; G.kills = 0; G.recruited = 0; G.bounty = -1; G.endInfo = null; G.awarded = false; G.seasoned = false;
  const humans = new Array(ARMIES).fill(0); Object.values(hp.seats || {}).forEach(ti => humans[ti] = 1);
  const active = activeFrom(G.duo);
  G.teams = newTeams(humans, active);
  for (let c = 0; c < 4; c++) if (!active[c]) G.teams[c].alive = false; // (a castle out of this battle)
  initForts(); C.fortSig = '';
  G.flag = G.mode === 'ctf' ? { state: 'home', x: 0, z: 0, carrier: null, dropT: 0 } : null;
  G.crown = G.mode === 'crown' ? { said: {}, casing: 0, ot: false } : null;
  G.plazaWall = G.crown ? { up: false, hp: [0, 0, 0, 0], broken: 0 } : null; C.wallSig = null; G.cgates = G.crown ? {} : null; G.wtowers = []; G.nets = [];
  G.ctrlPoints = G.mode === 'ctrl' ? makeCtrlPoints(G.layout) : null;
  G.holds = makeHolds(G.layout); G.duels = [];
  G.c2 = null; if (G.mode === 'crown' && G.map.id === 'mount') { G.cgates = {}; for (const cw of (G.layout.cwalls || [])) G.cgates[cw.hid] = freshGates(0); c2Begin(clientMk); }
  Object.assign(C, { seatSig: "", off: null, back: null, snapHt: null, byId: new Map(), lastN: -1, lastMsgN: (hp.m && hp.m.length) ? hp.m[hp.m.length - 1][0] : 0, meId: null, meInit: false, kickN: 0, localCd: 0, lastSnapAt: performance.now(),
    inp: { rb: 0, bsh: 0, dl: 0, dlId: null, atk: 0, ride: 0, vly: 0, chg: 0, evN: 0, evK: '', par: 0, ahN: 0, ahD: 0, ah: false, rly: 0, foc: null, vat: null, rec: RECRUITS.map(() => 0), ab: [0, 0, 0], abAt: [null, null, null, null], pc: [0, 0, 0], up: UPGRADES.map(() => 0), ord: 'follow', hold: null, face: 0 }, sendAt: 0, sendNow: false, pred: null, arrowIds: new Set(), coming: [], leaving: [], horseKey: 0, riderKeys: new Map(), hudT: 0 });
  for (const u of G.units) if (u.neutral) C.byId.set(u.id, u); // (F4: the mountain's neutral men, made with the battle above)
  G.player = null;
  cam.yaw = Math.atan2(-TEAMS[colorOf(G.myTi)].pos[0], -TEAMS[colorOf(G.myTi)].pos[1]); cam.pitch = CAM_PITCH;
  G.state = 'play';
  hooks.onMatchStart();
  sfx.horn(); showMsg('start', []);
  clientApply(hp);
}
// (F4) the mountain's neutral men on a joined phone: made from the layout with the host's ids; the host's mountain
// section says which of each post live (a bit each). One that lives but isn't in this snapshot stands at his spot, whole.
const clientMk = (id, kind, ti, x, z) => clientUnit(id, kind, ti, x, z);
function clientPost(b, mask, seen) {
  let n = 0;
  for (let k = 0; k < b.men; k++) {
    let u = b.units[k]; const alive = (mask >> k) & 1;
    if (!alive) { if (u && !u.dead) clientKill(u); continue; }
    n++;
    if (!u || u.dead) u = c2Man(b, k, clientMk);
    if (!seen.has(u.id)) { u.tx = u.px; u.tz = u.pz; u.tface = u.pface; u.sq = null; u.hp = u.max; u.aim = false; u.blockT = 0; u.stun = 0; }
  }
  b.n = n;
}
function clientUnit(id, kind, ti, x, z) {
  const human = kind === 'captain' && !!G.teams[ti] && G.teams[ti].human;
  const u = { id, kind, ti, leader: kind === 'captain', human, x, z, y: groundY(x, z), tx: x, tz: z, tface: 0, face: 0, vx: 0, vz: 0, vy: 0,
    hp: kind === 'captain' ? champHp(ti) : STATS[kind].hp, max: kind === 'captain' ? champHp(ti) : STATS[kind].hp, r: STATS[kind].r, swing: 0, stun: 0, blockT: 0, dead: false, deadT: 0, mounted: false, carrying: false, aim: false,
    spd: kind === 'captain' ? champOf(ti).stats.spd : STATS[kind].spd, // (C1f: his page's pace)
    horseHp: horseMax(ti), horseCd: 0, summon: false, shieldwall: false, blocking: false, lastHit: -9,
    jy: 0, jyT: 0, jvy: 0, jumpCd: 0, weapon: human && ti === G.myTi ? (G.teams[ti].weapon || 'sword') : undefined, javAmmo: CAPTAIN_COMBAT.jav.ammo, javRegen: 0, combo: 0, lastSwingT: -9 };
  if (kind === 'foot' || kind === 'arch') { const r = unitRow(ti, kind); if (r && r.hp !== u.max) u.hp = u.max = r.hp; } // (C3a: his champion's soldiers) if (kind === 'foot' || kind === 'arch') tagMen(u); // (OTHO4)
  G.units.push(u); if (C.byId) C.byId.set(id, u); return u;
}
function clientKill(u) {
  if (u.dead) return;
  u.dead = true; u.deadT = 0; u.vy = rnd(3, 6); u.fallDir = Math.random() < .5 ? 1 : -1;
  if (u.chasmAt) { const Ch = FEEL.chasm; u.vy = -Math.max(2, Ch.g * (performance.now() / 1000 - u.chasmAt - Ch.teeter)); u.vx = u.vz = 0; u.chasmGone = true; return; } // (F7: he falls on out of sight)
  u.vx *= .5; u.vz *= .5;
  // (F5) he falls away from whoever was on him: the nearest enemy within a few steps (the host's rules know the blow; a
  // captain's kill arrives as its own moment and sets this exactly, see render/feel.js)
  let foe = null, fd = 16;
  for (const o of G.units) { if (o.dead || !isEnemyTi(o.ti, u.ti)) continue; const d = (o.x - u.x) ** 2 + (o.z - u.z) ** 2; if (d < fd) { fd = d; foe = o; } }
  if (foe) { const a = Math.atan2(u.x - foe.x, u.z - foe.z); u.vx += Math.sin(a) * 6; u.vz += Math.cos(a) * 6; }
  // the host doesn't send how a man died, so a client launches the ones cut down by a big hit
  // (or a charging horse), and now and then one more, to match the feel of the host's battle
  if ((u.bigHitT && performance.now() - u.bigHitT < 500) || Math.random() < .12) {
    const a = foe ? Math.atan2(u.x - foe.x, u.z - foe.z) : Math.random() * Math.PI * 2, f = rnd(10, 14); u.vx += Math.sin(a) * f; u.vz += Math.cos(a) * f; u.vy = rnd(9, 12); u.launch = true; sfx.scream(u.x, u.z);
  }
  bus.emit('splat', { x: u.x, z: u.z, s: rnd(1, 1.5), ti: u.ti }); sfx.die(u.x, u.z);
  C.byId.delete(u.id);
}
// (F22) who is a player and who the computer, kept up with the host's seats all battle: a phone that links up
// after the start, or leaves, shows as such on every phone, so a player is never given a computer captain's name.
function seatHumans(seats) {
  const sig = JSON.stringify(seats); if (C.seatSig === sig || !G.teams) return; C.seatSig = sig;
  const taken = new Set(Object.values(seats));
  G.teams.forEach((t, ti) => { if (t) t.human = taken.has(ti); });
}
function clientApply(hp) {
  if (hp.n === C.lastN) return;
  C.lastN = hp.n; C.lastSnapAt = performance.now();
  // (P0.7) the host's clock against ours: the quickest snapshot so far sets the offset, so one that arrives late is
  // known to be late and is placed where it belongs in time instead of making everyone lurch
  const ht = typeof hp.ht === 'number' ? hp.ht : null;
  if (ht != null) {
    const smp = C.lastSnapAt - ht;
    if (C.off == null || Math.abs(smp - C.off) > 2000) { C.off = smp; C.late = 0; C.iv = 80; C.lastHt = ht; C.back = null; for (const u of C.byId.values()) u.sq = null; } // (first one, or a new host's clock)
    else { C.off = Math.min(C.off + .5, smp); C.late += (Math.min(400, smp - C.off) - C.late) * .1; const d = ht - C.lastHt; if (d > 0 && d < 500) C.iv += (d - C.iv) * .1; C.lastHt = ht; }
  }
  C.snapHt = ht;
  const secs = (hp.s || '').split('|');
  if (secs.length < 8) return;
  const myTi = G.myTi;
  G.T = (+secs[0]) / 10;
  secs[1].split(';').forEach((row, i) => {
    const v = row.split(',').map(Number), s = G.teams[i]; if (!s) return;
    s.points = v[0] / 10; s.tickets = v[1]; s.caps = v[2]; if (i !== myTi || performance.now() - (C.goldLocalAt || 0) > 700) s.gold = v[3]; s.alive = !!v[4]; s.leaderDeadT = v[5];
    if (v.length > 6 && (i !== myTi || performance.now() - (C.upLocalAt || 0) > 700)) UPGRADES.forEach((u, k) => { s.up[u.id] = Math.floor(v[6] / 4 ** k) % 4; });
    if (v.length > 9) { s.morale = v[7]; s.rally = v[8]; s.routT = v[9] ? 1 : 0; }
    if (v.length > 10) s.buff = v[10] ? { kind: v[10] >= 2000 ? 'swift' : 'drum', until: G.T + v[10] % 1000 } : null;
    if (v.length > 12) { s.lvl = v[11]; s.xp = v[12]; }
    if (v.length > 15) s.cds = { sp1: v[13], sp2: v[14], ult: v[15], armyUlt: 0 };
    if (v.length > 17) { const r = row.split(','); s.chg = { sp1: r[16] !== '' ? { n: +r[16], t: 0 } : null, sp2: r[17] !== '' ? { n: +r[17], t: 0 } : null }; } // (OTHO2/3: charges left) // (C1c: the slots' seconds left) // (C1b: level and XP)
  });
  G.bounty = +secs[7];
  if (secs[8] && G.holds) secs[8].split(';').forEach((r, i) => { const h = G.holds[i], v = r.split(',').map(Number); if (h) { h.owner = v[0]; h.prog = v[1] / 100; h.cap = v[2]; h.contested = !!v[3]; h.chest = v[4] | 0; if (v.length > 7) { h.by = v[7] < 0 ? undefined : v[7]; h.fort = v[8] | 0; } if (G.cgates) { if (!G.cgates[i] && G.layout.cwalls && G.layout.cwalls.some(c => c.hid === i)) G.cgates[i] = freshGates(0); if (G.cgates[i]) { const st = G.cgates[i]; st.broken = v[5] | 0; st.lv = v[6] | 0; const pc = r.split(',')[9]; if (pc) { const p = pc.split('.').map(x => x.split('_').map(Number)); if (p.some((x, k) => x[0] < (st.hp[k] ?? 0) - .5)) st.hitT = G.T; st.hp = p.map(x => x[0]); st.max = p.map(x => x[1] || 0); } } h.shieldT = v[10] > 0 ? G.T + v[10] : 0; if (G.cgates[i]) { G.cgates[i].tg = v[11] >= 0 ? v[11] : null; G.cgates[i].tgT = G.T; } if (v.length > 12) h.shardBy = v[12] >= 0 ? v[12] : null; } } }); if (G.crown) applyCastleGates();
  if (secs[10] != null && G.forts) { // palisades: built (the castle's Fortify level) and broken
    secs[10].split(',').forEach((v, c) => { if (G.forts[c]) G.forts[c].broken = +v || 0; });
    const pv = +secs[10].split(',')[4]; // (the Crown: the plaza's wall, up (16) and its broken gates)
    if (G.plazaWall && !isNaN(pv) && pv !== C.wallSig) { const was = G.plazaWall.up; C.wallSig = pv; G.plazaWall.up = pv >= 16; G.plazaWall.broken = pv & 15; applyPlazaWall(); if (!was && G.plazaWall.up) bus.emit('wallsRise'); }
    const sig = secs[10] + '/' + [0, 1, 2, 3].map(fortLvl).join('');
    if (sig !== C.fortSig) { C.fortSig = sig; for (let c = 0; c < 4; c++) applyFort(c); }
  }
  if (secs[9] && G.ctrlPoints) secs[9].split(';').forEach((r, i) => { const p = G.ctrlPoints[i], v = r.split(',').map(Number); if (p) { p.owner = v[0]; p.prog = v[1] / 100; p.capturer = v[2] < 0 ? null : v[2]; } });
  const mine = secs[6] ? secs[6].split(';').map(r => r.split(',')).find(r => +r[0] === myTi) : null;
  let myId = null;
  if (mine) { myId = p36(mine[1]); C.meInfo = { dead: +mine[2], horseHp: +mine[3], horseCd: +mine[4], summon: +mine[5], kn: +mine[6], kvx: +mine[7], kvz: +mine[8], kst: +mine[9], hp: +mine[10], halt: mine[11] === '1', streak: +mine[12] || 0, armour: +mine[13] || 0, slowT: +mine[14] || 0, slowK: +mine[15] || 1 }; }
  // (HIT4) a special that landed has its own look and sound: the man it hit doesn't show the basic hit's as well
  for (const m of (hp.m || [])) if (m[0] > C.lastMsgN && (m[1] === 'fxramhit' || m[1] === 'fxeagleland')) { const u = C.byId.get(m[2]); if (!u) continue; if (m[1] === 'fxramhit') { u.predHitAt = u.predAtMs = performance.now(); continue; }
    const [x, z] = String(m[6] || '').split(',').map(Number), r = (leapOf(u.ti) || {}).r || 4; for (const o of C.byId.values()) if (o.leader && !o.dead && isEnemyTi(o.ti, u.ti) && Math.hypot(o.x - x, o.z - z) < r + 2) o.predHitAt = performance.now(); }
  const seen = new Set();
  if (secs[2]) for (const row of secs[2].split(';')) {
    const f = row.split(','), id = p36(f[0]), kt = parseInt(f[1], 16);
    const kind = KINDS[kt >> 4], ti = kt & 15;
    const x = decX(f[2]), z = decX(f[3]), face = decF(f[4]), hpq = p36(f[5]), fl = p36(f[6]);
    seen.add(id);
    let u = C.byId.get(id);
    if (u && u.dead && isBeastRow(kind, ti)) u = null; // (HOUND1)
    if (u && u.dead && u.neutral) u = c2Man(u.post, u.pk, clientMk); // (F4: a camp's man back after it was cleared)
    if (!u) { u = clientUnit(id, kind, ti, x, z); u.face = face; if (isBeastRow(kind, ti)) houndAdopt(u); } // (HOUND1)
    else if (u.kind !== kind && kind !== 'captain' && u.kind !== 'captain') { u.kind = kind; u.max = STATS[kind].hp; } // (C2b: a cavalryman whose horse fell fights on as a swordsman)
    if (kind !== 'captain' && !u.neutral) { const tr = tierOf(ti, kind); if (u.tier !== tr) { u.tier = tr; if (kind === 'foot' || kind === 'arch') tagMen(u, tr); } } // (ARMY2: upgraded soldiers look upgraded on joined phones too, and Otho's men are his)
    const oldHp = u.hp;
    u.hp = hpq / 35 * u.max;
    if (oldHp - u.hp > u.max * .3) u.bigHitT = performance.now();
    if (u.hp < oldHp - .5 && id !== myId) {
      const shown = performance.now() - (u.predHitAt || 0) < 600; // this client already showed the impact
      u.predHitAt = 0;
      const gh = guessHit(u, fl & 4); if (gh && !shown) u.hitBasic = { T: G.T, ti: gh.by, third: gh.hit === 'bash' }; // (HIT4)
      if (!shown) bus.emit('spark', { x: u.x, y: u.y + 1.2, z: u.z, c: (fl & 4) ? '#fff3b0' : u.neutral ? NEUTRAL.css : TEAMS[colorOf(u.ti)].css, n: 5, ...(gh || {}) }); // (HIT3: with the look of the champion who struck him)
      if (fl & 4) { if (!shown) sfx.clang(u.x, u.z); }
      else { if (!shown) sfx.hit(u.x, u.z);
        const me = G.player; // a client's own blows landing: the same hit-stop the host gets
        if (!shown && me && performance.now() - (C.lastAtkAt || 0) < 700 && Math.hypot(u.x - me.x, u.z - me.z) < 5 && !newBasics(me.ti)) { bus.emit('hitstop', .05); cam.shake = Math.max(cam.shake, .15); }
        if (Math.random() < .35) bus.emit('splat', { x: u.x + rnd(-.4, .4), z: u.z + rnd(-.4, .4), s: rnd(.6, 1.1), ti: u.ti }); }
    }
    if ((fl & 1) && u.swing <= 0 && id !== myId) { u.swing = .38; sfx.swing(u.x, u.z); if (kind === 'captain') u.swingKind = (fl >> 22) & 7; }
    u.mounted = !!(fl & 2); u.carrying = !!(fl & 8);
    u.shieldwall = !!(fl & 64);
    u.dueled = !!(fl & 33554432); u.netSeen = !!(fl & 1073741824); // (NET1: the host says he just struck from a bush)
    if (id !== myId) u.armour = ((fl / 67108864) & 7) / 7 * ARMOUR.hp; // (others' armour, roughly: for the bar over their heads)
    u.execReady = !!(fl & 524288); u.execA = !!(fl & 1048576); u.execV = !!(fl & 2097152); // (an execution: who's marked, who's doing it, who's kneeling)
    if (fl & 536870912) { if (!u.chasmAt) { u.chasmAt = performance.now() / 1000; u.rimY = u.y; u.edge = { x: u.x, z: u.z, y: u.y, edge: true }; if (id === myId) cam.shake = Math.max(cam.shake, .4); } } else u.chasmAt = 0; // (F7: over the chasm's edge: this phone plays the teeter and the drop from its own clock)
    if (id !== myId) {
      u.blockT = (fl & 4) ? .2 : 0; u.stun = (fl & 16) ? .1 : 0; u.aim = !!(fl & 32);
      if (kind === 'captain') u.weapon = (fl & 128) ? 'spear' : (fl & 256) ? 'jav' : (fl & 512) ? 'sword' : undefined;
      u.jyT = f[7] ? p36(f[7]) / 10 : 0;
      u.charge = (fl & 1024) ? 1 : 0;
      u.windup = (fl & 2048) ? 1 : 0; u.glint = !!(fl & 4096);
      u.heavyCharge = (fl & 8192) ? 1 : 0; u.bracing = !!(fl & 16384); u.javDraw = (fl & 32768) ? .7 : 0; u.couch = !!(fl & 65536); u.routing = !!(fl & 131072); u.rallyT = (fl & 262144) ? 1 : 0;
    }
    if (id !== myId) {
      u.tx = x; u.tz = z; u.tface = face;
      if (Math.hypot(u.x - x, u.z - z) > 8) { u.x = x; u.z = z; u.sq = null; }
      if (C.snapHt != null) { const q = u.sq || (u.sq = []); q.push({ t: C.snapHt, x, z, f: face }); if (q.length > 8) q.shift(); } else u.sq = null;
    } else if (!C.meInit || C.meId !== id || u.execA || u.execV || u.chasmAt) { u.x = x; u.z = z; u.face = face; } // (in an execution, or going over the chasm's edge, the host places you)
  }
  for (const u of [...C.byId.values()]) if (!seen.has(u.id) && !u.neutral) clientKill(u); // (F4: the neutral men live or die by the mountain section)
  if (secs[12] != null && G.mode === 'crown') G.wtowers = secs[12] ? secs[12].split(';').map(r => { const f = r.split(','); return { id: +f[0], x: decX(f[1]), z: decX(f[2]), a: +f[3], hp: +f[4], build: +f[5] / 99, ti: +f[6], mk: f[7] || undefined, face: f[8] ? decF(f[8]) : 0, max: f[9] ? +f[9] : 0, until: f[10] ? G.T + +f[10] : 0 }; }) : [];
  if (secs[17] != null) { // (OTHO2/5) nets, the Mega, men merging
    const nets = [], megas = new Map(), mg = new Set();
    for (const r of secs[17] ? secs[17].split(';') : []) { const f = r.split(',');
      if (f[0] === 'n') { const old = (G.nets || []).find(n => n.id === +f[1]); nets.push({ id: +f[1], x: decX(f[2]), z: decX(f[3]), ti: +f[4], state: f[5] === '1' ? 'snap' : 'set', armAt: G.T + +f[6] / 10, r: 2.5, caught: f[7] ? f[7].split('.').map(p36) : [], snapT: old && old.state === 'snap' ? old.snapT : f[5] === '1' ? G.T : 0, t0: old ? old.t0 : G.T }); }
      else if (f[0] === 'm') megas.set(p36(f[1]), +f[2]); else if (f[0] === 'g') mg.add(p36(f[1])); }
    G.nets = nets; for (const u of G.units) { u.mega = megas.get(u.id) || 0; u.merging = mg.has(u.id) ? {} : null; }
  }
  if (secs[14] && G.c2) { // the mountain
    const K = G.c2, f = secs[14].split(','), pts = (a, v) => { const o = {}; if (+a >= 0) o[+a] = v; return o; };
    K.phase = ['shut', 'open', 'night'][+f[0]] || 'shut'; K.chest = +f[1] | 0;
    dragonUnpack(f[11], clientMk); // (DRAGON1)
    houndUnpack(f[2], clientMk, u => { u.dead = true; u.deadT = 0; }); // (HOUND1)
    K.floodAt = f[7] == null || f[7] === '' ? null : +f[7] / 10; // (F7a: every phone works the lake out from this)
    K.chestPts = pts(f[3], CROWN2.points.chest); K.crownPts = pts(f[4], CROWN2.points.crown);
    if (f[10] != null) { K.shards = {}; f[10].split('.').forEach((v, a) => { if (+v) K.shards[a] = +v; }); } // (CASTLE6)
    if (f[9] != null) { K.nexusPts = {}; f[9].split('.').forEach((v, a) => { if (+v) K.nexusPts[a] = +v; }); } // (CASTLE8)
    if (f[8] != null) { // F12: the host's own list of captains each side has cut down, so every phone shows the same +2 markers (a missed message can't leave one out)
      f[8].split('.').forEach((l, a) => { const o = {}; if (l) for (const e of l.split('+')) { const [ti, v] = e.split('_'); if (+v) o[+ti] = +v; } K.kills[a] = o; });
    } else (f[5] || '').split('.').forEach((n, a) => { K.kills[a] = +n ? { pts: +n } : {}; }); // (an older host: the total only; the marker keeps its own list from the messages)
    const hp = (f[6] || '').split('.'), bs = K.breaks.filter(b => !b.beast); bs.forEach((b, i) => { if (b.post) { if (hp[i] != null && hp[i] !== '') clientPost(b, +hp[i], seen); return; } if (hp[i] != null && hp[i] !== '') { const v = +hp[i]; if (v < b.hp) b.hitT = G.T; b.hp = v; } });
  }
  if (secs[13]) for (const r of secs[13].split(';')) { // captains: stamina, and a duel blow's side
    const f = r.split(','), u = C.byId.get(p36(f[0])); if (!u) continue;
    u.st = +f[1]; const n = +f[3] | 0;
    if (n !== (u.sideN | 0)) { u.sideN = n; u.swingSide = (+f[2] | 0) - 1; u.sideT = G.T; }
  }
  if (secs[11] != null) { // duels: who's called out whom, and the rings that are up
    for (const u of G.units) u.duelId = 0;
    G.duels = secs[11] ? secs[11].split(';').map(r => { const f = r.split(','); return { id: +f[0], a: C.byId.get(p36(f[1])), b: C.byId.get(p36(f[2])), state: f[3] === '1' ? 'on' : 'offer', x: decX(f[4]), z: decX(f[5]), t: +f[6] }; }).filter(d => d.a && d.b) : [];
    for (const d of G.duels) if (d.state === 'on') d.a.duelId = d.b.duelId = d.id;
  }
  if (myId != null && C.byId.get(myId)) {
    const me = C.byId.get(myId);
    if (C.meId !== myId) { C.meId = myId; C.meInit = true; G.player = me; cam.yaw = me.face; C.kickN = C.meInfo ? C.meInfo.kn : 0; if (G.c2) startMarch(me, true, true); } // (F7: a new captain of yours, at the start or back on his feet: your phone walks him out of the yard)
    G.player = me;
    me.horseHp = C.meInfo.horseHp; me.horseCd = C.meInfo.horseCd; me.summon = !!C.meInfo.summon; me.hp = C.meInfo.hp; me.streak = C.meInfo.streak; me.armour = C.meInfo.armour;
    me.slowUntil = C.meInfo.slowT > 0 ? G.T + C.meInfo.slowT : 0; me.slowK = C.meInfo.slowK; // (HUNT1: slowed by the host, slowed here)
    if (C.meInfo.kn !== C.kickN) {
      C.kickN = C.meInfo.kn; me.vx += C.meInfo.kvx; me.vz += C.meInfo.kvz; me.stun = Math.max(me.stun, C.meInfo.kst);
      if (C.meInfo.halt) me.charge = 0; // (F9: the host checked or stopped your charge on a man: it ends here too)
      if (C.meInfo.kvx || C.meInfo.kvz) { cam.shake = .35; buzz(30); bus.emit('spark', { x: me.x, y: me.y + 1.2, z: me.z, c: TEAMS[colorOf(me.ti)].css, n: 5 }); sfx.hit(me.x, me.z); }
    }
  }
  if (G.player && G.player.dead) G.player = null;
  if (secs[3]) for (const row of secs[3].split(';')) {
    const f = row.split(','), id = p36(f[0]); if (C.arrowIds.has(id)) continue; C.arrowIds.add(id);
    if (+f[10] === myTi && ((+f[11] | 0) & 2) && G.predArrows) { while (G.predArrows.length && G.T - G.predArrows[0] > 1) G.predArrows.shift(); if (G.predArrows.length) { G.predArrows.shift(); G.predSkipped = (G.predSkipped | 0) + 1; continue; } } // (FEEL5: her own arrow, drawn already)
    const a = makeArrow({ id, x0: decX(f[1]), z0: decX(f[2]), y0: p36(f[3]) / 10, x1: decX(f[4]), z1: decX(f[5]), y1: (p36(f[6]) - 20) / 10, dur: p36(f[7]) / 100, peak: p36(f[8]) / 10, ti: +f[10], t: p36(f[9]) / 100 }); { const k = +f[11] | 0; a.bolt = !!(k & 1); a.champ = !!(k & 2); a.fire = !!(k & 4); a.bld = k & 8 ? true : null; a.ult = !!(k & 16); } /* (ARCH2: its look) */ if (f[12]) a.tg = C.byId.get(p36(f[12])) || null; // (RANGE1: it homes in here too)
    G.arrows.push(a); if (a.bolt) bus.emit('boltShot', a); else sfx.bow(a.x0, a.z0);
  }
  if (C.arrowIds.size > 400) C.arrowIds = new Set([...C.arrowIds].slice(-200));
  { // (C2) the stones and fire pots, as the host has them (new stones: its thrower swings its arm here too)
    const have = new Map(G.stones.map(s => [s.id, s])), stones = [], fires = [], storms = [];
    if (secs[16] != null) secs[16].split(';').forEach((r, i) => { const L = G.teams[i] && G.teams[i].leader; if (!r || !L || i === myTi) return; const v = r.split(','); L.horseHp = +v[0]; L.armour = +v[1]; }); // (BAR1)
    for (const row of (secs[15] || '').split(';')) {
      const f = row.split(','); if (f[0] === 's') {
        const id = p36(f[1]), old = have.get(id), t = p36(f[6]) / 100; if (G.stoneLanded && G.stoneLanded.has(id)) continue;
        if (old) { old.t = Math.max(old.t, t); stones.push(old); continue; }
        const sh = f[8] ? C.byId.get(p36(f[8])) : null; if (sh) sh.throwT = G.T;
        stones.push({ id, x0: decX(f[2]), z0: decX(f[3]), y0: 2.6 + groundY(decX(f[2]), decX(f[3])), x1: decX(f[4]), z1: decX(f[5]), t, fire: f[7] === '1', sh }); if (sh) sfx.thud && sfx.thud(sh.x, sh.z);
      } else if (f[0] === 'f') fires.push({ id: p36(f[1]), x: decX(f[2]), z: decX(f[3]), r: STONE.fire.r, until: G.T + p36(f[4]) / 10 });
      else if (f[0] === 'w') storms.push({ id: p36(f[1]), x: decX(f[2]), z: decX(f[3]), r: p36(f[4]) / 10, T0: G.T - p36(f[5]) / 10, warn: p36(f[6]) / 10, dur: p36(f[7]) / 10, ti: +f[8] });
    }
    G.stones = stones; G.fires = fires; G.storms = storms;
  }
  const hs = secs[4] ? secs[4].split(';').map(r => r.split(',')) : [];
  C.coming.length = Math.min(C.coming.length, hs.length);
  hs.forEach((f, i) => {
    let h = C.coming[i];
    if (!h) { h = { key: 200000 + (++C.horseKey), ti: +f[3], x: decX(f[0]), z: decX(f[1]), face: 0, spd: 14, state: 'coming', t: 0 }; C.coming.push(h); }
    h.tx = decX(f[0]); h.tz = decX(f[1]); h.face = decF(f[2]);
  });
  if (!G.flag && secs[5] && G.mode === 'crown') G.flag = { state: 'cased', x: 0, z: 0, carrier: null, dropT: 0, casing: 0 }; // (the Crown appears at 9:00)
  if (G.flag && secs[5]) {
    const f = secs[5].split(','), flag = G.flag;
    flag.state = ['home', 'dropped', 'carried', 'cased'][+f[0]]; flag.casing = (+f[4] || 0) / 99; flag.x = decX(f[1]); flag.z = decX(f[2]);
    flag.carrier = f[3] ? C.byId.get(p36(f[3])) || null : null;
    if (flag.carrier) flag.carrier.carrying = true;
  }
  for (const m of (hp.m || [])) if (m[0] > C.lastMsgN) {
    C.lastMsgN = m[0];
    if (typeof m[1] === 'string' && m[1].startsWith('fx')) { const u = G.units.find(x => x.id === m[2]), a = G.units.find(x => x.id === m[4]); if (u && u === G.player) { if (m[1] === 'fxeagle') flyEagle(u, m[6], leapOf(u.ti)); else if (m[1] === 'fxram') flyRam(u, m[6], champOf(u.ti).sp1); else if (m[1] === 'fxramend') endRam(u, m[6]); else if (m[1] === 'fxpounce') flyPounce(u, m[6], champOf(u.ti).sp1); else if (m[1] === 'fxlunge') flyLunge(u, a, m[6]); else if (m[1] === 'fxspin') flySpin(u, m[6], champOf(u.ti).sp2); else if (m[1] === 'fxhunt') flyHunt(u, m[6], champOf(u.ti).ult); else if (m[1] === 'fxspinend') { if (u.spin && u.spin.ride) { const [x, z] = String(m[6]).split(',').map(Number); if (Math.hypot(u.x - x, u.z - z) < 3) { u.x = x; u.z = z; } } u.spin = null; } else if (m[1] === 'fxscutum' || m[1] === 'fxscutumoff') showScutum(u, m[6], champOf(u.ti).sp2, m[1] === 'fxscutum'); } if (u) bus.emit('fxmsg', { k: m[1], u, a, heavy: !!m[3], byAI: !!m[5], q: m[6], fromNet: true }); }
    else { showMsg(m[1], m.slice(2)); bus.emit('msgIn', { k: m[1], a: m.slice(2) }); } // (CASTLE10: the castle moments on joined phones too, render/castlefx.js)
  }
}

// Returns false if the client left the match (host gone, back to lobby).
export function clientTick(dt) {
  const NET = session.NET;
  const hostP = NET.room.peers().find(p => p.peer === NET.hostPeer);
  if (NET.handing) { /* (the battle is changing hands: hold still a moment) */ }
  else if (!hostP || NET.sd) { // (NET2: a host that steps down hands over at once)
    if (!NET.hostGoneAt) NET.hostGoneAt = performance.now() - (NET.sd ? 1e7 : 0);
    const linkUp = NET.room.hostOpen ? NET.room.hostOpen() : false; // (F24: a silent host whose link is still open is probably frozen for a moment: give it longer)
    if (performance.now() - NET.hostGoneAt > (linkUp ? HANDOVER.silentMs : HANDOVER.closedMs)) {
      if (G.state === 'play' && NET.lastSeats) { NET.handing = true; handover().then(ok => { if (!ok) hooks.onAbort('The host left the battle.'); }); }
      else { hooks.onAbort('The host left the battle.'); return false; }
    }
  } else {
    NET.hostGoneAt = 0;
    if (G.c2 && G.state === 'play') holdingTick(dt); // (HEAL1: the castle heal's "+20"s; the host does the healing)
    const hp = hostP.presence || {};
    if (hp.seats && typeof hp.seats === 'object') { NET.lastSeats = hp.seats; seatHumans(hp.seats); }
    if (hp.sd && !NET.sd) { NET.sd = true; bus.emit('msg', { k: 'switchHost', a: [] }); } // (NET2)
    C.pg = typeof hp.pg === 'string' ? Object.fromEntries(hp.pg.split(',').filter(Boolean).map(x => x.split(':').map(Number))) : {}; // (NET1)
    C.gone = typeof hp.gn === 'string' && hp.gn ? hp.gn.split(',').map(Number) : []; // (REJOIN1)
    if (hp.ph === 'gone') { hooks.onAbort('The host ended the battle.'); return false; } // (the host chose to leave)
    if (hp.ph === 'lobby') { hooks.onLobby(); return false; }
    if (hp.seed === G.seed && (hp.ph === 'play' || hp.ph === 'end')) clientApply(hp);
    if (hp.ph === 'end' && hp.kl) G.kills = +String(hp.kl).split(',')[G.myTi] || 0; // your captain's kills, as the host counted them
    if (hp.ph === 'end' && typeof hp.st === 'string') hp.st.split(';').forEach((row, i) => { const s = G.teams[i], v = row.split(',').map(Number); if (s && v.length >= 4) { s.capK = v[0] | 0; s.menK = v[1] | 0; s.falls = v[2] | 0; s.lost = v[3] | 0; s.earned = v[4] | 0; s.spent = v[5] | 0; s.dist = v[6] | 0; s.endGold = v[7] | 0; s.recruits = v[8] | 0; s.assists = v[9] | 0; s.cover = v[10] | 0; s.objA = v[11] | 0; } }); // (the tally; RATE1: assists, cover, objective assists)
    if (hp.ph === 'end' && typeof hp.hl === 'string') hp.hl.split(';').forEach((row, i) => { const s = G.teams[i]; if (!s) return; const h = {}; for (const kv of row.split(',')) { const [k, v] = kv.split(':'); if (k && /^[a-z]+$/.test(k)) h[k] = +v || 0; } s.hl = h; }); // (everyone's moments: yours, and your side's)
    if (hp.ph === 'end' && G.state === 'play' && Array.isArray(hp.res)) bus.emit('hostEnd', hp.res);
    if (hp.ph === 'end' && hp.story && C.storyN !== hp.n) { C.storyN = hp.n; const sig = G.seed + ':' + JSON.stringify(hp.story).length; if (sig !== C.storySig && tlAdopt(hp.story)) { C.storySig = sig; bus.emit('story'); } }
  }
  if (G.state !== 'play' && G.state !== 'end') return false;
  if (!NET.pongOn) { NET.room.onPong(n => pingPong(NET, n)); NET.pongOn = true; } // (P0.3: the host's answers)
  pingTick(NET, performance.now()); // (P0.3: a ping every 2 s)
  C.localCd -= dt; syncGates();
  const me = G.player;
  const wet = !!(me && !me.dead && G.state === 'play' && G.c2) && c2Water(me, dt, true, false); // (F7: the lake keeps you out, the flood carries you; your phone moves you)
  if (me && !me.dead && me.chasmAt) { me.y = chasmFallY(me); me.vx = me.vz = 0; } // (F7: going over the edge: no steering)
  if (me && !me.dead && G.state === 'play' && !wet && !me.chasmAt) {
    me.stun -= dt;
    const mv = import.meta.env.DEV && window.__moveOverride ? window.__moveOverride() : readMove(dt);
    for (const u of G.units) if (u.slowT > 0) u.slowT -= dt; // (a parry's slow beat, for the two men in it)
    const mdt = (me.slowT > 0 ? dt * PARRY.slow : dt) * scutumPace(me); // (C3c: slower behind the shield)
    if (me.ram) ramStep(me, dt); // (C3b: his rush, run here; the host's hits)
    else if (me.eagle) eagleStep(me, dt); // (C3d: his Eagle's fall, flown here as the host lands it)
    else if (me.pounce) pounceStep(me, dt); // (C5c: her Pounce, the same)
    else if (me.lunge) lungeStep(me, dt); // (LUNGE1: the wolf's lunge, the same)
    else if (me.spin && me.spin.ride) spinStep(me, dt); // (C5d: her charge on the wolf, the same)
    else if (me.hunt) huntStep(me, dt); // (C5e: the Hunt's leap, the same)
    else if (me.marchT > 0 && !(mv.mag > .3) && !mv.attackHeld && !mv.block) { if (!G.introOn) marchStep(me, mdt); } // (F7: stepping out, once the opening is over)
    else { me.marchT = 0; driveCaptain(me, mv, mdt); }
    if (me.scutum) scutumTick(me, dt); // (C3c: he faces front, backing away)
    if (mv.block && !C.blkPrev && !me.mounted) { C.inp.par++; C.sendNow = true; C.blkAt = performance.now(); } C.blkPrev = !!mv.block; // (a Block press: the host opens a parry window)
    // holding Attack: shown here at once (sword raised, spear planted, javelin drawn); the host acts on the release
    const held = !!mv.attackHeld;
    if (held) C.ahT = (C.ahT || 0) + dt;
    else if (C.ahT > 0) { C.inp.ahN++; C.inp.ahD = r2(C.ahT); C.inp.face = r2(me.face); C.sendNow = true; predictRelease(me, C.ahT); C.ahT = 0; }
    attackHold(me, held, dt, true);
    if (held !== !!C.inp.ah) { C.inp.ah = held; C.sendNow = true; }
    for (const o of G.units) { // stay out of other soldiers
      if (o === me || o.dead || !isEnemyTi(o.ti, me.ti)) continue; // (your own men make way; the host moves them)
      const dx = me.x - o.x, dz = me.z - o.z, min = me.r + o.r; if (Math.abs(dx) > min || Math.abs(dz) > min) continue;
      const d = Math.hypot(dx, dz) || .01; if (d < min) { me.x += dx / d * (min - d) * .7; me.z += dz / d * (min - d) * .7; }
    }
    integrate(me, dt, me.z);
    me.r = me.mounted ? .95 : STATS.captain.r;
    regenJavs(me, dt); chargeTimers(me, dt);
    if (C.atkBuf > 0) C.atkBuf -= dt;
    if (C.pred && performance.now() >= C.pred.at) {
      const { tg: t, reach, spear, blow } = C.pred; C.pred = null;
      if (t && !t.dead && isEnemyTi(t.ti, me.ti) && (blow ? inSpear(me, t, blow) : Math.hypot(t.x - me.x, t.z - me.z) <= me.r + t.r + reach + .9)) { // (F25: the spear, where its tip reaches)
        const hx = (me.x + t.x) / 2, hz = (me.z + t.z) / 2;
        const shield = t.blockT > 0 && Math.abs(angDiff(t.face, Math.atan2(me.x - t.x, me.z - t.z))) < 1.1; // (a raised shield only stops what comes from the front)
        bus.emit('spark', { x: hx, y: (me.y + t.y) / 2 + 1.2, z: hz, c: shield ? '#fff3b0' : t.neutral ? NEUTRAL.css : TEAMS[colorOf(t.ti)].css, n: 5, hit: shield ? 'clang' : me.swingKind === 6 ? 'bash' : 'slash', by: me.ti, ang: Math.atan2(t.x - me.x, t.z - me.z) }); // (HIT1: his own blow's sparks)
        if (shield) sfx.clang(hx, hz); else sfx.hit(hx, hz);
        // (a raised shield shows on every phone, so a clang here is the clang the host rolls too)
        { const O = ownFeel(me.ti), kind = shield ? 'blocked' : spear ? 'shove' : me.swingKind === 6 && O !== FEEL.own ? 'heavy' : 'hit'; if (O.stop[kind]) bus.emit('hitstop', O.stop[kind]); if (!shield) cam.shake = Math.max(cam.shake, O.shake[kind]); if (O.buzz[kind]) buzz(O.buzz[kind]); }
        t.predHitAt = performance.now();
        if (!shield) bus.emit('predhit', { u: t, a: me, heavy: me.swingKind === 6 }); // (FEEL4: his body takes it now, not when the host's word comes)
      }
    }
    if (C.atkBuf > 0 && C.localCd <= 0 && (!me.mounted || wolfRider(me)) && !me.eagle && !me.pounce && !me.ram && (!me.scutum || (champOf(G.myTi).sp2 || {}).stab)) actions.attack(); // (FEEL2b: a stab over the shield)
  }
  const k = Math.min(1, dt * 15);
  // (P0.7) everyone else is drawn a moment in the past: two snapshot gaps plus however late snapshots are running
  let rt = null;
  if (C.off != null) { const want = clamp(C.iv * SMOOTH.gaps + C.late * 2, SMOOTH.min, SMOOTH.max); C.back = C.back == null ? want : C.back + (want - C.back) * Math.min(1, dt * 2); rt = performance.now() - C.off - C.back; }
  for (const u of G.units) { // everyone else moves along the host's positions
    if (u.dead) { fallStep(u, dt); continue; }
    if (u === me) continue;
    const ox = u.x, oz = u.z;
    const q = u.sq;
    if (q && q.length > 1 && rt != null) { // (P0.7) between the two snapshots either side of "a moment ago": steady movement, no stop-and-go
      let px, pz, pf; const n = q.length, a0 = q[0], b = q[n - 1];
      if (rt <= a0.t) { px = a0.x; pz = a0.z; pf = a0.f; }
      else if (rt >= b.t) { const p = q[n - 2], e = Math.min(rt - b.t, SMOOTH.ahead) / Math.max(1, b.t - p.t); px = b.x + (b.x - p.x) * e; pz = b.z + (b.z - p.z) * e; pf = b.f; } // (nothing newer yet: carry on the same way for a moment)
      else { let i = n - 2; while (i > 0 && q[i].t > rt) i--; const p = q[i], c = q[i + 1], f = (rt - p.t) / Math.max(1, c.t - p.t); px = p.x + (c.x - p.x) * f; pz = p.z + (c.z - p.z) * f; pf = p.f + angDiff(p.f, c.f) * f; }
      const s = Math.min(1, dt * SMOOTH.ease); u.x += (px - u.x) * s; u.z += (pz - u.z) * s; u.face = turn(u.face, pf, dt * 14);
    } else { u.x += (u.tx - u.x) * k; u.z += (u.tz - u.z) * k; u.face = turn(u.face, u.tface, dt * 12); }
    u.vx = (u.x - ox) / Math.max(dt, 1e-3); u.vz = (u.z - oz) / Math.max(dt, 1e-3);
    u.jy += ((u.jyT || 0) - u.jy) * Math.min(1, dt * 14); u.y = u.chasmAt ? chasmFallY(u) : groundY(u.x, u.z) + u.jy;
    if (u.swing > 0) u.swing -= dt;
  }
  if (me && me.swing > 0) me.swing -= dt;
  G.units = G.units.filter(u => !(u.dead && u.deadT > FEEL.death.body && !(u.y > groundY(u.x, u.z) + .3))); // (F5: as on the host: once they've lain and sunk, never out of the air)
  // horses: under riders, on their way, and trotting off
  for (const u of G.units) {
    const key = C.riderKeys.get(u);
    if (u.mounted && !u.dead && !key) C.riderKeys.set(u, 100000 + (++C.horseKey));
    if ((!u.mounted || u.dead) && key) { C.leaving.push({ key, ti: u.ti, x: u.x, z: u.z, face: u.face, spd: 10, state: 'leaving', t: 0, cav: !u.leader }); C.riderKeys.delete(u); }
  }
  for (const h of C.coming) { h.x += (h.tx - h.x) * k; h.z += (h.tz - h.z) * k; }
  for (const h of C.leaving) { h.t += dt; h.x += Math.sin(h.face) * 10 * dt; h.z += Math.cos(h.face) * 10 * dt; }
  C.leaving = C.leaving.filter(h => h.t < 3);
  arrowsTick(dt, false);
  stonesTick(dt, false); // (C2: its copies of the stones fly and land here)
  // send my captain and my buttons
  if ((performance.now() - C.sendAt > 66 || C.sendNow) && G.state === 'play') {
    C.sendAt = performance.now(); C.sendNow = false;
    const pres = { role: 'player', pg: pingMedian(NET) ?? undefined, hr: myHubRtt() || undefined, ac: aimChampPref() ? 1 : 0, gs: (G.player && G.player.stickSide) | 0, sh: C.inp.sh || 0, shK: C.inp.shK || 0, shX: C.inp.shX, shZ: C.inp.shZ, want: G.myTi, nick: session.myNick || 'Captain', ph: 'play', seed: G.seed, evN: C.inp.evN, evK: C.inp.evK, rly: C.inp.rly, rb: C.inp.rb, bsh: C.inp.bsh, dl: C.inp.dl, dlId: C.inp.dlId, foc: C.inp.foc, par: C.inp.par, ahN: C.inp.ahN, ahD: C.inp.ahD, ah: C.inp.ah, atk: C.inp.atk, ride: C.inp.ride, vly: C.inp.vly, vat: C.inp.vat, chg: C.inp.chg, ab: C.inp.ab, abAt: C.inp.abAt, pc: C.inp.pc, rec: C.inp.rec, up: C.inp.up, ord: C.inp.ord, hold: C.inp.hold, face: C.inp.face, blk: inp.blockHeld ? 1 : 0 };
    if (me && !me.dead) pres.cap = [me.id, r2(me.x), r2(me.z), r2(me.face), r1(me.vx), r1(me.vz), r2(me.jy || 0), Math.max(0, WEAPONS.indexOf(me.weapon || 'sword'))];
    NET.room.presence(pres).catch(() => {});
  }
  return true;
}
// (F24) A host whose phone froze comes back to find every player gone: they took the battle over under the
// next code. Look for it for a while; if it's there, join it as a player in our own army (the new host keeps
// that army for us), so the battle doesn't split in two.
async function seekMovedBattle(NET) {
  NET.seeking = true;
  const base = NET.base || NET.name, code = base + 'H' + ((NET.gen || 0) + 1), t0 = NET.orphanAt;
  while (session.NET === NET && G.state === 'play' && performance.now() - t0 < HANDOVER.rejoinMs) {
    if (Object.keys(NET.seats).some(k => NET.seats[k] !== G.myTi)) { NET.orphanAt = 0; NET.seeking = false; return; } // (someone came back to us after all)
    let room = null; try { room = await makeP2PRoom(code, false); } catch (e) { await new Promise(r => setTimeout(r, 2500)); continue; }
    if (session.NET !== NET) { room.leave(); return; }
    room.presence({ role: 'player', want: G.myTi, nick: session.myNick || 'Captain', ph: 'play', seed: G.seed }).catch(() => {});
    let hp = null, seat;
    for (const tEnd = performance.now() + 10e3; performance.now() < tEnd && !hp; await new Promise(r => setTimeout(r, 300))) {
      const h = room.peers().find(p => p.presence && p.presence.role === 'host'), pr = h && h.presence, me = myPeer(room);
      if (pr && pr.seed === G.seed && pr.seats && me && pr.seats[me] !== undefined) { hp = pr; seat = pr.seats[me]; NET.newHostPeer = h.peer; }
    }
    if (!hp || session.NET !== NET) { room.leave(); continue; }
    try { await NET.room.leave(); } catch (e) {}
    session.NET = { role: 'client', room, name: code, base, gen: (NET.gen || 0) + 1, seats: {}, hostPeer: NET.newHostPeer, want: seat, match: NET.match };
    G.role = 'client'; G.myTi = seat;
    clientStart(hp);
    bus.emit('msg', { k: 'rejoined', a: [seat] });
    return;
  }
  NET.seeking = false; NET.orphanAt = 0;
}
// ---------- host handover ----------
// The host's phone left mid-battle. The player in the lowest seat that's left takes over: their phone
// becomes the host (from its last snapshot) and opens the battle again under a new code that every
// phone can work out; everyone else links up to it and is given their own army back. Nobody is sent
// home because one phone dropped.
// (NET2) the host's own link has collapsed: tell everyone (sd in the snapshot), leave, and come back in as a player
function stepDown(NET) {
  NET.steppedDown = true; bus.emit('msg', { k: 'switchHost', a: [] });
  setTimeout(() => { if (session.NET !== NET) return; try { NET.room.leave(); } catch (e) {} session.NET = null; G.role = 'solo'; bus.emit('stepdown'); }, STEPDOWN.leaveMs);
}
async function handover() {
  const NET = session.NET, oldRoom = NET.room;
  // (NET1, P0.9) the phone with the best link takes over: lowest ping to the old host, then the lowest seat (every phone
  // works out the same order from the last snapshot)
  const pg = ti => (C.pg && C.pg[ti] != null ? C.pg[ti] : 9e3);
  const left = Object.entries(NET.lastSeats || {}).filter(([p]) => p !== NET.hostPeer).sort((a, b) => pg(a[1]) - pg(b[1]) || a[1] - b[1]);
  if (!left.length) return false;
  const gen = (NET.gen || 0) + 1, base = NET.base || NET.name, code = base + 'H' + gen;
  bus.emit('handing', true);
  if (left[0][1] === G.myTi) { // (it's us)
    let room = null; try { room = await makeP2PRoom(code, true); } catch (e) { return false; }
    if (session.NET !== NET) { room.leave(); return true; }
    try { await oldRoom.leave(); } catch (e) {}
    adoptBattle();
    const gone = (NET.lastSeats || {})[NET.hostPeer]; // (the old host's army: the computer plays it now)
    if (gone != null && G.teams[gone]) { G.teams[gone].human = false; const L = G.teams[gone].leader; if (L) { L.human = false; L.remote = false; applyChamp(L); } }
    const me = myPeer(room) || 'me', tis = left.slice(1).map(x => x[1]);
    if (gone != null) tis.push(gone); // (F24: the old host, if its phone comes back, rejoins as a player in its own army)
    session.NET = { role: 'host', room, name: code, base, gen, me, seats: { [me]: G.myTi }, msgs: [], msgN: C.lastMsgN + 50, snapN: C.lastN + 1000, inp: {}, match: NET.match,
      handover: tis.length ? { tis, until: performance.now() + HANDOVER.rejoinMs } : null, gone: new Set(C.gone || []),
      lobby: { mode: G.mode, map: G.map.id, diff: G.diff, time: G.time, tgt: G.target, al: [...G.ALLY], duo: G.duo } };
    bus.emit('msg', { k: 'newHost', a: [G.myTi] }); netHostSend(true);
    bus.emit('handing', false);
    return true;
  }
  let room = null;
  for (let k = 0; k < 12 && !room; k++) { // (the new host may still be opening it)
    try { room = await makeP2PRoom(code, false); } catch (e) { await new Promise(r => setTimeout(r, 1500)); }
    if (session.NET !== NET) { if (room) room.leave(); return true; }
  }
  if (!room) return false;
  try { await oldRoom.leave(); } catch (e) {}
  Object.assign(NET, { room, name: code, base, gen, hostPeer: null, hostGoneAt: 0, lastSeats: null, sd: false });
  room.presence({ role: 'player', want: G.myTi, nick: session.myNick || 'Captain', ph: 'play', seed: G.seed }).catch(() => {});
  const t0 = performance.now(); // (who's hosting now: the phone that says so)
  while (!NET.hostPeer && performance.now() - t0 < 10e3) { const h = room.peers().find(p => p.presence && p.presence.role === 'host'); if (h) NET.hostPeer = h.peer; else await new Promise(r => setTimeout(r, 300)); }
  NET.handing = false; bus.emit('handing', false);
  return !!NET.hostPeer;
}
export function clientHorses() {
  const list = [...C.coming, ...C.leaving];
  for (const [u, key] of C.riderKeys) if (!u.dead) list.push({ key, ti: u.ti, x: u.x, z: u.z, face: u.face, spd: Math.hypot(u.vx, u.vz), state: 'ridden', t: 0 });
  return list;
}

// A client's own guess at what its Attack press does (the host decides for real), so the swing,
// the combo rhythm and the javelin count respond instantly instead of a round-trip later.
// Attack let go after holding it: the sword's heavy blow, or a javelin (drawn back for t seconds)
function predictRelease(p, t) {
  const w = p.weapon || 'sword';
  if (p.execA || p.execV || execTarget(p)) return; // (the press finished a beaten captain: nothing to let go)
  if (p.mounted && w !== 'jav') { if (C.localCd <= 0) { p.swing = .38; p.swingKind = 0; sfx.swing(p.x, p.z); C.localCd = .7; C.lastAtkAt = performance.now(); } return; }
  if (w === 'sword' && t >= HOLD_ATK.sword + .12) { p.swing = .38; p.swingKind = 5; sfx.swing(p.x, p.z); C.localCd = .7; C.lastAtkAt = performance.now(); }
  if (w === 'jav' && p.javAmmo >= 1 && C.localCd <= 0) {
    const k = t > HOLD_ATK.jav ? Math.min(1, (t - HOLD_ATK.jav) / (HOLD_ATK.javFull - HOLD_ATK.jav)) : 0;
    const tg = javTarget(p, CAPTAIN_COMBAT.jav.range + HOLD_ATK.javRange * k); p.face = Math.atan2(tg.x - p.x, tg.z - p.z);
    p.javAmmo--; C.javLocalAt = performance.now(); C.localCd = CAPTAIN_COMBAT.jav.cd; p.swingKind = 4; p.swing = .38; sfx.swing(p.x, p.z);
  }
}
function predictAttack(p) {
  const CC = CAPTAIN_COMBAT;
  if (p.scutum) { const S = champOf(G.myTi).sp2.stab; C.localCd = S.cd * paceOf(G.myTi); p.swing = .38; p.swingKind = 3; p.stabT = G.T; return; } // (FEEL2b: the stab, as the host)
  if (p.mounted) {
    if (p.weapon === 'jav' && p.javAmmo >= 1) { p.javAmmo--; C.javLocalAt = performance.now(); C.localCd = CC.jav.cd; }
    else C.localCd = wolfRider(p) ? CC.sword.cd * paceOf(p.ti) : .8; // (C5b: her wolf strikes at her rate)
    return;
  }
  // straight out of an evade: its follow-up, as the host will see it
  const ev = p.evade && G.T - p.evade.t < .2 + EVADE.follow ? p.evade.kind : null;
  if (ev) p.evade = null;
  if (ev === 'pounce') { C.localCd = CC.leap.cd; p.jvy = Math.min(p.jvy || 0, -9); p.jy = Math.max(p.jy || 0, .3); p.vx += Math.sin(p.face) * 3; p.vz += Math.cos(p.face) * 3; p.swingKind = 2; return; }
  if (ev === 'back') { p.vx = Math.sin(p.face) * EVADE.counter.lunge; p.vz = Math.cos(p.face) * EVADE.counter.lunge; p.dashT = EVADE.counter.dash; }
  if (airborne(p)) { C.localCd = CC.leap.cd; p.jvy = Math.min(p.jvy, -9); p.vx += Math.sin(p.face) * 3; p.vz += Math.cos(p.face) * 3; p.swingKind = 2; return; }
  if (execTarget(p)) { C.localCd = 1.3; return; } // (a marked captain: the host plays out the execution)
  if (p.weapon === 'jav') {
    if (p.javAmmo >= 1) return; // (on foot the javelin goes when Attack is let go: see predictRelease)
    p.weapon = 'sword'; G.teams[G.myTi].weapon = 'sword'; floatText(p.x, p.y + 3.2, p.z, 'Out of javelins', '#fff'); bus.emit('hud');
  }
  const spear = p.weapon === 'spear', now = performance.now() / 1000, SK = CC.spear.skewer;
  const sCombo = spear ? (now - p.lastSwingT < CC.spear.window && p.swingKind >= 3 ? (p.combo + 1) % 3 : 0) : 0, skewer = sCombo === 2;
  const best = softAim(p, spear && skewer ? SK.aim : aimRange(p));
  if (best) {
    const ang = Math.atan2(best.x - p.x, best.z - p.z), d = Math.hypot(best.x - p.x, best.z - p.z);
    p.face = ang;
    if (d > (spear ? spearReach(spearBlow(sCombo), best) : p.r + best.r + champReach(p.ti)) - .2 && !skewer) { p.vx += Math.sin(ang) * 4; p.vz += Math.cos(ang) * 4; }
  }
  // the host lands the blow ~.12s into the swing; show the impact here at the same moment instead of
  // waiting for the host's word (the damage itself still comes from the host)
  if (best) C.pred = { at: performance.now() + (skewer ? SK.t * 1000 : spear ? CC.spear.t * 1000 : 120), tg: best, reach: champReach(p.ti), spear, blow: spear && spearBlow(sCombo) };
  const k = paceOf(p.ti); // (C1g: his pace, as on the host)
  if (spear && skewer) { C.localCd = SK.cd * k; p.swingKind = 5; p.combo = 2; p.vx = Math.sin(p.face) * SK.lunge; p.vz = Math.cos(p.face) * SK.lunge; p.dashT = SK.dash; } // (the skewer: a running lunge)
  else if (spear) { C.localCd = (sCombo === 1 ? CC.spear.cd2 : CC.spear.cd) * k; p.swingKind = 3; p.combo = sCombo; p.vx += Math.sin(p.face) * CC.spear.lunge; p.vz += Math.cos(p.face) * CC.spear.lunge; }
  else {
    const combo = performance.now() / 1000 - p.lastSwingT < CC.sword.window * k ? (p.combo + 1) % 3 : 0;
    p.combo = combo; p.swingKind = combo === 2 ? (champOf(G.myTi).combo && champOf(G.myTi).combo.bash ? 6 : champOf(G.myTi).combo && champOf(G.myTi).combo.chop ? 5 : 4) : combo; // (C3a: the shield bash) C.localCd = (combo === 2 ? CC.sword.finisherCd : CC.sword.cd) * k;
    const stp = combo !== 2 ? CC.sword.step : champOf(G.myTi).combo && champOf(G.myTi).combo.bash ? BASH.step : 0; // (FEEL1: the bash's step in, as on the host)
    if (stp) { p.vx += Math.sin(p.face) * stp; p.vz += Math.cos(p.face) * stp; } // (the half-step, as on the host)
  }
  p.lastSwingT = now;
}

// ---------- player actions (solo, host and client) ----------
export const actions = {
  shout(n, pt) { // a quick shout (one every two seconds); pt: a ping's place (BS2)
    if (G.state !== 'play' || !SHOUTS[n] || performance.now() - (C.shoutAt || 0) < 1000) return; C.shoutAt = performance.now();
    const a = pt ? [G.myTi, n, Math.round(pt.x * 10) / 10, Math.round(pt.z * 10) / 10] : [G.myTi, n];
    if (isClient()) { C.inp.sh = (C.inp.sh || 0) + 1; C.inp.shK = n; C.inp.shX = pt ? a[2] : null; C.inp.shZ = pt ? a[3] : null; C.sendNow = true; showMsg('callout', a); return; }
    bus.emit('msg', { k: 'callout', a });
  },
  attack() {
    const p = G.player; if (!p || p.dead || G.state !== 'play') return;
    if (p.mounted && !wolfRider(p)) return; // (on horseback the blow comes when Attack is let go; C5b: on her wolf a press strikes)
    if (p.carrying) { if (gateS('carryhint', 1500)) floatText(p.x, p.y + 3.2, p.z, 'Hands full: carry it home', '#fff'); return; }
    // Block tapped just before: the shield bash (the rules decide: a parry just now makes it the riposte)
    const bashing = isClient() ? performance.now() - (C.blkAt || -1e9) <= BASH.window * 1000 : G.T - (p.lastBlkPress ?? -9) <= BASH.window;
    if (isClient()) {
      if (C.localCd > 0 || p.stun > 0) { C.atkBuf = .4; return; }
      C.atkBuf = 0;
      if (bashing) { C.blkAt = -1e9; p.swing = .38; p.swingKind = 6; p.blockT = .3; sfx.thud(p.x, p.z); C.inp.bsh++; }
      else {
        const gap = (performance.now() - (p.pressAt || -1e9)) / 1000; // (the beat, judged here where the press happened)
        const k = paceOf(p.ti); C.beats = gap > CAPTAIN_COMBAT.sword.window * k || (C.beats || 0) >= 2 ? 0 : Math.abs(gap - RHYTHM.at * k) <= RHYTHM.w * k ? (C.beats || 0) + 1 : 0; C.inp.rb = C.beats;
        predictAttack(p); p.swing = .38; sfx.swing(p.x, p.z); C.inp.atk++;
      }
      p.pressAt = performance.now();
      C.inp.face = r2(p.face); C.lastAtkAt = performance.now(); C.sendNow = true;
      return;
    }
    if (bashing && captainBash(p)) return;
    p.pressAt = performance.now(); // (for the beat ring)
    captainAttack(p);
  },
  // Jump on foot; on horseback the same button is the charge
  jump() {
    const p = G.player; if (G.state !== 'play' || !p || p.dead) return;
    if (p.mounted) {
      if (!captainCharge(p)) return; // a client runs its own gallop; the host does the bowling over
      cam.shake = Math.max(cam.shake, .35); buzz(40); bus.emit('hud');
      if (isClient()) { C.inp.chg++; C.sendNow = true; }
      return;
    }
    // on foot, Jump is the evade: which way comes from the stick, against the enemy you face
    const mv = import.meta.env.DEV && window.__moveOverride ? window.__moveOverride() : moveNow();
    const kind = evadeKind(p, mv.wx, mv.wz, mv.mag);
    if (!captainEvade(p, kind)) return;
    buzz(15);
    if (isClient()) { C.inp.evN++; C.inp.evK = kind; C.sendNow = true; }
  },
  weapon(w) {
    const p = G.player; if (G.state !== 'play' || !p || p.dead) return;
    const nw = switchWeapon(p, w); if (!nw) return;
    sfx.draw(); floatText(p.x, p.y + 3.2, p.z, WEAPON_NAMES[nw], '#fff');
    setTimeout(() => bus.emit('fighttip', nw), 1200); // (how to use it, the first couple of times)
    bus.emit('hud');
  },
  ride() {
    const p = G.player; if (G.state !== 'play' || !p || p.dead) return;
    if (isClient()) {
      if (!p.mounted) {
        if (p.carrying) { showMsg('rideNo', [G.myTi, 'banner']); return; }
        if (p.horseCd > 0) { showMsg('rideNo', [G.myTi, 'rest', Math.ceil(p.horseCd)]); return; }
        sfx.neigh();
      }
      C.inp.ride++; C.sendNow = true; return;
    }
    toggleHorseFor(p);
  },
  // ⚔: call out the enemy captain the tag is over, or take up his challenge
  duel() {
    const p = G.player; if (G.state !== 'play' || !p || p.dead) return;
    const o = duelOffer(p), v = o ? o.a : duelTarget(p); if (!v) return;
    buzz(25);
    if (isClient()) { C.inp.dl++; C.inp.dlId = o ? null : v.id; C.sendNow = true; return; }
    duelAct(p, o ? null : v.id);
  },
  // squad-wide "fire at will": every ready archer/javelin-thrower shoots at once, shared cooldown
  // pt: where you aimed it ({x, z}); without one, everyone picks their own nearest target
  volley(pt) {
    const p = G.player; if (G.state !== 'play' || !p || p.dead) return;
    if (pt && pt.ok === false) { floatText(p.x, p.y + 3.2, p.z, 'Too far for your archers', '#fff'); return; } // (the ring was grey)
    if (isClient()) { C.inp.vly++; C.inp.vat = pt ? [r1(pt.x), r1(pt.z)] : null; C.sendNow = true; return; }
    orderVolley(G.myTi, pt || null);
  },
  // no argument: step to the next order; with one: set it
  // sound the rally horn (when it's full)
  rally(pt) { // pt: where the army ult was dragged to (BS2), or nothing
    const p = G.player, me = G.teams[G.myTi]; if (G.state !== 'play' || !p || p.dead || !me) return;
    if ((me.rally || 0) < 100) { floatText(p.x, p.y + 3.2, p.z, 'The rally horn fills as you fight well', '#fff'); return; }
    if (isClient()) { C.inp.rly++; C.inp.abAt[3] = pt ? [Math.round(pt.x * 100) / 100, Math.round(pt.z * 100) / 100] : null; C.sendNow = true; me.rally = 0; return; }
    rallyCry(G.myTi, pt);
  },
  // pt (hold only): where to put the line, {x, z, face}; without one it forms in front of the captain.
  // 'focus' (with pt {x, z, id}): attack that enemy group
  order(want, pt) {
    const p = G.player; if (G.state !== 'play' || !p || p.dead) return;
    if (want === 'repair') { // (OTHO4) the order dragged onto a friendly machine, gate or unit: his fabri repair it
      if (!pt) return false;
      if (isClient()) { C.inp.rep = [r1(pt.x), r1(pt.z)]; C.inp.repN = (C.inp.repN | 0) + 1; C.sendNow = true; }
      else if (!orderRepair(G.myTi, pt.x, pt.z)) return false;
      sfx.order(); bus.emit('shout', { u: p, kind: 'repair' }); return true;
    }
    if (want === 'focus') {
      if (!pt) return;
      if (isClient()) { setOrder(G.myTi, 'focus', pt); C.inp.ord = 'focus'; C.inp.foc = [r1(pt.x), r1(pt.z), pt.id | 0]; C.sendNow = true; }
      else setOrder(G.myTi, 'focus', pt);
      sfx.order(); bus.emit('shout', { u: p, kind: 'focus' }); bus.emit('hud'); return;
    }
    const cur = G.teams[G.myTi].order || 'follow';
    const o = ORDERS.includes(want) ? want : ORDERS[(ORDERS.indexOf(cur) + 1) % ORDERS.length];
    if (o === cur && o !== 'hold') return;
    if (isClient()) {
      const me = G.teams[G.myTi]; me.order = o; C.inp.ord = o;
      if (o === 'hold') { setOrder(G.myTi, 'hold', pt); const h = me.holdPt; C.inp.hold = [r1(h.x), r1(h.z), r2(h.face)]; C.sendNow = true; } // (kept locally too, for the marker)
    } else setOrder(G.myTi, o, pt);
    sfx.order(); bus.emit('shout', { u: p, kind: o }); // your captain bellows it
    if (o === 'shieldwall') setTimeout(() => bus.emit('fighttip', 'push'), 900);
    bus.emit('hud');
  },
  upgrade(id) {
    if (G.state !== 'play') return;
    const me = G.teams[G.myTi], cost = upgradeCost(G.myTi, id), u = UPGRADES.find(x => x.id === id);
    if (!u) return;
    if (cost == null && id === 'fort' && G.mode === 'crown') { banner('Nothing to fortify here', 'Stand in the yard of a castle your side holds'); return; }
    if (cost == null) { banner(id === 'arm' ? 'Your armour is whole' : `${u.name} is maxed`, id === 'arm' ? 'Buy it again once it\'s been hacked away' : 'Try another upgrade'); return; }
    if (me.gold < cost) { banner('Not enough gold', `${u.name} costs ${cost} gold`, '#ffcf3a'); return; }
    if (isClient()) {
      C.inp.up[UPGRADES.indexOf(u)]++; me.gold -= cost; if (id !== 'fort' && id !== 'arm') me.up[id]++; C.goldLocalAt = C.upLocalAt = performance.now();
      if (id === 'arm') { me.armBuys = (me.armBuys | 0) + 1; if (G.player) G.player.armour = ARMOUR.hp; sfx.draw(); showMsg('armourOn', [G.myTi]); } else { sfx.coin(); showMsg('upgrade', [G.myTi, id, me.up[id]]); }
    } else buyUpgrade(G.myTi, id);
    bus.emit('hud');
  },
  recruit(kind) {
    if (G.state !== 'play') return;
    const st = STATS[kind], me = G.teams[G.myTi]; if (!st || !champOf(G.myTi).recruits.includes(kind)) return; // (C1e)
    if (!canRecruit(G.myTi)) { banner('No recruits', G.mode === 'dm' ? 'Your team is out of tickets' : 'You need a castle to recruit', '#e0352b'); return; }
    if (armyPlaces(G.myTi) + placeOf(kind) - (kind === 'cav' ? 1 : 0) > capOf(G.myTi)) { banner('Army full', `${capOf(G.myTi)} places is your limit (a stone thrower takes ${placeOf('thrower')})${G.mode === 'crown' ? (G.layout && G.layout.map26 ? ': take castles for more' : ': take castles and villages for more') : ''}`); return; }
    if (kind === 'cav' && !squadOf(G.myTi).some(u => u.kind === 'sword')) { banner('No swordsman', 'Cavalry mounts one of your swordsmen: recruit one first', '#ffcf3a'); return; } // (C2b; mounting adds one place, not two)
    if (me.gold < st.cost) { banner('Not enough gold', `A ${st.name.toLowerCase()} costs ${st.cost} gold`, '#ffcf3a'); return; }
    if (isClient()) { C.inp.rec[RECRUITS.indexOf(kind)]++; me.gold -= st.cost; C.goldLocalAt = performance.now(); G.recruited++; sfx.coin(); }
    else recruit(G.myTi, kind);
    const p = G.player; if (p) floatText(p.x, p.y + 3, p.z, kind === 'cav' ? 'A swordsman mounts up' : `${st.name} on the way`, '#fff');
  },
};
