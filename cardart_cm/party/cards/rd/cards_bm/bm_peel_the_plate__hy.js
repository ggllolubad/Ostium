'use strict';
// Peel the Plate (bm-i, 2026-12-22). A crypt, three carved dead on their tombs in the dark behind. A foe in plate -> he has got the hook in under its shoulder plate from the outside and leans back -> the plate comes up off the shoulder: two straps stretch out from under it, one has torn, one rivet is in the air.
// Anchor: the lifted plate. Light: the lantern, middle. Layers: crypt -> foe, breastplate -> straps -> bill -> plate over the horn -> him.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B4 = require('../parts_bm4'), B5 = require('../parts_bm5'), PV = require('../parts_pv'), Y = require('../parts_x2'), W = require('../parts_bw'), { hy } = K;
const clip = (C, d, fn) => B4.inside(C, d, fn);
module.exports = () => { const C = hy.card('bm_peel_the_plate', { land: [500, 330] }), lit = '#ffd8a0', L = [646, 120]; B5.cryptTombs(C, {}); PV.halo(C, [600, 240], 360, 0.35, '#ffc878');
  { const h = B2.backArm(C, [174, 480], [54, 430], [48, 280], 1.4, '#c89a60', -92); W.sword(C, [48, 280], [40, -20], { w: 17 }); BM.hilt(C, [48, 280], -92, 1); h.fist(); }
  Y.foe(C, [[250, 1020], [254, 850], [260, 690], [266, 520], [266, 410]], 1.46, 1, { L, lit, glow: 0.16, rimW: 5.4, eyes: 'wide', seed: 5, head: 0, shadow: false }); W.breastFront(C, [256, 584], 1.2, { heat: [[0, '#8c949c'], [0.5, '#5c646c'], [1, '#2c3036']], lite: '#ffe8c0' });
  const b = BM.bill(C, [1176, 300], [462, 452], { side: 1, k: 1.12, hk: 1.5 }), h = b.heel, p0 = [376, 346], q = [h[0] + 4, h[1] - 62];
  const a = Math.atan2(q[1] - p0[1], q[0] - p0[0]) * 57.3, Lp = Math.hypot(q[0] - p0[0], q[1] - p0[1]) * 1.1;
  B5.strap(C, [332, 508], [446, 330], 30, { bow: 6, buckle: 0.36 }); B5.strap(C, [372, 560], [548, 320], 30, { bow: 8 }); B5.strap(C, [310, 470], [350, 396], 26, { torn: true }); b.put(); B5.shoulderPlate(C, p0, a, Lp, { h: 0.33 });
  const P = BM.man(C, { at: [900, 606], scale: 1.24, mirror: true, pose: { torso: -14, head: 8 }, bill: b, n: 0.16, f: 0.56, lit, dx: -5, noBill: true, el: { n: -1 } }); P.put(); clip(C, 'M690,-20H1240V640H690Z', () => b.put()); P.over(['fist_f', 'arm_n', 'spaulder', 'fist_n']); B5.popRivet(C, 486, 190, 23, 40); return C.svg(); };
