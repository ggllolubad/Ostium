'use strict';
// Still Standing (batch bw-A, redrawn 2026-12-22; repaired the same day). An orchard the morning after it burned. They shot at him until they had nothing left: arrows stand in the ash all round, more of them in the door on his back ->
// he is bowed under it and he is on his feet: one hand has taken hold of a burnt trunk, the other arm pressed across his wounded ribs, the door slung on him by two broad straps, the mace on the ash before him. Anchor: his two planted boots under all that. Drawn with him at the right of the middle.
// Layers: sky, trees, ash -> far arrows -> door (it lies along his back) -> arrows in it -> trunk -> mace -> him, far arm -> fingers round the trunk -> straps -> near arm, blood -> near arrows.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), Z = require('../parts_bw5'), OE = require('../parts_grip'), F2 = require('../parts_fix2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_still_standing', { land: [660, 260] }); Z.burntOrchard(C, { sun: [214, 176] });
  for (const [p, a, L, s] of [[[236, 512], -104, 84, 0], [[330, 496], -70, 80, 1], [[560, 498], -110, 80, 0], [[1036, 520], -62, 84, 0], [[1084, 540], -96, 90, 1], [[60, 520], -80, 84, 0]]) Z.shotArrow(C, p, a, L, { snapped: !!s, w: 5 });
  Z.soft(C, 780, 588, 190, 14, 0.65);
  const P = Z.hisDoor(C, [[672, 44], [792, 12], [962, 446], [838, 484]], { edge: 'l', th: [-22, 8], kn: 'r', lx: -1, hits: [[0.66, 0.2, 18], [0.6, 0.42, 16], [0.76, 0.66, 18]] }); for (const [x, y, a, L, s] of [[0.66, 0.2, -20, 112, 0], [0.6, 0.42, -4, 110, 1], [0.76, 0.66, -10, 110, 0], [0.5, 0.05, -52, 70, 1], [0.6, 0.86, 14, 96, 1]]) Z.shotArrow(C, P(x, y), a, L, { snapped: !!s });
  Z.charTrunk(C, 462, 540, 40, { sd: -1 }); F2.treeRoots(C, 462, 556, 40);
  // the mace, let fall before him: whole, one shaft from butt to head, on the ash
  Z.soft(C, 250, 598, 170, 8, 0.8); Z.soft(C, 382, 598, 54, 9, 0.8); Z.maceStaff(C, [92, 590], [430, 572], { w: 13, L: 88, k: 0.6 });
  const o = { at: [770, 352], scale: 0.86, mirror: true, feet: { n: [846, 556], f: [702, 560] } }, grab = [505, 214], R = W.him(C, { torso: 26, head: 6 }, o, { n: { to: [716, 280], open: true, spread: 0.15, curl: 0.1, len: 1.25, bend: 1 }, f: { to: [540, 240], len: 1.3, bend: 1 } });
  const pv = R.h.J.pelvis.pivot, T = (x, y) => R.P('torso', [pv[0] + x, pv[1] + y]);
  R.shadow(604); F2.noFists(C, R, () => R.draw({ near: false }), ['f']); Z.spreadHand(C, [530, 236], 206, 1.06, { sd: -1 });
  // two broad straps from the door: one over the near shoulder, down across his breast to the buckle and round under the far arm; one round his waist
  Z.broadStrap(C, [P(0.3, 0.13), T(-58, -240), T(-30, -240), T(18, -196), T(62, -140), T(84, -92)], 13, { t: 0.66, col: '#a8703e' }); { const e = P(0.3, 0.13); for (const [x, y] of [[-2, -5], [-2, 6]]) PV.rivet(C, [e[0] - 8 + x, e[1] + y], 4.4, '#c8c4b8'); }
  R.top('n', null, true);
  { const e = P(0.74, 0.62); Z.broadStrap(C, [e, [848, 306], [800, 314], [744, 332], [688, 352]], 9, { col: '#a8703e' }); for (const d of [-5, 5]) PV.rivet(C, [e[0] - 8, e[1] + d], 4, '#c8c4b8'); R.top('n', ['upper', 'fore', 'hand']); F2.drip(C, [686, 296], 40, 7, 3); F2.drip(C, [706, 300], 62, 8, 6, { fall: 16 }); }
  for (const [p, a2, L, s] of [[[300, 556], -114, 100, 0], [[150, 552], -70, 96, 1]]) Z.shotArrow(C, p, a2, L, { snapped: !!s }); Z.lyingArrow(C, [1000, 590], -8, 100);
  return C.svg();
};
