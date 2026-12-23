'use strict';
// Ground Coat (EB, repaired by ED 2026-12-23). A small chapel, half its end wall painted. With a plasterer's wide brush in both fists he has just drawn one stroke down a foe, from its shoulder down to its hip -> a broad wet band of the course lies on it
// like a first coat, streaked and running -> the loaded brush stands at the band's end. Anchor: the band. Layers: chapel -> foe -> band -> him -> brush -> hands.
const P = require('../parts_el16'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp } = P;
module.exports = (course = 'fire') => {
  const C = hy.card('el_lay_the_ground', { land: [800, 340], course }), cl = M.CC[course][3], c = P.halfPainted(C, {});
  const F = P.foe10(C, c, [1.12, 2.42], { lit: '#ffe8c4', L: [500, 200], glow: 0.3, bend: [0, 4, 14, 24, 24], dy: [0, 0, 3, 6, 8], face: -1, head: -12, eyes: 'wide', seed: 6, back: { arm: [[74, -236], [146, -258], [164, -352]], axe: [-62, 90, 64, -1, 56] }, far: { sh: [0, -236], el: [-74, -268], wr: [-88, -356], hand: 'open' } });
  const q = [F.at(23.8, -0.66), F.at(20.4, -0.36), F.at(16.4, -0.04), F.at(12.2, 0.32)], e = q[3]; F.solid(() => P.coat16(C, course, q, 92, F.outline, { seed: 5, life: 28 })); F.eyes();
  const B = P.wallBrush(C, [e[0] + 14, e[1] + 14], 18, 66, 124, course, { lag: 10 });
  const m = P.him8(C, c, [-0.3, 2.36], { torso: 10, head: 0 }, { course, legs: { n: -104, f: 96 }, hipY: 276, dx: -6 }, { n: { to: B.grip(0.66), grip: 18, bend: 1, len: 1.08 }, f: { to: B.grip(0.2), grip: 18, bend: 1, len: 1.2 } });
  m.shadow(m.p[0], m.p[1] - 2, 160); m.draw({ near: false }); B.handle(); B.head(); P.load16(C, course, B, 66); m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n');
  return C.svg();
};
module.exports.courses = true;
