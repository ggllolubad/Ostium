'use strict';
// Thrust (bm, 2026-12-22). A farm lane between high hedges, sun just up behind. An axe-man has come in with its arm up -> he lunges, both fists on the haft -> the top spike goes in over the axe arm, at the shoulder -> the foe is jolted back, the axe flies out of its hand.
// Anchor: the spike's entry. Light: low sun in the lane's end. Layers: lane -> axe -> foe -> bill up to the wound, wound -> him with fists -> blood.
const K = require('../r2kit'), BM = require('../parts_bm'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), { hy } = K;
module.exports = () => { const C = hy.card('bm_thrust', { land: [560, 250] }), lit = '#ffe0a0'; X.hedgeGap(C, { gx: [380, 720], sun: [560, 250] });
  BM.shade(C, 850, 604, 130); BM.shade(C, 250, 584, 190);
  const F = { L: [560, 250], lit, glow: 0.12, rimW: 4, wind: 0.4, eyes: 'wide', seed: 5, head: -14, far: { el: [962, 356], wr: [900, 420], hand: 'fist' } };
  const M = Y.foe(C, [[812, 610], [808, 500], [818, 400], [844, 296], [874, 216]], 0.9, -1, F);
  M.arm([806, 320], [776, 430], [712, 452], 'fist');
  const b = BM.bill(C, [96, 226], [832, 304], { side: 1, k: 0.92, hk: 1.38 }), P = BM.man(C, { at: [262, 392], scale: 0.86, pose: { torso: 10, head: -4 }, feet: { n: [92, 556], f: [406, 556] }, bill: b, n: 0.17, f: 0.72, lit, noBill: true, el: { n: 1 } });
  W.battleAxe(C, [596, 176], [690, 92], { sd: 1, W: 62 }); P.putWith(b, 192);
  BM.wound(C, b.at(192, 0), b.u, 1.15, { runs: [[-6, 96, 10], [10, 52, 8]] }); BM.flecks(C, [800, 290], -140, 110, 8); return C.svg(); };
