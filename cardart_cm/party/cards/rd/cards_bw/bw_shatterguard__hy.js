'use strict';
// Shatterguard (helper D, 2026-12-22, second version). The mouth of a glacier, seen from low on the frozen stream. He stands on a shelf of the ice with his door, cased a hand thick in it, gripped by its two long edges, and drives it down like a great blade -> the foe below has thrown its sword up in both fists to stop it -> the door's end meets the blade: the blade snaps there, and the ice coat bursts off outward over the foe.
// Anchor: the door's lower end on the blade. Layers: cave -> shelf -> him -> door, ice coat -> his fingers -> foe, sword's stump -> the lost half -> ice thrown toward the foe.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), Z = require('../parts_bw8'), B3 = require('../parts_bw3'), G = require('../parts_grip'), F3 = require('../parts_fix3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_shatterguard', { land: [650, 340], course: 'frost' }), L = [640, 150], lit = '#c8ecff'; Z.glacierMouth(C, {});
  W.iceSlab(C, [[-40, 640], [-40, 452], [120, 436], [330, 444], [430, 470], [452, 540], [430, 640]], [26, -14], { L: [600, 100], seed: 6, cracks: 3, snow: [[[-40, 440], [160, 424], 14], [[150, 424], [350, 432], 14], [[340, 432], [450, 458], 11]] });
  const D0 = [[322, 168], [110, -92], [236, 246], [-14, -20]], P = (x, y) => [D0[0][0] + D0[1][0] * x + D0[2][0] * y, D0[0][1] + D0[1][1] * x + D0[2][1] * y], hit = P(0.56, 1.05), hilt = [hit[0] + 112, hit[1] + 92];
  const R = W.him(C, { torso: 26, head: -6 }, { at: [212, 274], scale: 0.84, feet: { n: [96, 438], f: [318, 438] }, lit: { rim: '#d8f0fc' } }, { n: { to: P(0, 0.42), len: 1.6, bend: 1, grip: 46 }, f: { to: P(1, 0.16), len: 1.8, bend: -1, grip: 46 } });
  R.shadow(446); R.farArm(); R.draw({ far: false });
  PV.halo(C, hit, 230, 0.8, '#e8f8ff'); Z.doorBox(C, ...D0, { seed: 5 });
  // the coat: whole over the lower half, burst open at the end
  { const q = [P(-0.1, 0.5), P(0.2, 0.44), P(0.5, 0.5), P(0.8, 0.42), P(1.1, 0.48), P(1.13, 0.8), P(1.06, 1.05), P(0.86, 1.1), P(0.74, 0.92), P(0.56, 0.84), P(0.4, 0.94), P(0.26, 1.1), P(-0.04, 1.08), P(-0.12, 0.8)]; W.iceSlab(C, q, [10, 12], { L: [500, 40], seed: 7, cracks: 0, deep: '#1c5c8c', mid: '#6cb4dc', lite: '#f4fcff', op: 0.8 }); Z.hoar(C, Z.PL(q), { dens: 0.2, edge: 6, seed: 7, op: 0.7 }); Z.clip(C, Z.PL(q), () => Z.forkCracks(C, hit, [[-172, 120], [-140, 170], [-112, 130], [-86, 90]], { seed: 5, w: 9, fork: 9 })); }
  G.overEdge(C, P(0, 0.42), -40, 0.96); G.overEdge(C, P(1, 0.16), 140, 0.96);
  const foe = () => Y.foe(C, [[1000, 860], [1002, 750], [1000, 650], [992, 566], [982, 520]], 1.0, -1, { L, lit, eyes: 'wide', seed: 6, head: -4, rimW: 4 }); let M = foe();
  // two sleeves: the far one from the far shoulder, over the water, to the fist under the guard; the near one to the fist below it
  F3.clothArm(C, M, [968, 556], [880, 478], [hilt[0] + 28, hilt[1] + 4], [40, 33, 24], { lw: 3.4 }); M = foe();
  F3.fill(C, M, [[846, 498], [900, 488], [907, 518], [925, 552], [922, 568], [894, 566], [850, 520]]);
  F3.clothArm(C, M, [996, 622], [886, 600], [hilt[0] + 78, hilt[1] + 62], [42, 36, 25], { lw: 3.4 }); Z.swordStump(C, hilt, -140.6, 128, { gl: 90 }); M.grip([hilt[0] + 50, hilt[1] + 41], -140); M.grip(hilt, -140);
  Z.brokenBlade(C, [hit[0] - 40, hit[1] + 50], 128, 140);
  Z.chunksOut(C, hit, -14, 92, 240, 26, { seed: 6, big: 34 }); Z.chunksOut(C, hit, 96, 60, 170, 6, { seed: 9, big: 18 }); Z.touchBurst(C, hit, 28, 3, 0);
  PV.snowFall(C, 22, 5);
  return C.svg();
};
