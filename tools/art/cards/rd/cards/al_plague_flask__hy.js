'use strict';
// Plague Flask (hybrid): the game's flask model tumbling down into the foes' feet, a green plague fume bursting up.
const { Card, poly, DK } = require('../kit');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.toxin, C = new Card('pfh', { seed: 431, pal, focus: [560, 360], rays: 20, course: 'toxin' });
  C.fill('M0,480L1120,470L1120,612L0,612Z', '#0e1208');
  C.img('/home/claude/ostium/assets/art/rigs/plague_wolf/full.png', { at: [160, 470], h: 460, dark: 0.4, flip: true });
  C.img('/home/claude/ostium/assets/art/rigs/fungal_husk/full.png', { at: [980, 400], h: 600, dark: 0.4 });
  C.ef('toxin', [600, 430], 220, [1, -0.2]);
  C.img('/home/claude/ostium/build/emblem2/_objcut/al_plague_flask.png', { at: [560, 230], h: 380, rot: 150, filter: 'url(#fig)' });
  for (let i = 0; i < 12; i++) { const a = -Math.PI + C.r() * Math.PI, d = 140 + C.r() * 240; P.at(C, 600 + Math.cos(a) * d * 1.2, 430 + Math.sin(a) * d * 0.6, C.r() * 360, 0.5 + C.r() * 0.7, C2 => C2.cel(poly([[-14, -8], [16, -4], [8, 10], [-10, 8]]), 'rgba(170,200,140,0.75)', { w: 2.5 })); }
  return C.svg();
};
