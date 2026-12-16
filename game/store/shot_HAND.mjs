// HAND1 (dev): close-ups of a body's hand in its model pose, 8 views -> PNG. For measuring a new body's hands for
// tools/models/hands.mjs. Needs the dev server. node store/shot_HAND.mjs <body> <Right|Left> <out.png> ['(b)=>window.curl(side,f1,f2,t1,t2)']
// env PAINT=J colours the hand bones' skin; PAINT='<fn([a,f,u],w)->[r,g,b]>' colours by place; OFF='[x,y,z]' moves the view, OFF=auto centres it on the hand; HALF=.15 widens it (metres).
import { chromium } from 'playwright';
import fs from 'fs';
const [f = 'titus_anim', s = 'Right', out = '/tmp/hv.png', pose = ''] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1200, height: 600 } });
p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://127.0.0.1:8766/dev/handview.html?f=${f}&s=${s}&half=${process.env.HALF || ''}`); await p.waitForFunction(() => window.ready, null, { timeout: 30000 });
if (process.env.PAINT === 'J') await p.evaluate(() => window.paintJ()); else if (process.env.PAINT) await p.evaluate(src => window.paint(eval(src)), process.env.PAINT); await p.evaluate(o => { window.V = [[0,0,1],[0,0,-1],[0,1,.001],[0,-1,.001],[-1,0,0],[1,0,0],[-1,.5,1],[-1,-.5,-1]]; window.OFF = o === 'auto' ? o : JSON.parse(o); window.HALF = +(new URLSearchParams(location.search).get('half')) || .11; }, process.env.OFF || '[0,0,0]'); const u = await p.evaluate(src => window.shoot(src ? eval(src) : null), pose);
fs.writeFileSync(out, Buffer.from(u.split(',')[1], 'base64')); await b.close();
