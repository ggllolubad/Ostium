'use strict';
// Rearguard (urgent batch 2026-12-22). A causeway over flooded land, stormy dusk. The others are going in under the gate at the left -> he comes last, walking backward, his door up before him, and it is stuck full of bolts that
// were meant for them; two more are on their way from the bowmen down the road. Anchor: the door. Layers: marsh, road, gate -> company in the arch -> foes far off -> him -> door -> bolts in it -> bolts in the air.
const K = require('../r2kit'), F8 = require('../parts_fix8'), F5 = require('../parts_fix5'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), Y = require('../parts_x2'), F6 = require('../parts_fix6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_keep_the_back_rank', { land: [720, 300] }), L = [760, 300], G = F6.causeway(C), sh = (x, y, w) => C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="8" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
  G.clip(() => { sh(104, 478, 50); const h = A.fig(C, { torso: 6, head: 4, thigh_n: 14, thigh_f: -14 }, { cls: 'elementalist', at: [106, 350], scale: 0.48, mirror: true }, { n: [84, 348], f: [68, 340] }); K.lit(C, () => h.draw(), { dx: 3, dy: 2, rim: '#ffd898' }); });
  sh(212, 508, 66); { const d = A.fig(C, { torso: 8, head: 2, thigh_n: 18, thigh_f: -18, shin_f: 14 }, { cls: 'alchemist', at: [212, 338], scale: 0.57, mirror: true, hide: ['flask'] }, { n: [180, 338], f: [167, 317] }); K.lit(C, () => d.draw(), { dx: 4, dy: 2, rim: '#ffd898' }); } sh(334, 534, 74); { const d = A.fig(C, { torso: -4, head: -4, thigh_n: 16, thigh_f: -14 }, { cls: 'duelist', at: [348, 336], scale: 0.62, hide: ['rapier', 'dagger'] }, { n: [374, 336], f: [392, 266] }); K.lit(C, () => d.draw(), { dx: 4, dy: 2, rim: '#ffe0b0' }); }
  // the bowmen, down the road: each stands on the flags, bow drawn to the cheek
  F6.bowFoe(C, 1092, 458, 0.37, { L, lit: '#f4dcb0', seed: 4 }); F6.bowFoe(C, 974, 496, 0.48, { L, lit: '#f4dcb0', seed: 9 });
  const o = { at: [572, 330], scale: 0.86, feet: { n: [510, 546], f: [634, 526] } }, R = W.him(C, { torso: 9, head: -2 }, o, { n: { to: [676, 336], len: 1.3, bend: 1, grip: -80 }, f: { to: [688, 236], len: 1.3, bend: 1, grip: -80 } }); R.shadow(590); R.draw();
  const hits = [[0.3, 0.24, 26], [0.66, 0.2, 22], [0.2, 0.42, 24], [0.76, 0.4, 24], [0.46, 0.62, 28], [0.18, 0.76, 22], [0.74, 0.72, 24]], P = X.frontDoor(C, [[698, 118], [846, 146], [842, 530], [694, 566]], { hits }); C.raw('<ellipse cx="770" cy="560" rx="96" ry="10" fill="#000" opacity="0.4" filter="url(#soft)"/>');
  const dv = [[-0.96, 0.24], [-0.99, -0.06], [-0.98, 0.12], [-0.95, 0.3], [-0.99, 0.02], [-0.98, -0.16], [-0.97, 0.18]]; hits.forEach(([x, y], i) => { const p = P(x, y), d = dv[i]; PV.bolt(C, [p[0] + d[0] * 40, p[1] + d[1] * 40], d, 112 + (i % 3) * 9, { w: 8, keep: [40, 400], vane: '#e8d8b0' }); });
  for (const [t, d, l] of [[[908, 214], [-0.99, 0.1], 104], [[1000, 134], [-0.98, 0.16], 98]]) { PV.streak(C, [t[0] - d[0] * 190, t[1] - d[1] * 190], [t[0] - d[0] * 80, t[1] - d[1] * 80], 9, { col: '#fff0cc' }); PV.bolt(C, t, d, l, { w: 7, vane: '#e8d8b0' }); }
  return C.svg();
};
