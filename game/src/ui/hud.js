// Scoreboard, clock, health, gold, squad count and button labels.
import { STAMINA, CROWN2, CROWN26, CASTLE26, PING } from '../config.js';
import { CROWN, TEAMS, MODES, STATS, AL_LETTER, ORDER_NAMES, UPGRADES, WEAPON_NAMES, WEAPON_CLASS, STREAK, LAST } from '../config.js';
import { G, isFfa, colorOf, rules, matchTime, SLOT_NAME, isOut, capOf, isC2 } from '../core/state.js';
import { mountMul, c2Lake, colorOut, colorScore, colorHuman, squadOf, armyPlaces, placeOf, canRecruit, horseMax, upgradeCost, javMax, execTarget, castleHere, villageHere } from '../core/sim.js';
import { session, isClient } from '../net/session.js';
import { pingMedian } from '../net/ping.js';
import { claimed, nameOf, glory, allyNames } from './messages.js';
import { wantedSide } from '../core/sim/bounty.js'; // (GOLD4)
let spdT = null; // (SPD1: the speed shown on the Ride button)
import { tlTick } from './timeline.js';
import { sfx } from './audio.js';
import { champOf } from '../champions/index.js';
import { fabriOk, costOf } from '../core/sim/army.js';
import { LEVELS } from '../config.js';
import { SLOTS, cdLeft, slotDef, unlocked } from '../core/sim/abilities.js';
import { battleHud } from './battlehud.js';

const $ = id => document.getElementById(id);
export const fmt = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

// the mountain: tap the Points panel for where every point stands: each castle and keep, each village (and who
// holds it), the war chest and the Crown (who took them, when), and the enemy captains your side has cut down
let capSig = '';
$('points').addEventListener('click', () => { if (!isC2()) return; const el = $('capList'); el.hidden = !el.hidden; capSig = ''; $('points').classList.toggle('open', !el.hidden); });
function capList() {
  const el = $('capList'); if (el.hidden || !G.c2) return;
  const K = G.c2, C = CROWN2, P = C.points, own = G.ALLY[colorOf(G.myTi)], T = G.T;
  const dots = a => a == null || a < 0 ? '<i class="nd"></i>' : TEAMS.map((t, i) => G.ALLY[i] === a && G.teams.some((s, j) => s && s.active && colorOf(j) === i) ? `<i style="background:${t.css}"></i>` : '').join('');
  const side = a => a === own ? 'Your side' : allyNames(a);
  const short = n => String(n).replace(/^Castle /, '').replace(/^the /, '').replace(/[<>&]/g, '');
  const place = h => `<div class="pl${h.owner === own ? ' me' : ''}">${dots(h.owner)}<span>${short(h.name)}</span></div>`;
  const cas = G.holds.filter(h => h.kind === 'castle'), vil = G.holds.filter(h => h.kind === 'village');
  const ch = K.breaks.find(b => b.kind === 'hound'), gl = K.breaks.find(b => b.kind === 'glacier');
  const chestTxt = glory.chest ? `${dots(glory.chest.a)} ${side(glory.chest.a)} · ${fmt(glory.chest.T)}` : K.chest === 1 && ch ? `In the arena · ${Math.ceil(ch.hp)}/${ch.max}` : K.chest >= 2 ? 'Slain by the gods' : `Comes at ${fmt(C.chest)}`;
  const crownTxt = glory.crown ? `${dots(glory.crown.a)} ${side(glory.crown.a)} · ${fmt(glory.crown.T)}` : T >= C.night && gl ? `Glacier ${Math.ceil(gl.hp)}/${gl.max}` : `Wakes at ${fmt(C.night)}`;
  const foes = G.teams.map((t, i) => i).filter(i => G.teams[i] && G.teams[i].active && G.ALLY[colorOf(i)] !== own);
  const caps = foes.map(i => { const c = claimed[own + ':' + i], k = (K.kills[own] || {})[i];
    const who = c ? (c.by === G.myTi ? (c.v >= P.killCaptain ? 'you' : 'your men') : (c.v >= P.killCaptain ? nameOf(c.by) : `${nameOf(c.by)}'s men`)) : '';
    return `<div class="cl"><i style="background:${TEAMS[colorOf(i)].css}"></i><b>${nameOf(i).replace(/[<>&]/g, '')}</b>${c || k ? `<span class="ok">✓ ${who ? who + ' ' : ''}+${c ? c.v : k}</span>` : `<span class="open">+${P.killCaptain} open</span>`}</div>`; }).join('');
  // (GOLD3) each side's nexus: who broke it and when, or its health
  const nx = (K.breaks || []).filter(b => b.kind === 'nexus' && G.teams.some((s, j) => s && s.active && colorOf(j) === b.c)).map(b => { const n = (glory.nexus || []).find(x => x.c === b.c), mineN = G.ALLY[b.c] === own;
    return `<div class="cl"><i style="background:${TEAMS[b.c].css}"></i><b>${TEAMS[b.c].name}${mineN ? ' (yours)' : ''}</b>${n ? `<span class="${n.a === own ? 'ok' : 'open'}">✓ ${n.a === own ? 'your side' : side(n.a)} ${fmt(n.T)}</span>` : `<span class="open">${Math.ceil(Math.max(0, b.hp))}/${b.max}</span>`}</div>`; }).join('');
  const m26 = G.layout && G.layout.map26; // (MAP4: the new mountain has castles only, three a side)
  // (PTS2, Arjun 8 Dec) the middle castles (5) and the outer ones (3) apart; the nexus under the castles, where a long
  // list of enemy captains can't push it out of sight
  const mid = cas.filter(h => h.mid), outer = cas.filter(h => !h.mid), HP = CASTLE26.hold.pts;
  const castles = m26 ? `<h4>Middle castles <em>${HP.mid} each</em></h4><div class="pls">${mid.map(place).join('')}</div>
    <h4>Outer castles <em>${HP.outer} each</em></h4><div class="pls">${outer.map(place).join('')}</div>`
    : `<h4>Castles &amp; keeps <em>${P.castle} each</em></h4><div class="pls">${cas.map(place).join('')}</div><h4>Villages <em>${P.village} each</em></h4><div class="pls">${vil.map(place).join('')}</div>`;
  const html = `<div>${castles}
    ${nx ? `<h4>Nexus <em>${CASTLE26.nexus.pts} each</em></h4>${nx}` : ''}</div>
    <div><h4>Hound <em>${P.chest}</em></h4><div class="gl">${chestTxt}</div>
    <h4>The Crown <em>${P.crown}</em></h4><div class="gl">${crownTxt}</div>
    <h4>Enemy captains <em>${P.killCaptain} / ${P.killArmy}</em></h4>${caps}</div>`;
  if (html === capSig) return; capSig = html; el.innerHTML = html;
}
export function buildHud() {
  $('ptsTitle').innerHTML = isC2() ? 'Points <small class="tapme">tap for details</small>' : MODES[G.mode].title;
  $('points').classList.toggle('tappable', isC2()); $('capList').hidden = true; capSig = '';
  $('tpRows').innerHTML = TEAMS.map((t, i) => `<div class="tp${i === colorOf(G.myTi) ? ' me' : ''}" id="tp${i}"><span class="al">${isFfa() ? '' : AL_LETTER[G.ALLY[i]]}</span><div class="bar"><i style="background:${t.css}"></i></div><b>0</b></div>`).join('');
  $('pips').innerHTML = TEAMS.map((t, i) => `<span class="pip" id="pip${i}" style="background:${t.css}">${t.name[0]}</span>`).join('');
  $('clockMax').textContent = fmt(matchTime());
}
export function showHud() {
  ['ovTitle', 'ovEnd', 'ovBrowse', 'ovLobby'].forEach(id => $(id).hidden = true);
  $('hudWrap').hidden = false; $('joyhint').style.opacity = 1;
}

// The Attack button's icon follows the weapon in hand.
const ICONS = {
  sword: '<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/>',
  spear: '<path d="M4 20 16.5 7.5"/><path d="M14 4.5 20.5 3.5 19.5 10z" fill="#fff"/><path d="M6.5 15.5l2 2"/>',
  jav: '<path d="M3 18 16 8"/><path d="M14 5.5 21 4 18.5 10.5z" fill="#fff"/><path d="M3 12h5M5 21.5h5"/>',
};
let atkIcon = null, cmdIcon = null, jmpMode = null;
const JUMP_IC = '<path d="M5 14l7-7 7 7M5 20l7-7 7 7"/>', CHARGE_IC = '<path d="M3 12h11M10 7l5 5-5 5"/><path d="M16 6l5 6-5 6"/>';
const ORDER_SHORT = { follow: 'Follow', hold: 'Hold', charge: 'Charge', shieldwall: 'Wall', focus: 'Attack' };
// the squad order button shows the order in force as an icon (tap cycles; the name pops up in the world)
const ORDER_ICONS = {
  follow: '<path d="M6 21V4h11l-2.5 4 2.5 4H6"/>',
  hold: '<path d="M12 5v16M7 9h10M5 14a7 7 0 0 0 14 0"/><circle cx="12" cy="4" r="1.6"/>',
  charge: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  shieldwall: '<path d="M2.5 7h5.5v5c0 3-2.75 5-2.75 5S2.5 15 2.5 12zM9.25 7h5.5v5c0 3-2.75 5-2.75 5s-2.75-2-2.75-5zM16 7h5.5v5c0 3-2.75 5-2.75 5S16 15 16 12z"/>',
  focus: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
};
// lastSnapAt: when a client last heard from the host
let floodN = -1;
export function updateHud(lastSnapAt) {
  tlTick(); // (the results' timeline: every phone keeps its own record)
  if (G.c2 && G.layout && G.layout.arena && G.state === 'play') { // (F7a: the lake's countdown, big, every second; then the rush)
    const W = c2Lake(), n = W.count >= 0 ? Math.ceil(W.count) : W.front > 0 && W.front < W.ar ? 0 : -1;
    if (n !== floodN) { if (n > 0 && n < CROWN2.lake.count) banner(String(n), 'The waters rise: out of the arena!', '#8fd8ff'); if (n === 0 && floodN > 0) { sfx.rush(); banner('The flood!', '', '#8fd8ff'); } floodN = n; }
  }
  TEAMS.forEach((t, i) => {
    const row = $('tp' + i); if (!row) return;
    const gone = isOut(i); row.hidden = gone; const pp = $('pip' + i); if (pp) pp.hidden = gone; if (gone) return; // (a castle out of this battle)
    const v = colorScore(i), max = G.mode === 'conquest' ? 100 : G.mode === 'dm' ? rules().tickets : G.mode === 'ctrl' ? rules().win : isC2() ? 30 : G.mode === 'crown' ? 8 : rules().caps;
    row.querySelector('i').style.transform = `scaleX(${Math.min(1, Math.max(0, v) / max)})`;
    row.querySelector('b').textContent = G.mode === 'ctf' ? `${v}/${rules().caps}` : Math.max(0, Math.ceil(v));
    const out = colorOut(i); row.classList.toggle('out', out);
    row.classList.toggle('wanted', wantedSide() === G.ALLY[i]); // (GOLD4)
    row.classList.toggle('last', G.mode === 'conquest' && !out && G.teams[i].alive && G.teams[i].points < LAST.at); // (breached: the last stand)
    const pip = $('pip' + i); pip.classList.toggle('out', out); pip.classList.toggle('hum', colorHuman(i)); pip.classList.toggle('wanted', wantedSide() === G.ALLY[i]); /* (GOLD4) */ pip.textContent = out ? '✕' : t.name[0];
  });
  $('clockT').textContent = fmt(G.T);
  const p = G.player, me = G.teams[G.myTi];
  if (p) {
    $('hpT').textContent = `${Math.max(0, Math.ceil(p.hp))}/${p.max}` + (p.armour > .5 ? `  ⛨ ${Math.ceil(p.armour)}` : '');
    $('hpWrap') && $('hpWrap').classList.toggle('armoured', p.armour > .5);
    $('hpBar').style.transform = `scaleX(${Math.max(0, p.hp) / p.max})`;
    { const st = p.st ?? STAMINA.max; $('stBar').style.transform = `scaleX(${Math.max(0, st) / STAMINA.max})`; $('stBar').parentNode.classList.toggle('low', st < STAMINA.low); $('stBar').parentNode.hidden = !p.duelId; } // (STAM1: only in a duel) // (stamina)
    $('horseBarWrap').hidden = !p.mounted;
    p.horseK = Math.min(1, Math.max(0, p.horseHp) / horseMax(G.myTi)); $('horseBar').style.transform = `scaleX(${p.horseK})`; // (the overlay draws it over your head)
  }
  const gold = Math.floor(me.gold); $('gold').textContent = gold;
  // the ping, beside the gold (P0.3): only in a battle with other phones; the host shows "host"
  { const pe = $('ping'); if (pe) { const net = session.NET; pe.hidden = !net;
    if (net) { if (!isClient()) { pe.textContent = 'host'; pe.className = 'h'; }
      else { const m = pingMedian(net), b = PING.bands, k = m == null ? -1 : b.findIndex(lim => m < lim);
        pe.textContent = m == null ? '…' : k < 0 ? `${m} ms · not fine` : `${m} ms`;
        pe.className = m == null ? 'h' : ['dg', 'g', 'a', 'r', 'dr'][k] || 'nf'; } } } }
  const sq = squadOf(G.myTi), cap = capOf(G.myTi), used = armyPlaces(G.myTi); $('squadN').textContent = G.mode === 'crown' ? `${used}/${cap}` : sq.length; // (C2: places; a stone thrower takes five)
  if (isC2()) { // the mountain's phase, under the clock
    const T = G.T, C = CROWN2, K = G.c2, ph = !K ? '' : T < C.chest ? `Hound in ${fmt(C.chest - T)}` : K.phase === 'open' && K.chest === 1 ? (K.breaks.some(b => b.kind === 'hound') ? '' : 'Arena open') : T < C.night ? `The Crown wakes in ${fmt(C.night - T)}` : 'Night · captains to the glacier';
    capList();
    // the hound's and the glacier's health, big and in the middle for everyone: the hound while it's in the
    // arena, the glacier once night falls (or once anyone's chipped it)
    { const ch = K && K.chest === 1 && K.breaks.find(b => b.kind === 'hound' && b.hp > 0), gl = K && K.breaks.find(b => b.kind === 'glacier'),
        b = ch || (gl && gl.hp > 0 && (T >= C.night || gl.hp < gl.max) ? gl : null), box = $('glacier'), on = !!b;
      if (box && box.hidden === on) box.hidden = !on;
      if (box && on) { box.classList.toggle('chest', !!ch); box.classList.toggle('rage', !!ch && ch.rage); const lbl = ch ? 'The Gatehound' : 'The Glacier'; if (box.firstChild.textContent !== lbl) box.firstChild.textContent = lbl;
        const n = `${Math.ceil(b.hp)} / ${b.max}`; $('glacierBar').style.transform = `scaleX(${b.hp / b.max})`; if ($('glacierN').textContent !== n) { $('glacierN').textContent = n; box.classList.remove('hit'); void box.offsetWidth; box.classList.add('hit'); } box.classList.toggle('crack', !ch && T >= C.crack); } }
    { // (HUD1) your side's buff from a camp's mini captain, with its seconds left
      const t = G.teams[G.myTi], b = t && t.buff && t.buff.until > T ? t.buff : null, B = CROWN26.buffs, el = $('buffTag');
      const txt = !b ? '' : b.kind === 'drum' ? `War drum · +${Math.round((B.drum.dmg - 1) * 100)}% damage · ${Math.ceil(b.until - T)}s` : `Swift · +${Math.round((B.swift.spd - 1) * 100)}% speed · ${Math.ceil(b.until - T)}s`;
      if (el && el.textContent !== txt) { el.textContent = txt; el.hidden = !b; el.className = b ? b.kind : ''; }
    }
    const el = $('phaseTag'); if (el && el.textContent !== ph) { el.textContent = ph; el.classList.toggle('hot', K && (K.phase === 'open' || K.phase === 'night')); }
  } else if ($('phaseTag').textContent) $('phaseTag').textContent = '';
  if (!isC2() && $('glacier') && !$('glacier').hidden) $('glacier').hidden = true;
  const c = k => sq.filter(u => u.kind === k).length; $('squadMix').textContent = (c('sword') || c('cav') ? `S${c('sword')} C${c('cav')}` : `F${c('foot')} A${c('arch')}`) + (c('thrower') ? ` T${c('thrower')}` : '') + (c('ram') ? ` R${c('ram')}` : ''); // (HROLF1: rammers) // (C2b)
  { // your army's morale, and the rally horn on the order button
    const T = G.teams[G.myTi], m = Math.max(0, Math.min(100, (T && T.morale) ?? 100)), mb = $('moraleBar');
    mb.firstChild.style.width = m + '%'; mb.classList.toggle('rout', !!(T && T.routT > 0)); mb.classList.toggle('waver', !(T && T.routT > 0) && m <= 40);
    const r = Math.max(0, Math.min(100, (T && T.rally) || 0)); $('rallyFill').firstChild.style.width = r + '%';
    $('cmdBtn').classList.toggle('rallyReady', r >= 100);
    $('atk').classList.toggle('execReady', !!execTarget(G.player) || (G.player && (G.player.streak || 0) >= STREAK.n)); // (a beaten captain in reach: Attack finishes him; a full streak: the whirlwind)
  }
  document.querySelectorAll('#tray button').forEach(b => {
    { const hide = !champOf(G.myTi).recruits.includes(b.dataset.kind); if (b.hidden !== hide) b.hidden = hide; } // (C1e: his champion's soldiers only)
    { const c = champOf(G.myTi), a = c.army && c.army[b.dataset.kind], key = c.id + (a ? a.name : ''); if (b.dataset.who !== key) { b.dataset.who = key; // (OTHO4: his own soldiers' names)
      if (!b.dataset.n0) { b.dataset.n0 = b.querySelector('b').textContent; b.dataset.r0 = b.querySelector('span').textContent; }
      b.querySelector('b').textContent = a && c.fabri ? a.name : b.dataset.n0; { const e = b.querySelector('em'); if (e) e.textContent = costOf(G.myTi, b.dataset.kind) + 'g'; } /* (Arjun 10 Dec: his own prices) */ b.querySelector('span').textContent = a && c.fabri ? a.role : b.dataset.r0; } }
    const noSw = (b.dataset.kind === 'cav' && !sq.some(u => u.kind === 'sword')) || (b.dataset.kind === 'arch' && !fabriOk(G.myTi)); // (C2b: cavalry needs a swordsman to mount) (OTHO4: fabri after a castle, at most 4)
    b.setAttribute('aria-disabled', (noSw || gold < costOf(G.myTi, b.dataset.kind) || used + placeOf(b.dataset.kind) - (b.dataset.kind === 'cav' ? 1 : 0) > cap || !canRecruit(G.myTi)) ? 'true' : 'false');
  });
  document.querySelectorAll('#upTray button').forEach(b => {
    const id = b.dataset.up, def = UPGRADES.find(u => u.id === id), max = def ? def.cost.length : 0;
    if (id.startsWith('thr')) { const hide = !champOf(G.myTi).recruits.includes('thrower'); if (b.hidden !== hide) { b.hidden = hide; $('ucolThr').hidden = hide; } if (hide) return; } // (C2: his stone throwers')
    for (const [pf, k, col] of [['sw', 'sword', 'ucolSw'], ['cav', 'cav', 'ucolCav'], ['ram', 'ram', 'ucolRam']]) if (id.startsWith(pf)) { const hide = !champOf(G.myTi).recruits.includes(k); if (b.hidden !== hide) { b.hidden = hide; $(col).hidden = hide; } } // (C2b)
    if (b.hidden && /^(sw|cav|ram)\d/.test(id)) return;
    { const N = champOf(G.myTi).upNames, k = G.myTi + ':' + champOf(G.myTi).id; if (b.dataset.nm !== k) { b.dataset.nm = k; if (!b.dataset.n0) { b.dataset.n0 = b.querySelector('b').textContent; b.dataset.d0 = b.querySelector('span').textContent; } const n = N && N[id]; b.querySelector('b').textContent = n ? n[0] : b.dataset.n0; b.querySelector('span').textContent = n ? n[1] : b.dataset.d0; } } // (C4: her archers' own names)
    if (id === 'aura') { const hide = isC2(); if (b.hidden !== hide) b.hidden = hide; if (hide) return; } // (C1e: the mountain has no aura; influence does it)
    const vh = id === 'fort' && isC2() && !castleHere(G.myTi) ? villageHere(G.myTi) : null;
    const cw = id === 'fort' && G.mode === 'crown' ? castleHere(G.myTi) : null, cst = cw && G.cgates && G.cgates[cw.hid]; // (the Crown: Fortify is the castle you stand in)
    const own = id === 'fort' ? G.teams[colorOf(G.myTi)] : me, l = cw ? (cst && cst.lv) | 0 : own && own.up ? own.up[id] : 0, cost = upgradeCost(G.myTi, id); // (Fortify: the castle's)
    const locked = (id === 'foot2' && !(me.up && me.up.foot1)) || (id === 'arch2' && !(me.up && me.up.arch1)) || (id === 'thr2' && !(me.up && me.up.thr1)) || (id === 'sw2' && !(me.up && me.up.sw1)) || (id === 'cav2' && !(me.up && me.up.cav1)) || (id === 'ram2' && !(me.up && me.up.ram1));
    b.querySelector('.lv').dataset.pips = id === 'arm' ? '' : '●'.repeat(l) + '○'.repeat(Math.max(0, max - l));
    if (id === 'fort' && G.mode === 'crown') b.querySelector('span').textContent = vh ? (vh.fort ? 'Palisade up: 11 s to take' : 'Palisade round this village') : !cw && isC2() ? 'Stand in a castle or village you hold' : !cw ? 'Stand in a castle you hold' : l >= 2 ? 'An iron layer on every gate' : l === 1 ? 'A stone layer, more archers' : 'Shut the gates, archers on the walls'; // (CASTLE1: a level a tap, a layer on every gate)
    else if (id === 'fort') b.querySelector('span').textContent = l >= max ? (cost != null ? 'Mend the broken gate' : 'Palisade, gates and towers built') : l === 1 ? 'Gates and gate towers' : 'Palisade, then gates & towers';
    b.querySelector('em').textContent = cost == null ? (id === 'fort' && G.mode === 'crown' && !cw ? '—' : id === 'arm' ? (G.player && !G.player.dead ? 'Whole' : '—') : 'Maxed') : locked ? (id === 'foot2' ? 'Needs Arms first' : id === 'sw2' ? 'Needs Pursuit first' : id === 'cav2' ? 'Needs Lances first' : id === 'thr2' ? 'Needs Fire pots first' : 'Needs Training first') : cost + 'g';
    b.dataset.state = cost == null ? 'max' : locked ? 'locked' : gold < cost ? 'poor' : 'ok';
    b.setAttribute('aria-disabled', (cost == null || gold < cost || locked) ? 'true' : 'false');
  });
  // Ride: lit while mounted, a countdown badge while the horse rests
  $('mnt').classList.toggle('on', !!(p && p.mounted));
  { const sp = p ? (p.mounted ? p.spd * mountMul(p) : p.spd) : 0, st = p ? sp.toFixed(1) + ' m/s' : ''; if (spdT !== st) { spdT = st; $('mntS').textContent = st; } } // (SPD1: speed on foot or mounted)
  $('mntT').textContent = !p ? 'Ride' : p.mounted ? 'Walk' : p.summon ? 'Coming' : p.horseCd > 0 ? Math.ceil(p.horseCd) + 's' : 'Ride';
  $('mnt').setAttribute('aria-label', p && p.mounted ? 'Get off your horse' : 'Call your horse');
  $('mnt').classList.toggle('dim', !p || (!p.mounted && (p.horseCd > 0 || p.carrying || p.dead)));
  $('blk').classList.toggle('dim', !p || p.mounted);
  $('atk').classList.toggle('dim', !p || p.carrying);
  abilityButtons(); battleHud(); // (C1c; BS1-4)
  const w = (p && p.weapon) || 'sword';
  { const ws = champOf(G.myTi).weapons; $('wpn').hidden = ws.length < 2; document.querySelectorAll('#wheel button').forEach(b => { b.hidden = !ws.includes(b.dataset.w); }); } // (C1a: only his champion's weapons; one weapon: no switch)
  if (atkIcon !== w) { atkIcon = w; $('atkIc').innerHTML = ICONS[w]; document.querySelectorAll('#wheel button').forEach(b => { b.classList.toggle('cur', b.dataset.w === w); const s = b.querySelector('svg'); if (!s.innerHTML) s.innerHTML = ICONS[b.dataset.w]; }); }
  const mx = javMax(G.myTi), am = p ? Math.min(mx, p.javAmmo | 0) : 0;
  $('wpnS').textContent = w === 'jav' ? 'Javelin' : WEAPON_NAMES[w];
  $('wpnS').dataset.cls = WEAPON_CLASS[w] || '';
  // on horseback the Jump button becomes the charge
  const mounted = !!(p && p.mounted), jk = mounted ? (p.chargeCd > 0 ? 'cd' : 'charge') : 'jump';
  if (jmpMode !== jk + (jk === 'cd' ? Math.ceil(p.chargeCd) : '')) {
    jmpMode = jk + (jk === 'cd' ? Math.ceil(p.chargeCd) : '');
    $('jmpIc').innerHTML = mounted ? CHARGE_IC : JUMP_IC;
    $('jmpL').textContent = jk === 'jump' ? 'Evade' : jk === 'charge' ? 'Charge' : Math.ceil(p.chargeCd) + 's';
    $('jmp').setAttribute('aria-label', mounted ? 'Charge' : 'Evade');
  }
  $('jmp').classList.toggle('dim', !p || p.carrying || (mounted && p.chargeCd > 0));
  $('jmp').classList.toggle('on', mounted && p.charge > 0);
  $('vlyT').textContent = me.volleyCd > 0 ? Math.ceil(me.volleyCd) + 's' : 'Volley';
  $('vly').classList.toggle('dim', !p || p.dead || me.volleyCd > 0);
  const o = me.order || 'follow';
  if (cmdIcon !== o) { cmdIcon = o; $('cmdIc').innerHTML = ORDER_ICONS[o] || ORDER_ICONS.follow; $('cmdT').textContent = ORDER_SHORT[o] || 'Follow'; $('cmdBtn').setAttribute('aria-label', 'Squad order: ' + (ORDER_NAMES[o] || ORDER_NAMES.follow)); }
  $('cmdBtn').style.borderColor = o === 'follow' ? 'var(--green)' : o === 'hold' ? 'var(--yellow)' : o === 'shieldwall' ? '#7f9bff' : 'var(--red)'; // (charge and an ordered attack: red)
  const NET = session.NET, tag = $('netTag');
  if (NET) {
    tag.hidden = false;
    const others = G.teams.map((s, i) => i).filter(i => G.teams[i].active && G.teams[i].human && i !== G.myTi).map(i => TEAMS[colorOf(i)].name + (i >= 4 ? ` (${SLOT_NAME[i >> 2].toLowerCase()})` : ''));
    if (isClient()) {
      const stale = performance.now() - (lastSnapAt || 0) > 2500;
      tag.textContent = stale ? 'Waiting for the host…' : `Online · ${others.length ? 'with ' + others.join(', ') : 'host'}`;
      tag.classList.toggle('bad', stale);
    } else tag.textContent = `Hosting · ${others.length ? others.join(', ') : 'no one else yet'}`;
  } else tag.hidden = true;
}

let bannerTO;
export function banner(t, sub, color) {
  const b = $('banner'); b.innerHTML = ''; const s1 = document.createElement('span'); s1.textContent = t; s1.style.color = color || '#fff'; b.appendChild(s1);
  if (sub) { const s2 = document.createElement('small'); s2.textContent = sub; b.appendChild(s2); }
  b.classList.add('on');
  clearTimeout(bannerTO); bannerTO = setTimeout(() => b.classList.remove('on'), 2000);
}

// (RIPOSTE1) the Shield button fills from the bottom with what the shield has stored (full: the slam's cap)
function fillOf(b, v) {
  let f = b.querySelector('.abFill');
  if (!f) { f = document.createElement('div'); f.className = 'abFill'; f.style.cssText = 'position:absolute;left:0;right:0;bottom:0;height:0;border-radius:inherit;background:linear-gradient(to top,rgba(255,196,60,.75),rgba(255,226,140,.35));pointer-events:none;transition:height .12s;z-index:0'; b.prepend(f); for (const c of b.children) if (c !== f) { c.style.position = c.style.position || 'relative'; c.style.zIndex = '1'; } }
  const h = `${Math.round(v * 100)}%`; if (f.style.height !== h) f.style.height = h;
  f.style.boxShadow = v >= 1 ? '0 0 12px 3px rgba(255,214,90,.9)' : 'none';
}
// (C1c) the three slot buttons: hidden when his champion has none; dim and 'Lv n' until it opens; seconds while it recharges
function abilityButtons() {
  for (let k = 0; k < 3; k++) {
    const b = $('ab' + (k + 1)), slot = SLOTS[k], d = slotDef(G.myTi, slot); if (b.hidden !== !d) b.hidden = !d; if (!d) continue;
    if (d.riposte) fillOf(b, G.player && G.player.scutum ? G.player.scutumFill || 0 : 0); // (RIPOSTE1)
    const lock = !unlocked(G.myTi, slot), cd = cdLeft(G.myTi, slot), ch = d.charges && G.teams[G.myTi].chg && G.teams[G.myTi].chg[slot], sig = (lock ? 'L' : cd > 0 ? Math.ceil(cd) : 'R') + d.short + (ch ? 'x' + ch.n : '');
    if (d.charges) { let n = b.querySelector('.abN'); if (!n) { n = document.createElement('i'); n.className = 'abN'; b.appendChild(n); } const v = lock || !ch ? '' : String(ch.n); if (n.textContent !== v) n.textContent = v; } // (OTHO2/3: charges left on the button)
    if (b.dataset.sig === sig) continue; b.dataset.sig = sig;
    b.classList.toggle('locked', lock); b.classList.toggle('wait', !lock && cd > 0);
    b.querySelector('.abL').textContent = d.short || d.name; b.querySelector('.abC').textContent = lock ? `Lv ${LEVELS.unlock[slot]}` : cd > 0 ? Math.ceil(cd) : '';
  }
}
