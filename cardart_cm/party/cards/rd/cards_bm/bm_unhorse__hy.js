'use strict';
// Unhorse (bm-e, 2026-12-22). The edge of a wheatfield, a white track. A rider came down it at the gallop -> he has got the hook into the rider's cloak at the shoulder from beneath and thrown his whole weight back, down on his heels -> the horse rears and goes on without it; the rider comes off sideways through the air, legs over the saddle, its sword gone.
// Anchor: the rider in the air. Light: high sun, left. Layers: field, track -> dust -> horse -> bill -> rider, cloth, horn -> him.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B3 = require('../parts_bm3'), PV = require('../parts_pv'), Y = require('../parts_x2'), W = require('../parts_bw'), { hy } = K;
module.exports = () => { const C = hy.card('bm_unhorse', { land: [600, 270] }), lit = '#fff0c4', L = [420, 60]; B3.wheatEdge(C, {});
  BM.shade(C, 890, 582, 170); BM.shade(C, 620, 590, 150, 0.4); BM.shade(C, 170, 592, 180); B3.flourPlume(C, [890, 588], -1, 240, 70, { seed: 5, col: '#f0dcb0', shade: '#a08858' }); B3.rearHorse(C, [796, 382], 0.78, {});
  const F = { L, lit, glow: 0.12, rimW: 4.4, shadow: false }, M0 = B2.F0(C, F), b = BM.bill(C, [14, 398], [690, 308], { side: -1, k: 0.92, hk: 1.45 }); b.put();
  { const h = B2.backArm(C, [704, 222], [772, 150], [750, 66], 0.84, '#e0cca0', -96); h.fist(); }
  BM.foeLeg(C, M0, [830, 270], [914, 196], [1000, 208], 10, 0.84); BM.foeLeg(C, M0, [834, 300], [906, 306], [930, 392], 60, 0.84);
  const M = Y.foe(C, [[850, 306], [792, 280], [734, 248], [686, 208], [656, 174]], 0.86, -1, { ...F, eyes: 'wide', seed: 5, head: -4, w: [70, 82, 88, 82, 42] }); B2.tails(C, M, [806, 352], [884, 262], 24, 66, { n: 5, seed: 4, bend: 0.4 });
  M.arm([700, 272], [690, 384], [622, 436], 'fist'); BM.clothPeak(C, M, [648, 230], [690, 300], b.heel, { w: 18, hang: 0 }); b.over(BM.HORN); W.sword(C, [566, 456], [420, 560], { w: 13 }); BM.hilt(C, [566, 456], 140, 0.7);
  const P = BM.man(C, { at: [196, 446], scale: 0.86, pose: { torso: -20, head: 14 }, feet: { n: [66, 572], f: [350, 574] }, bill: b, n: 0.24, f: 0.62, lit, dx: 5, noBill: true, el: { n: 1 } }); P.put(); C.def('<clipPath id="uh"><path d="M-20,-20H470V640H-20Z"/></clipPath>'); C.raw('<g clip-path="url(#uh)">'); b.put(); C.raw('</g>'); P.over(['fist_f', 'arm_n', 'spaulder', 'fist_n']); return C.svg(); };
