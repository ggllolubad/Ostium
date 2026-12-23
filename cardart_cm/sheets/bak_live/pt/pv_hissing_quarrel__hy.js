'use strict';
// Hissing Quarrel (redrawn 2026-12-23). A stony shore under a dull sky. A bolt with a skin of holy water tied along its shaft has struck the first foe in the breast -> the skin has split at the blow, and the water goes on through and past it in one burst, hissing where it touches -> behind, further along the strand, a second foe throws up its arm: the spray has reached it, and it smokes.
// 3D: the bolt comes from the left, level; foe one near, foe two ten paces beyond. Layers: sea, strand -> foe two -> water -> foe one -> bolt, torn skin -> water before the body.
const K = require('../r2kit'), A = require('../parts_pv'), X1 = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), S = require('../parts_pvs'), G = S.G, V = require('../parts_pv5'), Q6 = require('../parts_pv6'), PR = require('../parts_pvr'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_hissing_quarrel', { land: [470, 300] }), lit = '#d8e8ee', L = [300, 80], r = A.rng11(7); A.shore(C, { seed: 6 }); C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#10202c" opacity="0.42"/>'); A.halo(C, [470, 300], 330, 0.5, '#b8dcf0');
  G.soft(C, 960, 548, 100, 9, 0.7); const N = Y.foe(C, [[968, 546], [964, 462], [956, 382], [944, 318], [934, 284]], 0.66, -1, { L, lit, eyes: 'wide', seed: 8, head: 8, rimW: 3.4, alw: 3.4, glow: 0.12 }); N.arm([962, 330], [1032, 352], [1052, 270], 'open'); 
  const h = [506, 416], u = [0.99, 0.14]; S.throwWater(C, [h[0] + 60, h[1] + 12], [0.94, 0.02], 34, [[850, 350], [1010, 570]], { seed: 11, n: 24, lift: 30 }); N.arm([930, 336], [866, 356], [880, 268], 'open', true); for (const [x, y] of [[930, 300], [905, 372], [950, 420], [886, 262]]) S.fume(C, [x, y], 58, { seed: x, w: 7, op: 0.55, col: '#eef6fa' });
  G.soft(C, 560, 606, 170, 13, 0.7); const M = Y.foe(C, [[590, 740], [582, 600], [566, 466], [540, 356], [520, 300]], 1.08, -1, { L, lit, eyes: 'wide', seed: 5, head: 18, rimW: 4.6, alw: 4.4, glow: 0.12 }); M.arm([574, 372], [676, 340], [690, 226], 'open');
  M.arm([520, 380], [420, 350], [352, 262], 'open', true);
  // the bolt, the split skin streaming back from it, cords still round it
  const P = (a, o) => [h[0] - u[0] * a - u[1] * o, h[1] - u[1] * a + u[0] * o]; S.shot(C, h, u, { L: 430, out: 350, w: 22, k: 1.1, runs: [[4, 88, 3.4]], vane: ['#fff0cc', '#d8b888'], seed: 7 });
  // the linen skin: tight at the cords, split underneath, sagging wet off the shaft, its edge torn, water running from it
  { const g = A.rng11(3), up = [], lo = []; for (let i = 0; i <= 12; i++) { const t = i / 12, a = 98 + 156 * t; up.push(P(a, -16 - 3 * Math.sin(t * 7))); lo.unshift([P(a, 15)[0] + (g() - 0.5) * 7, P(a, 15)[1] + (12 + 34 * Math.sin(Math.PI * Math.min(1, t * 1.1))) * (i % 2 ? 1 : 0.62) * Math.min(1, t * 6)]); } const e = [P(262, -10), P(256, -3), P(268, 4), P(258, 12)]; X1.body(C, smooth([...up, ...e, ...lo], true, 0.45), { col: '#c4b48c', dark: '#5a4a2c', lite: '#fff8e0', w: 4.4, r: 8, sh: [2, 7], inside: () => { for (const [a0, o0, a1, o1] of [[112, -8, 150, 20], [140, -10, 186, 28], [178, -10, 222, 22], [206, -12, 246, 10]]) X1.line(C, [P(a0, o0), P((a0 + a1) / 2, (o0 + o1) / 2 + 5), P(a1, o1)], 2.6, '#6a5836', 0.7); } }); for (const [a, l] of [[126, 26], [158, 40], [190, 30], [224, 18]]) for (let j = 0; j < 3; j++) X1.holyDrop(C, [P(a, 0)[0] + (g() - 0.5) * 8, P(a, 40)[1] + l * (0.5 + j * 0.8)], 2 + g() * 2.6, [0, 1], 1.4); }
  for (const a of [96, 106, 116]) X1.line(C, [P(a, -17), P(a - 3, 0), P(a, 17)], 6.4, '#1e1408'), X1.line(C, [P(a, -16), P(a - 3, 0), P(a, 16)], 3.4, '#c8a870');
  // water flung back and down at the blow, runs down the robe, steam off it
  S.throwWater(C, [h[0] + 4, h[1] + 14], [-0.3, 0.7], 22, [[400, 580], [530, 606]], { seed: 4, n: 12, lift: 20, op: 0.9 }); A.wetRuns(C, [h[0] + 60, h[1] + 60], [[-30, 120, 4], [0, 170, 5], [34, 130, 4]], 6);
   
  return C.svg();
};
