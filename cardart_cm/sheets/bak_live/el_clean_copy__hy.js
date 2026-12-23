'use strict';
// Clean Copy (repair 2026-12-21). A print shop, the great wooden press filling the picture: the foe lies caught on its bed under the platen, only hood, shoulders and one straining arm out at the left -> he hauls the bar
// round with his whole weight, the screw comes down -> the course is squeezed out under the platen on every side; over it all a clean printed sheet hangs drying.
// Anchor: the platen's lower edge. Layers: shop, sheets -> press's back -> foe on the bed -> what is squeezed out -> platen, screw, bar -> its front runs -> him at the bar.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_clean_copy', { land: [420, 370], course }), cl = M.CC[course][3], c = E.printShop(C, {}), z = 1.95;
  C.raw('<path d="M-10,34Q170,64 330,40" stroke="#c8a878" stroke-width="4" fill="none"/>'); E.proof(C, [42, 50], [212, 58], 226, { seed: 4 });
  E.printPress(C, c, {}); const y0 = c.P(0, 0.72, z + 0.1)[1], px = [-0.2, 0.62], pl0 = c.P(px[0], 1.06, z - 0.04), pr0 = c.P(px[1], 1.06, z - 0.04), ym = y0 - 46;
  // on its back, the platen's edge down on its breast: the cloth swells up beside it
  const spine = [[690, ym + 14], [610, ym + 14], [500, ym + 12], [372, ym - 10], [286, ym - 26]], F = PV.cloak(C, { spine, k: 0.98, w: [30, 32, 40, 78, 46], face: 1, head: -24, L: [430, ym - 120], lit: cl, eyes: 'wide', seed: 6, glow: 0.34, hem: false, shadow: false, near: { el: [318, ym - 116], wr: [396, ym - 128], hand: 'open', sh: [348, ym - 40] } });
  M.take(C, course, F, { c: [392, ym - 8], r: 40 }, { k: 0.5 });
  const bar = [852, 226]; E.printPress(C, c, { part: 'front', barTo: bar, px });
  { const q = [[pl0[0] - 4, pl0[1] + 46], [pl0[0] - 24, pl0[1] + 14], [pl0[0] - 18, pl0[1] - 12], [pl0[0] - 2, pl0[1] - 20], [pl0[0] + 10, pl0[1] - 6], [pl0[0] + 16, pl0[1] + 10], [pl0[0] + 24, pl0[1] + 44]]; C.raw(`<path d="${smooth(q, false)}" fill="#0c0807" stroke="${cl}" stroke-width="3" stroke-opacity="0.7"/>`); for (const [x, y] of [[-40, 6], [-52, 24], [-30, 36]]) C.raw(`<path d="${M.taper([[pl0[0] - 4, pl0[1] + 8], [pl0[0] + x * 0.6, pl0[1] + y * 0.7], [pl0[0] + x, pl0[1] + y]], 5, 0.6)}" fill="${cl}" opacity="0.4"/>`); }
  if (course === 'void') E4.pressedVoid(C, [pl0[0] + 2, pl0[1] + 3], [pr0[0] - 2, pr0[1] + 3], c.P(0, 0.72, z - 0.08)[1] + 24 - pl0[1]); else E.squeeze(C, course, [pl0[0] + 2, pl0[1] + 3], [pr0[0] - 2, pr0[1] + 3], c.P(0, 0.72, z - 0.08)[1] + 24);
  E.eyes(C, F, 0.98);
  const R = M.mage(C, { torso: -8, head: -4 }, { at: [962, 372], scale: 0.98, mirror: true, course, legs: { n: { a: [856, 566] }, f: { a: [1076, 572] } } }, { n: { to: [bar[0] - 14, bar[1] + 1], grip: 92, bend: 1, len: 1.05 }, f: { to: [bar[0] - 72, bar[1] - 2], grip: 92, bend: 1, len: 1.2 } }); R.shadow(966, 598, 160); R.farArm(); E.barEnd(C, c, bar); R.top('f', ['hand']); R.draw({ far: false }); R.eye(); R.veins('n');
  return C.svg();
};
module.exports.courses = true;
