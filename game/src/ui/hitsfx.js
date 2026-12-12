// HIT3 (Arjun 12 Dec) the hit sounds, under the hit looks (render/hitfx.js): a low thump under a champion's blow
// (weight from his config/hitfx.js block), a short ting when it's blocked, and Titus's Ram: a whoosh as he sets off,
// a boom when it lands. Placeholders from the recordings we have plus synthesis. Added to sfx (ui/audio.js).
import { sfx, gateS, playS as play, toneS as tone, noiseS as noise, atS as at } from './audio.js';

Object.assign(sfx, {
  thump(x, z, w = 1) { if (!gateS('tp', 55)) return; const pl = at(x, z); if (pl.v < .05) return;
    tone(72, .18 + .06 * w, .32 * Math.min(1.6, w), 'sine', 38, 0, pl, .15);
    if (w >= 1.2) play('heavy', x, z, { vol: .3 * w, rate: .7, jit: .06, send: .12 }); },
  blockTing(x, z) { if (!gateS('bt2', 70)) return; const pl = at(x, z);
    tone(2350, .09, .07, 'triangle', 2100, 0, pl, .25); tone(3520, .05, .03, 'sine', 3300, .005, pl, .25); },
  ramWhoosh(x, z) { if (!gateS('rw', 200)) return; const pl = at(x, z);
    play('swing', x, z, { vol: .8, rate: .55, send: .2 }); noise(.45, 500, 1.2, .22, 'bandpass', 1500, pl); },
  ramBoom(x, z) { if (!gateS('rbm', 150)) return; const pl = at(x, z);
    tone(55, .5, .5, 'sine', 30, 0, pl, .35); play('wall', x, z, { vol: .55, rate: .8, send: .3 }); noise(.25, 300, 1, .3, 'lowpass', 0, pl, .02); },
});
