// AIM2 aiming specials (Arjun 28 Nov): the ✕ shows while aiming and a release on it fires nothing; a look-drag while
// aiming leaves the camera alone; a Ram tap goes at an enemy champion in reach; Testudo's drag shows the army band;
// Arrow storm's drag shows its reach ring; the army button sits in the right-hand arc. Shots to /tmp/aim2/. From game/.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
import fs from 'fs';
fs.mkdirSync('/tmp/aim2', { recursive: true });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });

async function start(champ) {
  const page = await open(browser, 851, 393, { q: `?crown2=1&champ=${champ}&botchamp=titus`, quality: 'low' });
  await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 4);
  await page.evaluate(async () => { const F = window.__fb, { G } = F, L = await import('/src/core/sim/levels.js'), p = G.player;
    L.gainXp(G.myTi, 3000, 't'); G.T = 40; F.step(1); G.teams[G.myTi].rally = 100; p.hp = p.max = 1e6;
    for (let i = 0; i < 120; i++) { p.x += Math.sin(p.face) * .1; p.z += Math.cos(p.face) * .1; } window.__aim.cam.yaw = p.face; window.__frame(30); });
  return page;
}
const mid = async (page, sel) => { const b = await page.locator(sel).boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, b }; };
const shown = page => page.evaluate(() => window.__aim.shown());

{ // Titus
  const page = await start('titus');
  const army = await mid(page, '#armyBtn'), ult = await mid(page, '#ab3');
  ok(army.b.x > 700 && army.y < ult.y, `army button in the right arc, above the ult (${Math.round(army.x)},${Math.round(army.y)} vs ult ${Math.round(ult.x)},${Math.round(ult.y)})`);
  // drag Testudo: the band
  await page.mouse.move(army.x, army.y); await page.mouse.down(); await page.mouse.move(army.x - 20, army.y - 80, { steps: 6 }); await frames(page, 3);
  let s = await shown(page); ok(s.band > 0 && s.x, `Testudo drag shows the army band (${s.band} m wide) and the ✕`);
  await page.screenshot({ path: '/tmp/aim2/testudo.png' });
  await page.mouse.move(army.x, army.y + 10, { steps: 3 }); await page.mouse.up(); await frames(page, 2);
  // Ram: drag onto the ✕ and let go: nothing fires, no recharge
  const ram = await mid(page, '#ab1');
  await page.mouse.move(ram.x, ram.y); await page.mouse.down(); await page.mouse.move(ram.x - 10, ram.y - 90, { steps: 6 }); await frames(page, 3);
  await page.screenshot({ path: '/tmp/aim2/ram.png' });
  const xb = await mid(page, '#aimX'); await page.mouse.move(xb.x, xb.y, { steps: 6 }); await frames(page, 2);
  const hot = await page.evaluate(() => document.getElementById('aimX').classList.contains('hot'));
  await page.screenshot({ path: '/tmp/aim2/cancel.png' });
  await page.mouse.up(); await frames(page, 3);
  const cd = await page.evaluate(async () => { const A = await import('/src/core/sim/abilities.js'); return A.cdLeft(window.__fb.G.myTi, 'sp1'); });
  ok(hot && cd <= 0, `release on the ✕ cancels the Ram (lit ${hot}, recharge ${cd.toFixed(2)})`);
  ok(!(await shown(page)).x, 'the ✕ hides after');
  // the camera stays still while aiming: a second finger's look-drag
  const yaw0 = await page.evaluate(() => window.__aim.cam.yaw);
  await page.mouse.move(ram.x, ram.y); await page.mouse.down(); await page.mouse.move(ram.x - 5, ram.y - 40, { steps: 3 }); await frames(page, 2);
  await page.evaluate(() => { const t = document.getElementById('touch'), ev = (type, x) => t.dispatchEvent(new PointerEvent(type, { pointerId: 7, clientX: x, clientY: 150, bubbles: true, pointerType: 'touch' }));
    ev('pointerdown', 500); ev('pointermove', 560); ev('pointermove', 620); ev('pointerup', 620); });
  await frames(page, 2);
  const yaw1 = await page.evaluate(() => window.__aim.cam.yaw);
  ok(Math.abs(yaw1 - yaw0) < 1e-6, `look-drag while aiming leaves the camera (${yaw0.toFixed(3)} -> ${yaw1.toFixed(3)})`);
  await page.mouse.move(ram.x, ram.y, { steps: 3 }); await page.mouse.up(); await frames(page, 2);
  // a Ram tap goes at an enemy champion in reach
  const r = await page.evaluate(async () => { const { G } = window.__fb, st = await import('/src/core/state.js'), B = await import('/src/champions/blocks.js'), A = await import('/src/core/sim/abilities.js'), p = G.player;
    const foe = G.units.find(o => o.leader && !o.dead && st.isEnemy(o, p)); const side = p.face + Math.PI / 2; foe.x = p.x + Math.sin(side) * 3; foe.z = p.z + Math.cos(side) * 3;
    const at = B.aimOf(p, A.slotDef(G.myTi, 'sp1')); return { hit: at.u === foe, d: Math.hypot(at.x - foe.x, at.z - foe.z) }; });
  ok(r.hit, `Ram tap aims at the enemy champion beside him (${r.d.toFixed(2)} m off)`);
  await page.close();
}
{ // Devi: Arrow storm, a circle with its reach ring
  const page = await start('devi');
  const army = await mid(page, '#armyBtn');
  await page.mouse.move(army.x, army.y); await page.mouse.down(); await page.mouse.move(army.x - 30, army.y - 90, { steps: 6 }); await frames(page, 3);
  const s = await shown(page); ok(s.ring && s.reach && !s.band, `Arrow storm drag: landing circle and reach ring (ring ${s.ring}, reach ${s.reach})`);
  await page.screenshot({ path: '/tmp/aim2/storm.png' });
  await page.mouse.move(army.x, army.y, { steps: 3 }); await page.mouse.up();
  await page.close();
}
await browser.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
