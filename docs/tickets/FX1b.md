# FX1b Army ults: the moment

Model: S · Written by the owner 2026-12-04 from design rev 167 (Changes for the owner, 3 Dec "Effects pass (FX1)": army ults)
Status: shipped 2026-12-04

## What was built (render/armyfx.js, numbers ARMYFX in config/ultfx.js)
From each army ult's own moment (fxtestudo / fxstorm / fxsvin), on every phone: a war horn (musicCue 'warHorn') and the
men's cheer within 40 m; the chat bubbles cleared and kept quiet while it runs; a glow under each man in it; the
caster's camera pulled wide ~1 s; "<NAME>!" over the champion. Testudo: each drum beat felt (a small shake near it).
Arrow storm: the sky darkens over its circle. Svinfylking: the form-up rumbles (shake near it, dust under the riders).
Skjaldborg's slam, roar and BREAK! came with SKJ2.

## Done when
`game/store/r_FX1b.mjs` passes.
