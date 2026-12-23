'use strict';
// Shears (take_the_curse_in; hx-L 2026-12-22). A shepherd's hut by night, close to its fire-lit wall. The bulwark sleeps sitting, a fleece round him, a ewe against him. One black thread runs taut out of his helm's eye slit to the hand of a foe's great shadow on the wall, which draws it out -> her arm has come in from the right with a pair of iron sheep shears, wide open, one blade each side of the thread, about to close.
// Anchor: shears and thread. Layers: wall, fleeces -> shadow -> ewe, bulwark -> shears' far blade... thread between -> near blade -> arm, fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), E3 = require('../parts_el3'), J = require('../parts_hx4'), Z = require('../parts_hx6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('take_the_curse_in', { land: [560, 260] }), lit = '#ffd090'; const V = require('../parts_pvr').patched('./parts_hx6', [['[[520, 40, 120, 62], [1050, 470, 90, 120]]', '[]'], ['z: 9 * k, seed: 5', 'z: 6 * k, seed: 5'], ['z: 6 * k, seed: 8', 'z: 5 * k, seed: 8']]); V.foldHut(C, {});
  Z.shadowOf(C, () => { const M = Y.foe(C, [[1010, 660], [1006, 520], [996, 390], [976, 290], [940, 212]], 1.12, -1, { eyes: 'none', glow: 0, shadow: false, head: 6, seed: 4 }); M.arm([950, 320], [884, 366], [816, 248], 'fist', false); });
  const o = { at: [118, 652], scale: 1.5, hide: ['door', 'mace'] }, R = U.fit(C, 'bulwark', { torso: 6, head: 24 }, o, {}); K.lit(C, () => R.draw(), { dx: -6, dy: -4, rim: lit });
  V.sleepingEwe(C, [238, 628], 1.96);
  const g = [652, 436], a = -104, T0 = [288, 249], T1 = [800, 242]; Z.sheepShears(C, g, a, 0.84, 104, 'far'); Z.ell(C, 301, 257, 6, 5, '#060506'); Z.curseThread(C, T0, T1); Z.ell(C, 286, 248, 6, 7, '#060506'); Z.ell(C, 806, 240, 24, 19, '#2e1b13', 1, 'filter="url(#soft)"'); Z.ell(C, 806, 240, 18, 14, '#2e1b13'); Z.sheepShears(C, g, a, 0.84, 104, 'near');
  const wr = [748, 456], F = E3.handFist(C, wr, 184, 0.98, { sk: J.SK, light: 0, side: -1, thumb: 'over' }); J.wrapArm(C, [1180, 536], [wr[0] + 18, wr[1] + 2], 64, 40); J.plain(C, () => F.draw()); J.wristRag(C, [wr[0] + 10, wr[1]], 186, 41);
  return C.svg();
};
