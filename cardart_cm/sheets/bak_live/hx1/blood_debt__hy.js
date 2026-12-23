'use strict';
// Grudge (blood_debt; hx-L 2026-12-22). The back wall of an alehouse by night. On its old door the scores are chalked: names, and strokes by fives; those already paid have a black thumb print on them. She sets her inked thumb to the last one -> the same print, black with violet ridges, burns on the breast of the foe in the yard behind her, who looks down at it.
// Anchor: thumb and print. Layers: wall, door, chalk, old prints -> casks -> foe, its print -> her -> live print -> arm, thumb.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), J = require('../parts_hx4'), Z = require('../parts_hx6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('blood_debt', { land: [420, 320] }), lit = '#ffd49a'; Z.aleWall(C, { L: [640, 110] });
  Z.chalked(C, () => { Z.debtRow(C, [62, 124], 9, { seed: 3, k: 1.06 }); Z.debtRow(C, [58, 230], 4, { seed: 7, k: 1.06 }); Z.debtRow(C, [62, 340], 5, { seed: 16, k: 1.06 }); });
  Z.thumbInk(C, [324, 104], -80, 45, { seed: 4 }); Z.thumbInk(C, [268, 216], -100, 43, { seed: 8 });
  Z.hornLamp(C, [738, 62], 1, 0.86);
  const M = Y.foe(C, [[990, 640], [990, 526], [986, 420], [974, 330], [946, 274]], 0.88, -1, { L: [790, 130], lit, eyes: 'wide', head: 14, seed: 5, rimW: 3.8, alw: 3.4 });
  M.arm([1014, 340], [1084, 426], [1018, 454], 'open', true); M.arm([952, 346], [922, 456], [890, 396], 'open', true);
  Z.thumbInk(C, [958, 402], -88, 44, { live: 1, seed: 6 });
  const o = { at: [676, 470], scale: 1.62, mirror: true, hide: ['pin', 'poppet'] }, wr = [480, 338], gf = [430, 478], R = U.fit(C, 'hexweaver', { torso: 8, head: 0 }, o, { n: wr, f: gf, flip: 'f' }); K.lit(C, () => R.draw(), { dx: -7, dy: 4, rim: lit });
  Z.thumbInk(C, [304, 308], -80, 46, { live: 0.9, seed: 9 }); R.top(['forearm_n']); Z.thumbHand(C, wr, 184, 1.08, -1); J.wristRag(C, [wr[0] + 14, wr[1] - 2], 184, 35);
  return C.svg();
};
