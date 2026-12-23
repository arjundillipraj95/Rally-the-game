// Before/after clips of a hit from the caster's play camera: every 1/60 s frame saved as JPEG for ffmpeg.
//   OUT=/tmp/clip/new node store/clip_HIT4.mjs titus:sp1 titus:ult hrolf:sp1 titus:basic      (PORT: another dev server, e.g. an older copy)
import { chromium } from 'playwright'; import { mkdirSync } from 'fs'; import { open } from './stage.mjs';
const OUT = process.env.OUT || '/tmp/clip'; const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
const LEN = { sp1: 92, ult: 158, basic: 150 };
for (const job of process.argv.slice(2)) { const [champ, slot] = job.split(':'), dir = `${OUT}/${champ}_${slot}`; mkdirSync(dir, { recursive: true });
  const p = await open(b, 851, 393, { q: `?crown2=1&roles=1&champ=${champ}&botchamp=titus`, quality: 'high' });
  await p.evaluate(() => { window.__noRender = true; document.querySelector('#segMode button[data-v="crown"]').click(); document.getElementById('goBtn').click(); });
  for (let k = 0; k < 200 && (await p.evaluate(() => window.__fb.G.state)) !== 'play'; k++) await p.evaluate(() => window.__frame(8));
  await p.evaluate(async slot => { const F = window.__fb, G = F.G, P = G.player, C = await import('/src/render/camera.js'), stats = await import('/src/champions/stats.js'), S = await import('/src/core/state.js'); window.__A = await import('/src/core/sim/abilities.js'); window.__cap = await import('/src/core/sim/captain.js');
    const f = G.layout.fields[0]; G.T = Math.max(G.T, 200); for (const s of G.teams) if (s) s.thinkT = 1e9; P.marchT = 0; P.x = f.x; P.z = f.z; const s = G.teams[P.ti]; s.lvl = 7; stats.applyChamp(P); P.hp = P.max; s.cds = {}; P.face = C.cam.yaw; const A = P.face;
    const e = G.teams.findIndex((t, i) => t.active && i !== G.myTi && S.isEnemyTi(i, G.myTi)), u = G.teams[e].leader; for (const o of G.units) if (o !== u && o !== P && !o.neutral) { o.x += 90; o.hidden = true; }
    u.mounted = false; u.marchT = 0; u.iframeT = u.shieldT = P.iframeT = P.shieldT = 0; u.max = u.hp = 2000; const D = slot === 'basic' ? 1.75 : 4.3, side = slot === 'basic' ? .35 : 0; window.__u = u; window.__home = [P.x + Math.sin(A + side) * D, P.z + Math.cos(A + side) * D]; window.__sl = slot; window.__n = 0; window.__free = false; window.__A0 = A + side;
    window.__hold = () => { u.x = window.__home[0]; u.z = window.__home[1]; u.vx = u.vz = 0; u.pending = null; u.cd = 9; u.stun = 0; u.face = window.__A0 + Math.PI; };
    { const s = document.createElement('style'); s.textContent = '#fightTip{display:none!important}'; document.head.append(s); } u.duelAskT = 1e9; u.horseCd = 99; if (slot === 'basic') C.cam.yaw = A - .95; const RND = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77); Math.random = RND; G.duels = []; for (let i = 0; i < 100; i++) { window.__hold(); u.horseCd = 99; u.summon = null; window.__frame(1, 1000 / 60); } window.__noRender = false; window.__hp0 = u.hp; }, slot);
  for (let i = 0; i < LEN[slot]; i++) {
    await p.evaluate(i => { const F = window.__fb, G = F.G, P = G.player, u = window.__u, sl = window.__sl; G.duels = []; P.duelId = u.duelId = 0; u.duelAskT = 1e9; u.horseCd = 99; u.summon = null; u.cd = 9; u.pending = null; u.foe = null;
      if (sl === 'basic') { if (i >= 10 && window.__n < 3 && P.cd <= 0 && !(P.swing > 0)) { P.face = window.__A0; window.__cap.captainAttack(P); window.__n++; } if (!(u.hp < window.__hp0)) window.__hold(); window.__hp0 = u.hp; P.vx *= .5; P.vz *= .5; if (i % 1 === 0 && Math.hypot(u.x - P.x, u.z - P.z) > 2.2) { u.x += (window.__home[0] - u.x) * .1; u.z += (window.__home[1] - u.z) * .1; } }
      else { if (i === 8) window.__A.useAbility(P.ti, sl, { x: u.x, z: u.z }); if (!window.__free) { if (u.hp < window.__hp0) window.__free = true; else window.__hold(); } }
      window.__frame(1, 1000 / 60); }, i);
    await p.screenshot({ path: `${dir}/${String(i).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 88 });
  }
  console.log(job, 'done'); await p.close(); }
await b.close();
