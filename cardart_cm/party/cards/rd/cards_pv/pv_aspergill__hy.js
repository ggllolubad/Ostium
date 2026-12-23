'use strict';
// Aspergill (pv-b1, 2026-12-22). The processional way to a minster, a cold bright morning. Close at the right he has just swung the great gilt sprinkler over -> one wide sweep of holy water leaves it, arches over the way and comes down across three foes coming at him in line -> where the drops land their black cloth smokes and burns.
// Anchor: the sweep of water. Layers: sky, minster, way, saints -> foes far to near -> him -> sprinkler, fist -> water, burns.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), U = require('../parts_du2'), G4 = require('../parts_pv4'), Y = require('../parts_x2'), Z = require('../parts_pv3'), V = require('../parts_pv5'), Q6 = require('../parts_pv6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_aspergill', { land: [360, 220] }), G = Z.processionWay(C), lit = '#f4f8f4', L = [600, 60]; for (const [x, z] of [[-4.2, 13], [4.2, 13], [-4.2, 9.4], [4.2, 9.4], [-4.95, 6.6], [4.95, 6.6]].slice(0, 0)) G.saint(x, z); V.fadeEdge(C, 292, '#a8b4ba', 34, 0.95); for (const [x, z] of [[-4.2, 13], [4.2, 13], [4.95, 6.6]]) Q6.saint(C, G.c, x, z);
  const F = { L, lit, glow: 0.12 };
  const blade = (M, k) => { const S0 = require('../parts_bw'), p = S0.sword; M.blade = (sh, el, wr, a, l, w) => { M.arm(sh, el, wr, null); const t = a / 57.2958, u = [Math.cos(t), Math.sin(t)]; V.longBlade(C, wr, [wr[0] + u[0] * l, wr[1] + u[1] * l], w); M.grip(wr, a); }; void p; void k; return M; };
  const A3 = Y.foe(C, [[554, 468], [552, 412], [544, 358], [534, 304], [526, 276]], 0.46, 1, Object.assign({ eyes: 'wide', seed: 4, head: -10, rimW: 3 }, F)); A3.arm([528, 318], [490, 310], [485, 258], 'open', true); A3.arm([554, 318], [598, 312], [584, 260], 'open');
  const A2_ = Y.foe(C, [[388, 548], [390, 474], [384, 398], [370, 330], [356, 292]], 0.62, 1, Object.assign({ eyes: 'wide', seed: 6, head: -16, rimW: 3.4 }, F)); A2_.arm([354, 346], [296, 342], [266, 276], 'open', true); blade(A2_).blade([390, 346], [430, 388], [452, 420], 34, 136, 6.6);
  const A1 = Y.foe(C, [[70, 700], [76, 596], [90, 488], [110, 386], [128, 334]], 0.88, 1, Object.assign({ eyes: 'slit', seed: 8, head: 14, rimW: 4 }, F)); A1.cleaver([70, 420], [16, 506], [112, 540], -34, -1);
  const s = 1.12, g = [768, 330], a = -148; let b;
  G4.man(C, { torso: 12, head: 4 }, { at: [966, 566], scale: s, mirror: true, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: g, hand: 'fist', grip: a }, f: { to: [764, 478], hand: 'fist', grip: 180 }, mid: H => { H.arm('f'); H.back('f'); H.card(() => { Z.pailAt(C, [764, 542], -90, 36, 54, { lit }); C.raw('<ellipse cx="764" cy="544" rx="29" ry="8" fill="#9cc4d4"/><path d="M740,543q12,-5 26,-4M762,548q12,1 22,-3" stroke="#f4fcff" stroke-width="2.4" fill="none" stroke-linecap="round"/>'); V.bail(C, [764, 542], 36, [764, 482]); }); H.hand('f'); H.arm('n'); }, top: H => { H.card(() => { b = Z.sprinkler(C, g, a, 84, 40, { lx: -1 }); }); H.back('n'); H.hand('n'); } }).put();
  // the water: up off the ball, over, and down on all three
  const face = p => [[A1, 0.88], [A2_, 0.62], [A3, 0.46]].some(([m, k]) => Math.hypot(p[0] - (m.eyesAt[0][0] + m.eyesAt[1][0]) / 2, p[1] - (m.eyesAt[0][1] + m.eyesAt[1][1]) / 2) < 125 * k);
  Z.dropSweep(C, [[b[0] - 26, b[1] - 34], [588, 96], [470, 34], [320, 40], [190, 112], [100, 250], [66, 330]], 36, 150, { n: 80, r0: 14, skip: face });
  Z.dropSweep(C, [[b[0] - 30, b[1] - 24], [560, 150], [470, 104], [380, 130], [352, 216], [330, 330]], 26, 130, { n: 56, r0: 10, seed: 9, film: 0.6, skip: face });
  Z.dropSweep(C, [[b[0] - 34, b[1] - 10], [580, 196], [534, 190], [546, 240], [546, 330]], 18, 90, { n: 22, r0: 5, seed: 12, film: 0.4, skip: face });
  for (const [x, y, q, u, z] of [[112, 262, 14, 80, 3], [44, 424, 14, 70, 4], [124, 452, 15, 60, 5], [408, 402, 12, 60, 7], [354, 446, 10, 50, 8], [512, 236, 7, 44, 9], [548, 376, 9, 46, 10], [334, 230, 9, 60, 6]]) { X.burnSpot(C, [x, y], q, 0, z); require('../parts_pvs').fume(C, [x, y - q * 0.4], u * 0.62, { seed: z, w: 2.6 + q * 0.16, op: 0.3 }); }
  return C.svg();
};
