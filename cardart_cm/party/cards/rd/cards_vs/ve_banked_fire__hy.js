'use strict';
// Banked Fire (redraw 2026-12-22). A bakehouse at night, the day's bread on the rack. He bends to the oven's mouth with a long wooden shovel, a load of ash on it -> tips it -> the ash sifts down over the coals and heaps on them; at the left end they still burn bare, at the right only a red seam shows at the heap's foot.
// Anchor: the shovel's blade in the mouth. Layers: room, oven -> coals, ash -> shovel, sift (all in front of the mouth) -> him: far hand, body, near hand.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_vs2'), V = require('../parts_ve3'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('ve_banked_fire', { land: [300, 330] }), B = V.bakehouse(C), b = (u, v) => B.bed(u, v), lit = '#ffb468';
  V.clip(C, B.mouth, () => { PV.halo(C, [220, 380], 260, 1, '#ff9a3a'); PV.coalBed(C, [236, 402], 400, 76, { seed: 5, size: 25 });
    PV.flames(C, [[112, 366, -98, 84, 24], [146, 350, -86, 118, 30], [184, 346, -96, 92, 26], [216, 350, -82, 62, 20]].map(([x, y, a, L, w], i) => ({ b: [x, y], a, L, w, s: i % 2 ? 8 : -8, ph: i })), {}); PV.halo(C, [160, 360], 90, 0.6, '#ffc060');
    V.ash(C, [[214, 418], [268, 384], [322, 356], [376, 350], [430, 374], [486, 414]], 424, { lit: [190, 400], R: 210 }); });
  const a = [936, 256], e = [474, 268];
  const R0 = t => V.L2(a, e, t), g = Math.atan2(e[1] - a[1], e[0] - a[0]) * 57.3;
  const R = M.monk(C, { torso: 22, head: 6 }, { at: [812, 352], scale: 0.98, mirror: true, lit: { dx: 7, rim: '#ffb060' }, legs: { n: { a: [890, 572] }, f: { a: [694, 566] } } }, { n: { to: R0(0.2), grip: g, bend: 1, len: 1.1 }, f: { to: R0(0.66), grip: g, bend: 1, len: 1.35 } });
  R.shadow(790, 602, 170); R.draw();
  const Q = V.ashShovel(C, a, e, 138, 74, { w: 15, lit: [330, 380] }); V.sift(C, Q.near[0], Q.near[1], 392, { seed: 4, drift: -4, n: 620 });
  R.top('f', ['hand']); R.top('n'); R.heart('gold', 40, 0.5);
  return C.svg();
};
