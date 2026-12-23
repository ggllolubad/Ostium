'use strict';
// Brittle (helper D, 2026-12-22, second version). Close. A foe in a steel breastplate frozen through: white with hoar, hard as glass -> his mace comes down across its near arm and has only just touched the middle of the breast -> the plate breaks like a window from that one point: a piece as big as a hand is out of it and falling, every crack runs from the same place.
// Anchor: the mace's touch, the middle of the hole and of all the cracks. Layers: cold dark -> foe, both arms -> plate, collar, its hood in the collar -> falling piece -> mace -> small flash.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), Z = require('../parts_bw8'), B3 = require('../parts_bw3'), G = require('../parts_grip'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_brittle', { land: [646, 356], course: 'frost' }), hit = [640, 358], lit = '#bfe4fa', L = [330, 150]; Z.coldDark(C, { L: [330, 250] });
  const O = { L, lit, eyes: 'wide', seed: 6, head: -4, rimW: 5, shadow: false }, sp = [[700, 1100], [700, 860], [700, 600], [696, 330], [690, 214]], M = Y.foe(C, sp, 1.36, -1, O);
  Z.clothArm(C, M, [850, 330], [1010, 470], [976, 262], [80, 60, 33]); W.sword(C, [970, 228], [880, -90], { w: 15 }); M.grip([970, 228], -106, 1.35);
  // the near shoulder and arm, down across the left of the plate's edge, its fist out in front
  Z.clothArm(C, M, [548, 296], [430, 520], [300, 520], [82, 66, 36]); M.grip([262, 520], -80, 1.35);
  const F = Z.frozenPlate(C, [700, 390], { hit, sx: 0.78, hood: () => Y.foe(C, sp, 1.36, -1, O) });
  Z.plateFlake(C, F.h, [hit[0] - 40, 548], 40, { sq: 0.72, k: 0.9 });
  Z.flangedMace(C, [hit[0] - 108, hit[1] - 62], 30, 1.5, { haft: 620 });
  Z.touchBurst(C, hit, 40, 3, 6);
  PV.snowFall(C, 30, 6);
  return C.svg();
};
