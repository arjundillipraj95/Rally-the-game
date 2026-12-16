// HOME2 look: the home at night under the eclipse, spotlight and smug pose. Phone size. node store/shot_HOME2.mjs [out]
import { chromium } from 'playwright';
const out = process.argv[2] || '/tmp/home2.png';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 851, height: 393 }, deviceScaleFactor: 1 }); const errs = [];
p.on('pageerror', e => errs.push(e.message));
await p.goto('http://127.0.0.1:8766/?fresh=1'); await p.waitForTimeout(9000);
await p.screenshot({ path: out });
if (errs.length) console.log('ERR', errs[0]);
await b.close();
