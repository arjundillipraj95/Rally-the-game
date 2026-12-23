// HIT4 (Arjun 23 Dec) the sounds of a special landing (render/bodyhit.js): what rises before it, and each one's own hit,
// played past the dip that hushes everything else for a split second (ui/audio.js boom, hush). Recordings we have plus
// synthesis, until recorded ones come. Added to sfx.
import { sfx, playS as play, toneS as tone, noiseS as noise, atS as at, boom } from './audio.js';

Object.assign(sfx, {
  // a leap coming down: wind rising for `sec` s, stopping dead just before the landing
  fallRise(x, z, sec = .7, deep = false) { const pl = at(x, z); if (pl.v < .15) return;
    noise(sec, deep ? 240 : 420, 1.1, .34, 'bandpass', deep ? 1100 : 2400, pl, 0, .3); tone(deep ? 70 : 120, sec, .1, 'sawtooth', deep ? 170 : 420, 0, pl, .3); },
  // Ram: a door of a shield: a crack of wood and iron, a low boom, grit under his heels
  hitRam(x, z) { boom(() => { const pl = at(x, z); tone(68, .42, .62, 'sine', 34, 0, pl, .3); noise(.05, 2600, .8, .4, 'highpass', 0, pl); play('wall', x, z, { vol: .75, rate: .72, send: .3 }); play('clang', x, z, { vol: .3, rate: .6 });
    noise(.34, 900, .7, .16, 'bandpass', 380, pl, .1, .1); }); },
  // Eagle's fall: stone breaking over a very low hit, the air sucked back after it
  hitEagle(x, z) { boom(() => { const pl = at(x, z); tone(52, .9, .8, 'sine', 24, 0, pl, .4); tone(104, .22, .3, 'triangle', 40, 0, pl, .3); play('heavy', x, z, { vol: 1, rate: .6, send: .4 }); play('wall', x, z, { vol: .9, rate: .55, delay: .02, send: .4 });
    for (let i = 0; i < 5; i++) noise(.05, 1500 + i * 420, 2.5, .2, 'bandpass', 700, pl, .04 + i * .055 + Math.random() * .02, .2); noise(.7, 300, .7, .22, 'lowpass', 90, pl, .06, .35); }); },
  // Thunder Drop: thump, thump, and a rumble rolling away
  hitThud(x, z) { boom(() => { const pl = at(x, z); tone(60, .3, .66, 'sine', 32, 0, pl, .3); tone(48, .42, .6, 'sine', 26, .13, pl, .35); play('thud', x, z, { vol: 1, rate: .6 }); play('thud', x, z, { vol: .8, rate: .5, delay: .13 });
    noise(.95, 190, .8, .42, 'lowpass', 60, pl, .05, .4); }); },
});
