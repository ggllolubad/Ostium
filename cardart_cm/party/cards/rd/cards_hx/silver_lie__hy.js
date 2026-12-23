'use strict';
// Silver Lie (hx-b3 2026-12-22). A great dining hall by night. She holds a silver dish off the table up before the foe, polished like water -> in it the foe sees itself crowned, gold light on its hood, and puts out a hand to it -> and under the dish, unseen, her other hand is lifting its own shield away off its slack arm.
// Anchor: the crowned face in the dish. Layers: hall -> her -> shield -> foe -> its arms -> dish -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('silver_lie', { land: [560, 250] }), L = [560, 230], lit = '#ffcf90'; { // the table and its chairs cleared away: only broken bits of them showed between glass and shield
    const V = require('../parts_pvr').patched('./parts_hx3', [['{ chair(-1.15, z); chair(1.15, z); } c.box(-0.75, 0.75, 0.76, 0.84, 3.2, 8,', '{ void chair; } if (0) c.box(-0.75, 0.75, 0.76, 0.84, 3.2, 8,'], ["c.face([[-0.75, 0.76, 3.2], [0.75, 0.76, 3.2], [0.72, 0.4, 3.16], [-0.72, 0.4, 3.16]], '#a89878', { w: 2.4 }); for (let i = 1; i < 7; i++)", 'for (let i = 7; i < 7; i++)'], ['for (let z = 7.2; z > 2; z -= 2) { const p = c.P(xr - 0.1, 2.5, z)', 'for (let z = 3.2; z > 2; z -= 2) { const p = c.P(xr - 0.1, 2.5, z)'], ['for (let z = 7.2; z > 3.3; z -= 0.8) { const k = c.s(z) / 160;', 'for (let z = 0; z > 3.3; z -= 0.8) { const k = c.s(z) / 160;']]); V.diningHall(C); }
  const o = { at: [946, 420], scale: 1.18, mirror: true, hide: ['pin', 'poppet', 'hand_f', 'hand_n'] }, gf = [742, 326], gn = [776, 438]; H.shade(C, 910, 606, 170); const R = require('../parts_hxv').fit(C, 'hexweaver', { torso: 4, head: 4, skirt: 22 }, o, { n: gn, f: gf, feet: { n: [894, 620], f: [1044, 612] } }, { back: 30 }); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit });
  { const HR = require('../parts_hxr'), wn = R.J('hand_n'), e = [748, 446]; HR.gripBack(C, wn, e, 164, 0.6); PV.roundShield(C, [660, 470], 92, 100, 8, { seed: 5, lit: '#ffd9a0' }); HR.fingersOver(C, e, 164, 0.6, { len: [32, 40, 39, 31], back: 10 }); HR.wraps(C, wn, U.ang(R.J('forearm_n'), wn), 15.5, { n: 3 }); }
  const M = Y.foe(C, [[196, 760], [200, 620], [212, 500], [238, 392], [262, 326]], 1.2, 1, { L, lit, eyes: 'wide', seed: 5, head: -4, rimW: 4.4, alw: 3.6 }); 
  M.arm([276, 410], [372, 508], [500, 470], 'open', true); M.arm([214, 420], [300, 440], [398, 352], 'open', true);
  const w = R.J('hand_f'), HR = require('../parts_hxr'), rim = [700, 306]; HR.gripBack(C, w, rim, 206, 0.62);
  H.salver(C, [566, 226], 150, 158, 4, Q => { PV.halo(C, [566, 200], 190, 0.9, '#ffe49a'); const s = { spine: [[600, 640], [598, 520], [594, 430], [588, 350], [578, 296]], k: 0.94, face: -1, head: -2, L: [500, 120], lit: '#fff0c0', eyes: 'open', seed: 5, shadow: false, glow: 0.2 }; PV.cloak(C, s); X.goldCrown(C, [574, 172], 72, -4); });
  HR.fingersOver(C, rim, 206, 0.62, { len: [34, 42, 41, 32], back: 10 }); HR.wraps(C, w, U.ang(R.J('forearm_f'), w), 15.5, { n: 3 });
  return C.svg();
};
