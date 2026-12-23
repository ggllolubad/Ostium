'use strict';
// Wait for It (bm-j, 2026-12-22). The leads of a clock tower at night. On a low stone post stands the Oracle's hourglass, its sand stopped in the neck, and its pale light holds everything -> the foe hangs in the middle of its leap, cleaver up, both feet off the lead, its shadow under it -> he is coiled, bill drawn right back, and does not move yet. Grains of sand hang in the air.
// Anchor: the gap between them. Light: the hourglass. Layers: roof, clock -> hourglass, light -> foe's shadow, foe -> bill, him -> sand.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B3 = require('../parts_bm3'), B4 = require('../parts_bm4'), B7 = require('../parts_bm7'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), U = require('../parts_du2'), { hy } = K;
module.exports = () => { const C = hy.card('bm_wait_for_it', { land: [560, 330] }), lit = '#fff0bc', L = [560, 360]; B7.clockRoof(C, { c: [548, 132], R: 104 });
  PV.halo(C, [560, 372], 430, 0.9, '#fff0b8'); require('../parts_lx').stonePost(C, [560, 430], 58, 548); require('../parts_or').hourglass(C, [560, 432], 142, 84, { sand: { up: 0.5, low: 0.3, fall: 0.5 } }); PV.halo(C, [560, 364], 120, 0.6, '#fff8d8');
  B7.sandMotes(C, [560, 320], 330, 150);
  const F = { L, lit, glow: 0.12, rimW: 4.4, shadow: false }, M0 = B2.F0(C, F); C.raw('<ellipse cx="270" cy="580" rx="150" ry="17" fill="#000" opacity="0.6" style="filter:blur(6px)"/>');
  BM.foeLeg(C, M0, [226, 382], [300, 440], [266, 508], 60, 0.92); BM.foeLeg(C, M0, [196, 378], [160, 456], [78, 480], 110, 0.92);
  const M = Y.foe(C, [[196, 434], [212, 366], [240, 298], [276, 236], [304, 198]], 0.92, 1, { ...F, eyes: 'wide', seed: 6, head: 2, w: [84, 92, 92, 84, 42] }); B2.tails(C, M, [130, 410], [250, 450], 160, 120, { n: 5, seed: 5, bend: 0.4 });
  M.arm([290, 270], [366, 322], [424, 276], 'open'); M.cleaver([226, 250], [150, 214], [180, 142], -84, -1);
  BM.shade(C, 880, 600, 180); const b = BM.bill(C, [716, 306], [1108, 60], { side: -1, k: 0.9, hk: 1.45 }), P = BM.man(C, { at: [888, 400], scale: 0.9, mirror: true, pose: { torso: 4, head: 2 }, feet: { n: [1010, 588], f: [760, 592] }, bill: b, n: 0.5, f: 0.16, lit, dx: -5, noBill: true, el: { n: 1 } }); P.putWith(b); B7.sandMotes(C, [590, 330], 170, 46, { seed: 9 }); return C.svg(); };
