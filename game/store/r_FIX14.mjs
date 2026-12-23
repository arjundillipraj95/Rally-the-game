// FIX14: the host's phone leaves and another takes the battle over (core/sim/match.js adoptBattle): the mountain's neutral
// men are still neutral, at their posts and fightable, and the hound goes on where it was. (node store/r_FIX14.mjs)
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
async function battle() {
  const p = await open(br, 640, 360, { q: (process.env.Q ?? '?crown2=1') + '&champ=titus' });
  await p.evaluate(() => { window.__noRender = true; });
  await p.click('#segMode button[data-v="crown"]'); await p.click('#goBtn'); await frames(p, 2);
  await p.evaluate(async () => {
    const S = { ...await import('/src/core/sim.js'), ...await import('/src/core/sim/hound.js'), ...await import('/src/core/sim/melee.js'), ...await import('/src/core/sim/army.js'), ...await import('/src/core/sim/match.js') }, C = await import('/src/config.js'), st8 = await import('/src/core/state.js'), W = await import('/src/core/world.js'); const { G } = window.__fb, me = G.player;
    window.__msgs = []; st8.bus.on('msg', m => window.__msgs.push([m.k, ...(m.a || [])]));
    const T = window.T = { S, C, G, me, st8, H: C.HOUND, W, near: new Set([me]), at: null, b: () => S.houndOf(),
      // n steps; everybody but those in `near` is kept out of the way; me stands at T.at ([x, z] or f(b))
      step(n = 1, each) { for (let i = 0; i < n; i++) { for (const u of G.units) if (!u.neutral && !T.near.has(u)) { u.x = 70; u.z = 70; } const b = T.b(); if (T.at) { const q = typeof T.at === 'function' ? T.at(b) : T.at; me.x = q[0]; me.z = q[1]; } me.hp = me.max; window.__fb.step(1); if (each && each(T.b()) === false) return i; } return n; },
      till(st, max = 900) { let ok = false; T.step(max, b => b && b.st === st ? (ok = true, false) : undefined); return ok; },
      idle(b) { b.st = 'idle'; b.t0 = G.T; b.biteT = b.pounceT = b.chargeT = G.T + 999; } };
  });
  return p;
}
let p = await battle();

const r = await p.evaluate(() => { const { S, G } = T, o = {}; const neu = () => G.units.filter(u => u.ti === 12 && !u.dead), count = () => [neu().length, neu().filter(u => u.neutral && u.post && u.post.units[u.pk] === u).length];
  G.T = 299.5; T.at = [60, 60]; T.till('idle', 300); const b = T.b(); b.units[0].hp = 4000; T.till('howl', 60); T.till('idle', 200); T.at = b => [b.x + 9, b.z]; T.idle(b); b.pounceT = 0; T.till('crouch', 60);
  const camp = G.c2.breaks.find(x => x.kind === 'camp'); for (const u of camp.units) if (u) { u.dead = true; u.deadT = 9; } T.step(1); o.before = count(); o.hp = Math.round(b.units[0].hp); camp.back = 0;
  S.adoptBattle(); T.me = G.player; T.near = new Set([G.player]); o.after = count(); o.hp2 = Math.round(b.units[0].hp); o.camp = Math.round(camp.back - G.T); o.ids = new Set(G.units.map(u => u.id)).size === G.units.length; o.uid = G.uid;
  const me = G.player, go = (x, z, n, me = G.player) => { for (let i = 0; i < n; i++) { for (const u of G.units) if (!u.neutral && u !== me) { u.x = 70; u.z = 70; } me.x = x(); me.z = z(); me.hp = me.max; window.__fb.step(1); if (me.hp < me.max) o.hurt = (o.hurt || 0) + 1; } };
  const post = G.c2.breaks.find(x => x.kind === 'camp' && x.n > 0), man = post.units.find(u => u && !u.dead); const mx = man.px + 1.6, mz = man.pz; go(() => mx, () => mz, 240); o.awake = post.awake; o.campHurt = o.hurt || 0; o.hurt = 0; const n0 = post.n; S.hit(me, man, 1, { fixed: 900 }); window.__fb.step(2); o.fell = man.dead && post.n === n0 - 1;
  const foe = G.teams.map(s => s.leader).find(l => l && !l.dead && l !== me); const seen = new Set(); for (let k = 0; k < 40; k++) { go(() => b.x * .5 + 3, () => b.z * .5 + 7, 10, foe); seen.add(b.st); } o.seen = [...seen]; o.by = o.hurt || 0; o.hurt = 0;
  return o; });
console.log(JSON.stringify(r));
ok(r.before[0] > 60 && r.after[0] === r.before[0] && r.after[1] === r.before[0], `every neutral man still at his post (${r.after[1]} of ${r.before[0]})`);
ok(r.hp2 === r.hp, `the hound keeps its health (${r.hp} / ${r.hp2})`); ok(r.ids && r.uid < 900000, 'no two men share an id');
ok(r.seen.length > 2 && r.by > 0, `it fights on (${r.seen.join(', ')})`); ok(r.campHurt > 0 && r.fell, "a camp's men fight and fall as before"); ok(r.camp > 10, `a cleared camp fills again in ${r.camp} s`);
await br.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
