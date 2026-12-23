'use strict';
// Still Standing (batch bw-A, redrawn 2026-12-22; repaired the same day). An orchard the morning after it burned. They shot at him until they had nothing left: arrows stand in the ash all round, more of them in the door on his back ->
// he is bowed under it and he is on his feet: one hand has taken hold of a burnt trunk, the other arm pressed across his wounded ribs, the door slung on him by two broad straps, the mace on the ash behind. Anchor: his two planted boots under all that. Drawn with him at the right of the middle.
// Layers: sky, trees, ash -> far arrows -> door (it lies along his back) -> arrows in it -> trunk -> mace -> him, far arm -> fingers round the trunk -> straps -> near arm, blood -> near arrows.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), Z = require('../parts_bw5'), OE = require('../parts_grip'), F2 = require('../parts_fix2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_still_standing', { land: [660, 260] }); Z.burntOrchard(C, { sun: [214, 176] });
  for (const [p, a, L, s] of [[[236, 512], -104, 84, 0], [[330, 496], -70, 80, 1], [[560, 498], -110, 80, 0], [[1036, 520], -62, 84, 0], [[1084, 540], -96, 90, 1], [[60, 520], -80, 84, 0]]) Z.shotArrow(C, p, a, L, { snapped: !!s, w: 5 });
  Z.soft(C, 780, 588, 190, 14, 0.65);
  const P = Z.hisDoor(C, [[688, 40], [808, 8], [976, 444], [852, 482]], { edge: 'l', th: [-22, 8], kn: 'r', lx: -1, hits: [[0.66, 0.2, 18], [0.6, 0.42, 16], [0.76, 0.66, 18]] }); for (const [x, y, a, L, s] of [[0.66, 0.2, -20, 112, 0], [0.6, 0.42, -4, 110, 1], [0.76, 0.66, -10, 110, 0], [0.5, 0.05, -52, 70, 1], [0.6, 0.86, 14, 96, 1]]) Z.shotArrow(C, P(x, y), a, L, { snapped: !!s });
  Z.charTrunk(C, 462, 556, 40, { sd: -1 });
  // the mace, let fall behind him: whole, on the ash
  Z.soft(C, 990, 584, 112, 9, 0.85); Z.soft(C, 928, 588, 40, 8, 0.8); Z.maceStaff(C, [1096, 568], [886, 550], { w: 12, L: 84, k: 0.66 });
  const o = { at: [770, 352], scale: 0.86, mirror: true, feet: { n: [846, 556], f: [702, 560] } }, grab = [505, 214], R = W.him(C, { torso: 26, head: 6 }, o, { n: { to: [716, 280], open: true, spread: 0.15, curl: 0.1, len: 1.25, bend: 1 }, f: { to: [532, 222], len: 1.3, bend: 1 } });
  const pv = R.h.J.pelvis.pivot, T = (x, y) => R.P('torso', [pv[0] + x, pv[1] + y]);
  R.shadow(604); R.top('f', ['upper', 'fore'], true); R.draw({ far: false, near: false }); F2.wrapHand(C, grab, 194, 0.95, { flip: true });
  // two broad straps from the door: one over the near shoulder, down across his breast to the buckle and round under the far arm; one round his waist
  Z.broadStrap(C, [P(0.05, 0.3), T(-66, -222), T(-26, -236), T(18, -196), T(62, -140), T(84, -92)], 13, { t: 0.66, col: '#a8703e' }); { const e = P(0.05, 0.3); for (const [x, y] of [[-2, -5], [-2, 6]]) PV.rivet(C, [e[0] - 8 + x, e[1] + y], 4.4, '#c8c4b8'); }
  Z.broadStrap(C, [P(0.06, 0.66), T(-72, -112), T(-20, -100), T(40, -104), T(84, -118)], 10, { col: '#a8703e' }); { const e = P(0.06, 0.66); PV.rivet(C, [e[0] - 8, e[1]], 4.4, '#c8c4b8'); }
  R.top('n', null, true); Z.redRuns(C, [[684, 298, 34, 3.2], [704, 302, 50, 3.6]]);
  for (const [p, a2, L, s] of [[[300, 590], -114, 116, 0], [[150, 584], -70, 110, 1]]) Z.shotArrow(C, p, a2, L, { snapped: !!s }); Z.lyingArrow(C, [352, 600], -6, 100); Z.lyingArrow(C, [120, 604], 172, 90, false);
  return C.svg();
};
