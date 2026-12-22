'use strict';
// Clean Copy (repair 2026-12-21). A print shop, the great wooden press filling the picture: the foe lies caught on its bed under the platen, only hood, shoulders and one straining arm out at the left -> he hauls the bar
// round with his whole weight, the screw comes down -> the course is squeezed out under the platen on every side; over it all a clean printed sheet hangs drying.
// Anchor: the platen's lower edge. Layers: shop, sheets -> press's back -> foe on the bed -> what is squeezed out -> platen, screw, bar -> its front runs -> him at the bar.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_clean_copy', { land: [420, 370], course }), cl = M.CC[course][3], c = E.printShop(C, {}), z = 1.95;
  C.raw('<path d="M-10,34Q170,64 330,40" stroke="#c8a878" stroke-width="4" fill="none"/>'); E.proof(C, [42, 50], [212, 58], 226, { seed: 4 });
  E.printPress(C, c, {}); const y0 = c.P(0, 0.72, z + 0.1)[1], pl0 = c.P(-0.59, 1.06, z - 0.04), pr0 = c.P(0.69, 1.06, z - 0.04), ym = y0 - 46;
  const spine = [[660, ym + 8], [560, ym + 10], [440, ym + 8], [300, ym - 16], [214, ym - 34]], F = PV.cloak(C, { spine, k: 0.98, w: [38, 38, 40, 74, 46], face: 1, head: -26, L: [380, ym - 120], lit: cl, eyes: 'wide', seed: 6, glow: 0.34, hem: false, shadow: false, near: { el: [262, ym - 112], wr: [330, ym - 144], hand: 'open', sh: [286, ym - 34] } });
  M.take(C, course, F, { c: [332, ym - 14], r: 62 }, {});
  const bar = [852, 226]; E.printPress(C, c, { part: 'front', barTo: bar });
  // squeezed out: hard to the left along the body, and down over the bed's edge in front
  const e = [pl0[0] + 12, ym - 6]; M.cast(C, course, [e[0] + 40, e[1] + 6], [e[0] - 132, e[1] - 6], { w: 70, k: 0.7, seed: 5, avoid: F.eyesAt }); M.hit(C, course, [e[0] - 6, e[1] + 6], 62, { dir: [1, 0], seed: 6, avoid: F.eyesAt });
  E.squeeze(C, course, [pl0[0] + 6, pl0[1] + 2], [pr0[0] - 6, pr0[1] + 2], c.P(0, 0.72, z - 0.08)[1] + 24);
  E.eyes(C, F, 0.98);
  const R = M.mage(C, { torso: -8, head: -4 }, { at: [962, 372], scale: 0.98, mirror: true, course, legs: { n: { a: [856, 566] }, f: { a: [1076, 572] } } }, { n: { to: [bar[0] - 14, bar[1] + 1], grip: 92, bend: 1, len: 1.05 }, f: { to: [bar[0] - 72, bar[1] - 2], grip: 92, bend: 1, len: 1.2 } }); R.shadow(966, 598, 160); R.farArm(); E.barEnd(C, c, bar); R.top('f', ['hand']); R.draw({ far: false }); R.eye(); R.veins('n');
  return C.svg();
};
module.exports.courses = true;
