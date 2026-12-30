// (BOSSART) a move written as keys: [time s, { part: value }, how it gets there]. A part a key leaves out is at rest there
// (REST, else 0). How: 's' eases in and out (the default), 'in' gathers speed and arrives fast (a strike), 'out' leaves fast
// and arrives softly (an overshoot, a settle). Parts are numbers (y, z, pitch, roll, yaw) or three ([nose down, turn, tilt]
// of a bone; [out, up, ahead] of a paw); a shorter list is filled with 0.
const E = { s: k => k * k * (3 - 2 * k), in: k => k * k * k, out: k => 1 - (1 - k) * (1 - k) * (1 - k) };
const at = (o, n, i, rest) => { const v = o[n]; if (v === undefined) return rest && rest[n] !== undefined ? (Array.isArray(rest[n]) ? rest[n][i] || 0 : rest[n]) : 0; return Array.isArray(v) ? v[i] || 0 : v; };
// adds the move at time t to pose P (w: how much of it), over what P has; rest: the pose's own rest values
export function playKeys(P, keys, t, rest, w = 1) {
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const [t0, a] = keys[i], [t1, b, how] = keys[Math.min(i + 1, keys.length - 1)], k = t1 > t0 ? E[how || 's'](Math.min(1, Math.max(0, (t - t0) / (t1 - t0)))) : 1;
  for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (Array.isArray(P[n])) for (let c = 0; c < 3; c++) { const r = rest && Array.isArray(rest[n]) ? rest[n][c] : 0, x = at(a, n, c, rest); P[n][c] += (x + (at(b, n, c, rest) - x) * k - r) * w; }
    else { const r = rest && rest[n] || 0, x = at(a, n, 0, rest); P[n] = (P[n] || 0) + (x + (at(b, n, 0, rest) - x) * k - r) * w; }
  }
  return P;
}
