'use strict';
// Glass Splinters (hx-c K, 2026-12-22). A glazier's yard on a cold bright morning, finished windows leaned along the wall. She claps two gilt hand mirrors together at arm's length -> both burst at the clap, the near bits come at us -> the rest fly on as one fan of long bright splinters and drive into the foe's raised shield, its sleeve and its shoulder.
// Anchor: the fan of splinters. Layers: yard -> foe, sword -> shield, splinters in it -> her -> mirrors, flash -> fan -> fists -> big near shards.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_hx5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('glass_splinters', { land: [560, 260] }), lit = '#f0fcf4'; Z.glazierYard(C); const hit = [566, 262];
  Z.shade(C, 930, 600, 150, 18, 0.7); const M = Y.foe(C, [[930, 606], [934, 510], [936, 410], [926, 330], [912, 284]], 0.88, -1, { L: [560, 240], lit, eyes: 'slit', head: -4, seed: 5, rimW: 3.8, alw: 3.4 });
  M.sword([968, 344], [1052, 384], [1064, 296], -70, 170, 10);
  M.arm([890, 344], [838, 432], [800, 372], null); PV.roundShield(C, [786, 372], 58, 104, -5, { t: 16, lit: '#eafcf6', wood: '#6a4a34', side: -1 });
  const o = { at: [216, 440], scale: 1.16, hide: ['pin', 'poppet'] }, gn = [420, 316], gf = [414, 206], R = U.fit(C, 'hexweaver', { torso: 6, head: 2 }, o, { n: gn, f: gf }); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: lit });
  Z.clapMirror(C, gf, [508, 232], 16, 78, 0.34, -1, { seed: 4 }); Z.clapMirror(C, gn, [514, 288], -16, 78, 0.34, 1, { seed: 6 }); PV.halo(C, hit, 130, 0.9, '#ffffff');
  R.top(['hand_f']); R.top(['hand_n']);
  let i = 0; for (const [x, y, l, w] of [[748, 316, 150, 11], [742, 372, 170, 13], [752, 424, 120, 10], [778, 292, 110, 8], [846, 420, 124, 9], [862, 362, 96, 8], [884, 300, 130, 9]]) { const a = Math.atan2(y - hit[1], x - hit[0]) * 57.296; Z.splinter(C, [x, y], a, l, w, { seed: ++i + 3 }); }
  for (const [d, a, l, w] of [[120, -34, 74, 8], [170, -22, 100, 10], [112, -8, 84, 9], [210, -12, 90, 8], [150, 24, 80, 9], [196, 34, 110, 11], [260, 21, 64, 7], [250, -28, 60, 6]]) Z.splinter(C, [hit[0] + Math.cos(a / 57.296) * d, hit[1] + Math.sin(a / 57.296) * d], a, l, w, { seed: ++i + 5 });
  return C.svg();
};
