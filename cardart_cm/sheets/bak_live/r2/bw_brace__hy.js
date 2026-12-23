'use strict';
// Brace (batch bw-A, 2026-12-22). A cellar stair that runs down into standing water. Two foes come down it with spears, thrusting -> he has set the foot of his door on the drowned floor, shoulder to its back, one boot braced behind ->
// both points glance off its face: the upper skates away over the top edge, the lower snaps its head. Anchor: the two bright scores on the planks. Drawn with him at the right.
// Layers: wall, stair, water -> foes -> him -> door -> spears over the face -> sparks -> water round the boots.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), BM = require('../parts_bm'), Y = require('../parts_x2'), M4 = require('../parts_bm4'), OE = require('../parts_grip'), Z = require('../parts_bw5'), F3 = require('../parts_fix3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_brace', { land: [640, 260] }), L = [420, 60], lit = '#e8ecc8'; Z.drownedStair(C, { L: [470, 60] });
  // the farther foe, high on the steps, thrusting down over the other's head
  const s1 = [[86, 238], [610, 92]], s2 = [[128, 286], [556, 436]];
  F3.soft(C, 160, 377, 96, 9, 0.8); const F1 = Y.foe(C, [[152, 374], [150, 296], [154, 220], [166, 162], [176, 134]], 0.66, 1, { L, lit, eyes: 'open', seed: 4, head: 8, rimW: 3.4, shadow: false }); F3.toes(C, 152, 379, 0.6, 1, F1); F3.fill(C, F1, [[176, 160], [214, 168], [232, 200], [214, 236], [176, 240]]); F1.arm([172, 196], [222, 254], [264, 188], null); F1.arm([136, 204], [92, 276], [150, 220], null); F3.fill(C, F1, [[196, 200], [236, 190], [240, 226], [204, 230]]); Z.spear(C, ...s1, { w: 12, part: 'shaft' }); F1.grip([264, 188], -15.6); F1.grip([150, 220], -15.6);
  // the nearer one, down in the water, spear over its shoulder
  Z.ankleWater(C, [296, 588], 84); const F2 = Y.foe(C, [[296, 596], [294, 520], [300, 440], [318, 372], [332, 340]], 0.78, 1, { L, lit, eyes: 'open', seed: 7, head: 12, rimW: 3.6, shadow: false }); F3.fill(C, F2, [[214, 340], [262, 344], [330, 376], [404, 392], [402, 424], [330, 440], [222, 410]]); F2.arm([328, 404], [388, 446], [414, 386], null); Z.spear(C, ...s2, { w: 14, part: 'shaft' }); F2.grip([414, 386], 19); F2.arm([276, 420], [196, 418], [226, 321], null); F3.fill(C, F2, [[224, 330], [300, 352], [392, 384], [398, 410], [330, 424], [224, 408]]); Z.spear(C, ...s2, { w: 14, part: 'shaft' }); F2.grip([414, 386], 19); F2.grip([226, 320], 19); C.raw('<rect x="190" y="578" width="210" height="40" fill="#1c2824" opacity="0.75" filter="url(#soft)"/>');
  const R = W.him(C, { torso: 22, head: -10 }, { at: [926, 366], scale: 0.94, mirror: true, feet: { n: [1030, 548], f: [790, 552] } }, { n: { to: [738, 388], len: 1.62, bend: 1, grip: -60 }, f: { to: [764, 268], len: 1.4, bend: -1, grip: -80 } });
  R.shadow(600); R.draw(); const q = [[506, 122], [738, 98], [760, 566], [552, 596]];
  Z.hisDoor(C, q, { edge: 'r', th: [26, 10], top: [26, 10], kn: 'l', lx: -1, scars: [[0.01, 0.0, 0.34, 0.028, 9], [0.02, 0.62, 0.3, 0.7, 6]], hits: [[0.05, 0.635, 20]] });
  OE.overEdge(C, [746, 268], 180, 1.15); C.raw('<defs><clipPath id="brS"><rect x="470" y="0" width="300" height="300"/></clipPath></defs><g clip-path="url(#brS)">'); Z.spear(C, ...s1, { w: 12, part: 'shaft' }); C.raw('</g>');
  // its head has broken off on the door's corner and skates away over the top
  Z.spear(C, [560, 76], [716, 24], { w: 13, hl: 104, hw: 20, brk0: true });
  // the lower point has snapped on the planks and spins off
  Z.spear(C, [388, 556], [506, 498], { w: 14, hl: 96, hw: 19, brk0: true });
  Z.strikeSparks(C, [512, 124], 15, [[-150, 50, 90, 5], [30, 40, 90, 4]], { seed: 6 }); Z.strikeSparks(C, [554, 440], 15, [[120, 80, 90, 6], [-120, 40, 70, 3]], { seed: 9 });
  Z.ankleWater(C, [656, 594], 116); Z.ankleWater(C, [1024, 582], 68); Z.wetDrops(C, [540, 590], 60, 11, 3); Z.wetDrops(C, [1070, 580], 44, 9, 5);
  return C.svg();
};
