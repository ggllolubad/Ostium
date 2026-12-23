'use strict';
// Glass Splinters (hx-c K, 2026-12-22). A glazier's yard on a cold bright morning, finished windows leaned along the wall. She claps two gilt hand mirrors together at arm's length -> both burst at the clap, the near bits come at us -> the rest fly on as one fan of long bright splinters and drive into the foe's raised shield, its sleeve and its shoulder.
// Anchor: the fan of splinters. Layers: yard -> foe, sword -> shield, splinters in it -> her -> mirrors, flash -> fan -> fists -> big near shards.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_hx5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('glass_splinters', { land: [560, 260] }), lit = '#f0fcf4'; Z.glazierYard(C); const hit = [560, 258];
  Z.shade(C, 930, 600, 150, 18, 0.7); const M = Y.foe(C, [[930, 606], [934, 510], [936, 410], [926, 330], [912, 284]], 0.88, -1, { L: [560, 240], lit, eyes: 'slit', head: -4, seed: 5, rimW: 3.8, alw: 3.4 });
  M.sword([968, 344], [1052, 384], [1064, 296], -70, 170, 10);
  M.arm([890, 344], [838, 432], [800, 372], null); PV.roundShield(C, [786, 372], 58, 104, -5, { t: 16, lit: '#eafcf6', wood: '#6a4a34', side: -1 });
  const o = { at: [216, 440], scale: 1.16, hide: ['pin', 'poppet'] }, gn = [432, 336], gf = [446, 212], R = U.fit(C, 'hexweaver', { torso: 6, head: 2 }, o, { n: gn, f: gf }); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: lit });
  Z.clapMirror(C, gf, [548, 180], 74, hit, { seed: 4 }); Z.clapMirror(C, gn, [540, 336], 74, hit, { seed: 6 }); PV.halo(C, hit, 110, 0.85, '#ffffff');
  R.top(['hand_f']); R.top(['hand_n']);
  let i = 0; const at = (x, y) => Math.atan2(y - hit[1], x - hit[0]) * 57.296; for (const [x, y, l, w] of [[758, 308, 130, 10], [752, 368, 150, 13], [770, 420, 120, 10], [806, 338, 100, 9]]) Z.splinter(C, [x, y], at(x, y), l, w, { seed: ++i + 3, sunk: 0.2 });
  for (const [x, y, l, w] of [[866, 398, 96, 9], [880, 338, 116, 10]]) { U.blood(C, [x + 2, y], 54, 6, x); Z.splinter(C, [x, y], at(x, y), l, w, { seed: ++i + 3, sunk: 0.22, chips: null }); }
  for (const [d, a, l, w] of [[124, -44, 78, 9], [196, -30, 112, 12], [118, -14, 72, 8], [236, -12, 104, 9], [128, 22, 84, 9], [262, -40, 70, 7], [210, 46, 96, 11]]) Z.splinter(C, [hit[0] + Math.cos(a / 57.296) * d, hit[1] + Math.sin(a / 57.296) * d], a, l, w, { seed: ++i + 5 });
  for (const [x, y, a, l, w] of [[634, 560, 66, 190, 24], [500, 596, 106, 130, 17], [742, 590, 50, 128, 17]]) Z.splinter(C, [x, y], a, l, w, { seed: ++i + 9, lw: 4 });
  return C.svg();
};
