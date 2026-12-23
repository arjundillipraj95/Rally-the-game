// (DRAGON1) the arrivals' sounds, synthesised until recorded ones come: one call at the start lays the whole five seconds out,
// each god's element rising into the break at 2.8 s; then the wings, the roar and the feet, the same for all four.
import { sfx, gateS, playS as play, toneS as tone, noiseS as noise, atS as at } from './audio.js';
const far = () => { const p = at(0, 0); return { ...p, v: Math.max(.35, p.v) }; }; // (heard over the whole field, softer from afar)
const sign = (pl, f) => { tone(f, 2.9, .2, 'sine', f * 1.5, 0, pl, .6); tone(f * 1.5, 2.6, .1, 'triangle', f * 2.2, .2, pl, .7); };
Object.assign(sfx, {
  arriveAsh() { const pl = far(); sign(pl, 41); noise(2.2, 300, 1.2, .3, 'bandpass', 2600, pl, .65, .4); noise(1.6, 1800, .8, .22, 'lowpass', 5200, pl, 1.2, .3); tone(620, 1.7, .07, 'sawtooth', 130, 1.1, pl, .5); // the fall
    noise(.9, 900, .6, .9, 'lowpass', 60, pl, 2.8, .7); tone(58, 1.5, .8, 'sine', 22, 2.8, pl, .5); play('wall', 0, 0, { vol: 1, rate: .45, delay: 2.8, send: .5, min: 0 }); play('thud', 0, 0, { vol: 1, rate: .4, delay: 2.83, min: 0 });
    for (let i = 0; i < 4; i++) play('wall', 0, 0, { vol: .7, rate: .8 + i * .12, delay: 3.18 + i * .05, min: 0 }); noise(1.8, 700, 1, .22, 'bandpass', 300, pl, 3.2, .3); },
  arriveMarina() { const pl = far(); sign(pl, 55); noise(2.6, 240, 1.4, .34, 'bandpass', 1100, pl, .4, .4); noise(1.7, 700, .9, .28, 'lowpass', 2600, pl, 1.2, .3); for (let i = 0; i < 9; i++) tone(180 + Math.random() * 260, .16, .1, 'sine', 420 + Math.random() * 300, .5 + i * .22, pl, .4); // the lake running in, bubbles
    noise(1.1, 2400, .6, .6, 'lowpass', 300, pl, 2.8, .6); tone(70, .9, .5, 'sine', 34, 2.8, pl, .5); noise(1.3, 3200, .5, .4, 'highpass', 1400, pl, 3.5, .5); noise(.8, 1500, .6, .5, 'lowpass', 260, pl, 4.1, .5); },
  arriveOnyx() { const pl = far(); sign(pl, 36); noise(2.6, 90, 1, .6, 'lowpass', 160, pl, .1, .4); for (let i = 0; i < 16; i++) play(i % 3 ? 'thud' : 'wall', 0, 0, { vol: .35 + i * .03, rate: .55 + Math.random() * .3, delay: 1.45 + i * .082, min: 0 }); // stone on stone, quicker and quicker
    play('wall', 0, 0, { vol: 1, rate: .4, delay: 2.8, send: .5, min: 0 }); tone(48, 1.3, .8, 'sine', 24, 2.8, pl, .5); tone(330, 1.1, .08, 'triangle', 495, 2.85, pl, .8); for (let i = 0; i < 9; i++) play('thud', 0, 0, { vol: .5, rate: .7 + Math.random() * .5, delay: 3.55 + Math.random() * .8, min: 0 }); },
  arriveSkye() { const pl = far(); sign(pl, 62); noise(2.8, 220, 2.6, .5, 'bandpass', 1500, pl, .1, .5); noise(2.3, 600, 4, .3, 'bandpass', 2600, pl, .6, .5); tone(260, 2.1, .06, 'sine', 690, .7, pl, .8); // the wind climbing, then nothing for a third of a second
    noise(.9, 3000, .5, .85, 'lowpass', 180, pl, 3.48, .6); tone(90, .9, .5, 'sine', 32, 3.48, pl, .5); noise(1.6, 900, 1.4, .3, 'bandpass', 260, pl, 3.6, .5); },
  dragonWings() { const pl = far(); noise(.45, 260, .9, .7, 'lowpass', 900, pl, 0, .4); tone(66, .4, .4, 'sine', 40, .1, pl, .3); play('heavy', 0, 0, { vol: .6, rate: .45, delay: .12, min: 0 }); },
  dragonRoar() { if (!gateS('droar', 900)) return; const pl = far(); tone(92, 1.5, .34, 'sawtooth', 58, 0, pl, .7); tone(138, 1.2, .22, 'sawtooth', 74, .04, pl, .7); tone(47, 1.7, .4, 'square', 33, 0, pl, .5); noise(1.4, 520, 1.6, .5, 'bandpass', 230, pl, 0, .6); noise(1, 1700, 2, .14, 'bandpass', 700, pl, .06, .6); },
  dragonStep() { const pl = far(); tone(44, .55, .55, 'sine', 25, 0, pl, .4); play('thud', 0, 0, { vol: 1, rate: .42, send: .4, min: 0 }); play('thud', 0, 0, { vol: .8, rate: .5, delay: .09, min: 0 }); },
  rockTap(x, z) { if (gateS('rtap', 90)) play('thud', x, z, { vol: .5, rate: 1.1 }); },
});
