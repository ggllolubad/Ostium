'use strict';
// Red Hand (martyrs_pin; new picture 2026-12-22). A dyer's yard, forenoon: a great vat of madder red, wet cloths on the line, a wall printed with red hands for years. She has had her hand in the vat, it is red to the wrist, and has laid it on the foe's hood -> it leaves its print there. Dye, no blood: nothing runs.
// Anchor: the print and the hand coming off it. Layers: wall, prints, cloths -> foe, print -> her -> vat -> her far hand on its rim -> red hand.
const K = require('../r2kit'), HR = require('../parts_hxr'), HS = require('../parts_hxs'), HU = require('../parts_hxu'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hxl'), { hy } = K;
const O = require('../parts_or2');
module.exports = () => {
  const C = hy.card('martyrs_pin', { land: [470, 260] }), L = [640, 120], lit = '#fff0d8'; Z.dyeYard(C);
  for (const [x, y, a, k, fl, c, op] of [[74, 344, -132, 0.84, 0, '#b03a24', 0.8], [176, 336, -58, 0.8, 1, '#a04430', 0.6], [556, 316, -118, 0.8, 1, '#a83c28', 0.75], [682, 352, -46, 0.7, 0, '#a04430', 0.6], [40, 500, -150, 0.8, 1, '#a04430', 0.55]]) X.handPrint(C, [x, y], a, k, { col: c, op, flip: !!fl, seed: Math.round(x) });
  const M = Y.foe(C, [[300, 900], [300, 760], [304, 640], [310, 530], [318, 456]], 1.5, 1, { head: 4, L, lit, eyes: 'wide', seed: 5, rimW: 4 }); M.arm([222, 590], [140, 640], [128, 536], 'open', true);
  X.handPrint(C, M.H(-37, -90), -44, 0.86, { col: '#c8301c', op: 1, seed: 7 });
  const s = 1.6, w = [604, 424], fr = [806, 514], o = { at: [968, 622], scale: s, mirror: true, hide: ['pin', 'poppet', 'hand_n', 'hand_f'] }, R = U.fit(C, 'hexweaver', { torso: 8, head: 0 }, o, { n: w, f: fr }); J.litClean(C, R, { dx: -7, dy: 3, rim: lit });
  Z.dyeVat(C, [644, 540], 166, 200, { lit }); HR.gripBack(C, R.J('hand_f'), [770, 526], 160, 0.84); HR.fingersOver(C, [770, 526], 160, 0.84); HR.wraps(C, R.J('hand_f'), U.ang(R.J('forearm_f'), R.J('hand_f')), 22);
  const e = R.J('forearm_n'), a = U.ang(e, w), u = [Math.cos(a * U.D2), Math.sin(a * U.D2)]; require('../parts_fix7').clip(C, 'M0,0H780V612H0Z', () => R.top(['forearm_n'])); { const h = R.J('hand_n'); HU.palm6(C, h, a - 4, s * 1.02, { side: 1, open: 0.8, sk: '#c8301c' }); HR.wraps(C, [h[0] - u[0] * 6, h[1] - u[1] * 6], a, 27); }
  return C.svg();
};
