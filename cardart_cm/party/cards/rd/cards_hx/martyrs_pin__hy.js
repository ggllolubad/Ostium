'use strict';
// Red Hand (martyrs_pin; new picture 2026-12-22). A dyer's yard, forenoon: a great vat of madder red, wet cloths on the line, a wall printed with red hands for years. She has had her hand in the vat, it is red to the wrist, and has laid it on the foe's hood -> it leaves its print there. Dye, no blood: nothing runs.
// Anchor: the print and the hand coming off it. Layers: wall, prints, cloths -> foe, print -> her -> vat -> her far hand on its rim -> red hand.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hxl'), { hy } = K;
const O = require('../parts_or2');
module.exports = () => {
  const C = hy.card('martyrs_pin', { land: [470, 260] }), L = [640, 120], lit = '#fff0d8'; Z.dyeYard(C);
  for (const [x, y, a, k, fl, c, op] of [[70, 352, -96, 0.84, 0, '#b03a24', 0.8], [180, 330, -78, 0.8, 1, '#a04430', 0.6], [560, 320, -100, 0.8, 1, '#a83c28', 0.75], [690, 350, -84, 0.7, 0, '#a04430', 0.6], [48, 500, -88, 0.8, 1, '#a04430', 0.55]]) X.handPrint(C, [x, y], a, k, { col: c, op, flip: !!fl, seed: Math.round(x) });
  const M = Y.foe(C, [[300, 900], [300, 760], [304, 640], [310, 530], [318, 456]], 1.5, 1, { head: 4, L, lit, eyes: 'wide', seed: 5, rimW: 4 }); J.up(C, M, [222, 590], [140, 640], [126, 520], true);
  X.handPrint(C, M.H(-37, -90), -44, 0.86, { col: '#c8301c', op: 1, seed: 7 });
  const s = 1.6, w = [604, 424], fr = [780, 522], o = { at: [968, 622], scale: s, mirror: true, hide: ['pin', 'poppet', 'hand_n'] }, R = U.fit(C, 'hexweaver', { torso: 8, head: 0 }, o, { n: w, f: fr }); J.litClean(C, R, { dx: -7, dy: 3, rim: lit });
  Z.dyeVat(C, [644, 540], 166, 200, { lit }); R.top(['hand_f']);
  const e = R.J('forearm_n'), a = U.ang(e, w), u = [Math.cos(a * U.D2), Math.sin(a * U.D2)]; require('../parts_fix7').clip(C, 'M0,0H780V612H0Z', () => R.top(['forearm_n'])); O.palm(C, [w[0] - u[0] * 28, w[1] - u[1] * 28], a, 2.2, { skin: '#cc3420', spread: 0.6, curl: 0.12, flip: true }); J.wristRag2(C, [w[0] - u[0] * 58, w[1] - u[1] * 58], a, 26);
  return C.svg();
};
