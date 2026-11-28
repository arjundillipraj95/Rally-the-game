// P0.7b: which build this phone runs, and whether a newer one is out. Phones only ever play a battle with
// phones on the same build (online service, lobby, late join); a stale phone is offered an update on the menus.
import { G } from '../core/state.js';

/* global __BUILD__ */
const stamp = typeof __BUILD__ === 'string' ? __BUILD__ : 'dev';
// tests only: ?bv=… pretends to be another build (the dev server is always 'dev')
const fake = import.meta.env.DEV ? new URLSearchParams(location.search).get('bv') : null;
export const BUILD = fake || stamp;
export const sameBuild = bv => (bv || '') === BUILD;

let newer = null, bar = null, lastAt = 0;
export const updateWaiting = () => newer;

// the newest build on the site, or null (no file, offline, the dev server, or it's ours)
export async function checkUpdate() {
  if (BUILD === 'dev' && !(import.meta.env.DEV && window.__testNewer)) return null;
  lastAt = Date.now();
  let v = import.meta.env.DEV ? window.__testNewer || null : null;
  if (!v) try { const r = await fetch('./version.json', { cache: 'no-store' }); if (r.ok) v = String((await r.json()).v || '') || null; } catch (e) {}
  if (v && v !== BUILD) { newer = v; showBar(); }
  return newer;
}
// reload into the newest build, keeping the URL's options (a new ?v= so no cache hands back the old page)
export function updateNow(v = newer) {
  const q = new URLSearchParams(location.search); q.set('v', v || String(Date.now())); q.delete('bv');
  location.replace(location.pathname + '?' + q.toString() + location.hash);
}
const onMenus = () => G.state !== 'play' && G.state !== 'lobby'; // (never in a battle: shown back on the menus)
function showBar() {
  if (!bar) {
    bar = document.createElement('div'); bar.id = 'updBar';
    bar.style.cssText = 'position:fixed;top:max(8px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:60;display:flex;gap:10px;align-items:center;padding:6px 8px 6px 14px;border-radius:20px;background:rgba(20,22,28,.92);color:#fff;font:600 13px system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.4)';
    bar.innerHTML = '<span>New version ready</span><button type="button" style="border:0;border-radius:14px;padding:6px 14px;background:#f2b233;color:#1b1b1b;font:700 13px system-ui,sans-serif">Update</button>';
    bar.querySelector('button').addEventListener('click', () => updateNow());
    document.body.appendChild(bar);
  }
  bar.hidden = !onMenus();
}
// before a battle starts from the menus: true = updating instead (the caller stops)
export function updateFirst() { if (!newer) return false; updateNow(); return true; }

// on load, back to the front, and every 5 minutes on the menus
export function watchUpdates() {
  setTimeout(checkUpdate, 3000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - lastAt > 30e3) checkUpdate(); });
  setInterval(() => { if (bar) bar.hidden = !onMenus(); if (onMenus() && !newer && Date.now() - lastAt > 300e3) checkUpdate(); }, 2000);
}
