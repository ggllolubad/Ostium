'use strict';
// Unmaking (or-b3 redraw, 2026-12-22). A tailor's shop by lamplight. She has found the one loose thread in the foe's breastplate and draws it out between finger and thumb -> the steel comes undone like knitting, row after row of bright strands lifting off and running together into her thread -> half the plate is already gone and the foe stares at the ragged gap.
// Anchor: the plate. Layers: shop -> foe -> plate, strands -> its arms -> her -> thread -> her hand.
const K = require('../r2kit'), PV = require('../parts_pv'), O = require('../parts_or2'), X = require('../parts_x1'), Y = require('../parts_x2'), U = require('../parts_du2'), A3 = require('../parts_al3'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_unmaking', { land: [330, 440] }), L = [590, 90], lit = '#ffe0a8'; N.tailorShop(C); PV.cageLantern(C, [590, -22], 0.7, 0, { glow: 300 });
  const M = Y.foe(C, [[248, 780], [250, 640], [254, 520], [262, 400], [278, 322]], 1.26, 1, { L, lit, eyes: 'wide', seed: 5, head: 16, rimW: 4, glow: 0.14 });
  M.arm([160, 420], [70, 470], [54, 340], 'open'); M.arm([352, 440], [412, 548], [512, 566], 'open', true);
  const g = [520, 410], P = (u, v) => [262 + u * 104 + v * -8, 404 + v * 178 + Math.pow(Math.abs(u), 2) * -10]; const S1 = N.rippedPlate(C, P, v => 0.6 - 0.95 * Math.pow(Math.abs(v - 0.55), 1) * 0 - 0.62 * Math.sin(Math.PI * Math.min(1, v * 0.8 + 0.18)), g);
  const o = { at: [886, 560], scale: 1.4, mirror: true, hide: ['hand_n'] }, w = [712, 356], R = O.orac(C, 'oracle', { torso: -2, head: 4 }, o, { n: w, f: [742, 500] }); K.lit(C, () => R.draw(), { dx: 6, dy: 5, rim: lit }); N.robeFall(C, o.at, o.scale, { m: -1, dx: -30, dy: 4 });
  const kk = 0.52, a = 190, t = A3.gloveHand(C, [0, 0], a, kk, { side: -1, fg: A3.PINCH }).P(170, -38), h = R.J('hand_n'), at = [h[0] + 4, h[1] - 4], tp = [at[0] + t[0], at[1] + t[1]]; N.LOG('um ' + [h, tp].map(e => e.map(Math.round)));
  S1.W1([g, U.L2(g, tp, 0.5), tp, [tp[0] + 16, tp[1] + 60], [tp[0] + 6, tp[1] + 130], [tp[0] + 26, tp[1] + 190]], 4.4); N.cuffHand(C, R.J('forearm_n'), at, 25, () => A3.gloveHand(C, at, a, kk, { sk: '#b8a088', side: -1, fg: A3.PINCH }).draw(), { lite: lit });
  { const h2 = R.F.J('hand_n'); N.cuffHand(C, R.F.J('forearm_n'), h2, 22, () => A3.gloveHand(C, [h2[0] + 4, h2[1]], 176, 0.44, { sk: '#a08a74', side: -1, fg: { thumb: { d: -40, b: [16], w: 30 }, index: { d: -8, b: [20, 26] }, middle: { d: 1, b: [22, 28] }, ring: { d: 9, b: [24, 28] }, little: { d: 18, b: [24, 28] } } }).draw(), { lite: lit }); }
  return C.svg();
};
