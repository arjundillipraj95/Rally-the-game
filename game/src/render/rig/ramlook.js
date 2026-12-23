// ARMY2 (Arjun 23 Dec) an upgraded ram's look, on the rammers' own model: tier 1 (Iron Head) a cast ram's head on the
// beam, curled horns and all; tier 2 (Roofed Ram) also a pitched roof of hide over the crew, ridge and eaves banded in
// the team's colour, on four posts from the beam. The beam lies along z (its iron cap ends at 1.4), the men stand either
// side; everything hangs from the beam, so it thrusts with it.
import * as THREE from 'three';

const iron = new THREE.MeshStandardMaterial({ color: 0x8d96a3, roughness: .5, metalness: .25 });
const bronze = new THREE.MeshStandardMaterial({ color: 0xc48a3e, roughness: .5, metalness: .25 });
const wood = new THREE.MeshStandardMaterial({ color: 0x6d4a2b, roughness: .9 });
const hide = new THREE.MeshStandardMaterial({ color: 0xa87a50, roughness: .95, side: THREE.DoubleSide });
const G = {
  skull: (() => { const g = new THREE.CylinderGeometry(.13, .235, .46, 8); g.rotateX(Math.PI / 2); return g; })(), // (muzzle at the front)
  brow: new THREE.BoxGeometry(.4, .16, .2),
  muzzle: new THREE.SphereGeometry(.15, 10, 8),
  horn: (() => { const pts = []; for (let k = 0; k <= 16; k++) { const a = -.6 + k / 16 * 4.6, r = .24 - .1 * k / 16; pts.push(new THREE.Vector3(.06 + .012 * k, Math.sin(a) * r, -Math.cos(a) * r)); }
    const c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, 22, .062, 7, false), p = g.attributes.position, v = new THREE.Vector3(), q = new THREE.Vector3(); // (tapers to its tip)
    for (let i = 0; i < p.count; i++) { const t = Math.floor(i / 8) / 22; c.getPoint(Math.min(1, t), q); v.fromBufferAttribute(p, i).sub(q).multiplyScalar(1.15 - .8 * t).add(q); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return g; })(),
  post: new THREE.CylinderGeometry(.04, .05, 1.36, 6),
  ridge: (() => { const g = new THREE.CylinderGeometry(.055, .055, 2.5, 6); g.rotateX(Math.PI / 2); return g; })(),
  slope: new THREE.BoxGeometry(1.28, .05, 2.4), trim: new THREE.BoxGeometry(.13, .07, 2.44),
};
const put = (g, geo, mat, x, y, z, ry = 0, rz = 0, sx = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(0, ry, rz); m.scale.x = sx; g.add(m); return m; };
const team = new Map(); const teamMat = c => { if (!team.has(c)) team.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: .8, name: 'team' })); return team.get(c); };

export function ramLook(R, log, tier, col) {
  if (tier < 1) return;
  const h = new THREE.Group(); h.position.z = 1.42; log.add(h);
  put(h, G.skull, iron, 0, 0, .2); put(h, G.brow, iron, 0, .15, .1); put(h, G.muzzle, iron, 0, -.02, .42);
  put(h, G.horn, bronze, .14, .05, .06); put(h, G.horn, bronze, -.14, .05, .06, 0, 0, -1);
  if (tier < 2) return;
  const r = new THREE.Group(); r.position.z = -.1; log.add(r); const T = teamMat(col), a = .5, y = 1.58; // (y: the ridge, over the men's heads)
  put(r, G.ridge, wood, 0, y, 0);
  for (const s of [-1, 1]) { put(r, G.slope, hide, s * .61 * Math.cos(a), y - .61 * Math.sin(a), 0, 0, -s * a); put(r, G.trim, T, s * 1.2 * Math.cos(a), y - 1.2 * Math.sin(a) + .02, 0, 0, -s * a); }
  put(r, G.trim, T, 0, y + .06, 0, 0, 0, 1.5);
  for (const z of [-.95, .95]) for (const s of [-1, 1]) put(r, G.post, wood, s * .1, .78, z, 0, s * .05);
}
