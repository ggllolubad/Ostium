'use strict';
// Silver Lie (hx-b3 2026-12-22). A great dining hall by night. She holds a silver dish off the table up before the foe, polished like water -> in it the foe sees itself crowned, gold light on its hood, and puts out a hand to it -> and under the dish, unseen, her other hand is lifting its own shield away off its slack arm.
// Anchor: the crowned face in the dish. Layers: hall -> her -> shield -> foe -> its arms -> dish -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('silver_lie', { land: [560, 250] }), L = [560, 230], lit = '#ffcf90'; H.diningHall(C);
  const o = { at: [912, 420], scale: 1.18, mirror: true, hide: ['pin', 'poppet', 'hand_f'] }, gf = [690, 180], gn = [748, 452]; H.shade(C, 910, 606, 170); const R = require('../parts_hxv').fit(C, 'hexweaver', { torso: 4, head: 4, skirt: 22 }, o, { n: gn, f: gf, feet: { n: [860, 620], f: [1010, 612] } }, { back: 30 }); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit });
  PV.roundShield(C, [660, 470], 92, 100, 8, { seed: 5, lit: '#ffd9a0' }); R.top(['hand_n']);
  const M = Y.foe(C, [[196, 760], [200, 620], [212, 500], [238, 392], [262, 326]], 1.2, 1, { L, lit, eyes: 'wide', seed: 5, head: -4, rimW: 4.4, alw: 3.6 }); 
  M.arm([276, 410], [372, 508], [500, 470], 'open', true); M.arm([214, 420], [300, 440], [398, 352], 'open', true);
  H.salver(C, [566, 226], 150, 158, 4, Q => { PV.halo(C, [566, 200], 190, 0.9, '#ffe49a'); const s = { spine: [[600, 640], [598, 520], [594, 430], [588, 350], [578, 296]], k: 0.94, face: -1, head: -2, L: [500, 120], lit: '#fff0c0', eyes: 'open', seed: 5, shadow: false, glow: 0.2 }; PV.cloak(C, s); X.goldCrown(C, [574, 172], 72, -4); });
  require('../parts_hxr').fingersOver(C, [700, 178], 192, 0.7, { len: [36, 44, 43, 34], back: 8 });
  return C.svg();
};
