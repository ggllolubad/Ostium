'use strict';
// Sour Milk (new picture 2026-12-22). A summer pasture under snow peaks. On her table by the hut stands a pail of milk she has cursed: it has gone green and lumpy, and in the same moment so has what three foes have in their cups -> they reel from the smell, the nearest lets its cup fall -> she grins behind the pail.
// Anchor: the pail. Layers: pasture -> foes, cups -> her -> table, pail -> her fists on its rim -> the smell.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hxl'), { hy } = K;
module.exports = () => {
  const C = hy.card('sour_milk', { land: [360, 330] }), L = [420, 80], lit = '#fff6d8'; Z.alpMeadow(C);
  const F = (x, k, sp, o) => { H.shade(C, x, 592, 108 * k); return Y.foe(C, sp, k, -1, Object.assign({ L, lit, eyes: 'wide', rimW: 3.8 }, o)); };
  { const M = F(1056, 0.62, [[1052, 588], [1054, 520], [1056, 456], [1062, 400], [1072, 368]], { seed: 9, head: -12 }); J.up(C, M, [1084, 414], [1112, 390], [1104, 316], true); M.arm([1036, 414], [998, 462], [1024, 470], null); Z.sourCup(C, [1012, 448], -14, 0.74); M.grip([1020, 458], 76); }
  { const M = F(866, 0.7, [[862, 592], [864, 514], [868, 440], [876, 378], [888, 344]], { seed: 6, head: -12 }); J.up(C, M, [846, 394], [796, 372], [784, 276]); M.arm([902, 394], [954, 428], [948, 384], null); Z.sourCup(C, [948, 358], 10, 0.8); M.grip([950, 370], 100); }
  { const M = F(640, 0.8, [[634, 596], [636, 504], [640, 420], [650, 348], [664, 308]], { seed: 4, head: -12 }); M.arm([682, 366], [736, 424], [712, 494], 'open'); J.up(C, M, [618, 370], [578, 424], [554, 344], true); }
  const s = 1.2, o = { at: [226, 440], scale: s, hide: ['pin', 'poppet'] }, c = [380, 336], n = [296, 344], fr = [458, 322], R = U.fit(C, 'hexweaver', { torso: 10, head: -2 }, o, { n, f: fr }); J.litClean(C, R, { dx: 7, dy: 4, rim: lit }); Z.grin(C, R, 8, s, false);
  Z.plankTable(C, -30, 508, 498, 40); Z.sourPail(C, c, 98, 136, { lit }); R.top(['hand_f']); R.top(['forearm_n', 'hand_n']);
  // the cup it has let go
  Z.sourCup(C, [540, 462], 124, 0.94, [[-34, 24, 12], [-46, 50, 9], [-20, 54, 11], [-38, 82, 7], [-8, 88, 6]]);
  Z.stench(C, [[440, 318], [478, 262], [462, 196], [500, 130], [484, 56]], 32, { seed: 6 }); Z.stench(C, [[450, 316], [498, 276], [530, 232], [578, 216]], 20); Z.stench(C, [[950, 334], [958, 296], [976, 262], [968, 222]], 15, { seed: 4 }); Z.stench(C, [[1008, 428], [1000, 396], [1012, 366], [1004, 336]], 12, { seed: 8 });
  return C.svg();
};
