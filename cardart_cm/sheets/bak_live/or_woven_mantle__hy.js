'use strict';
// Woven Mantle (or-b3 redraw, 2026-12-22). Heavy rain before a town's gate at dusk. Three companions stand close together in it, soaked -> she comes up at their side and flings one great woven mantle round them all -> it blows up behind their heads and lies over all three pairs of shoulders, their faces clear, the rain running off it.
// Anchor: the mantle. Layers: gate -> mantle's back -> her -> companions -> mantle's front -> her hands on its edge -> rain.
const K = require('../r2kit'), PV = require('../parts_pv'), O = require('../parts_or2'), X = require('../parts_x1'), W3 = require('../parts_bw3'), A3 = require('../parts_al3'), U = require('../parts_du2'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_woven_mantle', { land: [680, 330] }), lit = '#e8eef0'; N.rainGate(C); W3.rain(C, 130, -26, { seed: 3, op: 0.35 });
  const g = [318, 282], CM = N.castMantle(C, [[330, 336], [370, 290], [430, 236], [500, 212], [580, 236], [640, 220], [720, 204], [800, 232], [880, 226], [950, 196], [1010, 130], [1070, 84], [1126, 96], [1112, 150], [1080, 220], [1088, 330], [1080, 460], [1100, 560], [1060, 640], [360, 640], [350, 520], [326, 420]]); CM.back();
  const fig = (cls, pose, o, a) => { const R = U.fit(C, cls, pose, o, a); K.lit(C, () => R.draw(), { dx: 5, dy: 6, rim: lit }); N.LOG(cls + ' head ' + R.bbox('head').map(Math.round) + ' sh ' + R.J('upperarm_n').map(Math.round) + ' ' + R.J('upperarm_f').map(Math.round)); return R; };
  fig('elementalist', { torso: 0, head: 0 }, { at: [888, 590], scale: 1.14, hide: ['book', 'sign'] }, { n: [930, 520], f: [960, 540] });
  fig('bulwark', { torso: 0, head: 0 }, { at: [478, 606], scale: 1.1, hide: ['door', 'mace', 'bedroll'] }, { n: [540, 560] });
  fig('duelist', { torso: 0, head: 0 }, { at: [696, 596], scale: 1.18, hide: ['rapier', 'dagger', 'cape'] }, { n: [760, 540], f: [660, 560] });
  CM.front([[338, 338], [380, 350], [424, 354], [470, 366], [524, 420], [584, 410], [634, 382], [676, 372], [732, 412], [790, 412], [840, 378], [890, 356], [952, 398], [1016, 392], [1084, 410]], t => 112 + 14 * Math.sin(t * 17) + 130 * Math.exp(-Math.pow((t - 0.05) / 0.1, 2)) + 150 * Math.exp(-Math.pow((t - 0.97) / 0.1, 2)));
  const o = { at: [140, 560], scale: 1.36, hide: ['hand_n'] }, R = O.orac(C, 'oracle', { torso: 8, head: 0 }, o, { n: [322, 352], f: [350, 420] }); K.lit(C, () => R.draw(), { dx: 5, dy: 6, rim: lit });
  for (const [Q, w, k, sk, a] of [[R.F, 21, 0.42, '#a08a74', -8], [R, 24, 0.5, '#b8a088', -20]]) { const h = Q.J('hand_n'); N.cuffHand(C, Q.J('forearm_n'), h, w, () => A3.gloveHand(C, [h[0] - 4, h[1]], a, k, { sk, fg: { thumb: { d: -26, b: [20, 20], w: 32 }, index: { d: -6, b: [30, 50] }, middle: { d: 2, b: [34, 54] }, ring: { d: 9, b: [36, 56] }, little: { d: 17, b: [38, 56] } } }).draw(), { lite: lit }); }
  W3.rain(C, 70, -26, { seed: 8, op: 0.4 });
  return C.svg();
};
