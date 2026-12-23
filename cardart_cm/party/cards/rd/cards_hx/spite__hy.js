'use strict';
// Spite (hx-J 2026-12-22). A dairy yard on a cold bright morning. She, sores on her arm and green at the lips, puts her foot to the foe's own full pail -> it goes over and the milk, turning green as it runs, floods its boots -> the foe looks down at them, hands out; she grins up at it.
// Anchor: the pail going over at her foot. Layers: yard -> foe, boots -> her -> milk -> pail -> her kicking leg, arms.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('spite', { land: [470, 500] }), lit = '#fff0cc'; J.dairyYard(C); J.churn(C, [1052, 452], 0.9);
  const g = 570; H.shade(C, 222, g, 170); const M = Y.foe(C, [[226, g - 6], [226, g - 104], [226, 374], [242, 280], [276, 228]], 1.06, 1, { L: [560, 60], lit, eyes: 'wide', seed: 4, rimW: 4, head: 20, shadow: false }); M.arm([264, 324], [350, 392], [408, 330], 'open'); M.arm([178, 328], [116, 410], [92, 336], 'open', true);
  J.bootToe(C, [192, g + 2], 1, 1.05); J.bootToe(C, [276, g + 4], 1, 1.2);
  const o = { at: [820, 402], scale: 1.04, mirror: true, hide: ['pin', 'poppet'] }, R = U.fit(C, 'hexweaver', { torso: 4, head: -16, skirt: 22, foot_n: -20 }, o, { n: [950, 402], f: [636, 268], feet: { n: [668, 482], f: [850, 588] } }); H.shade(C, 856, 590, 90); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit });
  const P = H.pail(C, [624, 470], 157, 140, 68, { inside: '#4a3a22' }); J.milkOut(C, P, 170, g + 16); J.milkLap(C, [212, g + 6], 40, { seed: 3 }); J.milkLap(C, [302, g + 8], 46, { seed: 8 });
  R.top(['thigh_n', 'shin_n', 'foot_n']);
  J.greenLips(C, R, -12, 1.04, true); J.armSores(C, R, 1.04);
  return C.svg();
};
