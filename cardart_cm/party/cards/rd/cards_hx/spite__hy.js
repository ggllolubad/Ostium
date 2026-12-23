'use strict';
// Spite (hx-J 2026-12-22). A dairy yard on a cold bright morning. She, sores on her arm and green at the lips, puts her foot to the foe's own full pail -> it goes over and the milk, turning green as it runs, floods its boots -> the foe looks down at them, hands out; she grins up at it.
// Anchor: the pail going over at her foot. Layers: yard -> foe, boots -> her -> milk -> pail -> her kicking leg, arms.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('spite', { land: [470, 500] }), lit = '#fff0cc'; J.dairyYard(C);
  H.shade(C, 222, 596, 170); const M = Y.foe(C, [[206, 594], [206, 494], [206, 386], [222, 290], [256, 238]], 1.08, 1, { L: [560, 60], lit, eyes: 'wide', seed: 4, rimW: 4, head: 14, shadow: false }); M.arm([244, 334], [330, 402], [388, 340], 'open'); M.arm([158, 338], [92, 420], [66, 340], 'open', true);
  J.bootToe(C, [196, 598], 1, 0.95); J.bootToe(C, [270, 602], 1, 1.05);
  const o = { at: [812, 420], scale: 1.04, mirror: true, hide: ['pin', 'poppet'] }, R = U.fit(C, 'hexweaver', { torso: 4, head: -16, skirt: 22, foot_n: -40 }, o, { n: [900, 372], f: [668, 330], feet: { n: [648, 500], f: [836, 606] } }); H.shade(C, 840, 608, 90); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit });
  const P = H.pail(C, [592, 520], 176, 140, 68), mk = J.milkOut(C, P, 250, 590); J.milkTongue(C, mk, 588);
  R.top(['thigh_n', 'shin_n', 'foot_n']);
  return C.svg();
};
