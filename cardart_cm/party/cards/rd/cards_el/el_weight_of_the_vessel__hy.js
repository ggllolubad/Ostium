'use strict';
// Heft (EF, 2026-12-23). A potter's yard in the morning. A full amphora by both its handles, he has swung it round with his whole body -> its foot goes into the foe's chest -> the jar splits from the blow and the course jumps from every crack.
// Anchor: the foot of the jar on the breast. Layers: yard -> foe -> course on it -> his far side -> jar -> cracks -> both hands -> blow.
const X = require('../parts_el12'), { E9, K, A, PV, M, hy, G, lerp, foe10, him7 } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_weight_of_the_vessel', { land: [700, 300], course }), cl = M.CC[course][3], c = X.potteryYard(C), z = 2.2, k = c.s(z) * 1.8 / 606;
  X.feet(C, c, -1.02, z); X.feet(C, c, 0.92, z);
  const F = foe10(C, c, [0.92, z], { L: [620, 300], lit: cl, glow: 0.4, bend: [-26, -10, 14, 50, 72], dy: [0, 2, 8, 20, 30], face: -1, head: -16, eyes: 'wide', seed: 5, back: { arm: [[88, -232], [158, -262], [170, -356]], axe: [-70, 92, 64, -1, 60] } });
  const h = F.at(15.6, 0.42); F.solid(() => X.take10(C, course, F, [h[0] + 30, h[1] + 92], 58, { seed: 6 })); F.front([24, -226], [-44, -168], [-92, -104], 'open');
  const L = 330, deg = 172, foot = [h[0] - 2, h[1]], J = X.amphora12(C, foot, deg, L);
  const n = J.h(1), u = J.h(-1), lo = n[1] > u[1] ? n : u, up = n[1] > u[1] ? u : n;
  const m = him7(C, c, [-1.02, z], { torso: 22, head: -10 }, { course, bag: false, legs: { n: -120, f: 104 }, hipY: 268, lit: { rim: cl } }, { n: { to: lo, grip: deg - 90, bend: 1, len: 1.05 }, f: { to: up, grip: deg - 90, bend: 1, len: 1.2 } });
  m.draw(); J.draw();
  const q = (a, b) => J.Q(a, b * J.rAt(a));
  F.solid(() => { X.hit10(C, course, [foot[0] + 4, foot[1]], 74, { dir: [1, -0.1], seed: 5, avoid: F.keep(56) });
    for (const [a, w, s, li] of [[[q(0.0, 0.2), q(0.16, 0.5), q(0.3, 0.2), q(0.46, 0.52), q(0.6, 0.3)], 20, 3, [[0.2, 40], [0.55, 34]]], [[q(0.0, -0.1), q(0.14, -0.4), q(0.28, -0.3), q(0.4, -0.72), q(0.5, -0.86)], 17, 5, [[0.3, 36], [0.75, 30]]], [[q(0.24, -0.3), q(0.36, -0.08), q(0.5, -0.24), q(0.64, -0.2)], 12, 8, [[0.6, 26]]]]) X.crack12(C, course, a, w, { seed: s, licks: li }); });
  m.top('f', ['hand']); m.top('n', ['hand']); m.eye(); m.veins('n'); F.eyes();
  return C.svg();
};
module.exports.courses = true;
