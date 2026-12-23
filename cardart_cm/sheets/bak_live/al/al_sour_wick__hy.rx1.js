'use strict';
// Sour Wick (repair 2026-12-21). Close, in a brick sewer. The foe has the rot and gives off a green vapour at the breast. His hand comes in from
// the right with a big clay oil lamp, its foul wick smoking green, and touches it to the end of that vapour -> the fire has already run back along
// it to the breast, small and quick at first, then taking hold. (Volatile Fire, more if the target has Toxin.)
// Layers: sewer -> foe, its rot -> vapour -> fire along it -> arm -> lamp -> fist.
const K = require('../r2kit'), A = require('../parts_al'), M4 = require('../parts_al4'), A5 = require('../parts_al5'), PV = require('../parts_pv'), F9 = require('../parts_fix9'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_sour_wick', { land: [560, 330] }), L = [600, 330], r = PV.rng11(6), lit = '#ffd890'; A.sewer(C, { L: [560, 320], vp: [398, 226] });
  const F = { spine: [[168, 980], [170, 780], [180, 580], [196, 428], [206, 376]], k: 1.1, face: 1, head: 6, L, lit, eyes: 'wide', seed: 7, glow: 0.34 }, M = PV.cloakAt(C, F), br = [262, 520]; PV.halo(C, [230, 400], 300, 0.4, '#b8904c'); const MM = PV.cloak(C, F);
  const LC = [716, 466], LR = 92, wk = [LC[0] - 1.66 * LR, LC[1] - 0.13 * LR], vp = [[br[0] - 10, br[1] - 4], [312, 498], [370, 492], [436, 468], [500, 462], [wk[0] - 6, wk[1] - 2]]; A.softGas(C, vp, 60, 20, { seed: 5, n: 16, curls: 5, wisps: 6, tear: 22, blur: 4, body: '#8aa048', shade: '#3a4a1c', lite: '#e0f0a0', op: 0.85 }); A.softGas(C, [[300, 470], [330, 380], [310, 280], [350, 180], [330, 70]], 30, 50, { seed: 9, n: 12, curls: 4, wisps: 4, body: '#8aa048', shade: '#3a4a1c', lite: '#e0f0a0', op: 0.4 });
  A5.foeArm(C, MM, [196, 470], [292, 584], [394, 572], 1.05, { a: -26, fade: 1.1 });
  PV.halo(C, br, 170, 0.8, '#ff9a3a'); const HOT = ['#a8561a', '#e2872c', '#ffd27a', '#fff3cc']; A.fireTrail(C, vp.slice().reverse(), [7, 13, 8, 19, 11, 25, 16, 30], [[0.1, -118, 34, 15], [0.27, -100, 74, 30], [0.33, -128, 40, 20], [0.55, -96, 46, 26], [0.7, -112, 112, 46], [0.78, -84, 60, 30], [0.93, -100, 84, 44], [0.48, 64, 26, 18]], [[0, '#6a8a24', '#b8d048', '#f0f8a0', '#ffffe8'], [0.4, '#a87a1e', '#e8a834', '#ffe088', '#fff8d8'], [1, ...HOT]], { seed: 6 });
  A.fireTrail(C, [[218, 556], [242, 538], [268, 524], [292, 512]], [8, 20, 22, 9], [[0.1, -98, 52, 26], [0.34, -82, 108, 40], [0.5, -104, 64, 30], [0.68, -76, 82, 34], [0.86, -62, 44, 22]], [[0, ...HOT], [1, ...HOT]], { seed: 9 });
  // him, leaning in from the right; the lamp: open and shallow, its wick lying in the spout, his fist through the ring behind it
  const RG = [LC[0] + 1.36 * LR, LC[1] + 0.06 * LR], fist = [RG[0] + LR * 0.3, RG[1] + 2], LAMP = C2 => { F9.lampEar(C2, LC, LR); A5.oilLamp(C2, LC, LR, { part: 'front' }); }, o = { at: [1042, 700], scale: 1.42, fore: [1, 1.3], mirror: true, lit: { dx: -8, dy: 4, rim: '#ffd890' } };
  const R = M4.man(C, { torso: 13, head: 2 }, o, { n: { to: fist, grip: -84, held: LAMP, shift: [6, 0] }, f: { to: [LC[0] + 26, LC[1] + 70], hand: 'under', front: true, turn: -6 } }); F9.gap(C, 44, () => R.put());
  PV.halo(C, wk, 90, 0.8, '#d8e860'); { const X = (x, y) => [wk[0] + x, wk[1] + y], fl = (k, c) => C.raw(`<path d="${smooth([X(-2, 8), X(-15 * k, -6 * k), X(-17 * k, -24 * k), X(-8 * k, -46 * k), X(-10 * k, -76 * k), X(8 * k, -50 * k), X(17 * k, -26 * k), X(13 * k, -6 * k), X(3, 8)], true, 0.85)}" fill="${c}"/>`); PV.halo(C, X(0, -26), 66, 0.7, '#c8e050'); fl(1.12, '#4a6a16'); fl(0.98, '#9cc034'); fl(0.7, '#eef08c'); fl(0.42, '#fffff0'); } PV.steamJet(C, [[wk[0], wk[1] - 60], [wk[0] - 14, 230], [wk[0] + 30, 130], [wk[0] + 6, -10]], 12, 40, { op: 0.42, seed: 7, col: '#5a6438', cool: '#2c3420', hot: '#a8b860' });
return C.svg();
};
