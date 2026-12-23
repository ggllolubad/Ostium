'use strict';
// Full Measure (EB, repaired by ED 2026-12-23). A town weigh-house by day. A corn measure stands brimming with the course on the bench; both fists on the strike, a long straight board that lies over both its rims, he draws it across ->
// behind the board the course lies level, before it the heap is pushed over the edge -> it goes full on the breast of the foe before the bench. Anchor: the board on the rims, both its ends in sight.
// Layers: house -> foe -> bench -> measure -> level matter -> him -> board -> hands -> heap -> fall -> hits.
const P = require('../parts_el10'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, lerp, clip } = P;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
const N25 = require('../parts_el25'); // EV2, 23 Dec: the courses' effects in single versions
module.exports = (course = 'fire') => {
  const C = hy.card('el_full_measure', { land: [650, 330], course }), cl = M.CC[course][3], c = P.weighHouse(C, { v: [560, 158], H: 1.85 }), run = course !== 'frost' && course !== 'fire';
  P.bench8(C, c, { x0: -0.42, x1: 0.6, z0: 1.72, z1: 2.5 });
  const F = P.foe10(C, c, [1.12, 2.0], { lit: cl, L: [640, 340], glow: 0.3, bend: [0, 6, 20, 40, 44], dy: [0, 0, 3, 8, 12], face: -1, head: -14, eyes: 'wide', seed: 6, back: { arm: [[78, -226], [156, -250], [184, -346]], axe: [-66, 92, 64, -1, 60] }, far: { sh: [6, -232], el: [-78, -164], wr: [-116, -84], hand: 'open' } });
  const b = c.P(0.18, 0.86, 2.1), T = P.tub8(C, b, 98, 96, { e: 0.3 }), R0 = T.C0, q = (x, y) => [R0[0] + x, R0[1] + y]; T.body(); T.rim();
  clip(C, T.inD, () => { E5.matter(C, course, T.inD, [R0[0] - 90, R0[1] - 40, R0[0] + 90, R0[1] + 42], { seed: 6 }); }); M.light(C, course, R0, 170, 0.6);
  const a = q(-206, 32), e = q(150, -50), at = t => lerp(a, e, t);
  const m = P.him8(C, c, [-0.94, 2.1], { torso: 12, head: 4 }, { course, hipY: 290, dx: 0 }, { n: { to: at(0.11), grip: 167, bend: 1, len: 1.05 }, f: { to: at(0.31), grip: 167, bend: 1, len: 1.2 } });
  m.draw({ near: false }); P.plank(C, a, e, 25, { seed: 5, col: '#b48a58' });
  m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n', course, 0.7);
  const h = F.at(18.4, 0.72); F.solid(() => T18(C, course, F, h, 58, () => P.take10(C, course, F, [h[0] + 10, h[1] + 100], 56, { seed: 6 }), { bolt: false }));
  if (course === 'toxin') F.solid(() => N25.slime25(C, 'toxin', [q(104, -2), q(136, -4), [h[0] - 44, h[1] - 28], [h[0], h[1] - 4]], 44, { seed: 6, root: 0.4, split: 0.36, sag: 0.3, extra: smooth([[-86, 12], [-56, 8], [-24, -2], [10, -4], [40, -15], [74, -19], [104, -22], [128, -14], [126, 8], [106, 12], [92, 8], [74, 17], [44, 24], [0, 27], [-46, 24], [-78, 18]].map(v => q(...v)), true, 0.8) + N25.drip25(q(90, 12), 44, 4.6, () => 0.3) + N25.drip25(q(58, 22), 20, 3.4, () => 0.6) + N25.drip25(q(110, 10), 70, 4, () => 0.6) }));
  else if (run) F.solid(() => P.stream10(C, course, [q(-44, 24), q(30, 6), q(98, -6), q(150, 10), [h[0] - 40, h[1] - 6], h], 40, { seed: 6, w0: 0.45, end: 0.75, down: 0.8 }));
  else if (course === 'fire') F.solid(() => P.fire10(C, [q(-46, 6), q(20, -14), q(84, -26), q(142, -24), [h[0] - 40, h[1] - 34], [h[0] + 6, h[1] - 8]], [q(-58, 26), q(20, 36), q(92, 28), q(132, 36), [h[0] - 48, h[1] + 24], [h[0] - 4, h[1] + 24]], { seed: 6, lick: 32, n: 9, to: 0.8 }));
  else F.solid(() => { P.pour8(C, course, [q(30, -10), q(80, -34), q(140, -36), [h[0] - 40, h[1] - 34], [h[0] + 10, h[1] - 6]], [q(-58, 20), q(20, 37), q(92, 28), q(136, 38), [h[0] - 50, h[1] + 22], [h[0] - 2, h[1] + 26]], { k: 0.8, seed: 6, soft: 0.02, tear: 0.2 }); P.tops8(C, course, [[64, 4, 40], [92, -10, 42], [24, 14, 36], [104, 8, 40]].map(([x, y, z]) => [...q(x, y), z]), { seed: 5 }); });
  F.solid(() => P.hit10(C, course, h, 58, { dir: [1, 0.2], seed: 5, avoid: F.keep(70) }));
  F.eyes();
  return C.svg();
};
module.exports.courses = true;
