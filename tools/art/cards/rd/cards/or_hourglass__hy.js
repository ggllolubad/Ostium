'use strict';
// Hourglass (hybrid): the game's hourglass model caught mid-turn, grains hanging round it like stars.
const { Card, DK, f } = require('../kit');
module.exports = () => {
  const pal = DK.PAL.power, C = new Card('hgh', { seed: 401, pal, focus: [560, 300], rays: 20 });
  C.smear([300, 540], [820, 60], -230, 60, { op: 0.5 });
  C.img('/home/claude/ostium/build/emblem2/_objcut/or_hourglass.png', { at: [560, 300], h: 560, rot: 34, filter: 'url(#fig)' });
  for (let i = 0; i < 40; i++) { const a = C.r() * Math.PI * 2, d = 220 + C.r() * 220; C.raw(`<circle cx="${f(560 + Math.cos(a) * d * 1.3)}" cy="${f(306 + Math.sin(a) * d * 0.7)}" r="${f(1.5 + C.r() * 3)}" fill="#f0d080" opacity="${(0.4 + C.r() * 0.5).toFixed(2)}"/>`); }
  return C.svg();
};
