'use strict';
// Pillar (id bw_hold_the_line; batch bw-A, 2026-12-22). The near end of a narrow stone bridge at dawn in mist, seen along the road. Two great pillars stood at its gate. The right one stands; the left one lies in drums across the ground ->
// he has got up on its empty plinth and stands there with his door upright and his mace planted, as tall and as square as the pillar -> the crowd at the far end, all eyes and blades, has stopped. Anchor: he and the door against the standing pillar.
// Layers: sun, far bank, water, road, parapets -> crowd -> mist -> right plinth and pillar -> left plinth -> him -> door -> drums.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), OE = require('../parts_grip'), Z = require('../parts_bw5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_hold_the_line', { land: [560, 330] }), L = [600, 200], lit = '#fff0c4'; Z.mistBridge(C, {});
  // the crowd
  const fo = (x, y, k, sd) => Y.foe(C, [[x, y], [x, y - 110 * k], [x - 4 * k, y - 220 * k], [x - 12 * k, y - 300 * k], [x - 20 * k, y - 336 * k]], k, x < 560 ? 1 : -1, { L, lit, eyes: 'open', seed: sd, head: (sd % 5) - 2, rimW: 1.8, glow: 0.5, shadow: false });
  // far ranks, paling into the mist, then nearer ones, no two level
  for (const [a, b, w, s] of [[[500, 380], [492, 262], 'spear', 0.7], [[538, 376], [532, 236], 'bill', 0.8], [[634, 376], [630, 254], 'spear', 0.7], [[684, 380], [694, 268], 'axe', 0.7]]) Z.farArm(C, a, b, w, s);
  for (const [x, y, k, sd] of [[516, 376, 0.19, 5], [552, 372, 0.2, 7], [610, 370, 0.18, 8], [648, 374, 0.2, 11], [688, 377, 0.18, 12]]) fo(x, y, k, sd); Z.soft(C, 600, 366, 190, 34, 0.75, '#ece0b8');
  for (const [a, b, w, s] of [[[472, 330], [458, 214], 'bill', 1.1], [[586, 330], [598, 236], 'sword', 1.15], [[664, 350], [674, 200], 'spear', 1.2], [[748, 350], [764, 250], 'axe', 1.25]]) Z.farArm(C, a, b, w, s);
  for (const [x, y, k, sd] of [[492, 408, 0.31, 17], [568, 398, 0.26, 20], [636, 416, 0.34, 23], [716, 438, 0.41, 26]]) fo(x, y, k, sd);
  
  Z.plinth(C, 812, 1030, 512, 604, { lx: -1, seed: 5 }); Z.roundPillar(C, 921, 70, 78, 500, { lx: -1, n: 5, seed: 6 });
  Z.plinth(C, 98, 418, 512, 604, { lx: 1, seed: 8, stump: true });
  const R = W.him(C, { torso: -3, head: 2 }, { at: [192, 288], scale: 0.655, feet: { n: [160, 462], f: [226, 462] } }, { n: { to: [116, 316], mace: true, grip: 92, len: 1.3, bend: 1 }, f: { to: [292, 206], len: 1.35, bend: 1, grip: -86 } });
  R.shadow(496); R.draw(); { const w = R.wr_n, h = R.maceHead_n, a = Math.atan2(h[1] - w[1], h[0] - w[0]); Z.flangeHead(C, [h[0] - Math.cos(a) * 30, h[1] - Math.sin(a) * 30], a * 57.3, 56, { k: 0.9, w: 3.4 }); } Z.soft(C, 356, 502, 84, 8, 0.6); Z.hisDoor(C, [[312, 112], [420, 96], [420, 498], [312, 508]], { edge: 'l', th: [-20, -5], kn: 'r', lx: 1, sk: 0.8 }); OE.overEdge(C, [311, 206], 0, 0.85);
  Z.drumStone(C, [612, 508], 34, [64, 10], { e: 0.4, seed: 4 }); Z.drumStone(C, [478, 570], 56, [104, 22], { e: 0.4, seed: 7 }); Z.capStone(C, [704, 600], 140, -14); Z.crumbs(C, [628, 600], -20, 120, 60, 8, { seed: 5, col: '#8c8a7c' });
  return C.svg();
};
