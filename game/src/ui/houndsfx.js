// (HOUND1) the Gatehound's sounds, until recorded ones come: deeper and slower than Sigrun's wolf. Added to sfx (ui/audio.js).
import { sfx, gateS, playS as play, toneS as tone, noiseS as noise, atS as at } from './audio.js';

Object.assign(sfx, {
  houndGrowl(x, z) { if (!gateS('hg', 900)) return; const pl = at(x, z); tone(52, 1.1, .3, 'sawtooth', 64, 0, pl, .35); noise(1, 260, 3, .26, 'bandpass', 340, pl); },
  houndBite(x, z) { if (!gateS('hb', 120)) return; const pl = at(x, z); tone(95, .16, .3, 'sawtooth', 46, 0, pl, .25); play('heavy', x, z, { vol: .7, rate: .75 }); noise(.07, 700, 2, .32, 'bandpass', 0, pl, .04); },
  houndLand(x, z) { if (!gateS('hl', 200)) return; const pl = at(x, z); play('thud', x, z, { vol: 1, rate: .55, send: .3 }); tone(46, .5, .45, 'sine', 28, 0, pl, .3); noise(.5, 240, 1.2, .35, 'lowpass', 0, pl); },
  houndHowl(x, z) { if (!gateS('hh', 1500)) return; const pl = at(x, z); tone(150, .5, .24, 'sawtooth', 235, 0, pl, .7); tone(235, 1.3, .24, 'sawtooth', 165, .5, pl, .7); tone(118, 1.8, .2, 'sine', 90, 0, pl, .6); noise(1.6, 420, 3, .16, 'bandpass', 300, pl); },
  houndRun(x, z) { if (!gateS('hr', 400)) return; const pl = at(x, z); tone(70, .7, .3, 'sawtooth', 120, 0, pl, .3); for (let i = 0; i < 5; i++) play('thud', x, z, { vol: .6, rate: .7, delay: i * .13 }); },
  houndCrash(x, z) { if (!gateS('hc', 400)) return; const pl = at(x, z); play('wall', x, z, { vol: 1, rate: .6, send: .35 }); play('heavy', x, z, { vol: 1, rate: .55 }); tone(40, .8, .5, 'sine', 24, 0, pl, .4); tone(300, .35, .12, 'triangle', 170, .25, pl, .3); },
  houndDie(x, z) { const pl = at(x, z); tone(170, .5, .24, 'sawtooth', 120, 0, pl, .6); tone(120, 1.6, .26, 'sawtooth', 44, .45, pl, .6); play('thud', x, z, { vol: 1, rate: .45, delay: 1.1, send: .4 }); },
});
