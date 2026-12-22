'use strict';
// Aspergill (pv-b1, 2026-12-22). The processional way to a minster, a cold bright morning. Close at the right he has just swung the great gilt sprinkler over -> one wide sweep of holy water leaves it, arches over the way and comes down across three foes coming at him in line -> where the drops land their black cloth smokes and burns.
// Anchor: the sweep of water. Layers: sky, minster, way, saints -> foes far to near -> him -> sprinkler, fist -> water, burns.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_aspergill', { land: [360, 220] }), G = Z.processionWay(C), lit = '#f4f8f4', L = [600, 60]; for (const [x, z] of [[-4.2, 13], [4.2, 13], [-4.2, 9.4], [4.2, 9.4], [-4.2, 6.6], [4.2, 6.6]]) G.saint(x, z);
  const F = { L, lit, glow: 0.12 };
  const A3 = Y.foe(C, [[520, 468], [518, 412], [510, 358], [500, 304], [492, 276]], 0.46, 1, Object.assign({ eyes: 'wide', seed: 4, head: -10, rimW: 3 }, F)); A3.arm([496, 318], [462, 300], [456, 246], 'open', true); A3.arm([518, 318], [554, 330], [576, 300], 'open');
  const A2_ = Y.foe(C, [[352, 548], [354, 474], [348, 398], [334, 330], [320, 292]], 0.62, 1, Object.assign({ eyes: 'wide', seed: 6, head: -16, rimW: 3.4 }, F)); A2_.arm([320, 346], [266, 336], [250, 262], 'open', true); A2_.arm([352, 346], [406, 350], [414, 282], 'open');
  const A1 = Y.foe(C, [[70, 700], [76, 596], [90, 488], [110, 386], [128, 334]], 0.88, 1, Object.assign({ eyes: 'slit', seed: 8, head: 14, rimW: 4 }, F)); A1.cleaver([76, 420], [20, 500], [92, 560], 12, 1);
  const s = 1.12, o = { at: [966, 560], scale: s, mirror: true }, g = [756, 372], R = Z.him(C, { torso: 14, head: 6 }, o, { n: g, f: [862, 408] }, { lit, dx: -5 }); R.put();
  const b = Z.sprinkler(C, g, -143, 84, 40, { lx: -1 }); R.over(['hand_n']);
  // the water: up off the ball, over, and down on all three
  const face = p => [[A1, 0.88], [A2_, 0.62], [A3, 0.46]].some(([m, k]) => Math.hypot(p[0] - (m.eyesAt[0][0] + m.eyesAt[1][0]) / 2, p[1] - (m.eyesAt[0][1] + m.eyesAt[1][1]) / 2) < 84 * k);
  Z.dropSweep(C, [[b[0] - 26, b[1] - 34], [588, 96], [470, 34], [320, 40], [190, 112], [100, 250], [66, 330]], 36, 150, { n: 80, r0: 14, skip: face });
  Z.dropSweep(C, [[b[0] - 30, b[1] - 24], [560, 150], [470, 104], [380, 130], [320, 220], [296, 330]], 26, 130, { n: 56, r0: 10, seed: 9, film: 0.6, skip: face });
  Z.dropSweep(C, [[b[0] - 34, b[1] - 10], [580, 196], [534, 190], [506, 240], [500, 330]], 18, 90, { n: 22, r0: 5, seed: 12, film: 0.4, skip: face });
  for (const [x, y, q, u, z] of [[112, 262, 14, 80, 3], [44, 424, 14, 70, 4], [124, 452, 15, 60, 5], [372, 402, 12, 60, 7], [318, 446, 10, 50, 8], [478, 236, 7, 44, 9], [514, 376, 9, 46, 10], [298, 230, 9, 60, 6]]) X.burnSpot(C, [x, y], q, u, z);
  return C.svg();
};
