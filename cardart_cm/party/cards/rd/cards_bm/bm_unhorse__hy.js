'use strict';
// Unhorse (bm-e, 2026-12-22). The edge of a wheatfield, a white track. A rider came down it at the gallop -> he has got the hook into the rider's cloak at the shoulder from beneath and thrown his whole weight back, down on his heels -> the horse rears and goes on without it; the rider comes off sideways through the air, legs over the saddle, its sword gone.
// Anchor: the rider in the air. Light: high sun, left. Layers: field, track -> dust -> horse -> bill -> rider, cloth, horn -> him.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B3 = require('../parts_bm3'), PV = require('../parts_pv'), Y = require('../parts_x2'), W = require('../parts_bw'), { hy } = K;
module.exports = () => { const C = hy.card('bm_unhorse', { land: [600, 270] }), lit = '#fff0c4', L = [420, 60]; B3.wheatEdge(C, {});
  BM.shade(C, 890, 582, 170); BM.shade(C, 620, 590, 150, 0.4); BM.shade(C, 170, 592, 180); B3.flourPlume(C, [890, 588], -1, 240, 70, { seed: 5, col: '#f0dcb0', shade: '#a08858' }); B3.rearHorse(C, [796, 382], 0.78, {});
  const F = { L, lit, glow: 0.12, rimW: 4.4, shadow: false }, M0 = B2.F0(C, F), b = BM.bill(C, [14, 398], [690, 308], { side: -1, k: 0.92, hk: 1.45 }); b.put();
  { const h = B2.backArm(C, [676, 236], [748, 168], [728, 82], 0.84, '#e0cca0', -96); h.fist(); }
  BM.foeLeg(C, M0, [784, 300], [874, 232], [962, 246], 10, 0.84); BM.foeLeg(C, M0, [788, 330], [858, 340], [880, 424], 60, 0.84);
  const M = Y.foe(C, [[806, 344], [752, 308], [702, 266], [660, 218], [634, 182]], 0.86, -1, { ...F, eyes: 'wide', seed: 5, head: -4, w: [70, 82, 88, 82, 42] }); B2.tails(C, M, [768, 386], [838, 296], 28, 84, { n: 5, seed: 4, bend: 0.4 });
  M.arm([676, 284], [668, 392], [600, 440], 'fist'); BM.clothPeak(C, M, [622, 236], [668, 304], b.heel, { w: 18, hang: 0 }); b.over(BM.HORN); W.sword(C, [548, 452], [420, 560], { w: 13 }); BM.hilt(C, [548, 452], 140, 0.7);
  const P = BM.man(C, { at: [196, 446], scale: 0.86, pose: { torso: -20, head: 14 }, feet: { n: [66, 572], f: [350, 574] }, bill: b, n: 0.24, f: 0.62, lit, dx: 5, noBill: true, el: { n: 1 } }); P.put(); C.def('<clipPath id="uh"><path d="M-20,-20H470V640H-20Z"/></clipPath>'); C.raw('<g clip-path="url(#uh)">'); b.put(); C.raw('</g>'); P.over(['fist_f', 'arm_n', 'spaulder', 'fist_n']); return C.svg(); };
