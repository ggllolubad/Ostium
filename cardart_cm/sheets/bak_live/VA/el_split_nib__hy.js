'use strict';
// Split Nib (EF, 2026-12-23). A high stone hall seen from the floor, one sheet of parchment on it as big as a carpet. In both fists he drives a goose quill as tall as himself; its broad metal nib has split, and each half writes a line of another course ->
// the two wet lines run side by side to the foe, one to each edge of its hem, and climb it. They never close round it. Drawn with him at the left, turned over at the end. Anchor: the split nib. Layers: hall, sheet -> far line -> foe -> near line -> quill -> him.
const X = require('../parts_el17'), { E9, K, A, PV, M, hy, G, lerp, foe10, him7 } = X;
const N25 = require('../parts_el25'); // EV2, 23 Dec: the courses' effects in single versions
module.exports = (course = 'fire') => {
  const C = hy.card('el_split_nib', { land: [600, 520], course }), cl = M.CC[course][3], o2 = M.NEXT[course], c = X.scribeHall(C), z = 2.3, zf = 2.85, xf = 1.45;
  X.feet(C, c, -0.66, z); const n0 = c.P(0.02, 0, z), ta = [n0[0] - 12, n0[1] + 18], tb = [n0[0] + 46, n0[1] - 2];
  const fa = [(ta[0] - c.v[0]) / c.s(1.98), 1.98], fb = [(tb[0] - c.v[0]) / c.s(2.2), 2.24];
  const La = X.brush17(C, c, o2, [[fb[0], 2.26], [0.46, 2.52], [0.72, 2.6], [1.04, 3.02], [1.5, 3.22], [1.86, 3.0]], 0.25, { seed: course === 'fire' ? 9 : 6 });
  X.feet(C, c, xf, zf);
  const F = foe10(C, c, [xf, zf], { L: [560, 480], lit: cl, glow: 0.4, bend: [0, 4, 14, 26, 32], dy: [0, 0, 3, 8, 12], face: -1, head: -8, eyes: 'wide', seed: 5, back: { arm: [[74, -234], [146, -262], [160, -352]], axe: [-70, 92, 64, -1, 60] } });
  F.solid(() => { X.climb17(C, course, F, -52, 116, { seed: 6 }); X.climb17(C, o2, F, 50, 100, { seed: 7 }); });
  F.front([4, -232], [-74, -200], [-122, -136], 'open'); F.eyes();
  const Lb = (course === 'fire' ? (K1, c1, co, q, w, o) => X.written12(K1, c1, co, q, w * 0.55, { ...o, tall: 0.34 }) : X.brush17)(C, c, course, [[fa[0], 1.98], [0.3, 1.86], [0.62, 2.06], [0.9, 2.1], [1.14, 2.36], [1.26, 2.76]], 0.24, { seed: 4 });
  if (course === 'fire') for (const [t, z] of [[0.92, 58], [0.13, 34], [0.8, 44], [0.27, 26], [0.6, 40], [0.45, 30], [0.7, 24]]) { const p = Lb.at(t); M.lick(C, 'fire', [p[0], p[1] + 6], z, { seed: 3 + Math.round(t * 40) }); }
  const nr = [n0[0] - 4, n0[1] - 92], Q = X.quill12(C, nr, [nr[0] + 4, nr[1] - 356], 12, [ta, tb], { vane: 54 }), g = Q.Q(0.3), g2 = Q.Q(0.5), dg = Math.atan2(Q.u[1], Q.u[0]) / X.D2;
  const m = him7(C, c, [-0.66, z], { torso: 8, head: 8 }, { course, legs: { n: -90, f: 84 }, hipY: 284, lit: { rim: cl } }, { n: { to: Q.Q(0.33), grip: dg, bend: 1, len: 1.05 }, f: { to: Q.Q(0.5), grip: dg, bend: 1, len: 1.1 } });
  m.draw({ near: false }); Q.draw(); X.nib17(C, [nr[0], nr[1] - 2], [ta, tb], 29); m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n');
  for (const [k, t, zz] of [[course, ta, 26], [o2, tb, 22]]) if (k === 'fire' || k === 'frost') M.lick(C, k, [t[0], t[1] + 3], zz, { seed: 3 }); else PV.halo(C, t, 26, 0.7, M.CC[k][3]);
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
