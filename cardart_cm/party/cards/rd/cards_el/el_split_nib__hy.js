'use strict';
// Split Nib (EF, 2026-12-23). A high stone hall seen from the floor, one sheet of parchment on it as big as a carpet. In both fists he drives a goose quill as tall as himself; its nib has split, and each half writes a line of another course ->
// the two lines run round the foe's feet from both sides and climb its hem. Drawn with him at the left, turned over at the end. Anchor: the split nib. Layers: hall, sheet -> far line -> foe -> near line -> quill -> him.
const X = require('../parts_el12'), { E9, K, A, PV, M, hy, G, lerp, foe10, him7 } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_split_nib', { land: [600, 520], course }), cl = M.CC[course][3], o2 = M.NEXT[course], c = X.scribeHall(C), z = 2.3, zf = 2.85, xf = 1.45;
  X.feet(C, c, -0.76, z); const n0 = c.P(0.02, 0, z), ta = [n0[0] - 6, n0[1] + 14], tb = [n0[0] + 54, n0[1] - 8];
  const fa = [(ta[0] - c.v[0]) / c.s(1.98), 1.98], fb = [(tb[0] - c.v[0]) / c.s(2.2), 2.24];
  const La = X.written12(C, c, o2, [[fb[0], 2.3], [0.62, 2.62], [0.9, 3.3], [1.5, 3.62], [2.1, 3.3], [2.26, 2.86]], 0.1, { seed: 6 });
  X.feet(C, c, xf, zf);
  const F = foe10(C, c, [xf, zf], { L: [560, 480], lit: cl, glow: 0.4, bend: [0, 4, 14, 26, 32], dy: [0, 0, 3, 8, 12], face: -1, head: -8, eyes: 'wide', seed: 5, back: { arm: [[74, -234], [146, -262], [160, -352]], axe: [-70, 92, 64, -1, 60] } });
  F.solid(() => { X.take10(C, course, F, F.q(-58, -34), 66 * F.k * 1.5, { seed: 6 }); X.take10(C, o2, F, F.q(56, -40), 62 * F.k * 1.5, { seed: 7 }); });
  F.front([4, -232], [-74, -200], [-122, -136], 'open'); F.eyes();
  const Lb = X.written12(C, c, course, [[fa[0], 1.98], [0.45, 1.9], [0.95, 2.02], [1.5, 2.12], [2.0, 2.3], [2.12, 2.62]], 0.1, { seed: 4 });
  const nr = [n0[0] - 16, n0[1] - 74], Q = X.quill12(C, nr, [nr[0] - 66, nr[1] - 372], 12, [ta, tb], { vane: 54 }), g = Q.Q(0.3), g2 = Q.Q(0.5), dg = Math.atan2(Q.u[1], Q.u[0]) / X.D2;
  const m = him7(C, c, [-0.76, z], { torso: 14, head: 6 }, { course, legs: { n: -90, f: 84 }, hipY: 284, lit: { rim: cl } }, { n: { to: Q.Q(0.33), grip: dg, bend: 1, len: 1.05 }, f: { to: Q.Q(0.5), grip: dg, bend: 1, len: 1.1 } });
  m.draw({ near: false }); Q.draw(); m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n');
  for (const [k, t, zz] of [[course, ta, 34], [o2, tb, 30]]) if (k === 'water' || k === 'toxin') E9.flux(C, k, [[t[0] + 4, t[1] - 22], [t[0], t[1] - 6], [t[0] - 2, t[1] + 6]], 6, { seed: 3, w0: 0.4, prof: q => 0.4 + 0.6 * q, end: 0.98, drops: 3, hang: [] }); else M.lick(C, k, [t[0], t[1] + 2], zz, { seed: 3 });
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
