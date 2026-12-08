'use strict';
// Plague Flask (hybrid): the flask comes down neck first and bursts on the floor between two foes; the sickness rolls
// out over them.
const hy = require('../hy');
const { poly } = require('../kit');
const P = require('../parts');
module.exports = () => {
  const C = hy.card('al_plague_flask', { land: [600, 420] });
  C.fill('M0,480L1120,470L1120,612L0,612Z', '#0e1208');
  hy.foe(C, 'cower', { at: [170, 600], h: 440, flip: true });
  hy.foe(C, 'doubled', { at: [960, 600], h: 500 });
  hy.hit(C, [600, 430], 200, [1, -0.2]);
  hy.obj(C, 'al_plague_flask', { at: [560, 230], h: 380, rot: 150 });
  for (let i = 0; i < 12; i++) { const a = -Math.PI + C.r() * Math.PI, d = 140 + C.r() * 240; P.at(C, 600 + Math.cos(a) * d * 1.2, 430 + Math.sin(a) * d * 0.6, C.r() * 360, 0.5 + C.r() * 0.7, C2 => C2.cel(poly([[-14, -8], [16, -4], [8, 10], [-10, 8]]), 'rgba(170,200,140,0.75)', { w: 2.5 })); }
  return C.svg();
};
