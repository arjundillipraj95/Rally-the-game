# UI1 Attack button back in its corner; death card clear of the faces

Model: S · Reported by the owner 2026-12-04 (phone screenshot)
Status: shipped 2026-12-04

## Finding
RIDER1's ring cue (`render/pullfx.js` btnTick) set an inline `position: relative` on #atk, overriding the stylesheet's
absolute corner placement. Attack dropped to the top of the pad and covered Shield and Eagle. Separately the teammate
face row (`#deadAllies`, battle.css) started 7px inside the death card.

## Change
- pullfx.js: no inline position (the ring is absolute inside a button that is already absolute).
- battle.css: `#deadAllies` top 180px (tall and short screens).
- `game/store/r_UI1.mjs`: Attack pinned in the corner, no pad button overlaps it, faces below the card, at 851x393 and 780x360.
