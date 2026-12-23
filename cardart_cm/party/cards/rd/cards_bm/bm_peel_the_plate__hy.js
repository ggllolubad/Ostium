'use strict';
// Peel the Plate (bm-i, 2026-12-22). A crypt, three carved dead on their tombs in the dark behind. A foe in plate -> he has got the hook in under its shoulder plate from the outside and leans back -> the plate comes up off the shoulder: two straps stretch out from under it, one has torn, one rivet is in the air.
// Anchor: the lifted plate. Light: the lantern, middle. Layers: crypt -> foe, breastplate -> straps -> bill -> plate over the horn -> him.
const K = require('../r2kit'), LV = require('../parts_lvm'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B4 = require('../parts_bm4'), B5 = require('../parts_bm5'), PV = require('../parts_pv'), Y = require('../parts_x2'), W = require('../parts_bw'), { hy } = K;
const clip = (C, d, fn) => B4.inside(C, d, fn);
module.exports = () => { const C = hy.card('bm_peel_the_plate', { land: [500, 330] }), lit = '#ffd8a0', L = [646, 120]; B5.cryptTombs(C, {}); PV.halo(C, [600, 240], 360, 0.35, '#ffc878');
  { const h = B2.backArm(C, [174, 480], [54, 430], [48, 280], 1.4, '#c89a60', -92); W.sword(C, [48, 280], [40, -20], { w: 17 }); BM.hilt(C, [48, 280], -92, 1); h.fist(); }
  const M = Y.foe(C, [[250, 1020], [254, 850], [260, 690], [266, 520], [266, 410]], 1.46, 1, { L, lit, glow: 0.16, rimW: 5.4, eyes: 'wide', seed: 5, head: 0, shadow: false }); M.arm([376, 500], [474, 606], [452, 740], null); W.breastFront(C, [248, 588], 1.16, { heat: [[0, '#8c949c'], [0.5, '#5c646c'], [1, '#2c3036']], lite: '#ffe8c0' });
  const b = BM.bill(C, [1170, 370], [430, 560], { side: 1, k: 1.12, hk: 1.5 }), h = b.heel, pc = [h[0] - 58, h[1] - 58], at = -36, kp = 1.32;
  B5.capPauldron(C, pc, at, kp, 'in'); B5.strap(C, [392, 520], [pc[0] - 10, pc[1] + 34], 30, { bow: 5, buckle: 0.45 }); B5.strap(C, [350, 486], [398, 432], 24, { torn: true }); b.put(); B5.capPauldron(C, pc, at, kp, 'out');
  const P = BM.man(C, { at: [932, 606], scale: 1.24, mirror: true, pose: { torso: -14, head: 8 }, bill: b, n: 0.13, f: b.at(16, 0), lit, dx: -5, noBill: true, el: { n: -1 } }); P.put(); clip(C, 'M690,-20H1240V640H690Z', () => b.put()); LV.top(C, P, LV.ALL); B5.popRivet(C, 560, 250, 19, 48); return C.svg(); };
