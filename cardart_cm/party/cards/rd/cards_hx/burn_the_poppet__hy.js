'use strict';
// Burning Effigy (burn_the_poppet; hx-L 2026-12-22). A stubble field at the end of dusk. A straw man as tall as a man stands bound to a bean pole; she has set her torch to its shoulder and it burns -> the foe who came to look at it finds the same shoulder of its own cloak alight and smoking, and claps at it.
// Anchor: the burning straw shoulder. Layers: sky, field, stooks -> foe, its smoke -> straw man, char, fire -> her, torch -> flame, sparks.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), V3 = require('../parts_ve3'), Z = require('../parts_hx6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('burn_the_poppet', { land: [540, 200] }), hot = '#ffb060'; PV.stubble(C, { gy: 408, seed: 9, sun: [760, 420], sky: ['#1c1c34', '#d87a5c'], field: ['#8a6448', '#170f12'], stooks: [[40, 430, 0.5], [330, 424, 0.42], [700, 422, 0.4], [1070, 436, 0.6]] });
  PV.halo(C, [520, 220], 420, 0.75, '#ff9a48');
  Z.shade(C, 900, 588, 130, 14); const M = Y.foe(C, [[904, 584], [902, 482], [900, 384], [890, 302], [864, 250]], 0.82, -1, { L: [540, 200], lit: hot, eyes: 'wide', head: 14, seed: 5, rimW: 4, alw: 3.6 });
  M.arm([926, 312], [990, 400], [1008, 318], 'open'); 
  Z.shade(C, 540, 584, 110, 12); const E = Z.strawMan(C, [544, 330], 0.94, 2), sh = E.Q(-54, -112);
  PV.blaze(C, sh, 170, 40, 13, { seed: 4, lean: 8 });
  const o = { at: [186, 388], scale: 1.04, hide: ['pin', 'poppet'] }, g = [346, 262], R = U.fit(C, 'hexweaver', { torso: 8, head: -4 }, o, { n: g, f: [270, 330], feet: { n: [120, 574], f: [250, 578] } }); Z.shade(C, 120, 576, 70, 10); Z.shade(C, 256, 580, 70, 10); K.lit(C, () => R.draw(), { dx: 9, dy: 2, rim: hot });
  V3.torchStaff(C, [g[0] - 74, g[1] + 30], [sh[0] - 22, sh[1] + 12]); R.top(['hand_n']); PV.blaze(C, [sh[0] - 16, sh[1] + 6], 70, 18, 7, { char: false, seed: 8, lean: 10 });
  console.log(sh, M.back);
  return C.svg();
};
