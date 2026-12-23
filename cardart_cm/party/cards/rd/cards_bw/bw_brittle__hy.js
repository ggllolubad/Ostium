'use strict';
// Brittle (helper D, 2026-12-22, second version). Close. A foe in a steel breastplate frozen through: white with hoar, hard as glass -> his mace comes down across its near arm and has only just touched the middle of the breast -> the plate breaks like a window from that one point: a piece as big as a hand is out of it and falling, every crack runs from the same place.
// Anchor: the mace's touch, the middle of the hole and of all the cracks. Layers: cold dark -> foe, both arms -> plate, collar, its hood in the collar -> falling piece -> mace -> small flash.
const K = require('../r2kit'), LM = require('../parts_lvm'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), Z = require('../parts_bw8'), B3 = require('../parts_bw3'), G = require('../parts_grip'), F3 = require('../parts_fix3'), Q1 = require('../parts_aly'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_brittle', { land: [646, 356], course: 'frost' }), hit = [640, 358], lit = '#bfe4fa', L = [330, 150]; LM.iceBridge(C); C.raw('<g transform="translate(64,62) scale(0.9)">'); // all of him and the mace a little smaller and lower: the hood's peak clear of the frame
  const O = { L, lit, eyes: 'wide', seed: 6, head: -4, rimW: 5, shadow: false }, sp = [[700, 1100], [700, 860], [700, 600], [696, 330], [690, 214]], M = Y.foe(C, sp, 1.36, -1, O);
  // his arms: black cloth from the shoulders down, over the plate's straps; the sword arm bent up, the near one down and forward, its fist out
  F3.clothArm(C, M, [842, 276], [1020, 410], [1004, 268], [52, 38, 27], { lw: 4, upper: K.smooth([[740, 200], [800, 206], [856, 224], [906, 256], [950, 298], [1004, 350], [1052, 384], [1060, 424], [1026, 448], [968, 438], [894, 392], [820, 336], [750, 300]], true, 0.75) }); for (const q of [[[822, 238], [852, 286], [892, 326]], [[868, 226], [900, 266], [936, 304]]]) { F3.line(C, q.map(p => [p[0] + 3, p[1] + 4]), 9, '#000', 0.8); F3.line(C, q, 3, lit, 0.34); } W.sword(C, [1000, 230], [954, 28], { w: 15 }); M.grip([1000, 230], -103, 1.3);
  F3.clothArm(C, M, [560, 282], [446, 492], [314, 516], [56, 46, 33], { lw: 4, upper: K.smooth([[650, 206], [596, 208], [540, 226], [502, 266], [470, 336], [424, 436], [404, 494], [436, 536], [490, 534], [538, 472], [590, 388], [640, 300]], true, 0.75) }); M.grip([276, 520], -80, 1.35);
  // the plate goes on over both sleeves: each comes out of its own armhole, no edge across the joint
  const F = Z.frozenPlate(C, [700, 390], { hit, sx: 0.78, hood: () => Y.foe(C, sp, 1.36, -1, O) });
  Z.plateFlake(C, F.h, [hit[0] - 40, 548], 40, { sq: 0.72, k: 0.9 });
  Q1.roundMace(C, [hit[0] + 40, hit[1] - 66], 30, 78, { haft: 900, w: 30 });   // round flanged head, its lower face just in the hole
  Z.touchBurst(C, hit, 40, 3, 6);
  C.raw('</g>'); PV.snowFall(C, 30, 6);
  return C.svg();
};
