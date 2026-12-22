'use strict';
// The Pricking (pv-b2, 2026-12-22). A plain examiner's room at night, a candle on the table. Across the table from him the foe has laid down its arm, sleeve pushed back: ashen flesh with a black mark in it -> he drives the long needle straight down into the mark -> it bleeds, the fist clenches, the foe rears back, and the blue ward round it cracks away.
// Nothing ties or holds the arm. Anchor: the needle in the mark. Layers: room -> foe, ward -> him -> table, candle -> sleeve, forearm, mark -> blood, needle -> fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), T = require('../parts_du3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_the_pricking', { land: [680, 440] }), lit = '#ffdca0', L = [560, 300]; Z.examRoom(C); PV.halo(C, [540, 380], 420, 0.75, '#ffb858');
  const M = Y.foe(C, [[934, 740], [934, 600], [930, 460], [922, 344], [932, 286]], 1.06, -1, { L, lit, eyes: 'wide', seed: 6, head: -12, rimW: 4.4, alw: 4 }); PV.wardEgg(C, [930, 330], 196, 300, { open: [88, 236], seed: 7, cracks: 8 }); M.arm([966, 356], [1064, 344], [1080, 232], 'open', true);
  const R = Z.him(C, { torso: 16, head: 10 }, { at: [318, 536], scale: 1.14 }, { f: [634, 318], n: [452, 470] }, { lit }); R.put();
  X.tableTop(C, 448, 660, { seed: 8 });
  Z.taperLit(C, [512, 474], 70, 26, { glow: 90, op: 0.6 });
  const a = [806, 500], b = [592, 520], Q = Z.bareForearm(C, a, b, 34, 25), mk = Q(0.46, -4);
  M.arm([874, 354], [912, 494], [830, 502], null); X.body(C, smooth([[846, 458], [812, 464], [800, 500], [808, 540], [846, 548], [858, 502]], true, 0.6), { col: '#14100e', dark: '#000000', lite: '#ffdca0', w: 5, r: 7 });
  Z.witchMark(C, mk, 38); PV.halo(C, mk, 60, 0.35, '#ff7a5a');
  PV.bleed(C, [mk[0] - 7, mk[1] + 4], 40, 7, 4); PV.bleed(C, [mk[0] + 10, mk[1] + 4], 62, 8, 7); C.raw(`<ellipse cx="${f(mk[0] + 14)}" cy="${f(mk[1] + 66)}" rx="34" ry="8" fill="#8a140c" stroke="#3a0604" stroke-width="3"/>`); X.line(C, [[mk[0] - 4, mk[1] + 63], [mk[0] + 14, mk[1] + 61]], 3, '#ffa090', 0.8);
  const g = R.fistAt('f'); Z.pricker(C, g, mk); C.raw(`<ellipse cx="${f(mk[0])}" cy="${f(mk[1])}" rx="9" ry="4.5" fill="#a81c12" stroke="#3a0604" stroke-width="2.4"/>`);
  R.over(['hand_f']); R.over(['hand_n']);
  PV.wardPlates(C, [[770, 210, 20], [742, 270, 14], [800, 150, 16], [760, 350, 13], [870, 90, 18]], { seed: 5 });
  return C.svg();
};
