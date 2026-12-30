// (HOUND1, BOSSART) the Gatehound's sounds, on the beats of its moves (config/houndmoves.js), until recorded ones come:
// deeper and slower than Sigrun's wolf. The heavy ones play past the dip that hushes the rest (audio.js boom). Added to sfx.
import { sfx, gateS, playS as play, toneS as tone, noiseS as noise, atS as at, boom } from './audio.js';
import { HOUND } from '../config/hound.js';

const W = HOUND.bite.wind;
Object.assign(sfx, {
  houndGrowl(x, z) { if (!gateS('hg', 900)) return; const pl = at(x, z); tone(52, 1.1, .3, 'sawtooth', 64, 0, pl, .35); noise(1, 260, 3, .26, 'bandpass', 340, pl); },
  // out of the gate: claws leaving the stone, then nothing while it's in the air
  houndLoose(x, z) { if (!gateS('ho', 900)) return; const pl = at(x, z); play('thud', x, z, { vol: .9, rate: .8 }); for (let i = 0; i < 4; i++) noise(.05, 2600 + i * 300, 3, .3, 'bandpass', 1500, pl, i * .035); tone(60, .4, .3, 'sawtooth', 90, 0, pl, .3); },
  // a breath in, then one hard clack of teeth
  houndBite(x, z) { if (!gateS('hb', 250)) return; const pl = at(x, z); noise(W * .8, 500, 1.6, .16, 'bandpass', 1300, pl, 0); tone(72, W, .14, 'sawtooth', 96, 0, pl, .2); noise(.035, 2100, 1.4, .7, 'bandpass', 900, pl, W); tone(190, .07, .34, 'square', 70, W, pl, .2); play('heavy', x, z, { vol: .55, rate: .85, delay: W }); },
  // the crouch: a growl that climbs, and stops dead at the stillness
  houndStalk(x, z) { if (!gateS('hk', 500)) return; const pl = at(x, z), T = HOUND.pounce.warn * .86; tone(46, T, .32, 'sawtooth', 88, 0, pl, .25); tone(69, T, .16, 'sawtooth', 131, 0, pl, .2); noise(T, 220, 3, .28, 'bandpass', 620, pl); },
  houndSpring(x, z) { if (!gateS('hp', 300)) return; const pl = at(x, z); tone(210, .16, .4, 'sawtooth', 105, 0, pl, .3); noise(.14, 900, 1.5, .4, 'bandpass', 420, pl); noise(.42, 380, 1, .22, 'bandpass', 1300, pl, .06); play('thud', x, z, { vol: .6, rate: .9 }); },
  houndLand(x, z, big) { if (!gateS('hl', 200)) return; const pl = at(x, z), f = () => { play('thud', x, z, { vol: 1, rate: .55, send: .3 }); tone(46, .6, .6, 'sine', 25, 0, pl, .3); noise(.5, 240, 1.2, .35, 'lowpass', 0, pl); play('thud', x, z, { vol: .75, rate: .48, delay: .11 }); if (big) play('wall', x, z, { vol: .6, rate: .6, delay: .02 }); }; if (big && pl.v > .3) boom(f); else f(); },
  // a breath, then the howl: up, held, and falling away
  houndHowl(x, z) { if (!gateS('hh', 1500)) return; const pl = at(x, z); noise(.34, 300, 1.4, .3, 'bandpass', 900, pl); tone(138, .4, .3, 'sawtooth', 236, .4, pl, .8); tone(236, .95, .32, 'sawtooth', 222, .78, pl, .8); tone(222, .7, .24, 'sawtooth', 128, 1.7, pl, .8); tone(118, 1.9, .26, 'sine', 92, .42, pl, .7); tone(354, 1.1, .08, 'triangle', 330, .75, pl, .9); noise(1.5, 460, 3, .2, 'bandpass', 300, pl, .5); },
  // its ghosts answer, one after another, higher and farther off
  houndAnswer(x, z, k = 0) { const pl = at(x, z), f = 300 + k * 34, v = .1 - k * .014; tone(f * .8, .3, v, 'triangle', f, 0, pl, 1); tone(f, .7, v, 'triangle', f * .72, .28, pl, 1); },
  houndClaw(x, z, k = 0) { const pl = at(x, z); for (let i = 0; i < 3; i++) noise(.3 + k * .06, 1500 + i * 420, 5, .22 + k * .06, 'bandpass', 700 + i * 200, pl, i * .012); tone(90, .3, .14, 'sawtooth', 60, 0, pl); },
  // four feet, nearer and faster; sec: how long the run is
  houndRun(x, z, sec = .8) { if (!gateS('hr', 400)) return; const pl = at(x, z); tone(62, sec, .34, 'sawtooth', 128, 0, pl, .3); noise(sec, 200, .9, .3, 'lowpass', 700, pl); for (let i = 0, t = 0; t < sec; i++, t += i % 2 ? .09 : .24) play('thud', x, z, { vol: .45 + .4 * t / sec, rate: .72 + .15 * (i % 2), delay: t }); },
  // stone breaking, stones coming down, then a thin ringing and its breath
  houndCrash(x, z) { if (!gateS('hc', 400)) return; const pl = at(x, z); boom(() => { play('wall', x, z, { vol: 1, rate: .55, send: .4 }); play('heavy', x, z, { vol: 1, rate: .5 }); tone(40, .9, .7, 'sine', 22, 0, pl, .4); }); for (let i = 0; i < 6; i++) play('thud', x, z, { vol: .3 - i * .03, rate: 1.1 + Math.random() * .5, delay: .35 + i * .11 + Math.random() * .06 });
    tone(290, .3, .14, 'triangle', 160, .12, pl, .3); tone(1980, 1.6, .025, 'sine', 1960, .25, pl, .5); for (let i = 0; i < 3; i++) { noise(.36, 340, 1.8, .2, 'bandpass', 620, pl, .75 + i * .72); noise(.3, 560, 1.8, .14, 'bandpass', 260, pl, 1.1 + i * .72); } noise(.4, 1200, 2, .16, 'bandpass', 700, pl, HOUND.daze.t * .82); },
  // the roar breaks and falls away, the body lands, one breath out
  houndDie(x, z) { const pl = at(x, z); tone(190, .3, .34, 'sawtooth', 150, 0, pl, .6); tone(150, .5, .28, 'sawtooth', 84, .28, pl, .6); tone(96, .55, .2, 'sawtooth', 50, .78, pl, .5); noise(.9, 500, 1.6, .2, 'bandpass', 220, pl, .1); boom(() => { play('thud', x, z, { vol: 1, rate: .4, delay: 1.34, send: .5 }); tone(42, .8, .6, 'sine', 22, 1.34, pl, .4); }); noise(.9, 420, 1.2, .2, 'bandpass', 160, pl, 1.75, .3); },
});
