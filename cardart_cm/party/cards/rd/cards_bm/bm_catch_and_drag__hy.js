'use strict';
// Catch and Drag (bm-e, 2026-12-22). A granary loft white with flour. The hook had the foe by the cloak at its shoulder -> he hauled, its feet went, the cloth tore -> it has slid to his boots and come down flat on its back; flour bursts out low from under it to both sides, its axe is still in the air, a rag of its cloak is on the hook.
// Anchor: the foe flat on its back in the white. Light: the hoist door. Layers: loft -> skid -> him -> bill, rag -> flour behind -> legs, foe -> flour in front -> axe.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B3 = require('../parts_bm3'), PV = require('../parts_pv'), Y = require('../parts_x2'), W = require('../parts_bw'), { hy } = K;
module.exports = () => { const C = hy.card('bm_catch_and_drag', { land: [640, 480] }), lit = '#fff0c8', L = [690, 220]; require('../parts_du4').granary(C, {});
  const F = { L, lit, glow: 0.12, rimW: 4.6, shadow: false }, M0 = B2.F0(C, F); B2.skid(C, [1120, 470], [900, 520], 40, { bits: 'straw', seed: 3, dark: '#3a2614' }); BM.shade(C, 190, 556, 150);
  const b = BM.bill(C, [66, 92], [610, 352], { side: 1, k: 0.92, hk: 1.5 });
  const P = BM.man(C, { at: [196, 344], scale: 0.84, pose: { torso: -16, head: 18 }, feet: { n: [92, 540], f: [306, 536] }, bill: b, n: 0.16, f: 0.56, lit, dx: 5, noBill: true, el: { n: -1 } }); P.putWith(b); B2.rag(C, b, 92, { dir: 1, rim: '#fff0c8' }); b.over(BM.HORN);
  B3.flourPlume(C, [470, 572], -1, 330, 170, { seed: 5 }); B3.flourPlume(C, [830, 566], 1, 320, 200, { seed: 8 }); B3.flourPlume(C, [690, 520], 1, 150, 130, { seed: 3 });
  BM.foeLeg(C, M0, [830, 486], [916, 384], [1006, 440], 40, 1.0); BM.foeLeg(C, M0, [830, 522], [936, 462], [1026, 526], 20, 1.0);
  B2.backArm(C, [600, 480], [628, 396], [720, 370], 1.0, '#e8d0a0', -20).fist();
  const M = Y.foe(C, [[880, 532], [790, 528], [700, 524], [610, 514], [548, 500]], 1.0, 1, { ...F, eyes: 'wide', seed: 8, head: -74, w: [62, 76, 84, 80, 42] }); B2.tails(C, M, [846, 590], [858, 476], 8, 96, { n: 5, seed: 4, bend: 0.2 }); M.arm([612, 552], [650, 604], [724, 604], 'fist');
  B3.flourPlume(C, [560, 604], -1, 250, 46, { seed: 9 }); B3.flourPlume(C, [760, 606], 1, 330, 54, { seed: 12 }); W.battleAxe(C, [1000, 262], [936, 110], { sd: 1, W: 54 }); return C.svg(); };
