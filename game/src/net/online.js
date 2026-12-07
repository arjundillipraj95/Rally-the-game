// The game's side of Rally online (see /online): your guest account, friends, party and matchmaking.
// One WebSocket to the online service; it reconnects on its own. Everything here is optional: with no
// service reachable the game plays as before (PLAY against computers, private battles by code).
import { bus } from '../core/state.js';
import { session } from './session.js';
import { BUILD } from './version.js';

export const ON = { url: null, ws: null, up: false, me: null, friends: [], reqs: [], party: null, vp: null, lobby: null, start: null, tries: 0 };
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
let helloExtra = () => ({});

// where the service lives: ?online=… (dev), else online.json next to the game (written when it's deployed)
async function findUrl() {
  const q = new URLSearchParams(location.search).get('online'); if (q) return q;
  if (window.__ONLINE_URL) return window.__ONLINE_URL;
  try { const r = await fetch('./online.json', { cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (j && j.url) return j.url; } } catch (e) {}
  return null;
}
export async function startOnline(extra) {
  if (extra) helloExtra = extra;
  ON.url = await findUrl(); if (!ON.url) { bus.emit('online', { k: 'off' }); return; }
  connect();
}
const REGION_Q = (() => { try { return new URLSearchParams(location.search).get('region') || ''; } catch (e) { return ''; } })(); // (NET1: tests only; a local service honours it)
function connect() {
  let ws; try { ws = new WebSocket(ON.url.replace(/^http/, 'ws').replace(/\/$/, '') + '/ws' + (REGION_Q ? '?region=' + encodeURIComponent(REGION_Q) : '')); } catch (e) { return retry(); }
  ON.ws = ws;
  ws.onopen = () => { ON.tries = 0; send({ t: 'hello', id: store.get('rally-acct'), key: store.get('rally-key'), nick: session.myNick || '', bv: BUILD, ...helloExtra() }); }; // (P0.7b: bv, the service only matches phones on one build)
  ws.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; } onMsg(m); };
  ws.onclose = () => { const was = ON.up; ON.up = false; ON.ws = null; if (was) bus.emit('online', { k: 'down' }); retry(); };
  ws.onerror = () => { try { ws.close(); } catch (e) {} };
}
function retry() { ON.tries++; setTimeout(connect, Math.min(30e3, 1500 * 2 ** Math.min(5, ON.tries))); }
export function send(m) { if (ON.ws && ON.ws.readyState === 1) { ON.ws.send(JSON.stringify(m)); return true; } return false; }

// (NET1, P0.4) round trip to the Hub every few seconds; the median of the last five goes up, so the best-connected
// phone in a battle can host it
const RTT = { every: 4000, keep: 5, reads: [], timer: null };
function rttTick() { if (!ON.up) return; send({ t: 'ping', at: performance.now() }); }
function onPong(at) {
  if (typeof at !== 'number') return; RTT.reads.push(performance.now() - at); if (RTT.reads.length > RTT.keep) RTT.reads.shift();
  const a = [...RTT.reads].sort((x, y) => x - y); ON.rtt = Math.round(a[a.length >> 1]); send({ t: 'rtt', ms: ON.rtt });
}
function onMsg(m) {
  if (m.t === 'pong') return onPong(m.at);
  switch (m.t) {
    case 'me': if (!RTT.timer) RTT.timer = setInterval(rttTick, RTT.every); RTT.reads.length = 0; setTimeout(rttTick, 300); ON.me = m; ON.up = true; store.set('rally-acct', m.id); store.set('rally-key', m.key); if (ON.vp) send({ t: 'voice', vp: ON.vp }); break; // (party voice: the Hub forgets it on a reconnect)
    case 'friends': ON.friends = m.list || []; ON.reqs = m.reqs || []; break;
    case 'party': ON.party = m.id ? m : null; break;
    case 'lobby': ON.lobby = m.room ? m : null; break;
    case 'start': ON.lobby = null; ON.start = m; break;
  }
  bus.emit('online', { k: m.t, m });
}
// the calls the home screen makes
export const online = {
  nick: n => send({ t: 'nick', nick: n }), look: l => send({ t: 'look', look: l }), ch: (main, backup) => send({ t: 'ch', ch: main, bk: backup || '' }), pick: id => send({ t: 'pick', ch: id }), // (LOBBY2: this battle's champion) // (MENU4)
  addFriend: code => send({ t: 'friendAdd', code }), accept: id => send({ t: 'friendAccept', id }), decline: id => send({ t: 'friendDecline', id }), remove: id => send({ t: 'friendRemove', id }),
  invite: id => send({ t: 'invite', id }), acceptInvite: from => send({ t: 'accept', from }), join: id => send({ t: 'join', id }), leaveParty: () => send({ t: 'partyLeave' }), kick: id => send({ t: 'partyKick', id }), voice: vp => { ON.vp = vp; send({ t: 'voice', vp }); },
  queue: fmt => send({ t: 'queue', fmt, wait: window.__testLobbyWait }), // (wait: tests only, a local service honours it)
  lane: lane => send({ t: 'lane', lane }), ready: r => send({ t: 'ready', ready: !!r }), seat: (c, k, leave) => send({ t: 'seat', c, k, leave: !!leave }), // (F2 lobby picks)
  cancel: () => send({ t: 'cancel' }), battleOver: () => send({ t: 'battleOver' }), quit: () => send({ t: 'quit' }), crowns: c => send({ t: 'crowns', crowns: c }),
  relay: (to, d) => send({ t: 'relay', to, d }),
  hist: rec => send({ t: 'hist', d: JSON.stringify(rec) }), histGet: () => send({ t: 'histGet' }), // (HIST1: your battle history on your account)
  report: d => send({ t: 'report', ...d }), perf: d => send({ t: 'perf', ...d }), // (the admin numbers: a battle's summary, a phone's health)
};
export const isLeader = () => !ON.party || ON.party.leader === (ON.me && ON.me.id);
