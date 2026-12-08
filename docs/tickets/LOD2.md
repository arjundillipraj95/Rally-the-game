# LOD2: distant soldiers in their own army's look (Arjun 8 Dec)

Status: built on launch26, waiting for "ship".
Found: the Chola archer's far figure (archer_chola_lod.glb) existed but was never loaded, so far off Devi's archers
(and her thrower crews) showed the Roman archer. Now loaded as SRC.cholaLod; `render/herofar.js` lodOf(kind, ti) picks
the army's own far figure (Devi's archers Chola; spearmen, archers, Viking swordsmen as before); the crews use it too.
No new Blender models were needed: every launch army's soldiers already had a new-style far figure.
Done when: r_LOD2; r_LEFT1 still passes.
