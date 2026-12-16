// HAND1: a champion's fingers. Bodies with hand bones (<Side>Fingers1/2, <Side>Thumb1/2, added by
// tools/models/hands.mjs) close or open their hands to a shape from config/hands.js; the clips never move these bones.
// Each bone turns about its own x axis (+ closes). Bodies without the bones are left as they are.
import * as THREE from 'three';
import { HAND_SHAPES } from '../../config/hands.js';
const PARTS = ['Fingers1', 'Fingers2', 'Thumb1', 'Thumb2'], X = new THREE.Vector3(1, 0, 0), _q = new THREE.Quaternion();
const SIDES = { R: 'Right', L: 'Left' };

// shapes: { R: name, L: name } (or one name for both); null puts the hands back as the model has them
export function setHands(R, shapes) {
  if (!R.mx || !R.mx.RightFingers1) return;
  if (!shapes && !R.handsOn) return;
  R.handsOn = !!shapes;
  for (const s of ['R', 'L']) {
    const want = shapes && HAND_SHAPES[typeof shapes === 'string' ? shapes : shapes[s]];
    PARTS.forEach((p, i) => {
      const b = R.mx[SIDES[s] + p]; if (!b) return;
      const u = b.userData; if (!u.q0) { u.q0 = b.quaternion.clone(); if (u.curl == null) u.curl = 0; }
      b.quaternion.copy(u.q0); if (want) b.quaternion.multiply(_q.setFromAxisAngle(X, want[i] - u.curl));
    });
  }
}
