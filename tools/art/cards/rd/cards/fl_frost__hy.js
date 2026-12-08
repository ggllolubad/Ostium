'use strict';
// Frost Phial (hybrid): the game's phial model cracking in mid-air as the cold blooms out of it.
const { Card, poly, DK } = require('../kit');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.frost, C = new Card('fph', { seed: 381, pal, focus: [600, 300], rays: 20, course: 'frost' });
  C.ef('frost', [650, 340], 230, [1, 0.1]);
  C.img('/home/claude/ostium/build/emblem2/_objcut/fl_frost.png', { at: [540, 280], h: 520, rot: -36, filter: 'url(#fig)' });
  C.line('M520,230L560,290L530,330L590,380L560,430', { w: 5, col: '#ffffff', op: 0.9 });
  for (let i = 0; i < 10; i++) { const a = C.r() * Math.PI * 2, d = 220 + C.r() * 200; P.at(C, 620 + Math.cos(a) * d, 320 + Math.sin(a) * d * 0.7, a * 57, 0.6 + C.r() * 0.6, C2 => C2.cel(poly([[-14, -6], [18, -2], [10, 8], [-12, 6]]), 'rgba(220,240,255,0.8)', { w: 2.5 })); }
  return C.svg();
};
