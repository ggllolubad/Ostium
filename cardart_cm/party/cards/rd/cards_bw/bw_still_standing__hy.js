'use strict';
// Still Standing (batch bw-A, redrawn 2026-12-22). An orchard the morning after it burned. They shot at him until they had nothing left: arrows stand in the ash all round, more of them in the door on his back ->
// he is bowed under it and he is on his feet: one palm spread on a burnt trunk, the other arm pressed across his wounded ribs, the door slung on him by one broad strap, the mace on the ash behind. Anchor: his two planted boots under all that. Drawn with him at the right of the middle.
// Layers: sky, trees, ash -> far arrows -> door -> arrows in it -> trunk -> mace -> him, far palm on the trunk -> strap -> near arm, blood -> near arrows.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), Z = require('../parts_bw5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_still_standing', { land: [660, 260] }); Z.burntOrchard(C, { sun: [214, 176] });
  for (const [p, a, L, s] of [[[236, 512], -104, 84, 0], [[330, 496], -70, 80, 1], [[560, 498], -110, 80, 0], [[1000, 520], -62, 84, 0], [[1064, 540], -96, 90, 1], [[60, 520], -80, 84, 0]]) Z.shotArrow(C, p, a, L, { snapped: !!s, w: 5 });
  Z.soft(C, 770, 588, 190, 14, 0.65);
  const P = Z.hisDoor(C, [[756, 44], [880, 26], [984, 470], [856, 500]], { edge: 'l', th: [-22, 8], kn: 'r', lx: -1, hits: [[0.66, 0.2, 18], [0.4, 0.4, 16], [0.76, 0.66, 18]] }); for (const [x, y, a, L, s] of [[0.66, 0.2, -20, 112, 0], [0.4, 0.4, 8, 110, 1], [0.76, 0.66, -4, 116, 0], [0.3, 0.05, -62, 92, 0], [0.36, 0.84, -28, 96, 1]]) Z.shotArrow(C, P(x, y), a, L, { snapped: !!s });
  Z.charTrunk(C, 462, 556, 40, { sd: -1 });
  // the mace, let fall behind him
  Z.soft(C, 1000, 592, 120, 9, 0.6); Z.maceStaff(C, [1112, 566], [886, 588], { w: 14, L: 92, k: 0.8 });
  const o = { at: [756, 352], scale: 0.86, mirror: true, feet: { n: [832, 556], f: [688, 560] } }, R = W.him(C, { torso: 26, head: 6 }, o, { n: { to: [704, 278], open: true, spread: 0.15, curl: 0.1, len: 1.25, bend: 1 }, f: { to: [500, 196], open: true, spread: 1.1, curl: -0.12, len: 1.6, bend: 1, wrist: 4 } });
  const pv = R.h.J.pelvis.pivot, T = (x, y) => R.P('torso', [pv[0] + x, pv[1] + y]);
  Z.broadStrap(C, [T(-86, -70), T(-104, -64), P(0.1, 0.62)], 10); R.shadow(604); R.top('f', ['upper', 'fore'], true); R.draw({ far: false, near: false }); { const d = Math.atan2(R.wr_f[1] - R.el_f[1], R.wr_f[0] - R.el_f[0]) * 57.3; Z.spreadHand(C, R.wr_f, d + 6, 1.02, { sd: 1 }); }
  // one broad strap: over the near shoulder from the door, across his breast, round under the far arm
  Z.broadStrap(C, [P(0.05, 0.24), T(-66, -222), T(-26, -236), T(18, -196), T(62, -140), T(84, -92)], 12, { t: 0.72 }); { const e = P(0.05, 0.24); for (const [x, y] of [[-2, -5], [-2, 6]]) PV.rivet(C, [e[0] - 8 + x, e[1] + y], 4.4, '#c8c4b8'); }
  R.top('n', null, true); Z.redRuns(C, [[672, 296, 34, 3.2], [692, 300, 50, 3.6]]);
  for (const [p, a2, L, s] of [[[300, 590], -114, 116, 0], [[150, 584], -70, 110, 1]]) Z.shotArrow(C, p, a2, L, { snapped: !!s }); Z.lyingArrow(C, [352, 600], -6, 100); Z.lyingArrow(C, [120, 604], 172, 90, false);
  return C.svg();
};
