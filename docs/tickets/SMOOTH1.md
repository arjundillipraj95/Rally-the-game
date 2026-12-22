# SMOOTH1 A smoother battle: no stutter as it opens, lighter big fights

Model: O · Written and built 2026-12-22 (Arjun's go: SMOOTH1 and LOOK1)
Status: built, on launch26, not shipped

## What was built (numbers in `config/smooth.js`)
- Shaders built early (`render/warm.js`): on the menu, one figure per idle moment (every champion, on foot and mounted, and
  every soldier) plus the shared effects; whatever is left at once when a battle's world is up (`viewForMatch`).
- Soldiers decide 30 times a second in or near a fight, 12 when idle and far from every player (`core/sim/cadence.js`,
  `thinkStep`); their bodies still move every frame. Champions, blows, timers and arrows run every frame as before.
- Men outside the picture aren't drawn, only kept current (`render/pace.js`). Far figures are posed ~20 times a second,
  sleeping posts 4; full soldiers past 7 m move their limbs ~25 times a second, captains past 35 m ~16.
- Full models near you: Low 24 -> 16, Medium 32 -> 28, High 40 as before (far figures walk now: LOOK1).
- Pathfinding leans toward the goal (`GREED`, nav.js). Minimap ~20 times a second.
- The camera's glide is the same at any frame rate (`glideK`, camera.js).

## Result (`r_SMOOTH1.mjs`: ~335 men, CPU 4x slower, Low, 3 runs each, old and new in turn; the graphics chip isn't measured)
| | before | after |
|---|---|---|
| ms a frame, 30 fps steps (median) | 58 (50-61) | 37 (34-38) |
| ms a frame, 60 fps steps (median) | 34 (33-35) | 29 (26-30) |
| slowest 5% of frames (30 fps steps) | 127-141 | 59-82 |
| shaders built after the first 0.1 s of play | 25 | 2 |

## Not done
The goal said in chat was 25 ms; a phone 4x slower than this computer isn't there yet. Next levers: health bars and names
(overlay.js, ~10%), the nearest men's skeletons (~18%), static scenery's matrices.
