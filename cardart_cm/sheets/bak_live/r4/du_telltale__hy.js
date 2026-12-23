'use strict';
// Telltale (helper G, 2026-12-22; restaged in round 3). A snowed-up wood by night. He follows a line of blood by lantern light -> it runs over the snow to an axe left leaning on a tree, its blade wet -> nobody is there, but big fresh boot prints come away from the tree and round behind him -> where the foe stands at his shoulder, cleaver up. He is the one being hunted.
// Anchor: the wet axe in the lantern light; the foe over his shoulder. Layers: wood, snow -> tree, axe -> spots, prints -> foe -> his back, face -> sleeve -> lantern, fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), B4 = require('../parts_bm4'), W0 = require('../parts_bw'), A = require('../parts_al'), X = require('../parts_x1'), T3 = require('../parts_du3'), T = require('../parts_du7'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('du_telltale', { land: [980, 400] }), L = [806, 350], lit = '#ffd49a'; const W = T.snowWood(C, { L });
  W.trunk(940, 54, 470, '#3c3630', '#ffc880', 0.75, 1, 0); C.raw(`<path d="${T.S([[856, 480], [886, 458], [930, 466], [980, 456], [1026, 466], [1060, 482], [1010, 492], [910, 494]], 0.8)}" fill="#ece6e0"/>`);
  T.soakTrail(C, [[664, 596], [730, 542], [820, 514], [920, 512], [1010, 520], [1052, 516]], 17, 8, 13);
  // the axe, head up against the trunk, its butt in the snow
  { const a = [1062, 518], b = [1000, 316]; C.raw(`<path d="M1066,520L1112,528" stroke="#5c6880" stroke-width="12" opacity="0.5" filter="url(#soft)"/>`); W0.battleAxe(C, a, b, { sd: 1, W: 84 }); C.raw(`<path d="${T.S([[1034, 520], [1050, 508], [1074, 506], [1094, 520], [1064, 528]], 0.8)}" fill="#e4e2e4"/>`); C._ax = [a, b]; }
  { const d = T.S([[1040, 292], [1062, 288], [1084, 300], [1092, 330], [1084, 356], [1066, 362], [1072, 334], [1060, 312]], 0.8); C.raw(`<path d="${d}" fill="#9c1810" stroke="#2c0403" stroke-width="2.4"/>`); X.line(C, [[1064, 296], [1080, 310], [1086, 332]], 2.6, '#ff9a80', 0.8); T.run(C, [[1074, 354], [1075, 372], [1073, 392]], 4.6); T.bead(C, [1073, 424], 4.6, { long: 1.5 }); }
  B4.tracks(C, [[1030, 556], [940, 566], [840, 584], [740, 612], [640, 660]], 0.74, { step: 66, gauge: 18, seed: 6 });
  const M = Y.foe(C, [[42, 900], [46, 700], [54, 520], [64, 350], [80, 236]], 1.3, 1, { L, lit, eyes: 'wide', seed: 5, head: 4, rimW: 5, glow: 0.14 });
  M.cleaver([124, 352], [250, 334], [264, 198], -64, 1, 0.92);
  const p = [474, 356], k = 1.2, Q = B4.backDuelist(C, p, k, { turn: 1 }); T.backFace(C, Q, k);
  // his right arm out from the shoulder, the forearm up, the lantern's ring in his fist
  const fist = [796, 262], brown = '#3a281c', rim = '#ffd49a';
  T.backArm(C, [[566, 366], [604, 384], [652, 405], [696, 419], [724, 409], [744, 374], [760, 330]], [[617, 482], [656, 489], [702, 493], [738, 486], [762, 456], [782, 406], [800, 344]], [[582, 373], [600, 398], [607, 434], [616, 478]], [[[722, 416], [712, 438], [690, 452]], [[728, 414], [736, 436], [740, 460]]]);
  X.body(C, T.S([[746, 350], [754, 322], [772, 294], [788, 282], [812, 290], [814, 318], [810, 362], [778, 366]], 0.5), { col: '#4c382a', dark: '#160d08', lite: '#ffe0b0', w: 5, r: 7 }); X.line(C, [[753, 336], [780, 346], [811, 347]], 3, '#160d08', 0.8);
  require('../parts_ve3').handLantern(C, [fist[0] + 8, fist[1] + 18], 1.2); PV.gripFist(C, fist, [1, 0.12], 1.25, { col: brown, rim, op: 0.95, lw: 2.6 });
  return C.svg();
};
