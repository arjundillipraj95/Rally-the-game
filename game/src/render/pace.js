// SMOOTH1: who is in the picture, and whose pose is due (render/soldiers.js asks for every man, every frame).
import * as THREE from 'three';
import { camera, shadowsOn } from './scene.js';
import { PACE } from '../config/smooth.js';

const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), sp = new THREE.Sphere();
export function paceFrame() { // (the camera is placed after the men are drawn: last frame's view, and a margin for the difference)
  camera.updateMatrixWorld(); fr.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  sp.radius = PACE.margin[shadowsOn() ? 1 : 0];
}
export function inView(u) { sp.center.set(u.x, (u.y || 0) + 1.2, u.z); return fr.intersectsSphere(sp); }
// the time to pose him by, or -1: not due, his last pose holds
export function poseDue(u, a, dt, every) {
  const t = a.pd = (a.pd ?? (u.id % 5) * .009) + dt;
  if (t < every && a.posed) return -1;
  a.pd = 0; a.posed = true; return Math.min(t, .25);
}
