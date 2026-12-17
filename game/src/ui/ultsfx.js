// (ULTFX1) the ult moment's sounds, until recorded ones come: the wind-up's rising swell, Devi's tiger roar, Hrolf's
// gulp and belch, the heavy landing of an ult. Added to sfx (ui/audio.js), so bus 'sfx' events and sound() reach them.
import { sfx, gateS, playS as play, toneS as tone, noiseS as noise, atS as at } from './audio.js';

Object.assign(sfx, {
  ultRise(x, z, mine) { if (!gateS('ur' + (mine ? 1 : 0), 300)) return; const pl = at(x, z); if (!mine && pl.v < .15) return;
    noise(.55, 500, 1.2, mine ? .3 : .18, 'bandpass', 2600, pl, 0, .35); tone(110, .55, mine ? .14 : .08, 'sawtooth', 330, 0, pl, .35); tone(220, .5, mine ? .08 : .05, 'triangle', 660, .05, pl, .35); },
  ultLand(x, z) { if (!gateS('ul', 120)) return; play('heavy', x, z, { vol: 1, rate: .8, send: .3 }); play('thud', x, z, { vol: .8, rate: .7, delay: .03 }); },
  tigerRoar(x, z) { const pl = at(x, z); tone(90, 1.1, .3, 'sawtooth', 60, 0, pl, .45); noise(1, 300, 2.2, .35, 'lowpass', 0, pl); tone(180, .5, .14, 'square', 120, .08, pl, .4); noise(.4, 1400, 3, .15, 'bandpass', 700, pl, .05); },
  gulp(x, z) { const pl = at(x, z); for (let i = 0; i < 3; i++) { tone(150 - i * 12, .09, .22, 'sine', 90, i * .16, pl, .1); noise(.07, 600, 4, .12, 'bandpass', 300, pl, i * .16 + .03); } },
  ratchet(x, z) { const pl = at(x, z); for (let i = 0; i < 2; i++) noise(.018, 3200, 6, .09, 'bandpass', 2600, pl, i * .14, .05); }, // (HOME3: Otho's winch, two quiet clicks)
  belch(x, z) { const pl = at(x, z); tone(75, .6, .35, 'sawtooth', 52, 0, pl, .3); noise(.55, 260, 3, .3, 'lowpass', 140, pl, .02); tone(110, .3, .12, 'square', 70, .1, pl, .3); },
});
