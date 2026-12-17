'use strict';
// Nightwatch: the lantern set down and burning, its circle of light on the ground the one safe place; out in the dark
// at the circle's edge the eyes wait and come no nearer.
const K = require('../r2kit'), P = require('../r2parts'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('bw_hold_through_the_night', { land: [560, 300] }), at = [560, 290], h = 480;
  C.fill('M0,0H1120V612H0Z', '#000', 0.4);
  C.raw(`<ellipse cx="560" cy="${at[1] + h * 0.48}" rx="420" ry="90" fill="#ffd890" opacity="0.32" filter="url(#soft2)"/><ellipse cx="560" cy="300" rx="420" ry="310" fill="#ffd890" opacity="0.16" filter="url(#soft2)"/>`);
  K.eyes(C, [[80, 260, 0.9, 0.8], [180, 470, 1.2, 0.9], [990, 300, 1.0, 0.85], [1060, 480, 1.3, 0.9], [910, 120, 0.6, 0.5], [230, 110, 0.6, 0.5]]);
  K.obj(C, 'bw_hold_through_the_night', { at, h, rot: 2 });
  C.glow(560, 320, 200, '#ffc870', 0.6);
  for (const [x, y, a, k] of [[700, 170, 20, 0.9], [420, 230, -30, 0.75], [690, 400, 60, 0.7], [400, 430, -10, 0.6]]) P.moth(C, [x, y], a, k);
  return C.svg();
};
