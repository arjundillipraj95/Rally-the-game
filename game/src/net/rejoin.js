// (REJOIN1, Arjun 8 Dec) coming back to an online battle your phone dropped out of. While you play online the battle's
// room, seed and your army are kept on this phone; if the link drops, the app closes or the page reloads, the main
// menu shows "Rejoin battle" for as long as the battle has left, and taking it links up again: the host (or whoever
// took over hosting) gives your army back from the computer that held it. A battle that ended meanwhile shows its
// results. A drop on the same page tries by itself for REJOIN.autoS.
import { REJOIN } from '../config.js';
import { G, bus, matchTime } from '../core/state.js';
import { session } from './session.js';
import { makeP2PRoom } from './p2p.js';
import { clientStart, myPeer } from './netgame.js';
import { champOf } from '../champions/index.js';

const $ = id => document.getElementById(id);
const read = () => { try { const r = JSON.parse(localStorage.getItem(REJOIN.key) || 'null'); return r && r.ends > Date.now() ? r : null; } catch (e) { return null; } };
const write = r => { try { if (r) localStorage.setItem(REJOIN.key, JSON.stringify(r)); else localStorage.removeItem(REJOIN.key); } catch (e) {} };
export const rejoinable = read;
export const forgetRejoin = () => { write(null); paint(); };

// once a second: keep this battle's record while it runs online; forget it when it ends
function keep() {
  const NET = session.NET;
  if (NET && NET.room && G.state === 'play' && G.seed != null) {
    const ch = (() => { try { return champOf(G.myTi).name; } catch (e) { return ''; } })();
    write({ code: NET.name, base: NET.base || NET.name, gen: NET.gen || 0, seed: G.seed, ti: G.myTi, match: !!NET.match, champ: ch, ends: Date.now() + Math.max(0, matchTime() - G.T) * 1000 });
  } else if (G.state === 'end' && NET) write(null);
  paint();
}

let trying = null, autoUntil = 0;
const status = t => { const s = $('rejoinSub'); if (s) s.textContent = t; };
function paint() {
  const b = $('rejoinBtn'); if (!b) return;
  const r = read(), show = !!r && !session.NET && G.state !== 'play';
  b.hidden = !show; if (!show) return;
  b.disabled = !!trying;
  if (!trying) { const s = Math.ceil((r.ends - Date.now()) / 1000); status(`${r.champ ? r.champ + ' · ' : ''}${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} left`); }
}

// the codes the battle may be under now: the last one known, then the hand-overs after it
function codes(r, skip) { const out = skip ? [] : [r.code]; for (let g = r.gen + 1; g <= r.gen + REJOIN.ahead; g++) out.push(r.base + 'H' + g); if (r.gen && !out.includes(r.base)) out.push(r.base); return out; }

async function tryCode(r, code) {
  let room = null; try { room = await makeP2PRoom(code, false); } catch (e) { return null; }
  room.presence({ role: 'player', want: r.ti, rj: 1, nick: session.myNick || 'Captain', ph: 'play', seed: r.seed }).catch(() => {});
  const tEnd = performance.now() + REJOIN.waitS * 1000;
  while (performance.now() < tEnd) {
    const h = room.peers().find(p => p.presence && p.presence.role === 'host'), hp = h && h.presence, me = myPeer(room);
    if (hp && hp.seed === r.seed) {
      if (hp.ph === 'end') return { room, hp, host: h.peer, ended: true, code };
      if (hp.ph === 'play' && hp.seats && me && hp.seats[me] === r.ti) return { room, hp, host: h.peer, code };
    }
    await new Promise(z => setTimeout(z, 300));
  }
  try { room.leave(); } catch (e) {}
  return null;
}

// one go at every code; true when back in the battle (or at its results)
export async function rejoin(skip = false) {
  const r = read(); if (!r || trying || session.NET) return false;
  trying = true; paint(); status('Finding your battle…');
  let got = null; const list = codes(r, skip);
  for (let i = 0; i < list.length && !got; i++) { status(`Finding your battle… ${i + 1}/${list.length}`); got = await tryCode(r, list[i]); if (session.NET) { if (got) got.room.leave(); got = null; break; } }
  trying = null;
  if (!got) { paint(); if (!autoUntil || Date.now() > autoUntil) { status("Can't reach it. Tap to try again"); } return false; }
  const gen = got.code.startsWith(r.base + 'H') ? +got.code.slice(r.base.length + 1) || 0 : 0;
  session.NET = { role: 'client', room: got.room, name: got.code, base: r.base, gen, seats: {}, hostPeer: got.host, want: r.ti, match: r.match };
  ['ovTitle', 'ovBrowse', 'ovEnd', 'ovLobby'].forEach(id => { const e = $(id); if (e) e.hidden = true; });
  G.role = 'client'; G.myTi = r.ti; G.state = 'lobby';
  clientStart(got.hp);
  if (!got.ended) bus.emit('msg', { k: 'back', a: [r.ti] });
  autoUntil = 0; paint();
  return true;
}

// a drop on this page: keep trying by itself for a while (the menu's button shows it)
export async function autoRejoin() {
  if (!read()) return;
  autoUntil = Date.now() + REJOIN.autoS * 1000;
  while (Date.now() < autoUntil && read() && !session.NET) {
    if (await rejoin()) return;
    await new Promise(z => setTimeout(z, 2500));
  }
  autoUntil = 0; paint();
}

// (NET2) this phone stepped down as host: straight back in as a player under the next host
async function afterStepDown() {
  const until = Date.now() + REJOIN.autoS * 1000; status('Switching host…');
  while (Date.now() < until && read() && !session.NET) { if (await rejoin(true)) return; await new Promise(z => setTimeout(z, 1500)); }
  if (!session.NET) bus.emit('stepdownFailed');
}
export function bindRejoin() {
  bus.on('stepdown', afterStepDown);
  const b = $('rejoinBtn'); if (b) b.addEventListener('click', () => { autoUntil = 0; rejoin(); });
  setInterval(keep, 1000); keep();
}
