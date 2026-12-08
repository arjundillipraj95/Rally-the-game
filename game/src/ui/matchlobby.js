// F2 One lobby: the matchmade lobby as a pop-up over the warm-up (four armies' seats, your lane, Done =
// ready, tap a computer's seat to move there), a small bar while you warm up (Lobby reopens the pop-up),
// and the 10 s versus screen before the battle loads. The service keeps the seats (online/src/index.js).
import { TEAMS, CHAMP, LOBBY3 } from '../config.js';
import { ON, online } from '../net/online.js';
import { G } from '../core/state.js';
import { portraitImg, splashSrc } from './portraits.js';
import { myChamp, setPick, thePick, champDef } from '../champions/index.js';
import { champStepHtml, applySearch, freeChamp, movesOpen } from './champselect.js';
const face = id => `<span class="chface">${portraitImg(id || CHAMP.bot)}</span>`; // (MENU1: the champion's picture beside each name)
const cpuFace = () => '<span class="chface cpuq">?</span>'; // (FX3: a computer picks its champion at the start (BOT1): a ? till then)

const $ = id => document.getElementById(id);
export const LANE_NAME = { L: 'Left', J: 'Jungle', R: 'Right' };
// (MATCH1: every lobby is The Crown, 12 captains; the party's size is shown elsewhere)
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ML = { room: null, open: false, ask: null, L: null, cls: '', own: false, q: '', step: 'champ', locked: false, info: 'stats' }; // (LOBBY3: champion step, then lane)
const mine = L => { const me = ON.me && ON.me.id; for (const [c, sd] of L.sides.entries()) { const k = sd.findIndex(x => x && x.id === me); if (k >= 0) return { c, k, x: sd[k] }; } return null; };

function el(id, cls, html) {
  let e = $(id); if (!e) { e = document.createElement('div'); e.id = id; e.className = cls; document.body.appendChild(e); }
  if (html != null) e.innerHTML = html; return e;
}
function bind() {
  const pop = el('mlPop', 'mlpop');
  if (pop.dataset.bound) return; pop.dataset.bound = '1'; pop.hidden = true;
  pop.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !ML.L) return;
    const me = mine(ML.L);
    if (b.dataset.lane) { online.lane(b.dataset.lane); if (me) me.x.lane = b.dataset.lane; render(); }
    else if (b.dataset.cls != null) { ML.cls = b.dataset.cls; render(); } // (LOBBY3: the class filter)
    else if (b.dataset.own != null) { ML.own = !ML.own; render(); }
    else if (b.dataset.info) { ML.info = b.dataset.info; render(); } // (LOBBY3b: his Stats / Moves / Army / Lore / Skins)
    else if (b.dataset.move) { if (!b.dataset.flat) { movesOpen.has(b.dataset.move) ? movesOpen.delete(b.dataset.move) : movesOpen.add(b.dataset.move); ML.html = null; render(); } }
    else if (b.dataset.skin) { ML.skin = b.dataset.skin; render(); }
    else if (b.dataset.ch) { if (b.disabled) return; choose(b.dataset.ch); }
    else if (b.dataset.lockin != null) { if (!b.disabled) lockIn(); }
    else if (b.dataset.change != null) { ML.locked = false; ML.step = 'champ'; render(); }
    else if (b.dataset.done != null) { online.ready(true); ML.open = false; render(); }
    else if (b.dataset.seat) {
      const [c, k] = b.dataset.seat.split(',').map(Number);
      const party = ON.party && ON.party.members && ON.party.members.length > 1;
      if (me && c !== me.c && party) { ML.ask = { c, k }; render(); } // (a party member moving to another army: ask first)
      else online.seat(c, k, false);
    }
    else if (b.dataset.yes != null) { const a = ML.ask; ML.ask = null; if (a) online.seat(a.c, a.k, true); render(); }
    else if (b.dataset.no != null) { ML.ask = null; render(); }
    else if (b.dataset.cancel != null) online.cancel();
    else if (b.dataset.kick) online.kick(b.dataset.kick);
  });
}
// the lobby message from the service (v: 2). Opens the pop-up for a new lobby until you tap Done.
export function mlRender(L) {
  bind(); ML.L = L;
  if (L.room !== ML.room) { ML.room = L.room; const me = mine(L); ML.open = !(me && me.x.ready); ML.ask = null;
    ML.step = me && me.x.ready ? 'lane' : 'champ'; ML.locked = !!(me && me.x.ready); ML.q = '';
    if (!thePick()) { setPick(myChamp()); online.pick(myChamp()); } } // (LOBBY3: a new lobby starts on your main, at the champion step)
  L.at = performance.now(); render();
}
export function mlOpen() { if (!ML.L) return; ML.open = true; render(); }
export function mlHide() { ML.html = null; ML.L = null; ML.room = null; ML.open = false; ML.ask = null; const p = $('mlPop'); if (p) p.hidden = true; }
export function mlClock() { const L = ML.L; return L ? Math.max(0, L.endsIn - (performance.now() - L.at)) : 0; }
export const mlState = () => ML;
export const mlAutos = () => autos(); // (tests)

function choose(id) { const me = mine(ML.L); setPick(id); online.pick(id); if (me) me.x.ch = id; render(); }
function takenNow() { const L = ML.L, me = L && mine(L); return new Set(me ? L.sides[me.c].filter(x => x && x.id !== me.x.id && x.ch).map(x => x.ch) : []); }
function lockIn() { const t = takenNow(); if (t.has(myChamp())) choose(freeChamp(myChamp(), t)); ML.locked = true; ML.step = 'lane'; render(); }
// (LOBBY3) every quarter second: lock for a player who hasn't with autoLockS left; give a lane with autoLaneS left
function autos() {
  const L = ML.L; if (!L || L.started) return; const left = mlClock() / 1000, me = mine(L); if (!me || me.x.ready) return;
  if (!ML.locked && left <= LOBBY3.autoLockS) lockIn();
  if (!me.x.lane && left <= LOBBY3.autoLaneS) { const used = new Set(L.sides[me.c].filter(x => x && x.lane).map(x => x.lane)); const l = ['L', 'R', 'J'].find(k => !used.has(k)) || 'L'; online.lane(l); me.x.lane = l; render(); }
}
function render() {
  const L = ML.L, pop = $('mlPop'); if (!L || !pop) return;
  pop.hidden = !ML.open;
  const me = mine(L), cap = L.sides[0].length, filled = L.sides.flat().filter(Boolean).length;
  if (!ML.open) return;
  if (ML.step === 'champ' && me) { // (LOBBY3 step 1)
    const taken = takenNow(), team = L.sides[me.c].map(x => x ? { nick: x.nick, ch: x.id === me.x.id ? myChamp() : x.ch, you: x.id === me.x.id, locked: x.id === me.x.id ? ML.locked : !!x.ready } : { nick: 'Computer', ch: null, cpu: true });
    const html = champStepHtml({ cls: ML.cls, own: ML.own, pick: myChamp(), taken, team, clock: ML.clockTxt, info: ML.info, skin: ML.skin });
    if (html !== ML.html) { ML.html = html; pop.innerHTML = `<div class="mlbox lsbox">${html}</div>`; const q = pop.querySelector('.lssearch'); q.value = ML.q; q.addEventListener('input', () => { ML.q = q.value; applySearch(pop, ML.q); }); applySearch(pop, ML.q); }
    return;
  }
  const taken = new Set(me ? L.sides[me.c].filter(x => x && x.id !== me.x.id && x.ch).map(x => x.ch) : []), pick = myChamp(), clash = taken.has(pick);
  const champCard = `<div class="mlmine">${face(pick)}<span><small>Your champion</small><b>${esc(champDef(pick).name)}</b></span>${me && me.x.ready ? '' : '<button type="button" class="go ghost mlchange" data-change>Change champion</button>'}</div>`;
  const lane = me && me.x.lane, lead = !!(ON.party && ON.me && ON.party.leader === ON.me.id && ON.party.members);
  const seat = (x, c, k) => {
    if (!x) return `<button type="button" class="mlseat cpu" data-seat="${c},${k}">${cpuFace()}<b>Computer</b><small>Tap to sit here</small></button>`;
    const you = me && x.id === me.x.id;
    const kick = !you && lead && ON.party.members.some(m => m.id === x.id) ? `<button type="button" class="mlkick" data-kick="${esc(x.id)}" aria-label="Remove ${esc(x.nick)} from your party">Remove</button>` : ''; // (F23: the party leader can take a party member out)
    return `<div class="mlseat${you ? ' me' : ''}${kick ? ' haskick' : ''}">${face(you ? myChamp() : x.ch)}<b>${esc(x.nick)}${you ? ' <em>you</em>' : ''}</b><small>${x.away ? 'Reconnecting…' : x.lane ? LANE_NAME[x.lane] : c === (me && me.c) ? 'No lane yet' : ''}${x.ready && !x.away ? ' <i>✓ Ready</i>' : ''}</small>${kick}</div>`;
  };
  const html = `<div class="mlbox">
    <div class="mlhead"><b>The Crown · ${filled}/${cap * 4} players</b><span id="mlClock">${ML.clockTxt || ''}</span></div>
    <div class="mlsides">${L.sides.map((sd, c) => `<div class="mlside${me && me.c === c ? ' mine' : ''}" style="--c:${TEAMS[c].css}"><h4>Army ${'ABCD'[c]}${me && me.c === c ? ' · yours' : ''}</h4>${sd.map((x, k) => seat(x, c, k)).join('')}</div>`).join('')}</div>
    ${champCard}
    <div class="mlpick"><span>Your lane</span>${['L', 'J', 'R'].map(l => `<button type="button" class="mllane${lane === l ? ' on' : ''}" data-lane="${l}" aria-pressed="${lane === l}">${LANE_NAME[l]}</button>`).join('')}
      <button type="button" class="go mldone" data-done ${lane && !clash ? '' : 'disabled'}>Done</button>
      <button type="button" class="go ghost mlcancel" data-cancel>Leave</button></div>
    <small class="mlnote">${clash ? 'A teammate has that champion: pick another.' : lane ? 'Left and Right build your outer castles; Jungle builds the middle castle and farms both jungle halves. Only your army sees your lane.' : 'Pick a champion and a lane, then Done. You can warm up and come back here to change it.'}</small>
    ${ML.ask ? `<div class="mlask"><p>Are you sure you want to leave the party?</p><button type="button" class="go" data-yes>Yes, move</button><button type="button" class="go ghost" data-no>No</button></div>` : ''}
  </div>`;
  if (html !== ML.html) { ML.html = html; pop.innerHTML = html; } // (only when something changed: a rebuild under a finger loses the tap)
}
setInterval(() => { autos(); const c = $('mlClock'); if (ML.L) { const s = Math.ceil(mlClock() / 1000); ML.clockTxt = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (c && c.textContent !== ML.clockTxt) c.textContent = ML.clockTxt; } }, 250);

// ---------- the versus screen: every army, its captains and their lanes, for 10 s ----------
let vsTimer = 0;
export function showVersus(m) {
  const v = el('vsScreen', 'vsscreen'), cap = [1, 2, 3][m.fmt | 0], me = ON.me && ON.me.id;
  const at = {}; for (const [id, ti] of Object.entries(m.seats || {})) at[ti] = id;
  v.innerHTML = `<div class="vscols">${TEAMS.map((t, c) => `<div class="vscol" style="--c:${t.css}"><h3>Army ${'ABCD'[c]}</h3>${Array.from({ length: cap }, (_, k) => {
    const id = at[c + 4 * k], ln = id && m.lanes && m.lanes[id];
    return `<p class="${id === me ? 'me' : id ? '' : 'cpu'}">${id === me ? face(myChamp()) : id ? face((m.chs || {})[id]) : cpuFace()}<b>${id ? esc((m.nicks || {})[id] || 'Captain') : 'Computer'}</b><small>${ln ? LANE_NAME[ln] : ''}</small></p>`;
  }).join('')}</div>`).join('<i class="vsx">vs</i>')}</div><div class="vsfoot" id="vsFoot"></div>`;
  v.style.setProperty('--splash', `url(${splashSrc(myChamp())})`); // (MENU1: your champion's story art behind it, darkened)
  v.hidden = false; v.classList.remove('out'); v.dataset.shown = performance.now();
  const until = performance.now() + (m.vs || 10e3);
  clearInterval(vsTimer);
  vsTimer = setInterval(() => {
    const left = until - performance.now(), f = $('vsFoot');
    if (left > 0) { if (f) f.textContent = `The battle starts in ${Math.ceil(left / 1000)}`; return; }
    if (G.state === 'play') { clearInterval(vsTimer); v.classList.add('out'); setTimeout(() => { v.hidden = true; }, 400); return; }
    if (f) f.textContent = 'Linking up with everyone…';
    if (left < -40e3) { clearInterval(vsTimer); v.hidden = true; } // (it never happened: back to wherever the game is; a failed link-up hides it at once, see startMatchmade)
  }, 200);
  return until;
}
// the battle is built: fade the versus screen out (called as the battle's view is made, on every phone)
export function endVersus() { const v = $('vsScreen'); if (!v || v.hidden) return; clearInterval(vsTimer); v.classList.add('out'); setTimeout(() => { v.hidden = true; }, 400); }
export function hideVersus() { clearInterval(vsTimer); const v = $('vsScreen'); if (v) v.hidden = true; }
