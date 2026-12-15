# OTHO10: Otho's back (Arjun 15 Dec: "this blender thing needs to be corrected"; go 21:02)

Status: on launch26 (test site), waiting for Arjun's look, then "ship".
Rebuilt from Arjun's original Hunyuan GLB (Downloads/e23785bf...glb, 10 Dec) with tools/models/otho/build_otho.py and
export_otho.py:
- The backs of his calves were counted as cloak: the faction border landed at his knees and the cloak's own hem showed
  as big blue boards. Low down, cloak now means well behind him (y > .09).
- The even 0.2 decimate left the cloak's back in long jagged triangles: the back is now cut at 0.4, the rest at 0.16
  (~11,600 triangles).
- Faction colour on the cloak is a clean band along the hem: whole faces within 0.1 of it, no long slivers.
- Brown streaks/tears in his crossbow stance: auto-weights had tied cloak edges behind him to the arms; with the crossbow
  raised they tore out. Arm weights are taken off everything behind him (not the arm itself); the cloak's inner face
  rides with the outer (grown by 2 cm); the body under it is pushed in; the lowest cloak follows the thighs 25%.
- otho_lod.glb remade from the new body.
Not yet: a small fold low on his right side in the crossbow stance.
Check: `game/store/shot_OTHO10.mjs <tag>` (close shots round him, /tmp/o10/<tag>/).
