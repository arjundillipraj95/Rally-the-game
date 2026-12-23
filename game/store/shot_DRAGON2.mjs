// DRAGON1 look, the fight: each god dragon's moves in a battle, at phone size. node store/shot_DRAGON2.mjs [outdir] [gods 0-3] [states] 
import { chromium } from 'playwright'; import { mkdirSync } from 'fs';
import { open, frames } from './stage.mjs';
const dir = process.argv[2] || '/tmp/dragon2', who = (process.argv[3] || '1,0,2,3').split(',').map(Number), only = process.argv[4] ? process.argv[4].split(',') : null; mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const EXTRA = process.argv[5] ? process.argv[5].split(',').map(Number) : []; // (more pictures, so many s after its own attack lands)
const SHOTS = { arrive: [1.5, 2.95, 4.2], idle: [.6], bite: [.4, .62], tail: [.5, .85], breath: [.9, 1.5], sign: [1.1], sig: [], dead: [.7, 1.5, 2.6] };
for (const c of who) { SHOTS.sig = c === 1 || c === 2 ? [.3] : [.9, 1.9];
  const p = await open(b, 851, 393, { q: '?crown2=1&champ=titus' }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text().slice(0, 700)));
  await p.evaluate(() => { window.__noRender = true; }); await p.click('#segMode button[data-v="crown"]'); await p.evaluate(async () => { const H = await import('/src/app/home.js'), S = (await import('/src/app/state.js')).S; S.noIntro = true; H.soloStart({ al: [0, 1, 2, 3] }); }); await frames(p, 2);
  await p.evaluate(async c => { const S = { ...await import('/src/core/sim.js'), ...await import('/src/core/sim/dragon.js') }, st8 = await import('/src/core/state.js'), { G } = window.__fb, me = G.teams[G.myTi].leader, R = await import('/src/render/dragon.js'), Cm = await import('/src/render/camera.js'); await R.loadDragon();
    window.T = { S, G, me, Cm, c, at: [0, 13], set(st) { const d = S.dragonOf(); Object.assign(d, { biteT: 1e9, tailT: 1e9, breathT: 1e9 }); if (st) { d.st = st; d.t0 = G.T; d.done = false; d.hitS = new Set(); d.aa = d.face; } return d; },
      step() { window.__frame(1); for (const u of G.units) if (!u.neutral && u !== me && !T.with?.includes(u)) { u.x = 75; u.z = 75; } me.x = T.at[0]; me.z = T.at[1]; me.hp = me.max; const d = S.dragonOf(); if (T.with) T.with.forEach((u, i) => { u.dead = false; u.hp = u.max; const q = [[5, 7], [-7, 5]][i]; u.x = q[0]; u.z = q[1]; }); if (d && d.st !== 'arrive') d.sigN = 9; if (Cm.cam) { Cm.cam.yaw = T.yaw ?? Math.PI; } } };
    G.T = 478.9; const S2 = await import('/src/core/sim/crown2.js'); G.c2.kills = { [G.ALLY[c]]: { 99: 90 } }; for (const id of ['tipBox', 'coach']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } void S2; const foe = G.teams.find(s => s && s.active && G.ALLY[s.leader.ti % 4] !== G.ALLY[me.ti % 4]); T.with = G.teams.filter(s => s && s.leader && s.leader !== me).slice(0, 2).map(s => s.leader); void foe; }, c);
  const run = async (n, t) => { // till dragon state n has run t seconds, then a picture
    await p.evaluate(([n, t]) => { const { G } = T; for (let i = 0; i < 400; i++) { T.step(); const d = T.S.dragonOf(); if (d && T.c != null) { if (d.c !== T.c) { d.c = T.c; d.a = G.ALLY[T.c]; d.units[0].ti = 16 + T.c; if (G.ALLY[T.me.ti % 4] === d.a) T.own = 1; } } if (d && d.st === n && G.T - d.t0 >= t - .02) break; } }, [n, t]);
    await p.evaluate(() => { window.__noRender = false; window.__frame(1); window.__noRender = true; }); await p.screenshot({ path: `${dir}/${c}_${n}_${t.toFixed(2)}.jpg`, type: 'jpeg', quality: 86, timeout: 120000 }); };
  if (!only || only.includes('arrive')) { await p.evaluate(() => { T.at = [0, 40]; }); for (const t of SHOTS.arrive) await run('arrive', t); }
  await p.evaluate(() => { for (let i = 0; i < 400; i++) { T.step(); const d = T.S.dragonOf(); if (d && d.c !== T.c) { d.c = T.c; d.a = T.G.ALLY[T.c]; d.units[0].ti = 16 + T.c; } if (d && d.st === 'idle') break; } T.at = [0, 12]; T.set('idle').face = 0; for (let i = 0; i < 20; i++) T.step(); });
  for (const n of ['idle', 'bite', 'tail', 'breath', 'sign', 'dead']) { const ks = n === 'sign' ? ['sign', 'sig'] : [n]; if (only && !ks.some(k => only.includes(k))) continue;
    await p.evaluate(n => { const d = T.set(n === 'dead' ? 'idle' : n); d.face = n === 'tail' ? Math.PI : 0; d.aa = d.face; d.foe = T.me; T.at = n === 'tail' ? [0, 10] : n === 'bite' ? [0, 8] : [0, 13]; if (n === 'sign') Object.assign(d, { sa: .4, marks: d.c === 1 ? [[0, 12], [9, 8], [-9, 9], [16, -4], [-16, -3], [6, 20], [-8, 19], [3, -14], [-9, -14]] : [] }); if (n === 'dead') { const u = d.units[0]; T.S.dieDragon(u, T.me); } }, n);
    for (const k of ks) for (const t of SHOTS[k]) await run(k, t);
    if (n === 'sign') for (const t of EXTRA) { await p.evaluate(t => { const d = T.S.dragonOf(); while (T.G.T - d.sigT < t) T.step(); window.__noRender = false; window.__frame(1); window.__noRender = true; }, t); await p.screenshot({ path: `${dir}/${c}_after_${t.toFixed(2)}.jpg`, type: 'jpeg', quality: 86, timeout: 120000 }); }
    await p.evaluate(() => { for (let i = 0; i < 90; i++) T.step(); }); }
  await p.close(); console.log('god', c, 'done'); }
await b.close();
