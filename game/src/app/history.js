// HIST1 (Arjun 28 Nov) Battle history: every match started from Play on the main menu is kept (on the phone, the last
// 100, and on your account so a new phone has it too). The History button on the main menu lists them newest first
// (date and length, your champion and faction colour, your side's place, points, your rating, your kills / falls /
// assists); tap one for its summary: the sides' scoreline and how their points came, every captain's line (champion,
// level, rating, kills, assists, objectives, gold), the MVP and awards, the points over time, the moments (castles,
// the hound, the dragon, nexus banners) and your party, with Play again (invites them back).
import { G, colorOf } from '../core/state.js';
import { TEAMS } from '../config.js';
import { c2Breakdown } from '../core/sim.js';
import { champOf } from '../champions/index.js';
import { levelOf } from '../champions/stats.js';
import { allyNames, glory, msgText, nameOf } from '../ui/messages.js';
import { tlSamples } from '../ui/timeline.js';
import { faceSrc } from '../ui/portraits.js';
import { ON, online } from '../net/online.js';
import { session } from '../net/session.js';
import { S } from './state.js';
import { bus } from '../core/state.js';
import './history.css';

const KEY = 'rally-history', MAX = 100, $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const r1 = v => Math.round(v * 10) / 10;
export function loadLocal() { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function saveLocal(list) { try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX))); } catch (e) { /* full: keep what fits */ try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX / 2))); } catch (e2) { /* none */ } } }
// newest first, one per match (k), at most MAX
export function merge(a, b) { const m = new Map(); for (const e of [...a, ...b]) if (e && e.k && !m.has(e.k)) m.set(e.k, e); return [...m.values()].sort((x, y) => y.t - x.t).slice(0, MAX); }

const EVK = new Set(['holdTaken', 'chestTaken', 'dragonSlain', 'dragonStands', 'nexusBroken', 'castleDown', 'capDown']);
// the record of the battle just ended (from the end screen's report), or null when it didn't start from Play
export function recordOf(rep, w, nickFor, force) {
  if (!force && !(session.NET && session.NET.match)) return null;
  if (G.warmup || !rep || !rep.rows) return null;
  const mine = G.ALLY[colorOf(G.myTi)], act = G.teams.map((t, i) => i).filter(i => G.teams[i] && G.teams[i].active);
  const sides = [...new Set(act.map(i => G.ALLY[colorOf(i)]))].map(a => { const b = (G.c2 && c2Breakdown(a)) || { total: 0 };
    return { a, name: allyNames(a), css: TEAMS.find((_, c) => G.ALLY[c] === a).css, pts: b.total | 0,
      parts: { castles: b.castlePts != null ? b.castlePts | 0 : b.castles | 0, villages: b.villages | 0, chest: b.chest | 0, crown: b.crown | 0, caps: b.caps | 0, nexus: b.nexus | 0 }, won: a === w, me: a === mine }; })
    .sort((x, y) => y.pts - x.pts);
  sides.forEach((s, n) => { s.place = n + 1; });
  const rows = rep.rows.map(r => ({ n: r.i === G.myTi ? (ON.me && ON.me.nick) || 'You' : r.name, me: r.i === G.myTi, css: r.css, ch: (champOf(r.i) || {}).id || '', lv: levelOf(r.i),
    r: r1(r.rating), k: r.capK, a: r.assists, f: r.falls, o: r.castle + r.sceptre + r.crown + r.nexus, mk: r.menK, g: r.earned, mvp: !!r.mvp, aw: (r.awards || []).map(x => x.name), side: G.ALLY[colorOf(r.i)] }));
  const me = rows.find(r => r.me) || {}, my = rep.rows.find(r => r.i === G.myTi) || {};
  const ev = (rep.timeline || []).filter(e => EVK.has(e.k) && !(e.k === 'holdTaken' && e.a[1] !== 'castle')).map(e => { let t = null; try { t = msgText(e.k, e.a); } catch (x) { /* none */ } return t && t[0] ? { T: Math.round(e.T), x: t[0], c: t[2] || '#fff' } : null; }).filter(Boolean);
  if (glory.chest && !ev.some(e => /hound|Sceptre/.test(e.x))) ev.push({ T: Math.round(glory.chest.T), x: `${glory.chest.ti >= 0 ? nameOf(glory.chest.ti) : allyNames(glory.chest.a)} slayed the hound`, c: '#e0803a' });
  if (glory.crown && !ev.some(e => /slayed the dragon/.test(e.x))) ev.push({ T: Math.round(glory.crown.T), x: `${glory.crown.ti >= 0 ? nameOf(glory.crown.ti) : allyNames(glory.crown.a)} slayed the dragon`, c: '#9fdcf5' });
  ev.sort((x, y) => x.T - y.T);
  const smp = tlSamples(), step = Math.max(1, Math.ceil(smp.length / 24));
  const curve = smp.filter((s, n) => n % step === 0 || n === smp.length - 1).map(s => [Math.round(s.T), ...sides.map(d => (s.by[d.a] && s.by[d.a].total) | 0)]);
  const party = ((ON.party && ON.party.members) || []).filter(p => p && p.id && (!ON.me || p.id !== ON.me.id)).map(p => ({ id: p.id, nick: p.nick || p.id }));
  const mySide = sides.find(s => s.me) || {};
  return { k: `${G.seed}-${Math.round(G.T)}`, t: Date.now(), len: Math.round(G.T), map: (G.map && G.map.name) || '', fmt: S.playFmt | 0,
    result: w < 0 ? 'draw' : w === mine ? 'win' : 'lose', place: mySide.place || 0, n: sides.length, pts: mySide.pts || 0,
    ch: me.ch, css: TEAMS[colorOf(G.myTi)].css, r: me.r, kl: me.k, f: me.f, a: me.a, mvp: me.mvp, streak: my.streak | 0,
    vsCpu: !act.some(i => i !== G.myTi && G.teams[i].human), sides, rows, ev, curve, party };
}
// keep it (phone and account)
export function keep(rec) {
  if (!rec) return; const list = merge([rec], loadLocal()); saveLocal(list);
  try { online.hist && online.hist(rec); } catch (e) { /* offline */ }
}
// the account's copy, when it answers: merged into the phone's
bus.on('online', ({ k, m }) => {
  if (k !== 'hist' || !m || !Array.isArray(m.list)) return;
  const got = m.list.map(x => { try { return typeof x === 'string' ? JSON.parse(x) : x; } catch (e) { return null; } }).filter(Boolean);
  saveLocal(merge(loadLocal(), got)); if (!$('histPanel').hidden && openK == null) renderList();
});

// ---------- drawing ----------
const ord = n => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');
const mmss = s => `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`;
const when = t => { const d = new Date(t), now = new Date(), y = new Date(now - 864e5); const hm = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return d.toDateString() === now.toDateString() ? `Today ${hm}` : d.toDateString() === y.toDateString() ? `Yesterday ${hm}` : `${d.toLocaleDateString([], { day: 'numeric', month: 'short' })} ${hm}`; };
const face = id => id ? `<img class="hface" src="${faceSrc(id)}" alt="" onerror="this.style.visibility='hidden'">` : '<i class="hface"></i>';
const RES = { win: ['Victory', 'win'], lose: ['Defeat', 'lose'], draw: ['Draw', 'draw'] };
let openK = null;
export function renderList() {
  openK = null; const list = loadLocal(), el = $('histList');
  $('histBack').hidden = true; $('histT').textContent = 'Battle history';
  if (!list.length) { el.innerHTML = '<p class="wsub hempty">No battles yet. Every battle you start from Play shows up here.</p>'; return; }
  const won = list.filter(e => e.result === 'win').length;
  el.innerHTML = `<p class="wsub">${list.length} battles · ${won} won · ${Math.round(won / list.length * 100)}%</p>` + list.map(e => `
    <button type="button" class="hbrow ${RES[e.result][1]}" data-k="${esc(e.k)}" style="--fc:${e.css}">
      ${face(e.ch)}<span class="hres"><b>${RES[e.result][0]}</b><small>${ord(e.place)} of ${e.n} · ${e.pts} pts</small></span>
      <span class="hkda"><b>${e.kl ?? 0} / ${e.f ?? 0} / ${e.a ?? 0}</b><small>kills / falls / assists</small></span>
      <span class="hrt"><b>${(+e.r || 0).toFixed(1)}</b><small>${e.mvp ? 'MVP' : 'rating'}</small></span>
      <span class="hwhen"><b>${when(e.t)}</b><small>${mmss(e.len)}${e.vsCpu ? ' · vs computers' : ''}</small></span>
    </button>`).join('');
  el.querySelectorAll(".hbrow").forEach(b => b.addEventListener('click', () => renderOne(b.dataset.k)));
}
function chart(e) {
  if (!e.curve || e.curve.length < 2) return '';
  const W = 600, H = 150, L = 26, R = 10, Tp = 10, B = 18, T1 = Math.max(600, e.curve[e.curve.length - 1][0]), top = Math.max(5, ...e.curve.flatMap(p => p.slice(1)));
  const X = t => L + t / T1 * (W - L - R), Y = v => Tp + (1 - v / top) * (H - Tp - B);
  let g = ''; for (let m = 0; m <= T1 / 60; m += 2) g += `<text x="${X(m * 60)}" y="${H - 4}" class="tl-ax" text-anchor="middle">${m}:00</text>`;
  g += `<text x="${L - 4}" y="${Y(top) + 4}" class="tl-ax" text-anchor="end">${top}</text><text x="${L - 4}" y="${Y(0)}" class="tl-ax" text-anchor="end">0</text>`;
  e.sides.forEach((s, n) => { g += `<polyline fill="none" stroke="${s.css}" stroke-width="${s.me ? 3.5 : 2}" points="${e.curve.map(p => `${X(p[0]).toFixed(1)},${Y(p[n + 1]).toFixed(1)}`).join(' ')}"/>`; });
  return `<svg class="hchart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${g}</svg>`;
}
const PARTS = [['castles', 'Castles', '#c9a46a'], ['villages', 'Villages', '#7fbf6a'], ['chest', 'Hound', '#e0803a'], ['crown', 'Dragon', '#9fdcf5'], ['caps', 'Kills', '#e05a5a'], ['nexus', 'Nexus', '#b07ae0']]; // (PTS1: nexus banners count too)
function renderOne(k) {
  const e = loadLocal().find(x => x.k === k); if (!e) return renderList(); openK = k;
  $('histBack').hidden = false; $('histT').textContent = `${RES[e.result][0]} · ${when(e.t)}`;
  const top = Math.max(1, ...e.sides.map(s => s.pts));
  const score = e.sides.map(s => `<div class="hside${s.me ? ' me' : ''}"><span class="hsn"><i style="background:${s.css}"></i>${ord(s.place)} ${esc(s.name)}${s.me ? ' <em>You</em>' : ''}</span>
    <span class="hbar">${PARTS.map(([p, , c]) => s.parts[p] ? `<i style="width:${s.parts[p] / top * 100}%;background:${c}" title="${p}"></i>` : '').join('')}</span><b>${s.pts}</b></div>`).join('');
  const legend = `<div class="hleg">${PARTS.map(([, l, c]) => `<span><i style="background:${c}"></i>${l}</span>`).join('')}</div>`;
  const rows = [...e.rows].sort((x, y) => y.r - x.r).map((r, n) => `<tr class="${r.me ? 'me' : ''}"><td>${n + 1}</td><td class="nm">${face(r.ch)}<i style="background:${r.css}"></i>${esc(r.n)}${r.mvp ? ' <em class="mvp">MVP</em>' : ''}${(r.aw || []).map(a => ` <em class="aw">${esc(a)}</em>`).join('')}</td>
    <td>${r.lv}</td><td><b>${(+r.r).toFixed(1)}</b></td><td>${r.k}</td><td>${r.a}</td><td>${r.f}</td><td>${r.o}</td><td>${r.mk}</td><td>${r.g}</td></tr>`).join('');
  const ev = (e.ev || []).map(x => `<li><b>${mmss(x.T)}</b><span style="color:${x.c}">${esc(x.x)}</span></li>`).join('') || '<li><span>Nothing taken this time</span></li>';
  const party = (e.party || []).length ? `<div class="hparty"><span>Played with ${e.party.map(p => esc(p.nick)).join(', ')}</span><button type="button" class="go alt" id="histAgain">Play again</button></div>` : '';
  $('histList').innerHTML = `<p class="wsub">${esc(e.map)} · ${mmss(e.len)} · ${['Solo', 'Duo', 'Trio'][e.fmt] || 'Solo'}${e.vsCpu ? ' · vs computers' : ''}${e.streak > 1 ? ` · best streak ${e.streak}` : ''}</p>
    <div class="hscore">${score}${legend}</div>${chart(e)}
    <div class="hcaps"><table class="ctab"><thead><tr><th></th><th class="nm">Captain</th><th>Lv</th><th>Rating</th><th>Kills</th><th>Assists</th><th>Fell</th><th>Objectives</th><th>Army kills</th><th>Gold</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="wsub">Moments</p><ul class="hev">${ev}</ul>${party}`;
  const ag = $('histAgain'); if (ag) ag.addEventListener('click', () => { for (const p of e.party) online.invite(p.id); ag.textContent = 'Invited'; ag.disabled = true; });
  $('histList').scrollTop = 0;
}
export function openHistory() {
  renderList();
  try { online.histGet && ON.up && online.histGet(); } catch (e) { /* offline */ }
}
export function wireHistory(setView) {
  $('histBtn').addEventListener('click', () => { openHistory(); setView('history'); });
  $('histDone').addEventListener('click', () => setView('home'));
  $('histBack').addEventListener('click', () => renderList());
}
