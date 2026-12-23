'use strict';
// Telltale (helper G, 2026-12-22). A snowed-up wood by night. We stand behind him: he lifts his lantern -> a line of red drops runs away over the snow from beside him -> to one thick tree, and behind it the hem of a robe, the edge of a hood and an axe stick out.
// Anchor: the drops, ending at the hem behind the tree. Layers: wood, snow -> foe -> tree -> drops -> his back -> lantern -> arm, fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), B4 = require('../parts_bm4'), A = require('../parts_al'), X = require('../parts_x1'), T = require('../parts_du7'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('du_telltale', { land: [860, 440] }), L = [560, 300], lit = '#ffd49a'; const W = T.snowWood(C, { L });
  const M = Y.foe(C, [[968, 470], [962, 400], [950, 320], [936, 252], [922, 214]], 0.68, -1, { L, lit, eyes: 'open', seed: 5, head: 8, rimW: 4, glow: 0.2 });
  M.axe([978, 268], [1034, 268], [1030, 200], -88, 78, 60, 1, 96);
  W.trunk(866, 62, 486, '#3c3630', '#ffc880', 0.75, -1);
  C.raw(`<path d="${T.S([[770, 494], [800, 474], [850, 482], [900, 472], [950, 480], [976, 496], [930, 506], [840, 508]], 0.8)}" fill="#e8e4e4"/>`);
  T.dropTrail(C, [[470, 640], [540, 566], [650, 528], [740, 512], [850, 514], [960, 484]], 22, 6, 13);
  B4.backDuelist(C, [212, 330], 1.32, { turn: 1 });
  return C.svg();
};
