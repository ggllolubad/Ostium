'use strict';
// Telltale (helper G, 2026-12-22). A snowed-up wood by night. We stand behind him: he lifts his lantern -> a line of red drops runs away over the snow from beside him -> to one thick tree, and behind it the hem of a robe, the edge of a hood and an axe stick out.
// Anchor: the drops, ending at the hem behind the tree. Layers: wood, snow -> foe -> tree -> drops -> his back -> lantern -> arm, fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), B4 = require('../parts_bm4'), A = require('../parts_al'), X = require('../parts_x1'), T = require('../parts_du7'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('du_telltale', { land: [860, 440] }), L = [560, 300], lit = '#ffd49a'; const W = T.snowWood(C, { L });
  const M = Y.foe(C, [[968, 470], [962, 400], [950, 320], [936, 252], [922, 214]], 0.68, -1, { L, lit, eyes: 'open', seed: 5, head: 8, rimW: 4, glow: 0.2 });
  M.axe([978, 268], [1034, 268], [1030, 200], -88, 78, 60, 1, 96);
  W.trunk(866, 62, 486, '#3c3630', '#ffc880', 0.75, 1, 0);
  C.raw(`<path d="${T.S([[770, 494], [800, 474], [850, 482], [900, 472], [950, 480], [976, 496], [930, 506], [840, 508]], 0.8)}" fill="#e8e4e4"/>`);
  T.dropTrail(C, [[470, 640], [540, 566], [650, 528], [740, 512], [850, 514], [960, 484]], 22, 6, 13);
  B4.backDuelist(C, [212, 330], 1.32, { turn: 1 });
  // his right arm out from the shoulder, the forearm up, the lantern's ring in his fist
  const fist = [560, 262], brown = '#3a281c', rim = '#ffd49a';
  PV.sleeve(C, [318, 412], [484, 452], [548, 322], 1.3, { col: brown, rim, op: 0.95, drop: 0, hand: null, lw: 3.4 });
  for (const q of [[[372, 374], [420, 386], [462, 398]], [[360, 440], [420, 462], [470, 484]], [[470, 420], [488, 440], [512, 448]], [[462, 436], [480, 462], [504, 468]], [[534, 424], [548, 392], [562, 360]]]) { X.line(C, q, 5, '#120b07', 0.8); X.line(C, q.map(z => [z[0] - 1, z[1] - 4]), 2, rim, 0.45); }
  X.line(C, [[322, 352], [300, 384], [294, 420], [304, 456], [322, 474]], 7, '#120b07', 0.95); X.line(C, [[317, 354], [295, 385], [289, 420], [299, 457]], 2.4, rim, 0.5);
  X.body(C, T.S([[504, 334], [526, 298], [552, 282], [588, 300], [582, 334], [560, 356], [532, 350]], 0.6), { col: '#4c382a', dark: '#160d08', lite: '#ffe0b0', w: 5, r: 7 }); X.line(C, [[512, 330], [540, 338], [574, 336]], 3, '#160d08', 0.8);
  require('../parts_ve3').handLantern(C, [fist[0] + 8, fist[1] + 18], 1.2); PV.gripFist(C, fist, [1, 0.12], 1.3, { col: brown, rim, op: 0.95, lw: 2.6 });
  return C.svg();
};
