'use strict';
// Thrust (bm, 2026-12-22). A farm lane between high hedges, sun just up behind. An axe-man has come in with its arm up -> he lunges, both fists on the haft -> the top spike goes in over the axe arm, at the shoulder -> the foe is jolted back, the axe flies out of its hand.
// Anchor: the spike's entry. Light: low sun in the lane's end. Layers: lane -> axe -> foe -> bill up to the wound, wound -> him with fists -> blood.
const K = require('../r2kit'), BM = require('../parts_bm'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), U = require('../parts_du2'), { hy } = K;
module.exports = () => { const C = hy.card('bm_thrust', { land: [560, 250] }), lit = '#ffe0a0'; X.hedgeGap(C, { gx: [380, 720], sun: [560, 250] });
  BM.shade(C, 850, 604, 130); BM.shade(C, 250, 584, 190);
  const F = { L: [560, 250], lit, glow: 0.12, rimW: 4, wind: 0.4, eyes: 'wide', seed: 5, head: -16, far: { el: [950, 330], wr: [1016, 262], hand: 'open' } }, hit = [792, 268];
  const M = Y.foe(C, [[806, 610], [802, 500], [812, 400], [838, 306], [868, 232]], 0.88, -1, F);
  M.arm([800, 312], [716, 372], [668, 300], 'open');
  const b = BM.bill(C, [118, 424], [824, 260], { side: 1, k: 0.9, hk: 1.35 }), P = BM.man(C, { at: [252, 392], scale: 0.86, pose: { torso: 15, head: -8 }, feet: { n: [92, 556], f: [396, 556] }, bill: b, n: 0.2, f: 0.62, lit, noBill: true });
  W.battleAxe(C, [596, 176], [690, 92], { sd: 1, W: 62 });
  PV.streak(C, [330, 330], [600, 268], 14, { op: 0.35 });
  b.upTo(196); BM.wound(C, b.at(196, 0), b.u, 1.15, { runs: [[-6, 96, 10], [10, 52, 8]] }); U.drops(C, [782, 246], [742, 150], 12, { r0: 4.6, spread: 60 });
  P.put(); return C.svg(); };
