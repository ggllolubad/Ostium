'use strict';
// Ground Coat (EB, 2026-12-22). A small chapel, half its end wall painted. With a plasterer's wide brush in both fists he has just drawn one stroke down a foe, from its shoulder to its hem -> a broad wet band of the course lies on it
// like a first coat, streaked and running -> the loaded brush stands at the band's end. Anchor: the band. Layers: chapel -> foe -> band -> him -> brush -> hands.
const P = require('../parts_el8'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp } = P;
module.exports = (course = 'fire') => {
  const C = hy.card('el_lay_the_ground', { land: [800, 340], course }), cl = M.CC[course][3], c = P.halfPainted(C, {});
  const F = P.foe8(C, c, [1.12, 2.42], { lit: '#ffe8c4', L: [500, 200], glow: 0.3, bend: [0, 4, 14, 24, 24], dy: [0, 0, 3, 6, 8], face: -1, head: -12, eyes: 'wide', seed: 6, back: { arm: [[84, -246], [156, -284], [158, -388]], axe: [-54, 88, 64, -1, 50] }, far: { sh: [-6, -240], el: [-82, -276], wr: [-92, -376], hand: 'open' } });
  const q = [F.at(23.4, -0.62), F.at(18, -0.2), F.at(11, 0.16), F.at(5.4, 0.42)], e = q[3]; P.coatBand(C, course, q, 96, F.outline, { seed: 5 }); E.eyes(C, F, F.k);
  const B = P.wallBrush(C, [e[0] + 10, e[1] + 14], 50, 108, 128, course);
  const m = P.him8(C, c, [-0.1, 2.36], { torso: 14, head: 0 }, { course, legs: { n: -116, f: 104 }, hipY: 268, dx: -14 }, { n: { to: B.grip(0.92), grip: 50, bend: 1, len: 1.0 }, f: { to: B.grip(0.36), grip: 50, bend: -1, len: 1.2 } });
  m.shadow(m.p[0], m.p[1] - 2, 160); m.draw({ near: false }); B.handle(); B.head(); m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n');
  return C.svg();
};
module.exports.courses = true;
