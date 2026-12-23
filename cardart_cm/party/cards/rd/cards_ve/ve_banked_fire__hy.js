'use strict';
// Banked Fire (repair 2026-12-23). A bakehouse at night, the day's bread on the rack. He bends to the oven's mouth with a long wooden shovel, a load of ash on it -> tips it -> the ash sifts down over the coals and heaps on them; at the left end they still burn bare, at the right only a red seam shows at the heap's foot.
// Anchor: the shovel's blade in the mouth. Layers: room, oven -> coals, ash -> shovel, sift (all in front of the mouth) -> him: far hand, body, near hand.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve3'), H = require('../parts_ve11'), Z = require('../parts_ve12'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('ve_banked_fire', { land: [300, 330] }), B = V.bakehouse(C), b = (u, v) => B.bed(u, v), lit = '#ffb468';
  V.clip(C, B.mouth, () => { PV.halo(C, [220, 380], 260, 1, '#ff9a3a'); Z.embers(C, [236, 404], 400, 74, { seed: 5, size: 21 });
    PV.flames(C, [[112, 366, -98, 84, 24], [146, 350, -86, 118, 30], [184, 346, -96, 92, 26], [216, 350, -82, 62, 20]].map(([x, y, a, L, w], i) => ({ b: [x, y], a, L, w, s: i % 2 ? 8 : -8, ph: i })), {}); PV.halo(C, [160, 360], 90, 0.6, '#ffc060');
    V.ash(C, [[214, 418], [268, 384], [322, 356], [376, 350], [430, 374], [486, 414]], 424, { lit: [190, 400], R: 210 }); });
  const a = [936, 256], e = [474, 268];
  const R0 = t => V.L2(a, e, t), g = Math.atan2(e[1] - a[1], e[0] - a[0]) * 57.3;
  const R = M.monk(C, { torso: 20, head: 6 }, { at: [828, 366], scale: 0.96, mirror: true, lit: { dx: 5, rim: '#ffb060' }, legs: { n: { a: [924, 572] }, f: { a: [722, 570] } } }, { n: { to: R0(0.27), grip: g, bend: 1, drop: 46 }, f: { to: R0(0.56), grip: g, bend: 1, view: 'palm', drop: 36, len: 1.06 } }), T = { k: 1.12, tint: [1.06, 1, 0.92], w: 3.4 };
  R.shadow(924, 600, 90); R.shadow(724, 600, 90); H.crisp(C, () => R.draw(), T);
  const Q = V.ashShovel(C, a, e, 138, 74, { w: 15, lit: [330, 380] }); V.sift(C, Q.near[0], Q.near[1], 392, { seed: 4, drift: -4, n: 620 });
  H.crisp(C, () => { R.top('f', ['hand']); R.top('n', ['hand']); }, T); R.heart('gold', 40, 0.4);
  return C.svg();
};
module.exports = require('../parts_mx').livingSkin(module.exports);
