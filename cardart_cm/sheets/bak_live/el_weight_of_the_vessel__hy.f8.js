'use strict';
// Heft (EF, 2026-12-23). A potter's yard in the morning. A full amphora by both its handles, he has swung it round with his whole body -> its foot goes into the foe's chest -> the jar splits from the blow and the course jumps from every crack.
// Anchor: the foot of the jar on the breast. Layers: yard -> foe -> course on it -> his far side -> jar -> cracks -> both hands -> blow.
const X = require('../parts_el12'), { E9, K, A, PV, M, hy, G, lerp, foe10, him7 } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_weight_of_the_vessel', { land: [700, 300], course }), cl = M.CC[course][3], c = X.potteryYard(C), z = 2.32, k = c.s(z) * 1.8 / 606;
  X.feet(C, c, -0.7, z); X.feet(C, c, 0.92, z);
  const F = foe10(C, c, [0.92, z], { L: [620, 300], lit: cl, glow: 0.4, bend: [-26, -10, 14, 50, 72], dy: [0, 2, 8, 20, 30], face: -1, head: -16, eyes: 'wide', seed: 5, back: { arm: [[88, -232], [158, -262], [170, -356]], axe: [-70, 92, 64, -1, 60] } });
  const h = F.at(18.6, 0.5); F.solid(() => X.take10(C, course, F, [h[0] + 34, h[1] + 112], 58, { seed: 6 })); F.front([20, -232], [-66, -262], [-92, -346], 'open');
  const L = 284, deg = 183, foot = [h[0] - 4, h[1] - 14], J = X.amphora12(C, foot, deg, L, { R: 0.255 });
  const n = J.h(1), u = J.h(-1), lo = n[1] > u[1] ? n : u, up = n[1] > u[1] ? u : n;
  const m = him7(C, c, [-0.7, z], { torso: 18, head: -14 }, { course, bag: false, legs: { n: -120, f: 104 }, hipY: 272, lit: { rim: cl } }, { n: { to: lo, grip: deg - 90, bend: 1, len: 1.05 }, f: { to: up, grip: deg - 90, bend: 1, len: 1.2 } });
  m.draw(); J.draw();
  const q = (a, b) => J.Q(a, b * J.rAt(a));
  X.clip(C, J.outline, () => { for (const [a, w, s, li] of [[[q(0.0, 0.3), q(0.14, 0.42), q(0.26, 0.2), q(0.4, 0.36), q(0.6, 0.2)], 19, 3, [[0.3, 38], [0.64, 30]]], [[q(0.16, 0.42), q(0.24, 0.66), q(0.36, 0.72), q(0.46, 0.98)], 10, 12, []], [[q(0.0, -0.1), q(0.12, -0.4), q(0.26, -0.44), q(0.36, -0.8)], 17, 5, [[0.5, 34]]], [[q(0.27, 0.2), q(0.36, -0.06), q(0.5, -0.2), q(0.57, -0.46)], 10, 8, [[0.7, 24]]], [[q(0.13, -0.4), q(0.2, -0.64), q(0.24, -0.98)], 8, 9, []]]) X.crack12(C, course, a, w, { seed: s, licks: li }); });
  F.solid(() => { X.hit10(C, course, [foot[0] + 14, foot[1]], 60, { dir: [1, -0.1], seed: 5, avoid: F.keep(56) }); });
  for (const [x, y, z, a, bd] of [[-30, -62, 17, 20, 1], [-66, 78, 20, -30, 0], [6, -96, 11, 60, 0], [-20, 104, 12, 10, 0], [-104, -84, 9, 40, 0]]) X.sherd12(C, [foot[0] + x, foot[1] + y], z, a, { seed: Math.round(z), band: !!bd });
  m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n'); F.eyes();
  return C.svg();
};
module.exports.courses = true;
