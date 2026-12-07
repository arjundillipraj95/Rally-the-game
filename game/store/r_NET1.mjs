// NET1 (P0.11, P0.4): searchers meet their own region first (a lobby from another region only after REGION_WAIT), and
// the battle's host is the player with the best round trip. Talks to the local online service directly.
const URL0 = 'ws://127.0.0.1:8787/ws';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
function phone(name, region, rtt) {
  return new Promise(res => {
    const ws = new WebSocket(URL0 + '?region=' + region), P = { name, ws, msgs: [], me: null, lobby: null, start: null };
    ws.onmessage = ev => { const m = JSON.parse(ev.data); P.msgs.push(m); if (m.t === 'me') { P.me = m; ws.send(JSON.stringify({ t: 'rtt', ms: rtt })); res(P); } if (m.t === 'lobby') P.lobby = m; if (m.t === 'start') P.start = m; };
    ws.onopen = () => ws.send(JSON.stringify({ t: 'hello', nick: name, bv: 'net1test' }));
  });
}
const tag = Math.random().toString(36).slice(2, 6);
const eu1 = await phone('EU1' + tag, 'EU' + tag, 180), eu2 = await phone('EU2' + tag, 'EU' + tag, 40), as1 = await phone('AS1' + tag, 'AS' + tag, 20);
eu1.ws.send(JSON.stringify({ t: 'queue', fmt: 0, wait: 6000 })); await sleep(500);
eu2.ws.send(JSON.stringify({ t: 'queue', fmt: 0, wait: 6000 })); await sleep(300);
as1.ws.send(JSON.stringify({ t: 'queue', fmt: 0, wait: 6000 })); await sleep(800);
ok(eu1.lobby && eu2.lobby && eu1.lobby.room === eu2.lobby.room, `two EU searchers share a lobby (${eu1.lobby && eu1.lobby.room})`);
ok(as1.lobby && as1.lobby.room !== eu1.lobby.room, `an AS searcher gets his own while the EU lobby is fresh (${as1.lobby && as1.lobby.room})`);
await sleep(6500);
ok(eu1.start && eu1.start.host === eu2.me.id, `the EU battle is hosted by the faster phone (rtt 40 over 180): ${eu1.start && eu1.start.host === eu2.me.id}`);
// a lobby that waited past REGION_WAIT takes someone from elsewhere
const as2 = await phone('OC2' + tag, 'OC' + tag, 30), na = await phone('NA' + tag, 'NA' + tag, 30);
as2.ws.send(JSON.stringify({ t: 'queue', fmt: 0, wait: 40000 })); await sleep(16500);
na.ws.send(JSON.stringify({ t: 'queue', fmt: 0, wait: 40000 })); await sleep(800);
ok(na.lobby && as2.lobby && na.lobby.room === as2.lobby.room, 'after 15 s with nobody local, a lobby takes a player from another region');
for (const p of [eu1, eu2, as1, as2, na]) p.ws.close();
console.log(fails ? `${fails} FAILED` : 'ALL OK'); process.exit(fails ? 1 : 0);
