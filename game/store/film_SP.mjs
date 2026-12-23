// Films specials as the caster sees them (1/60 s steps) and prints what the one hit does. node store/film_SP.mjs champ:slot ... ; OUT, SIDE=1 for a side camera
import { chromium } from 'playwright'; import { mkdirSync, writeFileSync } from 'fs'; import { open } from './stage.mjs';
const OUT = process.env.OUT || '/tmp/sp'; mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
for (const job of process.argv.slice(2)) { const [champ, slot] = job.split(':');
  const p = await open(b, 851, 393, { q: `?crown2=1&roles=1&champ=${champ}&botchamp=titus`, quality: 'high' });
  await p.evaluate(() => { document.querySelector('#segMode button[data-v="crown"]').click(); document.getElementById('goBtn').click(); });
  for (let k = 0; k < 200 && (await p.evaluate(() => window.__fb.G.state)) !== 'play'; k++) await p.evaluate(() => { window.__noRender = true; window.__frame(8); });
  await p.evaluate(async ([slot, side]) => { const F = window.__fb, G = F.G, P = G.player, C = await import('/src/render/camera.js'), stats = await import('/src/champions/stats.js'), S = await import('/src/core/state.js'), A = await import('/src/core/sim/abilities.js'), Sc = await import('/src/render/scene.js'); window.__A = A; window.__cam = Sc.camera;
    const f = G.layout.fields[0]; G.T = Math.max(G.T, 200); for (const s of G.teams) if (s) s.thinkT = 1e9; P.marchT = 0; P.x = f.x; P.z = f.z; P.vx = P.vz = 0; const s = G.teams[P.ti]; s.lvl = 7; stats.applyChamp(P); P.hp = P.max; s.cds = {}; P.face = C.cam.yaw; C.cam.yaw += side ? 1.35 : .25;
    const e = G.teams.findIndex((t, i) => t.active && i !== G.myTi && S.isEnemyTi(i, G.myTi)), u = G.teams[e].leader; for (const o of G.units) if (o !== u && o !== P && !o.neutral) { o.x += 70; o.hidden = true; }
    const D = 4.3; u.mounted = false; u.marchT = 0; u.max = 2000; u.hp = slot === 'ult' && P && S && (S.champId || 1) && window.__hunt ? 100 : 2000; window.__u = u; window.__pin = () => { u.x = P.x + Math.sin(P.face) * D; u.z = P.z + Math.cos(P.face) * D; u.vx = u.vz = 0; u.face = P.face + Math.PI; u.pending = null; u.cd = 9; u.thinkT = 1e9; u.stun = Math.max(u.stun, .05); };
    window.__ev = []; const em = S.bus.emit.bind(S.bus); S.bus.emit = (k, d) => { if (['sfx', 'shake', 'hitstop', 'buzz', 'fxmsg'].includes(k) && window.__rec) window.__ev.push([window.__i, k === 'sfx' ? 's:' + d.name : k === 'fxmsg' ? 'm:' + d.k : k + ':' + (+d).toFixed(2)]); return em(k, d); };
    for (let i = 0; i < 40; i++) { window.__pin(); window.__frame(1); } u.stun = 0; }, [slot, !!process.env.SIDE]);
  if (job === 'sigrun:ult') await p.evaluate(() => { const u = window.__u; u.hp = 300; });
  const r = await p.evaluate(slot => { const P = window.__fb.G.player, u = window.__u; window.__rec = true; window.__i = 0; window.__noRender = false; window.__hp0 = u.hp; return [window.__A.blocked(P.ti, slot), window.__A.useAbility(P.ti, slot, { x: u.x, z: u.z })]; }, slot);
  const T = []; let hitI = -1, x0 = null; const N = slot === 'ult' ? 150 : 100;
  for (let i = 0; i < N; i++) {
    const q = await p.evaluate(([i, hit]) => { const u = window.__u, P = window.__fb.G.player, c = window.__cam; window.__i = i; if (!hit) { const s = u.stun; const px = window.__px || (window.__px = [u.x, u.z]); u.x = px[0]; u.z = px[1]; u.vx = u.vz = 0; u.pending = null; u.cd = 9; } window.__frame(1, 1000 / 60); return { hp: Math.round(u.hp), x: u.x, z: u.z, st: +(u.stun || 0).toFixed(2), jy: +(P.jy || 0).toFixed(2), px: P.x, pz: P.z, cx: c.position.x, cy: c.position.y, cz: c.position.z }; }, [i, hitI >= 0]);
    T.push(q); if (hitI < 0 && q.hp < await p.evaluate(() => window.__hp0)) hitI = i;
    if (i % 3 === 0 || (hitI >= 0 && i - hitI < 8)) await p.screenshot({ path: `${OUT}/${champ}_${slot}_${String(i).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 80, clip: { x: 175, y: 30, width: 500, height: 330 } });
    if (hitI >= 0 && i > hitI + 45) break;
  }
  const h = hitI, H = T[h], mv = []; if (h >= 0) for (let i = Math.max(1, h - 1); i < Math.min(T.length, h + 24); i++) mv.push(+Math.hypot(T[i].x - T[i - 1].x, T[i].z - T[i - 1].z).toFixed(2));
  const ev = await p.evaluate(() => window.__ev); console.log(' stats', JSON.stringify(await p.evaluate(async () => { try { return (await import('/src/render/bodyhit.js')).bodyHitStats; } catch (e) { return 'old code'; } })));
  console.log(`\n${job} fired=${r} contact frame ${h} (${(h / 60).toFixed(2)} s) dmg ${h >= 0 ? T[Math.max(0, h - 1)].hp - H.hp : 0} stun ${H && H.st}\n moved per frame from contact-1: ${mv.join(' ')}\n events: ${ev.map(e => e.join('=')).join(' ').slice(0, 900)}`);
  writeFileSync(`${OUT}/${champ}_${slot}.json`, JSON.stringify({ h, T, ev })); await p.close();
}
await b.close();
