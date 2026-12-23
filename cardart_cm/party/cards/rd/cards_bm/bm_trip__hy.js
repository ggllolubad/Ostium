'use strict';
// Trip (bm-b, 2026-12-22). An inn's yard after rain, seen from the ground. The foe was running past -> behind it he has put the hook round its ankle and pulled -> it comes down full length toward us, both hands out to the wet setts -> its face is a hand from the puddle.
// Anchor: the falling foe, large; second: the ankle in the hook. Light: the inn's windows. Layers: yard -> him -> bill -> foe's leg -> horn over the ankle -> foe's body, arms -> splash.
const K = require('../r2kit'), BM = require('../parts_bm'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), U = require('../parts_du2'), T = require('../parts_tu'), D3 = require('../parts_du3'), D4 = require('../parts_du4'), O3 = require('../parts_or3'), W3 = require('../parts_bw3'), { hy, f } = K;
module.exports = () => { const C = hy.card('bm_trip', { land: [610, 270] }), lit = '#ffd8a0', L = [620, 220]; BM.innYard(C, { p: [360, 566, 380, 46] });
  BM.shade(C, 990, 520, 150); BM.shade(C, 480, 570, 260);
  const b = BM.bill(C, [1112, 92], [712, 500], { side: -1, k: 0.86, hk: 1.5, beak: 3 }), an = b.at(73, -29), P = BM.man(C, { at: [1000, 326], scale: 0.76, mirror: true, pose: { torso: -8, head: 14 }, feet: { n: [1090, 494], f: [900, 494] }, bill: b, n: 0.16, f: 0.52, lit, dx: -5, noBill: true, el: { n: -1 } }); P.putWith(b);
  const F = { L, lit, glow: 0.14, rimW: 4.6, shadow: false }, M0 = PV.cloak(C, { spine: [[-300, 0], [-300, 10], [-300, 20], [-300, 30], [-300, 40]], k: 0.1, ...F });
  // one boot kicked up free, the other on the beak: the beak goes behind the ankle and its point comes out above
  BM.foeLeg(C, M0, [528, 398], [632, 342], [684, 250], -14, 0.8); BM.foeLeg(C, M0, [536, 424], [an[0] - 128, an[1] + 34], an, 76, 0.8);
  const M = Y.foe(C, [[572, 416], [510, 408], [444, 410], [368, 426], [308, 446]], 1.16, -1, { ...F, eyes: 'wide', seed: 5, head: -78, w: [54, 62, 74, 84, 46], hem: true, far: { el: [250, 520], wr: [128, 540], hand: 'open' } });
  M.arm([400, 466], [346, 566], [240, 590], 'open'); BM.splash(C, [196, 588], 80, 44, { seed: 5, n: 14, skip: M.eyesAt, col: '#8c9cac', dark: '#2c2c30' }); W.sword(C, [150, 330], [40, 268], { w: 12 }); return C.svg(); };
