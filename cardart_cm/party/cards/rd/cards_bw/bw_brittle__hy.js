'use strict';
// Brittle (helper D, 2026-12-22, second version). Close. A foe in a steel breastplate frozen through: white with hoar, hard as glass -> his mace comes down across its near arm and has only just touched the middle of the breast -> the plate breaks like a window from that one point: a piece as big as a hand is out of it and falling, every crack runs from the same place.
// Anchor: the mace's touch, the middle of the hole and of all the cracks. Layers: cold dark -> foe, both arms -> plate, collar, its hood in the collar -> falling piece -> mace -> small flash.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), Z = require('../parts_bw8'), B3 = require('../parts_bw3'), G = require('../parts_grip'), F3 = require('../parts_fix3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_brittle', { land: [646, 356], course: 'frost' }), hit = [640, 358], lit = '#bfe4fa', L = [330, 150]; Z.coldDark(C, { L: [330, 250] });
  const O = { L, lit, eyes: 'wide', seed: 6, head: -4, rimW: 5, shadow: false }, sp = [[700, 1100], [700, 860], [700, 600], [696, 330], [690, 214]], M = Y.foe(C, sp, 1.36, -1, O);
  const F = Z.frozenPlate(C, [700, 390], { hit, sx: 0.78, hood: () => Y.foe(C, sp, 1.36, -1, O) });
  // his arms: black cloth from the shoulders down, over the plate's straps; the sword arm bent up, the near one down and forward, its fist out
  F3.clothArm(C, M, [842, 276], [962, 420], [966, 268], [58, 50, 33], { lw: 4, upper: K.smooth([[786, 214], [838, 196], [900, 220], [954, 296], [998, 392], [1014, 444], [990, 480], [934, 478], [866, 440], [824, 372], [800, 296]], true, 0.75) }); for (const q of [[[812, 240], [836, 292], [872, 350]], [[858, 222], [884, 276], [912, 330]], [[850, 402], [884, 400], [916, 384]]]) { F3.line(C, q.map(p => [p[0] + 3, p[1] + 4]), 9, '#000', 0.8); F3.line(C, q, 3, lit, 0.34); } W.sword(C, [962, 228], [884, -80], { w: 15 }); M.grip([962, 228], -104, 1.35);
  F3.clothArm(C, M, [560, 282], [446, 492], [314, 516], [56, 46, 33], { lw: 4, upper: K.smooth([[608, 226], [562, 206], [512, 236], [474, 326], [424, 436], [404, 494], [436, 536], [490, 534], [538, 472], [580, 388], [610, 300]], true, 0.75) }); M.grip([276, 520], -80, 1.35);
  Z.plateFlake(C, F.h, [hit[0] - 40, 548], 40, { sq: 0.72, k: 0.9 });
  Z.flangedMace(C, [hit[0] - 108, hit[1] - 62], 30, 1.5, { haft: 620 });
  Z.touchBurst(C, hit, 40, 3, 6);
  PV.snowFall(C, 30, 6);
  return C.svg();
};
