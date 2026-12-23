// ARMY3, JOIN1 (Arjun 23 Dec) the sounds: Titus's archers drawing and loosing as one, the flight coming down, an Autootho
// breaking and getting back up, men joining your fight. Recordings we have plus synthesis. Added to sfx.
import { sfx, playS as play, toneS as tone, noiseS as noise, atS as at, gateS } from './audio.js';

Object.assign(sfx, {
  // bows bent together: a long creak rising
  drillDraw(x, z) { const pl = at(x, z); if (pl.v < .1 || !gateS('drD', 300)) return; play('draw', x, z, { vol: .5, rate: .7, send: .2 }); for (let i = 0; i < 4; i++) tone(150 + i * 34, .16, .035, 'sawtooth', 175 + i * 36, i * .15, pl, .15); },
  // one twang for all of them, and the air going with it
  drillLoose(x, z) { const pl = at(x, z); if (pl.v < .08 || !gateS('drL', 300)) return; play('bow', x, z, { vol: .9, rate: .62, send: .3 }); play('bow', x, z, { vol: .6, rate: .8, delay: .03, send: .3 }); tone(96, .2, .3, 'triangle', 58, 0, pl, .2); noise(.5, 1500, .9, .16, 'bandpass', 3000, pl, .04, .3); },
  // the flight coming down on them, then a patter of thuds
  drillFall(x, z, sec = .5) { const pl = at(x, z); if (pl.v < .08 || !gateS('drF', 300)) return; noise(sec, 3200, 2.2, .14, 'bandpass', 900, pl, 0, .25);
    for (let i = 0; i < 6; i++) play('thud', x, z, { vol: .42, rate: 1.05 + Math.random() * .35, delay: sec + i * .028 + Math.random() * .02 }); },
  // oak giving way: a crack, a splinter or two, a heavy fall
  oakBreak(x, z) { const pl = at(x, z); if (pl.v < .06 || !gateS('okB', 80)) return; noise(.06, 1900, 1.2, .34, 'bandpass', 700, pl); noise(.05, 1300, 1.6, .22, 'bandpass', 600, pl, .07); play('wall', x, z, { vol: .5, rate: 1.25 }); play('fall', x, z, { vol: .7, rate: .7, delay: .2 }); },
  // the shard catching: three clicks of a ratchet, then the feet set down
  oakWind(x, z, up = .9) { const pl = at(x, z); if (pl.v < .06 || !gateS('okW', 80)) return; for (let i = 0; i < 3; i++) noise(.03, 2400 - i * 200, 4, .26, 'bandpass', 1500, pl, i * .11); tone(210, .5, .05, 'triangle', 420, .3, pl, .3); play('thud', x, z, { vol: .7, rate: .65, delay: .3 + up }); },
  // the three of them: a short shout
  joinShout(x, z) { const pl = at(x, z); if (pl.v < .1 || !gateS('jnS', 400)) return; for (let i = 0; i < 3; i++) { const f = 150 + i * 28 + Math.random() * 14; tone(f, .2, .11, 'sawtooth', f * .8, i * .035, pl, .25); noise(.16, 850 + i * 120, 2, .1, 'bandpass', 600, pl, i * .035, .25); } },
});
