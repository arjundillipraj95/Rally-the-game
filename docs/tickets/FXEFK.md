# FXEFK: Effekseer for move effects (closed 15 Dec, not built)

Closed by Arjun 15 Dec: the Effekseer toon sample looked cartoony (11 Dec) and he chose grounded code effects
(HIT2/HIT3, live). Also saves ~1-1.5 MB on first load. Kept below for reference only.

Owner: Opus. Status: proposal for Arjun (10 Dec: "try to use Effekseer for moves animations and effects if possible").
Nothing is built until he says go.

## What it is
Effekseer is a particle-effect editor plus a free runtime (MIT). Its WebGL runtime (EffekseerForWebGL, one JS file and
one .wasm file) plays effects made in the editor (.efkefc files) inside a three.js scene: it draws after three.js's
render with the same camera. Effects are made and previewed in the Effekseer editor (Windows, Mac and Linux).

## What it would change in Rally
- Today every effect is code: render/fxkit.js (decals, rings), effects.js (sparks, shockwaves, words), plus one file
  per champion (ultfx, eaglefx, hrolffx, othofx...). Effekseer would play an authored effect at a spot or on a bone.
- One helper (render/efk.js): load the runtime once, preload each champion's effects, `play(name, x, y, z, rot)`,
  attach to a unit, stop. The sim stays untouched: the effects hang off the same fxmsg events the code effects use.

## Costs and risks
- Download: the runtime plus wasm is roughly 1-1.5 MB before any effect; each effect about 20-200 KB with its
  textures. Rally's first load gets heavier (CrazyGames cares about it).
- Phones: a second renderer each frame. Needs testing on the low phones (every Android) before committing.
- Authoring: effects are made by hand in the editor. Claude can't run the editor from its sessions, so either Arjun
  makes or downloads the effects (free effect packs exist; each needs a licence check), or Claude writes them as
  files without seeing them in the editor (slow, unproven).
- Two effect systems while we move over.

## Proposed steps (each its own go)
1. EFK0 spike: the runtime on the test site behind `?efk=1`, one free sample effect on Titus's Eagle's fall; measure
   the download and fps on Arjun's phone. Decide from that.
2. If it holds up: one champion's ults (Otho's Giant Ballista shot, the net's snap), with Arjun choosing the effects.
3. Then specials, then hits.

Recommendation: do step 1 before Otho ships wider, and keep the code effects as the fallback.
