// DRAGON1 (Arjun 23 Dec 2026): the god dragon of 8:00 (design: Project doc claude/hound-and-dragon-design.md). Built so far:
// its look and its arrival, one for each god. Times in seconds from the start of the arrival, distances in metres.
export const DRAGON = {
  scale: 21,                  // (the model is .5 m to its horns: 10.5 m, 22 m from wing to wing)
  // the arrival's beats, the same for all four: the element gathers, breaks, the dragon rises, settles
  arrive: { gather: 1, breaks: 2.8, reveal: 3.2, up: 4.3, end: 5 },
  // by colour (config TEAMS): hide, belly and horns, the wings' skin, what glows; sky: the tint of the sky, sun: of the light
  looks: [
    { god: 'Marina', hide: 0x2a74cc, pale: 0xbfe9f2, skin: 0x37a6d8, glow: 0x7ff2ff, glowK: 1.5, sky: 0x0b3f78, sun: 0x8fd6ff },
    { god: 'Ash', hide: 0xb52c1c, pale: 0xf0b27a, skin: 0xd9481c, glow: 0xff7a1c, glowK: 2.4, sky: 0x4a0a06, sun: 0xff9a5c },
    { god: 'Onyx', hide: 0x3f8a55, pale: 0xb9b08c, skin: 0x5c8a4a, glow: 0x9dff7a, glowK: 1.6, sky: 0x16402a, sun: 0xb6e8a0 },
    { god: 'Skye', hide: 0xf2c550, pale: 0xfff3d0, skin: 0xffe49a, glow: 0xfff6c0, glowK: 1.5, sky: 0x2c3242, sun: 0xffe6a0 },
  ],
  tint: { sign: .55, top: .9, stay: .3 }, // (how much of the sky turns: during the sign and the gathering, at the break, afterwards)
};
