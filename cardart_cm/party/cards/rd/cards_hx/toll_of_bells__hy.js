'use strict';
// Peal (toll_of_bells; hx-M 2026-12-22, second picture). A free-standing stone bell wall at evening, seen from the grass at its foot. In each of its four round-headed openings hangs a bell, great to small -> all four swing at once, each at its own angle, the clapper's ball on the inner wall, pigeons bursting out -> three foes have let their weapons fall in the grass and press both hands over their ears.
// Anchor: the four bells. Layers: sky, wall, grass -> bells, headstocks, sound -> pigeons -> foes -> weapons lying before them.
const K = require('../r2kit'), HR = require('../parts_hxr'), HS = require('../parts_hxs'), HU = require('../parts_hxu'), HX = require('../parts_hx'), W = require('../parts_bw'), Y = require('../parts_x2'), H = require('../parts_hx3'), Z6 = require('../parts_hx6'), Z = require('../parts_hx7'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('toll_of_bells', { land: [500, 200] }), lit = '#fff0c0', ar = [[172, 128, 118, 262], [474, 114, 112, 254], [752, 100, 106, 246], [996, 88, 100, 238]]; Z.bellWall(C, ar);
  const bells = [[30, 162, 98, -1], [-20, 148, 88, 1], [44, 132, 76, -1], [-36, 118, 66, 1]];
  ar.forEach(([x, w, ys], i) => { const [a, L, wd, s] = bells[i], h = [x + a * 0.7, ys - w * 0.34]; Z.timber(C, [x - w - 6, h[1] - 16], [x + w + 6, h[1] - 16], 24, { seed: i + 3, t: 7 }); const B = Z.swungBell(C, h, L, wd, a, s, { col: ['#8a6a34', '#9a6e30', '#8c7440', '#a07838'][i], seed: i + 3 }); Z.headstock(C, [h[0], h[1] - 4], a, wd * 0.6); H.clang(C, B.c, 90 + a * 0.7, 34, [wd * 1.1, wd * 1.34], { col: '#fff8dc', w: 7, seed: i, seg: 34 }); });
  for (const [p, a, k, u] of [[[322, 58], -34, 0.5, 1], [[716, 268], -20, 0.52, -1], [[886, 60], -150, 0.46, 1], [[60, 300], -160, 0.5, 1]]) Z.pigeon(C, p, a, k, u, '#ccc8c4');
  const o = { L: [360, 300], lit, eyes: 'wide', rimW: 3.8, alw: 3.4 };
  { Z6.shade(C, 214, 578, 112, 12, 0.75); const M = Y.foe(C, [[214, 576], [214, 504], [216, 436], [220, 380], [228, 346]], 0.64, 1, { ...o, seed: 4, head: 6 }); HS.overEars(C, M, [194, 402], [246, 402]); }
  { Z6.shade(C, 562, 590, 112, 12, 0.75); const M = Y.foe(C, [[560, 588], [558, 530], [560, 474], [568, 426], [580, 398]], 0.64, 1, { ...o, seed: 7, head: 14, w: [128, 108, 90, 80, 42] }); HS.overEars(C, M, [544, 450], [598, 450]); }
  { Z6.shade(C, 906, 580, 112, 12, 0.75); const M = Y.foe(C, [[906, 578], [906, 506], [904, 438], [900, 382], [892, 348]], 0.64, -1, { ...o, seed: 9, head: 6 }); HS.overEars(C, M, [874, 404], [926, 404]); }
  Z6.shade(C, 372, 600, 70, 8, 0.7); HS.noGlow(C, () => HX.steelCleaver(C, [330, 594], [0.98, 0.1], 1, 0.8, {})); Z6.shade(C, 770, 602, 96, 7, 0.7); W.sword(C, [690, 592], [850, 604], { w: 8 }); Z6.shade(C, 80, 600, 60, 7, 0.7); W.battleAxe(C, [14, 590], [118, 598], { sd: -1, W: 44 });
  return C.svg();
};
