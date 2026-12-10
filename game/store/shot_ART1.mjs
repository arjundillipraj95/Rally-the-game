// (Arjun 10 Dec) the Champions screen's big picture for Hrolf and Otho, framed on them, phone 851x393, to /tmp/art/.
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import { open, frames } from './stage.mjs';
mkdirSync('/tmp/art', { recursive: true });
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 851, 393, { q: '?crown2=1', quality: 'low' });
await page.evaluate(() => document.getElementById('champsBtn').click()); await frames(page, 10);
for (const id of ['hrolf', 'otho']) { await page.evaluate(i => document.querySelector(`.ptile[data-id="${i}"]`).click(), id); await frames(page, 20); await page.waitForTimeout(800); await page.screenshot({ path: `/tmp/art/${id}.png` }); }
await browser.close(); console.log('done');
