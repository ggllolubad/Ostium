'use strict';
// Black Crape (hx-J 2026-12-22). A street before a draper's shop at noon. From the right she has thrown a bolt of black mourning crape, keeping its loose end in her fist -> it unrolls through the air in one high falling arc, the roll dropping toward the foe -> which gives ground, an arm flung up over its face. It has not touched it.
// Anchor: the black arc against the pale wall. Layers: street -> foe -> crape, roll -> her -> fist over the end.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('black_crape', { land: [460, 170] }), lit = '#fff4dc'; J.draperStreet(C);
  H.shade(C, 190, 594, 130); const M = Y.foe(C, [[206, 592], [200, 500], [184, 412], [156, 332], [130, 290]], 0.92, 1, { L: [560, 40], lit, eyes: 'wide', seed: 5, rimW: 4, head: -18 }); M.arm([206, 372], [286, 384], [282, 296], 'open'); M.cleaver([136, 372], [84, 452], [62, 516], 108, 1, 1);
  const s = 1.02, o = { at: [900, 408], scale: s, mirror: true, hide: ['pin', 'poppet'] }, g = [722, 226], R = U.fit(C, 'hexweaver', { torso: 12, head: -12, skirt: 22 }, o, { n: g, f: [1010, 316], feet: { n: [800, 588], f: [984, 590] } });
  J.crapeRun(C, [g, [664, 146], [580, 96], [490, 92], [418, 136], [384, 214]], [-46, 34], 27, { g: 0.32 });
  H.shade(C, 890, 594, 150); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit });
  R.top(['hand_n']);
  return C.svg();
};
