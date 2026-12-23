'use strict';
// Catch and Drag (bm-e, 2026-12-22). A granary loft white with flour. The hook had the foe by the cloak at its shoulder -> he hauled and its feet went -> it has ploughed a track through the flour and come down flat on its back at his boots, the cloak still tight in the hook; flour puffs out low from under it, its axe is still in the air.
// Anchor: the foe flat on its back in the white. Light: the hoist door. Layers: loft -> skid -> him -> bill -> dust -> legs, foe, cloth, horn -> him -> axe.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B3 = require('../parts_bm3'), PV = require('../parts_pv'), Y = require('../parts_x2'), W = require('../parts_bw'), { hy } = K;
module.exports = () => { const C = hy.card('bm_catch_and_drag', { land: [640, 480] }), lit = '#fff0c8', L = [690, 220]; require('../parts_du4').granary(C, {});
  const F = { L, lit, glow: 0.12, rimW: 4.6, shadow: false }, M0 = B2.F0(C, F); B3.flourFloor(C, [[892, 376], [872, 410], [842, 450], [800, 540]], { w0: 60, w1: 150 }); BM.shade(C, 190, 556, 150);
  const b = BM.bill(C, [58, 96], [600, 396], { side: 1, k: 0.92, hk: 1.5 }), h = b.heel; b.put();
  B2.dustFans(C, [700, 560], [[184, 360, 22], [-4, 400, 18], [200, 300, 20], [-20, 320, 20], [218, 220, 18]], { seed: 5, col: '#fff6e0', sq: 0.34 }); BM.shade(C, 720, 584, 230, 0.7);
  BM.foeLeg(C, M0, [860, 500], [946, 404], [1036, 462], 40, 1.0); BM.foeLeg(C, M0, [860, 532], [966, 478], [1056, 540], 20, 1.0);
  B2.backArm(C, [660, 486], [700, 398], [790, 380], 1.0, '#e8d0a0', -20).fist();
  const M = Y.foe(C, [[910, 546], [820, 542], [740, 538], [660, 528], [602, 514]], 1.0, 1, { ...F, eyes: 'wide', seed: 8, head: -72, w: [62, 76, 84, 80, 42] }); B2.tails(C, M, [876, 604], [888, 490], 8, 96, { n: 5, seed: 4, bend: 0.2 }); M.arm([672, 560], [706, 612], [780, 604], 'fist');
  BM.clothPeak(C, M, [690, 470], [622, 474], h, { w: 20, hang: 0, rim: '#fff0c8', inn: 34 }); b.over(BM.HORN);
  const P = BM.man(C, { at: [196, 344], scale: 0.84, pose: { torso: -16, head: 18 }, feet: { n: [92, 540], f: [306, 536] }, bill: b, n: 0.16, f: 0.56, lit, dx: 5, noBill: true, el: { n: -1 } }); P.put(); C.def('<clipPath id="cd"><path d="M-20,-20H380V640H-20Z"/></clipPath>'); C.raw('<g clip-path="url(#cd)">'); b.put(); C.raw('</g>'); P.over(['fist_f', 'arm_n', 'spaulder', 'fist_n']);
  B2.dustFans(C, [700, 600], [[176, 300, 14], [6, 340, 12]], { seed: 9, col: '#fff6e0', sq: 0.2 }); W.battleAxe(C, [1010, 250], [946, 104], { sd: 1, W: 54 }); return C.svg(); };
