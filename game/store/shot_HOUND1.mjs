// HOUND1 look: the Gatehound's moves in the arena at their beats, from the play camera (851x393) and from two fixed sides.
// node store/shot_HOUND1.mjs [outdir] [only]
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import { open, frames } from './stage.mjs';
const dir = process.argv[2] || '/tmp/hound1', only = process.argv[3]; mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await open(b, 851, 393, { q: '?crown2=1&champ=titus', quality: 'high' }); p.on('pageerror', e => console.log('ERR', e.message));
await p.click('#segMode button[data-v="crown"]'); await p.click('#goBtn'); await frames(p, 20);
await p.evaluate(() => { window.__fb.G.T = 299; }); await frames(p, 40); await p.evaluate(() => { window.__fb.G.T = 306; }); await frames(p, 130); await p.waitForTimeout(2500);
await p.evaluate(async () => { const { G } = window.__fb, S = await import('/src/core/sim.js'), b = S.houndOf(), me = G.player; for (const u of G.units) if (u !== me && !u.neutral && Math.hypot(u.x, u.z) < 60) { u.x *= 3; u.z *= 3; } me.x = b.x + 7; me.z = 0; me.max = me.hp = 9e4; });
const SETS = [['idle', 1], ['bite', .3], ['bite', .45], ['crouch', .7], ['leap', .25], ['land', .1], ['howl', 1.4], ['scrape', .8], ['charge', .5], ['dazed', 1.2], ['dead', 2]];
let n = 0; for (const [st, at] of SETS) { n++; if (only && only !== st) continue;
  await p.evaluate(async ([st, at]) => { const { G } = window.__fb, S = await import('/src/core/sim.js'), M = await import('/src/render/hound.js'), b = S.houndOf(), u = b.units[0], me = G.player, F = Math.PI / 2;
    Object.assign(b, { x: 14, z: 0, face: F, rage: ['howl', 'scrape', 'charge', 'dazed'].includes(st), aa: F, ax: st === 'scrape' || st === 'charge' ? 28 : 21, az: 0, len: 14, sx: 14, sz: 0, hitS: new Set([me]), howled: true, bit: true, st, hp: st === 'dead' ? 0 : b.rage ? 5000 : 9000 }); if (st === 'charge') { b.x = 14; }
    Object.assign(u, { x: b.x, z: 0, face: F, hp: Math.max(1, b.hp) }); Object.assign(me, { x: 22.5, z: 1.5, face: -F, mounted: false }); (await import('/src/render/camera.js')).cam.yaw = -F;
    const t = G.T; for (let i = 0; i < 40; i++) { b.t0 = G.T - Math.min(at, .02 + at * i / 34); M.drawHound(1 / 40); } b.t0 = G.T - at; }, [st, at]);
  const cams = { play: null, side: [16, 0, 13, 17, 0, 0], front: [25, 0, 6.5, 14, 0, 0] };
  for (const [k, c] of Object.entries(cams)) { await p.evaluate(async c => { const W = await import('/src/core/world.js'), y = W.groundY(14, 0); window.__camAt = c ? [c[0], y + 3.4, c[2], c[3], y + 1.9, c[5]] : null; const { G } = window.__fb, me = G.player, S = await import('/src/core/sim.js'), b = S.houndOf(), at = G.T - b.t0, C = await import('/src/render/camera.js'); if (!c) for (let i = 0; i < 160; i++) C.followCamera(1 / 30); for (let i = 0; i < 6; i++) { me.x = 22.5; me.z = 1.5; me.hp = me.max; b.t0 = G.T - at; window.__frame(1, c ? .0001 : .0001); b.t0 = G.T - at; } }, c); await p.screenshot({ path: `${dir}/${String(n).padStart(2, '0')}_${st}${at}_${k}.jpg`, type: 'jpeg', quality: 85 }); }
}
await b.close();
