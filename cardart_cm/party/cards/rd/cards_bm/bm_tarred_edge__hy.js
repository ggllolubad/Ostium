'use strict';
// Tarred Edge (bm-i, 2026-12-22). A quay, a tar kettle on its fire by an old ship. He has dipped the blade in the kettle and lit it -> it goes up under the arm of a foe that is dripping wet -> fire takes along the blade and in the cloth, and where fire and water meet one white bank of steam rolls off.
// Anchor: the burning black blade in the foe. Light: the fire. Layers: quay -> steam -> foe -> bill, flames -> him.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B5 = require('../parts_bm5'), PV = require('../parts_pv'), Y = require('../parts_x2'), W = require('../parts_bw'), { hy } = K;
module.exports = () => { const C = hy.card('bm_tarred_edge', { land: [760, 300] }), lit = '#ffc890', L = [620, 300]; B5.tarQuay(C, { kx: -900 }); B5.tarKettle(C, [548, 622], 0.86, { brush: false }); const F = { L, lit, glow: 0.3, rimW: 5.4, shadow: false };
  const arm = () => { const h = B2.backArm(C, [970, 400], [1070, 330], [1052, 190], 1.36, '#d8a468', -98); W.sword(C, [1052, 190], [1016, -60], { w: 16 }); BM.hilt(C, [1052, 190], -98, 0.9); h.fist(); };
  arm();
  const M = Y.foe(C, [[920, 900], [916, 760], [908, 610], [890, 450], [872, 350]], 1.4, -1, { ...F, eyes: 'wide', seed: 5, head: 10 }); BM.onRobe(C, M, () => B5.wetGleam(C, [[830, 520, 130, 8], [886, 560, 100, 7], [948, 500, 150, 8], [1000, 540, 110, 7]]));
  PV.halo(C, [690, 430], 210, 1, '#ff9a40'); PV.halo(C, [700, 430], 130, 0.8, '#ffd890'); const b = BM.bill(C, [-30, 486], [842, 376], { side: 1, k: 1.12, hk: 1.55, clean: true, deco: B5.tarred }); BM.wound(C, b.at(184, 0), b.u, 1.3, { runs: [[-4, 70, 8], [9, 100, 9]] });
  const P = BM.man(C, { at: [216, 590], scale: 1.2, pose: { torso: 10, head: -2 }, bill: b, n: 0.24, f: 0.72, lit, dx: 5, noBill: true, el: { n: 1 } }); P.putWith(b, 188);
  B5.bladeFire(C, b.at, [[14, 0, 50], [34, 4, 96], [52, 0, 70], [70, 6, 150], [92, 0, 110], [112, 4, 196], [128, 8, 120], [146, 0, 150], [166, 4, 84], [60, 44, 46], [136, 58, 60]], { lean: -104 });
  B5.steamBank(C, [[884, 408, 30], [916, 388, 42], [956, 356, 50], [992, 314, 48], [1012, 268, 40, 0.85], [1016, 226, 29, 0.6], [944, 412, 30, 0.7], [992, 374, 38, 0.7]]); return C.svg(); };
