'use strict';
// Pillar (id bw_hold_the_line; batch bw-A, 2026-12-22). The near end of a narrow stone bridge at dawn in mist, seen along the road. Two great pillars stood at its gate. The right one stands; the left one lies in drums across the ground ->
// he has got up on its empty plinth and stands there with his door upright and his mace planted, as tall and as square as the pillar -> the crowd at the far end, all eyes and blades, has stopped. Anchor: he and the door against the standing pillar.
// Layers: sun, far bank, water, road, parapets -> crowd -> mist -> right plinth and pillar -> left plinth -> him -> door -> drums.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), OE = require('../parts_grip'), Z = require('../parts_bw5'), F3 = require('../parts_fix3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_hold_the_line', { land: [560, 330] }), L = [600, 200], lit = '#fff0c4'; Z.mistBridge(C, {});
  // the crowd: four on the bridge, each on its own feet with its weapon upright in its fist, the nearest at the right
  Z.soft(C, 600, 366, 170, 26, 0.6, '#ece0b8');
  for (const [x, y, k, kind, o] of [[584, 398, 0.265, 'spear', { seed: 20, s: 1.2, len: 500 }], [502, 420, 0.32, 'bill', { seed: 17, s: 1.4 }], [664, 414, 0.31, 'bill', { seed: 5, s: 1.3, tilt: -8, len: 500 }], [751, 446, 0.385, 'spear', { seed: 26, s: 1.6, tilt: -10 }]]) F3.guard(C, x, y, k, -1, kind, { L, lit, ...o });

  Z.plinth(C, 812, 1030, 512, 604, { lx: -1, seed: 5 }); Z.roundPillar(C, 921, 70, 78, 500, { lx: -1, n: 5, seed: 6 });
  Z.plinth(C, 98, 418, 512, 604, { lx: 1, seed: 8, stump: true });
  const R = W.him(C, { torso: -3, head: 2 }, { at: [192, 288], scale: 0.655, feet: { n: [160, 462], f: [226, 462] } }, { n: { to: [116, 316], mace: true, grip: 92, len: 1.3, bend: 1 }, f: { to: [292, 206], len: 1.35, bend: 1, grip: -86 } });
  R.shadow(496); R.draw(); { const w = R.wr_n, h = R.maceHead_n, a = Math.atan2(h[1] - w[1], h[0] - w[0]); Z.flangeHead(C, [h[0] - Math.cos(a) * 30, h[1] - Math.sin(a) * 30], a * 57.3, 56, { k: 0.9, w: 3.4 }); } Z.soft(C, 356, 502, 84, 8, 0.6); Z.hisDoor(C, [[312, 112], [420, 96], [420, 498], [312, 508]], { edge: 'l', th: [-20, -5], kn: 'r', lx: 1, sk: 0.8 }); OE.overEdge(C, [311, 206], 0, 0.85);
  Z.drumStone(C, [612, 508], 34, [64, 10], { e: 0.4, seed: 4 }); Z.drumStone(C, [478, 570], 56, [104, 22], { e: 0.4, seed: 7 }); Z.drumStone(C, [716, 572], 42, [70, -16], { e: 0.4, seed: 9 }); Z.crumbs(C, [628, 600], -20, 120, 60, 8, { seed: 5, col: '#8c8a7c' });
  return C.svg();
};
