'use strict';
// Glass Splinters (hx-c K, 2026-12-22; second picture). A glazier's yard on a cold bright morning, finished windows leaned along the wall. One big gilt looking-glass stands on the setts; she steadies it by the frame with one hand and hits it with a hammer in the other -> the glass bursts from under the hammer -> one fan of long bright splinters flies across and drives into the foe's shield and shoulder, a few come at us.
// Anchor: the fan of splinters. Layers: yard -> foe, sword -> shield, splinters in it -> her -> glass, frame -> far fist over the frame -> fan -> hammer, near fist -> near shards.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_hx5'), J = require('../parts_hx4'), Z6 = require('../parts_hx6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('glass_splinters', { land: [560, 260] }), lit = '#f0fcf4'; Z.glazierYard(C); const hit = [512, 292];
  Z.shade(C, 930, 600, 150, 18, 0.7); const M = Y.foe(C, [[930, 606], [934, 510], [936, 410], [926, 330], [912, 284]], 0.88, -1, { L: [560, 240], lit, eyes: 'slit', head: -4, seed: 5, rimW: 3.8, alw: 3.4 });
  M.sword([968, 344], [1052, 384], [1056, 300], -96, 160, 10);
  M.arm([890, 344], [836, 446], [806, 412], null); PV.roundShield(C, [784, 414], 60, 96, -5, { t: 16, lit: '#eafcf6', wood: '#6a4a34', side: -1 });
  const o = { at: [208, 440], scale: 1.16, hide: ['pin', 'poppet', 'upperarm_f', 'forearm_f', 'hand_f'] }, gn = [406, 366], R = U.fit(C, 'hexweaver', { torso: -2, head: 6 }, o, { n: gn }); J.litClean(C, R, { dx: 7, dy: 3, rim: lit }); require('../parts_hxz').farArm(C, [276, 268], [346, 354], [426, 236], 1.16); Z6.overArm(C, R);
  Z.brokenTall(C, [[432, 92], [560, 66], [566, 602], [440, 574]], hit); Z6.overTop(C, [432, 230], 4, 0.78);
  let i = 0; const at = (x, y) => Math.atan2(y - hit[1], x - hit[0]) * 57.296; for (const [x, y, l, w] of [[768, 352, 130, 11], [754, 404, 150, 13], [774, 452, 120, 10], [806, 392, 104, 9]]) Z.splinter(C, [x, y], at(x, y), l, w, { seed: ++i + 3, sunk: 0.2 });
  for (const [x, y, l, w] of [[868, 312, 126, 11], [902, 334, 104, 9]]) { U.blood(C, [x + 2, y], 54, 6, x); Z.splinter(C, [x, y], at(x, y), l, w, { seed: ++i + 3, sunk: 0.22, chips: null }); }
  PV.halo(C, hit, 100, 0.8, '#ffffff');
  for (const [d, a, l, w] of [[150, -50, 84, 9], [218, -38, 116, 12], [150, -21, 84, 8], [250, -20, 104, 10], [160, 4, 92, 9], [310, -34, 74, 7], [172, 34, 96, 10], [262, 47, 78, 8]]) Z.splinter(C, [hit[0] + Math.cos(a / 57.296) * d, hit[1] + Math.sin(a / 57.296) * d], a, l, w, { seed: ++i + 5 });
  for (const [x, y, a, l, w] of [[706, 592, 56, 160, 21], [612, 594, 84, 92, 13]]) Z.splinter(C, [x, y], a, l, w, { seed: ++i + 9, lw: 4 });
  Z.tackHammer(C, gn, [480, 272], { s: 1, k: 0.86 }); R.top(['hand_n']);
  return C.svg();
};
