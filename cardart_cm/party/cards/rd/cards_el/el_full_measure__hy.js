'use strict';
// Full Measure (EB, 2026-12-22). A town weigh-house by day. A corn measure stands brimming with the course on the bench; both fists on the strike, he draws the straight board across its rim -> behind the board it lies level,
// before it the heap is pushed over the edge -> it goes full on the breast of the foe before the bench. Anchor: the rim, the board on it.
// Layers: house -> foe -> bench -> measure -> level matter -> him -> board -> hands -> heap -> fall -> hits.
const P = require('../parts_el8'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp, clip } = P;
module.exports = (course = 'fire') => {
  const C = hy.card('el_full_measure', { land: [620, 330], course }), cl = M.CC[course][3], c = P.weighHouse(C, { v: [560, 158], H: 1.85 });
  P.bench8(C, c, { x0: -0.62, x1: 0.38, z0: 1.72, z1: 2.5 });
  const F = P.foe8(C, c, [1.0, 2.0], { lit: cl, L: [620, 340], glow: 0.3, bend: [0, 6, 20, 40, 44], dy: [0, 0, 3, 8, 12], face: -1, head: -14, eyes: 'wide', seed: 6, back: { arm: [[84, -240], [176, -238], [196, -352]], axe: [-66, 92, 64, -1, 60] }, far: { sh: [-10, -236], el: [-92, -196], wr: [-128, -140], hand: 'open' } });
  const b = c.P(0.0, 0.86, 2.1), T = P.tub8(C, b, 98, 96, { e: 0.3 }), R0 = T.C0; T.body(); T.rim();
  clip(C, T.inD, () => { E5.matter(C, course, T.inD, [R0[0] - 90, R0[1] - 40, R0[0] + 90, R0[1] + 42], { seed: 6 }); }); M.light(C, course, R0, 170, 0.6);
  const a = [R0[0] - 168, R0[1] + 22], e = [R0[0] + 84, R0[1] - 38], at = t => lerp(a, e, t);
  const m = P.him8(C, c, [-1.08, 2.1], { torso: 9, head: 8 }, { course, hipY: 290, dx: 0 }, { n: { to: at(0.07), grip: 166, bend: 1, len: 1.05 }, f: { to: at(0.3), grip: 166, bend: 1, len: 1.15 } });
  m.draw({ near: false }); P.plank(C, a, e, 24, { seed: 5 });
  m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n');
  const h = F.at(19, 0.75); P.solidly(C, F, () => E6.take6(C, course, F, { c: [h[0] + 10, h[1] + 100], r: 60 }, { seed: 6 }));
  const q = (x, y) => [R0[0] + x, R0[1] + y], top = [[74, -34, 56], [104, -40, 50], [44, -14, 56], [84, -14, 60], [20, 8, 46], [62, 10, 54], [106, 2, 46]].map(([x, y, z]) => [...q(x, y), z]);
  P.solidly(C, F, () => { P.pour8(C, course, [q(64, -34), q(96, -68), q(160, -64), [h[0] - 44, h[1] - 54], [h[0] + 8, h[1] - 8]], [q(-58, 12), q(20, 33), q(96, 27), q(140, 32), [h[0] - 60, h[1] + 44], [h[0] - 22, h[1] + 96]], { k: 0.8, seed: 6, soft: 0.02 }); P.tops8(C, course, top, { seed: 5 }); });
  P.solidly(C, F, () => E6.hit6(C, course, h, 66, { dir: [1, 0.2], seed: 5, avoid: F.eyesAt.map(q => [...q, 78]) }));
  E.eyes(C, F, F.k);
  return C.svg();
};
module.exports.courses = true;
