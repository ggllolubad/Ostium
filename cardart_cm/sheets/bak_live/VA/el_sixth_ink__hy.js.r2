'use strict';
// Sixth Ink (repair 2026-12-22). A town square on a winter night by a fountain frozen in mid-fall: a great foe has gone down on its knees in the snow under five courses at once, each at work on another part of it -> standing before
// it he reaches out one finger, its tip alight with the course that is still missing, and sets it on the foe's brow.
// Anchor: the foe's brow. Layers: sky, houses, fountain -> foe -> five courses -> him -> arm, pointing hand -> the touch.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_sixth_ink', { land: [560, 240], course }), cl = M.CC[course][3], i0 = M.COURSES.indexOf(course), rest = [1, 2, 3, 4, 5].map(i => M.COURSES[(i0 + i) % 6]); E4.frozenSquare(C, { fx: 940 });
  PV.halo(C, [660, 330], 330, 0.4, '#c0d0e8');
  const F = PV.cloak(C, { spine: [[748, 600], [784, 520], [752, 400], [706, 296], [678, 236]], w: [160, 132, 104, 100, 44], k: 1.22, face: -1, head: 0, L: [420, 180], lit: '#c8d8ee', eyes: 'wide', seed: 6, glow: 0.24, near: { sh: [690, 350], el: [622, 452], wr: [640, 548], hand: 'open' }, far: { sh: [806, 370], el: [880, 470], wr: [868, 566], hand: 'open' } }), av = F.eyesAt.map(e => [...e, 40]), brow = F.H(36, -112);
  (C._foes = C._foes || []).push(F.outline); [[806, 318, 42], [710, 366, 42], [812, 430, 46], [726, 520, 44], [634, 456, 32]].forEach(([x, y, R], i) => M.hit(C, rest[i], [x, y], R, { dir: [0.3, 1], avoid: av, seed: 4 + i * 3 }));
  const sc = 0.93, ft = [262, 592], q = PV.curve([F.H(34, -114), F.H(14, -134), F.H(-8, -150), F.H(-34, -164)], 60), tc = q[Math.round(q.length * 0.3)], wr = [tc[0] - 90, tc[1] + 30], g = Math.atan2(tc[1] - wr[1], tc[0] - wr[0]) * 57.3 + 4;
  // the sixth: one stroke down the front of the hood, over its brow
  M.light(C, course, tc, 130, 0.8); (() => E4.living(C, q, course === 'void' ? 26 : 19, course, { seed: 5, k: 0.8, ks: [0.2, 0.6, 0.7, 0.56, 0.6, 0.3] }))(); E.eyes(C, F, 1.22);
  const R = M.mage(C, { torso: 4, head: 2 }, { at: [ft[0], ft[1] - 292 * sc], scale: sc, course, legs: { n: { a: [ft[0] - 58, ft[1] - 28 * sc] }, f: { a: [ft[0] + 64, ft[1] - 28 * sc] } } }, { n: { to: [ft[0] + 2, ft[1] - 262 * sc], grip: 80, bend: 1, roll: 0.5 }, f: { to: [wr[0] + 7, wr[1] - 4], open: true, bend: 1, len: 1.08 } }); R.shadow(ft[0], ft[1], 150); R.top('f', ['mouth', 'fore', 'sleeve'], true);
  const H = E4.handPoint(C, wr, g, 0.46, { course }); H.draw(); R.draw({ far: false }); R.eye(); R.veins('n'); PV.halo(C, H.tip, 26, 0.9, M.CC[course][course === 'void' ? 3 : 1]);
  return C.svg();
};
module.exports.courses = true;
