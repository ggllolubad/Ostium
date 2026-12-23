'use strict';
// Splintered Hafts (bm-c, 2026-12-22). A moor by a cart that has gone over. Three poles have broken in his hands already and lie about -> the bill's head is lashed to a fourth, a paler one, with rawhide -> and it bites: a foe reels off it, cut across the breast.
// Anchor: the lashed splice between the two woods. Light: low sun, left. Layers: heath -> cart -> broken poles -> foe -> him, bill, splice.
const K = require('../r2kit'), F5 = require('../parts_fix5'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), Z = require('../parts_pv3'), { hy } = K;
module.exports = () => { const C = hy.card('bm_splintered_hafts', { land: [560, 200] }), lit = '#ffe0a0', L = [560, 160]; B2.bareMoor(C, {}); BM.litUp(C, () => B2.moorCart(C, [664, 432], 0.42), { k: 0.7, rim: '#c8a870', dx: 0, dy: 3 });
  BM.shade(C, 250, 592, 180); BM.shade(C, 950, 596, 130); const F = { L, lit, glow: 0.1, rimW: 4, shadow: false }, M0 = B2.F0(C, F);
  B2.pole(C, [20, 606], [320, 578], 21, { seed: 4 }); B2.pole(C, [716, 594], [480, 560], 21, { seed: 7, brk0: true }); B2.pole(C, [570, 612], [776, 566], 20, { seed: 9 });
  BM.foeLeg(C, M0, [906, 440], [862, 508], [850, 576], 150, 0.88); BM.foeLeg(C, M0, [950, 440], [1000, 502], [1026, 572], 60, 0.88);
  const M = Y.foe(C, [[930, 480], [914, 412], [924, 340], [958, 276], [986, 236]], 0.88, -1, { ...F, eyes: 'wide', seed: 5, head: -2, w: [70, 84, 90, 84, 42] }); B2.tails(C, M, [866, 466], [994, 470], 30, 130, { n: 5, seed: 8, bend: -0.35 });
  const b = BM.bill(C, [64, 350], [846, 210], { side: 1, k: 1.0, hk: 1.42, ash: '#d0aa6c' });
  BM.onRobe(C, M, () => { BM.cut(C, [[826, 330], [872, 318], [930, 288], [976, 250]], 22, [[-26, 50, 8], [6, 96, 10], [30, 40, 6]]); }); M.arm([970, 290], [1032, 372], [1086, 322], 'fist'); W.battleAxe(C, [742, 44], [836, 110], { sd: 1, W: 48 }); BM.flecks(C, [856, 280], -120, 140, 12, { spread: 70 });
  const P = BM.man(C, { at: [240, 380], scale: 0.88, pose: { torso: 12, head: 0 }, feet: { n: [98, 562], f: [396, 562] }, bill: b, n: 0.2, f: 0.62, lit, dx: -5, noBill: true, el: { n: 1 } }); P.putWith(b); F5.splice5(C, b, 0.68, 0.92, 12.5); F5.inked(C, () => P.over(['arm_f'])); P.over(['torso']); F5.inked(C, () => P.over(['fist_f'])); return C.svg(); };
