'use strict';
// Repel (batch bw-B2, 2026-12-22). A steep wet turf bank under a clearing storm. He comes down it behind his door, shoulder to the boards, back leg driving; the door's face is set with iron spikes -> they take the foe in the breast and shove it backward down the hill: it is thrown back on its heels, face to him, arms flung wide, axe gone out of its hand, and its two heels have cut two long lines through the turf.
// Anchor: the spikes in the foe's breast. Layers: valley, bank -> heel lines -> foe's legs, far arm, body -> him -> door -> fingers on its back edge -> spikes -> foe's near arm, axe in the air -> rain.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), Z = require('../parts_bw7'), Y = require('../parts_x2'), BM = require('../parts_bm'), B3 = require('../parts_bw3'), G2 = require('../parts_grip'), X = require('../parts_x1'), B = require('../parts_bw6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_barbed_shove', { land: [690, 340] }), lit = '#fff4c8', L = [900, 260], T = B.turfBank(C), y = T.y;
  const h1 = [748, y(748) + 18], h2 = [838, y(838) + 36];
  B.heelCut(C, [430, y(430) + 14], [h1[0] - 10, h1[1] + 2], 19, { seed: 3 }); B.heelCut(C, [470, y(470) + 58], [h2[0] - 12, h2[1] + 2], 25, { seed: 8 }); B.tuftLine(C, [430, y(430) + 14], [h1[0] - 20, h1[1] + 2], 19, { seed: 4 }); B.tuftLine(C, [470, y(470) + 58], [h2[0] - 22, h2[1] + 2], 25, { seed: 6 });
  // the foe: upright hood, facing him, thrown back so that it stands on its heels
  const rimM = { rim: lit, col: '#0c0807' }; C.raw(`<ellipse cx="830" cy="${h2[1] + 10}" rx="130" ry="12" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
  BM.foeLeg(C, rimM, [806, 470], [776, 510], [h1[0] + 12, h1[1] - 18], 222, 0.8); BM.foeLeg(C, rimM, [846, 480], [842, 540], [h2[0] + 8, h2[1] - 20], 220, 0.86);
  const R = W.him(C, { torso: 32, head: -16 }, { at: [318, 300], scale: 0.86, feet: { n: [170, y(170) - 26], f: [398, y(398) - 22] }, lit: { dx: 6, dy: 4, rim: lit } }, { n: { to: [512, 352], len: 1.45, bend: 1, grip: 88 }, f: { to: [560, 200], len: 1.4, bend: 1, grip: 88 } });
  R.shadow(560); require('../parts_fix2').noFists(C, R, () => R.draw());
  const D = X.frontDoor(C, [[590, 112], [708, 146], [648, 532], [528, 514]], { th: 24, seed: 6, col: '#8a6240' });
  G2.overEdge(C, [572, 200], 8, 1.0); G2.overEdge(C, [546, 356], 8, 1.02);
  // spikes: in quincunx, all square off the one face; the lower boards are bare
  for (const [u, v] of [[0.3, 0.13], [0.8, 0.2], [0.3, 0.29], [0.8, 0.35], [0.3, 0.45]]) { const p = D(u, v); B.line(C, [[p[0] + 8, p[1] + 14], [p[0] + 96, p[1] + 28]], 9, '#000', 0.35, 'filter="url(#soft)"'); B.taperSpike(C, p, 8, 132, 13); }
  const M = Y.foe(C, [[816, 560], [806, 474], [812, 388], [838, 306], [862, 264]], 0.9, -1, { L, lit, eyes: 'wide', seed: 6, head: -4, shadow: false, far: { sh: [806, 312], el: [782, 226], wr: [822, 146], hand: 'open' } });
  for (const [x, yy, l] of [[776, 270, 40], [764, 332, 46]]) { C.raw(`<path d="M${x - 9},${yy - 3}L${x - 2},${yy - 9}L${x + 3},${yy - 5}L${x + 10},${yy - 7}L${x + 6},${yy + 1}L${x + 9},${yy + 7}L${x},${yy + 6}L${x - 7},${yy + 9}L${x - 5},${yy + 2}Z" fill="#6a0e0a" stroke="#1c0304" stroke-width="2"/>`); PV.bleed(C, [x + 1, yy + 4], l, 3.6, x); }
  M.arm([880, 320], [958, 352], [1008, 286], 'open'); W.battleAxe(C, [1078, 196], [1036, 82], { sd: -1, W: 66 });
  B3.rain(C, 46, -30);
  return C.svg();
};
