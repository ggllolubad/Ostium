'use strict';
// Hand It Back, "Hand of Glory" (repair 2026-12-21). The corridor of a sleeping house, doors ajar. The hedge-witch holds out a hanged man's hand, pale as wax, upright on its
// iron spike, every finger-end burning -> the sickness leaves the Alchemist far behind her as a thin dark drift, passes through the five flames and settles on the foe as
// open sores. Anchor: the hand. Layers: corridor -> ally -> drift -> foe, sores -> her -> hand on its spike, flames -> her fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_hx2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('hand_it_back', { land: [470, 220] }), L = [452, 170], lit = '#ffd898'; X.corridor(C, { L });
  const al = { at: [986, 398], scale: 0.7, mirror: true, hide: ['flask', 'still', 'apron'] }, Al = U.fit(C, 'alchemist', { torso: 22, head: 20 }, al, { n: [930, 330], f: [904, 410], feet: { n: [968, 552], f: [1020, 550] } }); U.feetShadow(C, [964, 1024], 566, 0.7); K.lit(C, () => Al.draw(), { dx: 5, dy: 3, rim: '#ffd8a0' });
  const F = { spine: [[128, 660], [138, 540], [164, 430], [160, 346], [128, 276]], k: 1.16, face: 1, head: -12, L, lit, eyes: 'wide', seed: 8, glow: 0.34 }; const M = PV.cloak(C, F);
  // open sores on it, where the drift comes down
  require('../parts_hxw').soresOn(C, smooth(M.outline, true, 0.7), [[[222, 390, 27, 15, 28], [196, 408, 16, 11, -20], [240, 412, 12, 9, 70]], [[178, 470, 22, 13, 64], [190, 494, 14, 9, 20]], [[232, 486, 17, 11, 78], [226, 512, 11, 8, 40]], [[196, 556, 15, 9, 10]]], [[204, 412, 40, 5], [184, 500, 46, 5], [230, 516, 36, 4.5]], { seed: 6 }); PV.sleeve(C, [96, 400], [40, 520], [150, 566], 1.08, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', lw: 3.2 });
  const o = { at: [728, 470], scale: 1.2, mirror: true, hide: ['pin', 'poppet'] }, g0 = [504, 446], hw = [478, 352]; U.feetShadow(C, [650, 810], 606); const R = U.fit(C, 'hexweaver', { torso: 8, head: -2 }, o, { n: [g0[0], g0[1]], f: [790, 440], feet: { n: [640, 574], f: [822, 574] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: '#ffe0a8' });
  PV.halo(C, [462, 150], 210, 0.5, '#ffc060'); PV.fbar(C, [[518, 500], [hw[0] - 2, hw[1] - 16]], [16, 9], { t: 3, dents: 3 }); const H = X.gloryHand(C, hw, -97, 246, { seed: 5 });
  X.drift(C, [[920, 300], [872, 226], [780, 128], [660, 62], [540, 34], [430, 22], [330, 34], [250, 78], [214, 210], [216, 366]], 12, 22, { through: [420, 560] });
  R.top(['forearm_n', 'hand_n']);
  return C.svg();
};
