'use strict';
// not a card: the course kit on trial (cast + hit + take), one panel a course
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_el2'), { hy, f } = K;
module.exports = (course = 'fire') => { const C = hy.card('zz_kit', { land: [760, 300], course }); PV.stoneRoom(C, { floorY: 500, L: [560, 260], R: 640, warm: '#6a5c4c', cold: '#100d0b', floorWarm: '#5a4c3c' });
  const F = { spine: [[850, 566], [860, 470], [872, 380], [874, 300], [868, 258]], k: 1.04, face: -1, head: -6, L: [560, 260], lit: M.CC[course][3], eyes: 'wide', seed: 5, glow: 0.3, near: { el: [766, 470], wr: [716, 396], hand: 'open' }, far: { el: [990, 420], wr: [1034, 520], hand: 'open' } }, Q = PV.cloak(C, F), p = Q.at(19, 0.5);
  M.take(C, course, Q, { c: Q.at(10.6, -0.06), r: 88 }, {});
  const R = M.mage(C, { torso: 10, head: -6 }, { at: [170, 380], scale: 0.86, course, legs: { n: { a: [70, 560] }, f: { a: [270, 558] } } }, { n: { to: [344, 292], open: true, spread: 0.5, wrist: -8 }, f: { to: [336, 352], open: true, wrist: -10, len: 1.15 } }); R.shadow(180, 588, 150); R.draw(); R.veins('n'); R.veins('f'); R.eye();
  M.cast(C, course, [376, 284], [p[0] - 24, p[1]], { sag: -34, avoid: Q.eyesAt }); M.hit(C, course, p, 84, { dir: [1, 0], avoid: Q.eyesAt });
  return C.svg(); };
module.exports.courses = true;
