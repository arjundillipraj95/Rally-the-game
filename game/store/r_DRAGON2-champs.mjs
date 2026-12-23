// DRAGON1: every champion can hurt it: the basic attack and each ability, from where he'd stand. (node store/r_DRAGON2-champs.mjs)
import { chromium } from 'playwright'; import { open, frames } from './stage.mjs';
const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); let fails = 0;
for (const id of (process.argv[2] || 'titus,devi,sigrun,hrolf,otho').split(',')) {
  const p = await open(br, 640, 360, { q: '?crown2=1&champ=' + id }); p.on('pageerror', e => { console.log('ERR', e.message); fails++; }); await p.evaluate(() => { window.__noRender = true; }); await p.click('#segMode button[data-v="crown"]');
  await p.evaluate(async () => { const H = await import('/src/app/home.js'), S = (await import('/src/app/state.js')).S; S.noIntro = true; H.soloStart({ al: [0, 1, 2, 3] }); }); await frames(p, 2);
  const r = await p.evaluate(async () => { const S = { ...await import('/src/core/sim.js'), ...await import('/src/core/sim/abilities.js'), ...await import('/src/core/sim/captain.js') }, Ch = await import('/src/champions/index.js'), { G } = window.__fb, ti = G.myTi, W = await import('/src/core/world.js'); G.c2.kills = { [G.ALLY[1]]: { 0: 60 } }; G.T = 479.9; const out = {};
    const me = () => G.teams[ti].leader, step = (n, hold) => { for (let i = 0; i < n; i++) { const m = me(); for (const u of G.units) if (!u.neutral && u !== m) { u.x = 75; u.z = 75; } if (hold) { m.x = hold[0]; m.z = hold[1]; m.vx = m.vz = 0; } m.hp = m.max; m.stun = 0; m.dead = false; m.mounted = false; m.face = Math.atan2(-m.x, -m.z); const b = S.dragonOf(); if (b && b.st !== 'arrive') Object.assign(b, { st: 'idle', t0: G.T, biteT: 1e9, tailT: 1e9, breathT: 1e9, sigN: 9 }); window.__fb.step(1); } };
    step(190, [50, 50]); const b = S.dragonOf(), t = G.teams[ti]; t.lvl = 10; me().lvl = 10; const d = Ch.champOf(ti); const near = d.ranged ? 14 : 6;
    const run = f => { step(40, [near, 0]); b.hp = b.units[0].hp = b.max; const h = b.hp; f(); step(120); return Math.round(h - b.hp); };
    out.basic = run(() => { S.captainAttack(me()); });
    for (const s of S.SLOTS.filter(k => S.slotDef(ti, k))) { out[s] = run(() => { t.cds = {}; t.lvl = 10; t.level = 10; t.rally = 100; const m = me(); if (m.scutum) m.scutum = null; out[s + '?'] = S.blocked(ti, s) || S.useAbility(ti, s, { x: 0, z: 0 }); }); }
    return out; });
  console.log(id, JSON.stringify(r)); if (!(r.basic > 0)) fails++; await p.close(); }
await br.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
