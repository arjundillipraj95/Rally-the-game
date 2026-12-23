// Navigation for walled maps: a walkable grid, straight-line checks and A* paths,
// plus a bucket grid so collision only looks at nearby obstacles. Pure data, no engine code.
import { G } from './state.js';
import { inRiver, inFord, onBridge, arenaGatesOpen, W, inPoly, deepWater } from './world.js';
import { peakSd } from './world/map26.js';

const CS = 1.5, INFL = .55, BS = 6; // cell size, unit radius, obstacle bucket size
let HALF = 122, N = Math.ceil(HALF * 2 / CS), BN = Math.ceil(HALF * 2 / BS); // half-extent, cells per side, buckets per side (MAP: the new mountain is bigger)
let blocked = new Uint8Array(N * N), buckets = [], blockBuckets = [], gateCells = [], gatesOpen = true, palCells = {}, palOn = {};
// (GATES2) castle gates, per side: cgAt = which gate a cell is in (-1 none); cgOpen[g] = -2 open to all, else the
// alliance it still opens for (its holder); navSide = the side a path or line is being found for (null: ignore gates)
let cgAt = new Int16Array(N * N).fill(-1), cgIdx = {}, cgOpen = [], navSide = null, navEpoch = 0;

const ci = x => Math.max(0, Math.min(N - 1, Math.floor((x + HALF) / CS)));
const cx = i => -HALF + (i + .5) * CS;
const bi = x => Math.max(0, Math.min(BN - 1, Math.floor((x + HALF) / BS)));

// Is world point (x,z) inside obstacle o, grown by pad?
export function inside(o, x, z, pad) {
  if (o.box) {
    const dx = x - o.x, dz = z - o.z, c = Math.cos(o.rot), s = Math.sin(o.rot);
    const lx = dx * c - dz * s, lz = dx * s + dz * c;
    return Math.abs(lx) < o.hw + pad && Math.abs(lz) < o.hd + pad;
  }
  const dx = x - o.x, dz = z - o.z, rr = o.r + pad; return dx * dx + dz * dz < rr * rr;
}
const extent = o => o.box ? Math.hypot(o.hw, o.hd) : o.r;

export function buildNav(L) {
  sizeNav(L.map26 ? Math.ceil((L.ext || W.R) + 6) : 122);
  blocked = new Uint8Array(N * N);
  buckets = Array.from({ length: BN * BN }, () => []);
  blockBuckets = Array.from({ length: BN * BN }, () => []);
  gateCells = []; palCells = {}; palOn = {}; cgAt = new Int16Array(N * N).fill(-1); cgIdx = {}; cgOpen = []; navEpoch++;
  const mark = (o, list) => {
    const e = extent(o) + INFL, i0 = ci(o.x - e), i1 = ci(o.x + e), j0 = ci(o.z - e), j1 = ci(o.z + e);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (inside(o, cx(i), cx(j), INFL)) { if (list) list.push(j * N + i); else blocked[j * N + i]++; }
  };
  const bucket = (o, arr) => { const e = extent(o) + 1; for (let j = bi(o.z - e); j <= bi(o.z + e); j++) for (let i = bi(o.x - e); i <= bi(o.x + e); i++) arr[j * BN + i].push(o); };
  for (const o of L.obstacles) {
    bucket(o, buckets);
    if (o.gate) { const list = []; mark(o, list); gateCells.push(...list); }
    else if (o.pal) { const list = []; mark(o, list); (palCells[o.segKey] = palCells[o.segKey] || []).push(...list);
      if (o.cgate != null) { let g = cgIdx[o.segKey]; if (g == null) { g = cgIdx[o.segKey] = cgOpen.length; cgOpen.push(-2); } for (const c of list) cgAt[c] = g; } } // (a palisade section: walkable until it's built, again once it's broken)
    else if (o.box || o.r >= .7) mark(o, null); // columns, palms and posts are small enough to slip past
  }
  for (const b of L.blockers) bucket(b, blockBuckets);
  // a mesa is solid right through, not just round its edge
  for (const s of L.solids || []) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of s.pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    for (let j = ci(z0); j <= ci(z1); j++) for (let i = ci(x0); i <= ci(x1); i++) if (inPoly(s.pts, cx(i), cx(j))) blocked[j * N + i]++;
  }
  // deep water is not walkable (bridges and the ford are)
  // (the Crown's river; FIX16: a cell with water in any corner too, or a path cuts across it and he sticks on the bank)
  if (L.river) { const q = CS * .49, wet = (x, z) => deepWater(x, z) || deepWater(x - q, z - q) || deepWater(x + q, z - q) || deepWater(x - q, z + q) || deepWater(x + q, z + q); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (wet(cx(i), cx(j))) blocked[j * N + i]++; }
  if (L.mapId === 'river') for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = cx(i), z = cx(j); if (inRiver(x, z) && !inFord(x, z) && !onBridge(x) && Math.abs(z) < 4.5) blocked[j * N + i]++; }
  // every battlefield is round (the arena's wall, or the hills at the edge): nothing past it
  { const R = (L.round || W.R) - 1; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (Math.hypot(cx(i), cx(j)) > R && !(L.peaks && peakSd(L, cx(i), cx(j)) < -.6)) blocked[j * N + i]++; } // (MAP7: past the rim, only the peaks)
  gatesOpen = true;
  syncGates();
}

// A palisade section (Fortify) going up, or being broken down.
export function setPalSeg(key, on) {
  if (!!palOn[key] === on) return; palOn[key] = on;
  for (const c of palCells[key] || []) blocked[c] += on ? 1 : -1;
}
// (GATES2) a castle gate, for the pathfinder: open = -2 (broken, level 0, nobody holds it), else the holder's alliance
export function setCastleGateNav(hid, gi, open) {
  const g = cgIdx['cg' + hid + ':' + gi]; if (g == null || cgOpen[g] === open) return; cgOpen[g] = open; navEpoch++;
}
export const navStamp = () => navEpoch; // (bumped when a gate opens or shuts: cached paths are found again)
// Timed gates (the Colosseum): shut gates block the grid and stop units.
export function syncGates() {
  const open = G.layout && G.layout.gates.length ? arenaGatesOpen(G.T) : true;
  if (open === gatesOpen) return;
  gatesOpen = open;
  for (const c of gateCells) blocked[c] += open ? -1 : 1;
}
export const gateShut = o => !!o.gate && !gatesOpen;

export const nearObstacles = (x, z) => buckets[bi(z) * BN + bi(x)] || [];
export const nearBlockers = (x, z) => blockBuckets[bi(z) * BN + bi(x)] || [];
const free = (i, j) => { if (i < 0 || j < 0 || i >= N || j >= N) return false; const c = j * N + i; if (blocked[c]) return false;
  if (navSide === null) return true; const g = cgAt[c]; return g < 0 || cgOpen[g] === -2 || cgOpen[g] === navSide; };
export const walkable = (x, z, side = null) => { navSide = side; const ok = free(ci(x), ci(z)); navSide = null; return ok; };

// Straight-line check across the grid.
export function los(x0, z0, x1, z1, side = null) { navSide = side; const ok = losIn(x0, z0, x1, z1); navSide = null; return ok; }
function losIn(x0, z0, x1, z1) {
  const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / (CS * .5));
  for (let k = 1; k <= n; k++) { const t = k / n; if (!free(ci(x0 + (x1 - x0) * t), ci(z0 + (z1 - z0) * t))) return false; }
  return true;
}
// If the goal sits inside something (a castle, a wall), back off toward (fx,fz) until it's open ground.
export function openGoal(gx, gz, fx, fz, side = null) {
  if (walkable(gx, gz, side)) return [gx, gz];
  const d = Math.hypot(fx - gx, fz - gz) || 1, ux = (fx - gx) / d, uz = (fz - gz) / d;
  for (let s = CS * .5; s < Math.min(d, 16); s += CS * .5) { const x = gx + ux * s, z = gz + uz * s; if (walkable(x, z, side)) return [x, z]; }
  return [gx, gz];
}

// ---------- A* over the grid (8 directions), capped so a hopeless search stays cheap ----------
let gScore, came, stamp, closedAt, run = 0;
const heap = { a: null, f: null, n: 0 };
function sizeNav(h) { // (the grid's arrays, made again only when the half-extent changes)
  if (gScore && h === HALF) return;
  HALF = h; N = Math.ceil(HALF * 2 / CS); BN = Math.ceil(HALF * 2 / BS);
  gScore = new Float32Array(N * N); came = new Int32Array(N * N); stamp = new Uint32Array(N * N); closedAt = new Uint32Array(N * N);
  heap.a = new Int32Array(N * N); heap.f = new Float32Array(N * N); run = 0;
}
sizeNav(122);
function push(c, f) { let i = heap.n++; while (i > 0) { const p = (i - 1) >> 1; if (heap.f[p] <= f) break; heap.a[i] = heap.a[p]; heap.f[i] = heap.f[p]; i = p; } heap.a[i] = c; heap.f[i] = f; }
function pop() {
  const top = heap.a[0], la = heap.a[--heap.n], lf = heap.f[heap.n]; let i = 0;
  while (true) { let c = 2 * i + 1; if (c >= heap.n) break; if (c + 1 < heap.n && heap.f[c + 1] < heap.f[c]) c++; if (heap.f[c] >= lf) break; heap.a[i] = heap.a[c]; heap.f[i] = heap.f[c]; i = c; }
  heap.a[i] = la; heap.f[i] = lf; return top;
}
const GREED = 1.2; // (SMOOTH1: leans toward the goal: far fewer cells looked at, a path at most a little longer before it's pulled straight)
const DI = [1, -1, 0, 0, 1, 1, -1, -1], DJ = [0, 0, 1, -1, 1, -1, 1, -1];
// (GATES2) side: a shut gate is a wall unless it opens for that side; no way round (every gate shut): the old search,
// gates open, so the men still go to the nearest gate and break it
export function findPath(x0, z0, x1, z1, maxNodes = 6000, side = null) {
  if (side !== null) { navSide = side; const p = search(x0, z0, x1, z1, maxNodes); navSide = null; if (p) return p; }
  return search(x0, z0, x1, z1, maxNodes);
}
function search(x0, z0, x1, z1, maxNodes) {
  let si = ci(x0), sj = ci(z0); const ti = ci(x1), tj = ci(z1);
  if (!free(ti, tj)) return null;
  if (!free(si, sj)) { // standing in a blocked cell (pushed against a wall): start from the nearest open cell on our side
    let best = null, bd = 1e9;
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
      if (!free(si + di, sj + dj)) continue;
      const d = Math.hypot(cx(si + di) - x0, cx(sj + dj) - z0);
      if (d < bd && losIn(x0, z0, cx(si + di), cx(sj + dj)) !== null) { bd = d; best = [si + di, sj + dj]; }
    }
    if (!best) return null; [si, sj] = best;
  }
  run++; heap.n = 0;
  const s = sj * N + si, t = tj * N + ti, h = (i, j) => { const dx = Math.abs(i - ti), dz = Math.abs(j - tj); return (Math.max(dx, dz) + .414 * Math.min(dx, dz)) * GREED; };
  stamp[s] = run; gScore[s] = 0; came[s] = -1; push(s, h(si, sj));
  let expanded = 0;
  while (heap.n) {
    const c = pop(); if (closedAt[c] === run) continue; closedAt[c] = run;
    if (c === t) break;
    if (++expanded > maxNodes) return null;
    const i = c % N, j = (c / N) | 0;
    const g0 = gScore[c];
    for (let q = 0; q < 8; q++) {
      const di = DI[q], dj = DJ[q], ni = i + di, nj = j + dj, nc = nj * N + ni, g = g0 + (q < 4 ? 1 : 1.414);
      if (stamp[nc] === run && g >= gScore[nc]) continue;
      if (!free(ni, nj)) continue;
      if (q > 3 && (!free(ni, j) || !free(i, nj))) continue; // no cutting corners
      stamp[nc] = run; gScore[nc] = g; came[nc] = c; push(nc, g + h(ni, nj));
    }
  }
  if (closedAt[t] !== run) return null;
  const pts = []; for (let c = t; c !== -1; c = came[c]) pts.push([cx(c % N), cx((c / N) | 0)]);
  pts.reverse();
  // string-pull: keep only corners the straight line can't cut
  const out = [pts[0]]; let k = 0;
  while (k < pts.length - 1) { let far = k + 1; while (far + 1 < pts.length && losIn(pts[k][0], pts[k][1], pts[far + 1][0], pts[far + 1][1])) far++; out.push(pts[far]); k = far; }
  out[out.length - 1] = [x1, z1];
  return out;
}
