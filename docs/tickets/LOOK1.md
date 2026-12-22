# LOOK1 A clearer, brighter battle

Model: O · Written and built 2026-12-22 (Arjun's go)
Status: built, on launch26, waiting for Arjun's look, not shipped

## What was built (numbers in `config/lookfx.js`)
- The black soldiers were Devi's far archers: archer_chola_lod.glb was exported black and torn (no head) and has been live
  since LOD2. Rebuilt from her archer with `tools/models/sigrun/lod_from_glb.py`, whose two faults are fixed (pictures scaled
  before they were read; seams not joined before slimming). devi_lod.glb is black too but nothing loads it.
- Far soldiers walk: legs swing in the vertex program, in step with the ground (`render/herofar.js` `walking`).
- Army cloth glows a little of its own colour; champions have a light edge (`render/rim.js`).
- Ground lighter and calmer (look.js: grass texture, the mountain's greens and road).
- White specks: 140/260 -> 50/90, smaller, fainter, none within 6 m of the camera (config AMBIENT).
- Shield's label under its button; the nexus bar clear of castle names, the clock and the Sceptre's countdown.

## Test
r_LOOK1; pictures: `shot_LOOK1.mjs scene|far <champion>`.
