'use strict';
// Split Nib (EF, 2026-12-23). A high stone hall seen from the floor, one sheet of parchment on it as big as a carpet. In both fists he drives a goose quill as tall as himself; its broad metal nib has split, and each half writes a line of another course ->
// the two wet lines run side by side to the foe, one to each edge of its hem, and climb it. They never close round it. Drawn with him at the left, turned over at the end. Anchor: the split nib. Layers: hall, sheet -> far line -> foe -> near line -> quill -> him.
const X = require('../parts_el17'), { E9, K, A, PV, M, hy, G, lerp, foe10, him7 } = X;
const N25 = require('../parts_el25'); // EV2, 23 Dec: the courses' effects in single versions
const V = require('../parts_el26'); // VA, 23 Dec: fire, rime and lightning along the ink line and up the hem: uneven, with gaps, the base ON the line
const N32 = require('../parts_el32'), line = (C, c, k, q, w, o) => ['water', 'toxin'].includes(k) ? N32.ink32(C, c, k, [[q[0][0] + (o.k > 1 ? -0.006 : 0), q[0][1] + (o.k > 1 ? 0.075 : 0)], ...q.slice(1)], w, o) : V.line26(C, c, k, q, w, o); // WB, 23 Dec: slime and water lie flat as wet ink (were a domed slug)
const climb = (C, course, F, x, h, seed) => { const Q = (a, b) => F.q(x + a, b), k = F.k; if (course === 'lightning') return A.clipTo(C, F.outline, () => { M.light(C, course, Q(0, -30), h * k * 0.8, 0.5); V.bolt24(C, [Q(-22, 8), Q(4, -h * 0.35), Q(-10, -h * 0.7), Q(12, -h * 1.2)], 6 * k + 1, { seed, w0: 0.6, step: 11, forks: [[0.36, 1, 0.26], [0.62, -1, 0.2]] }); });
  if (course === 'fire') return V.flames26(C, [Q(-44, 0), Q(-14, 8), Q(16, 8), Q(44, 0)], [[0.04, 34, -104, 10, 0.2], [0.24, 74, -92, 15, -0.12], [0.42, 38, -84, 11, 0.2], [0.62, h * 1.05, -92, 18, 0.1], [0.82, 52, -80, 12, -0.16], [0.98, 24, -72, 8, 0]].map(([u, l, a, w, c]) => [u, l * k, a, w * k, c]), { seed, band: 8 * k, warp: 14, light: 0.4 });
  if (course === 'frost') return V.crust26(C, [Q(-44, -2), Q(-12, 8), Q(18, 8), Q(46, -2)], [2, 7, 8, 2].map(v => v * k), [[0.06, -114, 34, 11], [0.26, -98, 66, 16], [0.42, -78, 40, 12], [0.6, -94, h * 0.9, 20], [0.78, -70, 52, 14], [0.94, -56, 28, 10]].map(([u, a, l, w]) => [u, a, l * k, w * k]), { seed }); if (course === 'water') return A.clipTo(C, F.outline, () => V.wet26(C, Q(0, -h * 0.72), 34 * k, { seed })); if (course === 'toxin') return A.clipTo(C, F.outline, () => V.slimeHit25(C, course, Q(0, -h * 0.72), 36 * k, { seed, a: 8, up: 0.5, runs: [[-0.44, 0.24, 0.1], [0.08, 1.5, 0.14], [0.56, 0.5, 0.08]], light: 0.3 })); return X.climb17(C, course, F, x, h, { seed }); };
module.exports = (course = 'fire') => {
  const C = hy.card('el_split_nib', { land: [600, 520], course }), cl = M.CC[course][3], o2 = M.NEXT[course], c = X.scribeHall(C), z = 2.3, zf = 2.85, xf = 1.45;
  X.feet(C, c, -0.66, z); const n0 = c.P(0.02, 0, z), ta = [n0[0] - 12, n0[1] + 18], tb = [n0[0] + 46, n0[1] - 2];
  const fa = [(ta[0] - c.v[0]) / c.s(1.98), 1.98], fb = [(tb[0] - c.v[0]) / c.s(2.2), 2.24];
  line(C, c, o2, [[fb[0], 2.26], [0.46, 2.52], [0.72, 2.6], [1.04, 3.02], [1.5, 3.22], [1.86, 3.0]], 0.25, { seed: course === 'fire' ? 9 : 6, k: 0.9, pool: 0.5 });
  X.feet(C, c, xf, zf);
  const F = foe10(C, c, [xf, zf], { L: [560, 480], lit: cl, glow: 0.4, bend: [0, 4, 14, 26, 32], dy: [0, 0, 3, 8, 12], face: -1, head: -8, eyes: 'wide', seed: 5, back: { arm: [[74, -234], [146, -262], [160, -352]], axe: [-70, 92, 64, -1, 60] } });
  F.solid(() => { climb(C, course, F, -52, 116, 6); climb(C, o2, F, 50, 100, 7); });
  F.front([4, -232], [-74, -200], [-122, -136], 'open'); F.eyes();
  line(C, c, course, [[fa[0], 1.98], [0.3, 1.86], [0.62, 2.06], [0.9, 2.1], [1.14, 2.36], [1.26, 2.76]], 0.24, { seed: 4, k: 1.05 });
  const nr = [n0[0] - 4, n0[1] - 92], Q = X.quill12(C, nr, [nr[0] + 4, nr[1] - 356], 12, [ta, tb], { vane: 54 }), g = Q.Q(0.3), g2 = Q.Q(0.5), dg = Math.atan2(Q.u[1], Q.u[0]) / X.D2;
  const m = him7(C, c, [-0.66, z], { torso: 8, head: 8 }, { course, legs: { n: -90, f: 84 }, hipY: 284, lit: { rim: cl } }, { n: { to: Q.Q(0.33), grip: dg, bend: 1, len: 1.05 }, f: { to: Q.Q(0.5), grip: dg, bend: 1, len: 1.1 } });
  Q.draw(); X.nib17(C, [nr[0], nr[1] - 2], [ta, tb], 29); m.draw({ near: false }); m.top('n');   /* WB, 23 Dec: the quill stands behind both arms: the far forearm is seen from its sleeve to the upper fist (the fist hung alone on the feather) */ m.eye(); m.veins('n');
  for (const [k, t, zz] of [[course, ta, 26], [o2, tb, 22]]) if (k === 'fire') V.flames26(C, [[t[0] - 12, t[1] + 2], [t[0], t[1] + 4], [t[0] + 12, t[1] + 1]], [[0.1, 12, -100, 5, 0.2], [0.45, zz * 1.1, -92, 7, 0.14], [0.85, 15, -76, 5, 0]], { seed: 3, band: 4, warp: 9, light: 0.3, sparks: 3 }); else if (k === 'frost') V.crust26(C, [[t[0] - 14, t[1] + 2], [t[0], t[1] + 4], [t[0] + 14, t[1] + 1]], [1, 4, 1], [[0.2, -116, 12, 5], [0.46, -84, zz, 8], [0.8, -62, 14, 6]], { seed: 3 }); else PV.halo(C, t, 26, 0.7, M.CC[k][3]);
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
