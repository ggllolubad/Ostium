'use strict';
// Spite (hx-J 2026-12-22). A dairy yard on a cold bright morning. She, sores on her arm and green at the lips, puts her foot to the foe's own full pail -> it goes over and the milk, turning green as it runs, floods its boots -> the foe looks down at them, hands out; she grins up at it.
// Anchor: the pail going over at her foot. Layers: yard -> foe, boots -> her -> milk -> pail -> her kicking leg, arms.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('spite', { land: [470, 500] }), lit = '#fff0cc'; J.dairyYard(C); J.churn(C, [1052, 452], 0.9);
  const g = 570; H.shade(C, 222, g + 12, 170); J.foeBoot(C, [196, g - 26], 1, 1); J.foeBoot(C, [286, g - 22], 1, 1.08); const M = Y.foe(C, [[232, g - 34], [230, g - 124], [226, 374], [242, 280], [276, 228]], 1.06, 1, { L: [560, 60], lit, eyes: 'wide', seed: 4, rimW: 4, head: 20, shadow: false }); J.up(C, M, [264, 324], [350, 392], [408, 330]); J.up(C, M, [178, 328], [116, 410], [92, 336], true);
  const o = { at: [820, 402], scale: 1.04, mirror: true, hide: ['pin', 'poppet'] }, fit4 = oo => require('../parts_hxv').fit(C, 'hexweaver', { torso: 4, head: -16, skirt: 22, foot_n: -20 }, oo, { n: [950, 402], f: [636, 268], feet: { n: [706, 474], f: [856, 588] } }), R = fit4({ ...o, hide: ['pin', 'poppet', 'foot_n'] }), RF = fit4(o); H.shade(C, 856, 590, 90); J.litClean(C, R, { dx: 7, dy: 4, rim: lit });
  const P = H.pail(C, [640, 466], 157, 140, 68, { inside: '#4a3a22' }); require('../parts_hxw').milkPour(C, P, { w: 68, h: 140, y: g + 24, x1: 150, x2: 600, top: 0.3 }); J.milkLap(C, [222, g + 14], 44, { seed: 3 }); J.milkLap(C, [312, g + 18], 48, { seed: 8 });
  R.top(['thigh_n']); R.top(['shin_n']); J.longAnkle(C, R, () => RF.top(['foot_n']), 30, 11);
  J.greenLips(C, R, -12, 1.04, true); J.armSores(C, R, 1.04);
  return C.svg();
};
